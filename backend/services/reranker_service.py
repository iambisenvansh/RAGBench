from functools import lru_cache

from sentence_transformers import CrossEncoder

from backend.services.hybrid_retriever import hybrid_search


MODEL_NAME = "cross-encoder/ms-marco-MiniLM-L-6-v2"


# ==========================================
# 1. LOAD RERANKING MODEL
# ==========================================

@lru_cache(maxsize=1)
def get_reranker():

    print("Loading cross-encoder reranking model...")

    model = CrossEncoder(
        MODEL_NAME,
        device="cpu",
        max_length=512
    )

    return model


# ==========================================
# 2. RERANK RETRIEVED CHUNKS
# ==========================================

def rerank_chunks(
    question: str,
    chunks: list[dict],
    top_k: int = 3
):

    if not question.strip():
        raise ValueError("Question cannot be empty")

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    if not chunks:
        return []

    # Load cross-encoder model
    model = get_reranker()

    # Create question-chunk pairs
    pairs = [
        (question, chunk["text"])
        for chunk in chunks
    ]

    # Predict relevance scores
    scores = model.predict(
        pairs,
        show_progress_bar=False
    )

    reranked_chunks = []

    # Attach scores to chunks
    for rank, (chunk, score) in enumerate(
        zip(chunks, scores),
        start=1
    ):

        updated_chunk = chunk.copy()

        updated_chunk["original_rank"] = rank

        updated_chunk["rerank_score"] = float(score)

        reranked_chunks.append(updated_chunk)

    # Sort by reranking score
    reranked_chunks.sort(
        key=lambda chunk: (
            -chunk["rerank_score"],
            chunk["original_rank"]
        )
    )

    # Select final Top-K chunks
    final_chunks = reranked_chunks[:top_k]

    for rank, chunk in enumerate(
        final_chunks,
        start=1
    ):

        chunk["rerank_rank"] = rank

        chunk["rerank_score"] = round(
            chunk["rerank_score"],
            6
        )

    return final_chunks


# ==========================================
# 3. HYBRID RETRIEVAL WITH RERANKING
# ==========================================

def reranked_search(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100,
    candidate_k: int = 10,
    rrf_k: int = 60
):

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    if candidate_k < top_k:
        raise ValueError(
            "candidate_k must be at least top_k"
        )

    # Step 1: Retrieve hybrid candidates
    hybrid_result = hybrid_search(
        question=question,
        document_id=document_id,
        top_k=candidate_k,
        chunk_size=chunk_size,
        overlap=overlap,
        candidate_k=candidate_k,
        rrf_k=rrf_k
    )

    # Step 2: Rerank candidates
    final_results = rerank_chunks(
        question=question,
        chunks=hybrid_result["results"],
        top_k=top_k
    )

    # Step 3: Return results
    return {
        "question": question,
        "document_id": document_id,
        "retrieval_strategy": "hybrid_rerank",
        "reranker_model": MODEL_NAME,
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "top_k": top_k,
        "candidate_k": candidate_k,
        "total_candidates": len(
            hybrid_result["results"]
        ),
        "total_results": len(final_results),
        "results": final_results
    }