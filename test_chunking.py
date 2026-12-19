
from backend.database.connection import SessionLocal
from backend.database.models import Document

from backend.services.rag_service import (
    process_document,
    search_document
)

from backend.services.vector_store import (
    is_document_indexed,
    get_collection
)


DOCUMENT_ID = 2

QUESTION = "What is the candidate's CGPA?"


CONFIGURATIONS = [
    (250, 50),
    (500, 100),
    (1000, 200)
]


# Retrieve document path from database
with SessionLocal() as db:

    document = db.get(
        Document,
        DOCUMENT_ID
    )

    if document is None:
        raise ValueError("Document not found")

    file_path = document.file_path


# Process document with each configuration
for chunk_size, overlap in CONFIGURATIONS:

    print("\n" + "=" * 50)

    print(f"Chunk size: {chunk_size}")
    print(f"Overlap: {overlap}")

    result = process_document(
        document_id=str(DOCUMENT_ID),
        file_path=file_path,
        chunk_size=chunk_size,
        overlap=overlap
    )

    print(
        "Total characters:",
        result["total_characters"]
    )

    print(
        "Total chunks:",
        result["total_chunks"]
    )

    print(
        "Stored chunks:",
        result["stored_chunks"]
    )


# Verify that all indexes still exist
print("\n--- Index Verification ---")

for chunk_size, overlap in CONFIGURATIONS:

    indexed = is_document_indexed(
        document_id=str(DOCUMENT_ID),
        chunk_size=chunk_size,
        overlap=overlap
    )

    collection = get_collection(
        chunk_size,
        overlap
    )

    print(
        collection.name,
        "| Indexed:",
        indexed
    )

    assert indexed, "Document index is missing"


# Test retrieval for each configuration
print("\n--- Retrieval Testing ---")

for chunk_size, overlap in CONFIGURATIONS:

    result = search_document(
        question=QUESTION,
        document_id=str(DOCUMENT_ID),
        top_k=3,
        chunk_size=chunk_size,
        overlap=overlap
    )

    print(f"\nConfiguration: {chunk_size}/{overlap}")

    print(
        "Retrieved chunks:",
        result["total_results"]
    )

    for chunk in result["results"]:

        print(
            "Chunk index:",
            chunk["metadata"]["chunk_index"],
            "| Similarity:",
            chunk["similarity"]
        )

print("\nConfigurable chunking test completed!")
