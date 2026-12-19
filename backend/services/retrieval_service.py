SUPPORTED_STRATEGIES = (
    "cosine_similarity",
    "bm25",
    "hybrid",
    "hybrid_rerank"
)


def retrieve_chunks(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100,
    retrieval_strategy: str = "cosine_similarity"
):

    if retrieval_strategy not in SUPPORTED_STRATEGIES:
        raise ValueError(
            f"Unsupported retrieval strategy: "
            f"{retrieval_strategy}"
        )

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    candidate_k = max(10, top_k)

    # 1. Dense retrieval
    if retrieval_strategy == "cosine_similarity":

        from backend.services.rag_service import search_document

        result = search_document(
            question=question,
            document_id=document_id,
            top_k=top_k,
            chunk_size=chunk_size,
            overlap=overlap
        )

    # 2. BM25 retrieval
    elif retrieval_strategy == "bm25":

        from backend.services.sparse_retriever import sparse_search

        result = sparse_search(
            question=question,
            document_id=document_id,
            top_k=top_k,
            chunk_size=chunk_size,
            overlap=overlap
        )

    # 3. Hybrid retrieval
    elif retrieval_strategy == "hybrid":

        from backend.services.hybrid_retriever import hybrid_search

        result = hybrid_search(
            question=question,
            document_id=document_id,
            top_k=top_k,
            chunk_size=chunk_size,
            overlap=overlap,
            candidate_k=candidate_k
        )

    # 4. Hybrid retrieval with reranking
    else:

        from backend.services.reranker_service import reranked_search

        result = reranked_search(
            question=question,
            document_id=document_id,
            top_k=top_k,
            chunk_size=chunk_size,
            overlap=overlap,
            candidate_k=candidate_k
        )

    result["retrieval_strategy"] = retrieval_strategy

    return result   