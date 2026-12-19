
from pathlib import Path

from backend.services.pdf_parser import extract_text_from_pdf
from backend.services.text_chunker import chunk_text
from backend.services.embedding_service import generate_embeddings

from backend.services.vector_store import (
    store_embeddings,
    search_similar_chunks,
    get_total_chunks
)


# Step 1: Find PDF
pdf_files = sorted(
    Path("data/documents").rglob("*.pdf")
)

if not pdf_files:
    raise FileNotFoundError("No PDF found")

file_path = pdf_files[0]

document_id = file_path.as_posix()

print("PDF:", file_path)


# Step 2: Extract text
text = extract_text_from_pdf(str(file_path))

if not text.strip():
    raise ValueError("No text extracted from PDF")

print("Total characters:", len(text))


# Step 3: Create chunks
chunks = chunk_text(text)

print("Total chunks:", len(chunks))


# Step 4: Generate embeddings
embeddings = generate_embeddings(chunks)

print("Total embeddings:", len(embeddings))

print("Embedding dimensions:", len(embeddings[0]))


# Step 5: Store embeddings
stored_count = store_embeddings(
    document_id,
    chunks,
    embeddings
)

print("\nEmbeddings stored successfully!")

print("Chunks stored:", stored_count)

print("Total chunks in database:", get_total_chunks())


# Step 6: Take user query
query = input("\nEnter your question: ").strip()

if not query:
    raise ValueError("Question cannot be empty")


# Step 7: Convert query into embedding
query_embedding = generate_embeddings([query])[0]


# Step 8: Similarity search
results = search_similar_chunks(
    query_embedding,
    top_k=min(3, len(chunks)),
    document_id=document_id
)


# Step 9: Display retrieved chunks
print("\n--- Retrieved Results ---")

for i, chunk in enumerate(results["documents"][0]):

    distance = results["distances"][0][i]

    similarity = 1 - distance

    print(f"\nResult {i + 1}")

    print(f"Cosine similarity: {similarity:.4f}")

    print(chunk)
