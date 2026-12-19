import re

from rank_bm25 import BM25Okapi

from backend.services.vector_store import get_collection


# Convert text into lowercase tokens
def tokenize(text: str) -> list[str]:

    return re.findall(
        r"\w+(?:\.\d+)?",
        text.lower()
    )


# BM25 sparse retrieval
def sparse_search(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100
):

    if not question.strip():
        raise ValueError("Question cannot be empty")

    if top_k <= 0:
        raise ValueError("top_k must be positive")

    # Step 1: Select ChromaDB collection
    collection = get_collection(
        chunk_size,
        overlap
    )

    # Step 2: Retrieve all document chunks
    results = collection.get(
        where={
            "document_id": str(document_id)
        },
        include=[
            "documents",
            "metadatas"
        ]
    )

    documents = results["documents"]
    metadatas = results["metadatas"]

    if not documents:
        raise ValueError("No indexed chunks found")

    # Step 3: Tokenize all chunks
    tokenized_documents = [
        tokenize(document)
        for document in documents
    ]

    # Step 4: Create BM25 index
    bm25 = BM25Okapi(tokenized_documents)

    # Step 5: Tokenize user question
    tokenized_question = tokenize(question)

    if not tokenized_question:
        raise ValueError("Question contains no searchable tokens")

    # Step 6: Calculate BM25 scores
    scores = bm25.get_scores(
        tokenized_question
    )

    # Step 7: Rank chunks by score
    ranked_indices = sorted(
        range(len(scores)),
        key=lambda i: (
            -float(scores[i]),
            metadatas[i]["chunk_index"]
        )
    )

    # Step 8: Select top-k chunks
    top_indices = ranked_indices[:top_k]

    retrieved_chunks = []

    for index in top_indices:

        retrieved_chunks.append({
            "text": documents[index],
            "bm25_score": round(
                float(scores[index]),
                4
            ),
            "metadata": metadatas[index]
        })

    # Step 9: Return results
    return {
        "question": question,
        "document_id": document_id,
        "retrieval_strategy": "bm25",
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "total_results": len(retrieved_chunks),
        "results": retrieved_chunks
    }