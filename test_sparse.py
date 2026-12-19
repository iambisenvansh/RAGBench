from backend.services.sparse_retriever import sparse_search


DOCUMENT_ID = "2"

QUESTION = "What is the candidate's CGPA?"


result = sparse_search(
    question=QUESTION,
    document_id=DOCUMENT_ID,
    top_k=3,
    chunk_size=500,
    overlap=100
)


print("\n========== BM25 RETRIEVAL ==========")

print("Question:", result["question"])

print("Strategy:", result["retrieval_strategy"])

print("Total results:", result["total_results"])


for rank, chunk in enumerate(
    result["results"],
    start=1
):

    print("\n" + "=" * 50)

    print("Rank:", rank)

    print(
        "Chunk index:",
        chunk["metadata"]["chunk_index"]
    )

    print(
        "BM25 score:",
        chunk["bm25_score"]
    )

    print("Text:")

    print(chunk["text"])


print("\nBM25 retrieval test completed!")