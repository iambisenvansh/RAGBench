from backend.database.connection import SessionLocal
from backend.database.models import Question
from backend.services.vector_store import get_collection


DATASET_ID = 4
DOCUMENT_ID = "2"

CONFIGURATIONS = [
    (250, 50),
    (500, 100),
    (1000, 200)
]


# Step 1: Display dataset questions
with SessionLocal() as db:

    questions = db.query(Question).filter(
        Question.dataset_id == DATASET_ID
    ).order_by(Question.id).all()

    print("\n========== DATASET QUESTIONS ==========")

    for question in questions:

        print("\nQuestion ID:", question.id)
        print("Question:", question.question)
        print("Expected Answer:", question.ground_truth)
        print("Existing Evidence:", question.expected_evidence)


# Step 2: Display chunks for every configuration
for chunk_size, overlap in CONFIGURATIONS:

    print("\n" + "=" * 60)

    print(f"CHUNK SIZE: {chunk_size}")
    print(f"OVERLAP: {overlap}")

    collection = get_collection(
        chunk_size,
        overlap
    )

    results = collection.get(
        where={"document_id": DOCUMENT_ID},
        include=["documents", "metadatas"]
    )

    chunks = list(zip(
        results["documents"],
        results["metadatas"]
    ))

    # Sort chunks by index
    chunks.sort(
        key=lambda item: item[1]["chunk_index"]
    )

    print("Total chunks:", len(chunks))

    for text, metadata in chunks:

        print("\n------------------------------")

        print(
            "CHUNK INDEX:",
            metadata["chunk_index"]
        )

        print("TEXT:")
        print(text)


print("\nChunk inspection completed!")