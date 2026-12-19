from backend.services.rag_service import ask_document


DOCUMENT_ID = "2"

QUESTION = "What is the candidate's CGPA?"


strategies = [
    "cosine_similarity",
    "bm25",
    "hybrid",
    "hybrid_rerank"
]


for strategy in strategies:

    print("\n" + "=" * 60)

    print("RETRIEVAL STRATEGY:", strategy)

    print("=" * 60)

    result = ask_document(
        question=QUESTION,
        document_id=DOCUMENT_ID,
        top_k=3,
        chunk_size=500,
        overlap=100,
        retrieval_strategy=strategy
    )

    print("Question:", result["question"])

    print("Answer:", result["answer"])

    print("Model:", result["model"])

    print(
        "Retrieval time:",
        result["retrieval_time"],
        "seconds"
    )

    print(
        "Generation time:",
        result["generation_time"],
        "seconds"
    )

    print(
        "Total response time:",
        result["total_response_time"],
        "seconds"
    )

    print(
        "Retrieved chunks:",
        result["retrieved_chunks"]
    )

    print("Chunk indices:")

    for chunk in result["sources"]:

        print(
            chunk["metadata"]["chunk_index"]
        )


print("\nAll retrieval strategies tested!")