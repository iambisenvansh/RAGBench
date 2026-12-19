from backend.services.hybrid_retriever import hybrid_search


DOCUMENT_ID = "2"

QUESTION = "What is the candidate's CGPA?"


result = hybrid_search(
    question=QUESTION,
    document_id=DOCUMENT_ID,
    top_k=3,
    chunk_size=500,
    overlap=100,
    candidate_k=10,
    rrf_k=60
)


print("\n========== HYBRID RETRIEVAL ==========")

print("Question:", result["question"])

print("Strategy:", result["retrieval_strategy"])

print("Dense candidates:", result["dense_candidates"])

print("Sparse candidates:", result["sparse_candidates"])

print("Total unique candidates:", result["total_candidates"])

print("Final results:", result["total_results"])


for rank, chunk in enumerate(
    result["results"],
    start=1
):

    print("\n" + "=" * 50)

    print("Final Rank:", rank)

    print(
        "Chunk index:",
        chunk["metadata"]["chunk_index"]
    )

    print("Dense Rank:", chunk["dense_rank"])

    print("Sparse Rank:", chunk["sparse_rank"])

    print("Dense Score:", chunk["dense_score"])

    print("BM25 Score:", chunk["bm25_score"])

    print("RRF Score:", chunk["rrf_score"])

    print("Text:")

    print(chunk["text"])


print("\nHybrid retrieval test completed!")