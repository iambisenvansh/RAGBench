import time

from backend.services.reranker_service import reranked_search


DOCUMENT_ID = "2"

QUESTION = "What is the candidate's CGPA?"


start_time = time.perf_counter()


result = reranked_search(
    question=QUESTION,
    document_id=DOCUMENT_ID,
    top_k=3,
    chunk_size=500,
    overlap=100,
    candidate_k=10,
    rrf_k=60
)


total_time = time.perf_counter() - start_time


print("\n========== RERANKED RETRIEVAL ==========")

print("Question:", result["question"])

print("Strategy:", result["retrieval_strategy"])

print("Reranker:", result["reranker_model"])

print("Total candidates:", result["total_candidates"])

print("Final results:", result["total_results"])

print("Total time:", round(total_time, 3), "seconds")


for chunk in result["results"]:

    print("\n" + "=" * 50)

    print(
        "Final rank:",
        chunk["rerank_rank"]
    )

    print(
        "Chunk index:",
        chunk["metadata"]["chunk_index"]
    )

    print(
        "Original hybrid rank:",
        chunk["original_rank"]
    )

    print(
        "RRF score:",
        chunk["rrf_score"]
    )

    print(
        "Rerank score:",
        chunk["rerank_score"]
    )

    print("Text:")

    print(chunk["text"])


print("\nReranking test completed!")