from backend.services.rag_service import search_document
from backend.services.sparse_retriever import sparse_search


# ==========================================
# 1. RECIPROCAL RANK FUSION
# ==========================================

def reciprocal_rank_fusion(
    dense_results: list,
    sparse_results: list,
    rrf_k: int = 60
):

    if rrf_k <= 0:
        raise ValueError("rrf_k must be positive")

    fused_results = {}

    # Process dense retrieval results
    for rank, chunk in enumerate(
        dense_results,
        start=1
    ):

        chunk_index = chunk["metadata"]["chunk_index"]

        fused_results[chunk_index] = {
            "text": chunk["text"],
            "metadata": chunk["metadata"],
            "dense_rank": rank,
            "sparse_rank": None,
            "dense_score": chunk["similarity"],
            "bm25_score": None,
            "rrf_score": 1 / (rrf_k + rank)
        }

    # Process sparse retrieval results
    for rank, chunk in enumerate(
        sparse_results,
        start=1
    ):

        chunk_index = chunk["metadata"]["chunk_index"]

        if chunk_index not in fused_results:

            fused_results[chunk_index] = {
                "text": chunk["text"],
                "metadata": chunk["metadata"],
                "dense_rank": None,
                "sparse_rank": None,
                "dense_score": None,
                "bm25_score": None,
                "rrf_score": 0.0
            }

        fused_results[chunk_index]["sparse_rank"] = rank

        fused_results[chunk_index]["bm25_score"] = (
            chunk["bm25_score"]
        )

        fused_results[chunk_index]["rrf_score"] += (
            1 / (rrf_k + rank)
        )

    # Sort by combined RRF score
    ranked_results = sorted(
        fused_results.values(),
        key=lambda chunk: (
            -chunk["rrf_score"],
            chunk["metadata"]["chunk_index"]
        )
    )

    return ranked_results


# ==========================================
# 2. HYBRID RETRIEVAL
# ==========================================

def hybrid_search(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100,
    candidate_k: int = 10,
    rrf_k: int = 60
):

    if not question.strip():
        raise ValueError("Question cannot be empty")

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    if candidate_k < top_k:
        raise ValueError(
            "candidate_k must be at least top_k"
        )

    # Step 1: Dense retrieval
    dense_result = search_document(
        question=question,
        document_id=document_id,
        top_k=candidate_k,
        chunk_size=chunk_size,
        overlap=overlap
    )

    # Step 2: Sparse retrieval
    sparse_result = sparse_search(
        question=question,
        document_id=document_id,
        top_k=candidate_k,
        chunk_size=chunk_size,
        overlap=overlap
    )

    # Step 3: Combine rankings
    fused_results = reciprocal_rank_fusion(
        dense_results=dense_result["results"],
        sparse_results=sparse_result["results"],
        rrf_k=rrf_k
    )

    # Step 4: Select final Top-K chunks
    final_results = fused_results[:top_k]

    for chunk in final_results:

        chunk["rrf_score"] = round(
            chunk["rrf_score"],
            6
        )

    # Step 5: Return results
    return {
        "question": question,
        "document_id": document_id,
        "retrieval_strategy": "hybrid",
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "top_k": top_k,
        "candidate_k": candidate_k,
        "rrf_k": rrf_k,
        "dense_candidates": len(
            dense_result["results"]
        ),
        "sparse_candidates": len(
            sparse_result["results"]
        ),
        "total_candidates": len(fused_results),
        "total_results": len(final_results),
        "results": final_results
    }