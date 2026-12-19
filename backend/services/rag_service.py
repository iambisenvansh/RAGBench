import time

from backend.services.llm_service import generate_answer
from backend.services.pdf_parser import extract_text_from_pdf
from backend.services.text_chunker import chunk_text
from backend.services.embedding_service import generate_embeddings

from backend.services.vector_store import (
    store_embeddings,
    search_similar_chunks
)

from backend.services.retrieval_service import retrieve_chunks


# ==========================================
# 1. PROCESS DOCUMENT
# ==========================================

def process_document(
    document_id: str,
    file_path: str,
    chunk_size: int = 500,
    overlap: int = 100
):

    text = extract_text_from_pdf(file_path)

    if not text.strip():
        raise ValueError("No text extracted from document")

    chunks = chunk_text(
        text,
        chunk_size=chunk_size,
        overlap=overlap
    )

    embeddings = generate_embeddings(chunks)

    store_embeddings(
        document_id=str(document_id),
        chunks=chunks,
        embeddings=embeddings,
        chunk_size=chunk_size,
        overlap=overlap
    )

    return {
        "document_id": document_id,
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "total_characters": len(text),
        "total_chunks": len(chunks),
        "embedding_dimensions": len(embeddings[0]),
        "stored_chunks": len(chunks),
        "status": "processed"
    }


# ==========================================
# 2. DENSE RETRIEVAL
# ==========================================

def search_document(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100
):

    if not question.strip():
        raise ValueError("Question cannot be empty")

    query_embedding = generate_embeddings(
        [question]
    )[0]

    results = search_similar_chunks(
        query_embedding=query_embedding,
        top_k=top_k,
        document_id=str(document_id),
        chunk_size=chunk_size,
        overlap=overlap
    )

    retrieved_chunks = []

    for i, chunk in enumerate(
        results["documents"][0]
    ):

        distance = results["distances"][0][i]

        retrieved_chunks.append({
            "text": chunk,
            "similarity": round(
                1 - distance,
                4
            ),
            "metadata": results["metadatas"][0][i]
        })

    return {
        "question": question,
        "document_id": document_id,
        "retrieval_strategy": "cosine_similarity",
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "total_results": len(retrieved_chunks),
        "results": retrieved_chunks
    }


# ==========================================
# 3. RAG ANSWER GENERATION
# ==========================================

def ask_document(
    question: str,
    document_id: str,
    top_k: int = 3,
    chunk_size: int = 500,
    overlap: int = 100,
    retrieval_strategy: str = "cosine_similarity"
):

    total_start = time.perf_counter()

    # Step 1: Retrieve relevant chunks
    retrieval_start = time.perf_counter()

    search_result = retrieve_chunks(
        question=question,
        document_id=str(document_id),
        top_k=top_k,
        chunk_size=chunk_size,
        overlap=overlap,
        retrieval_strategy=retrieval_strategy
    )

    retrieval_time = (
        time.perf_counter() - retrieval_start
    )

    retrieved_chunks = search_result["results"]

    if not retrieved_chunks:
        raise ValueError("No relevant chunks found")

    # Step 2: Prepare context
    context_chunks = [
        chunk["text"]
        for chunk in retrieved_chunks
    ]

    # Step 3: Generate answer
    generation_start = time.perf_counter()

    llm_result = generate_answer(
        question,
        context_chunks
    )

    generation_time = (
        time.perf_counter() - generation_start
    )

    total_response_time = (
        time.perf_counter() - total_start
    )

    # Step 4: Return response
    return {
        "document_id": document_id,
        "question": question,
        "answer": llm_result["answer"],
        "model": llm_result["model"],
        "retrieval_strategy": retrieval_strategy,
        "chunk_size": chunk_size,
        "chunk_overlap": overlap,
        "retrieved_chunks": len(retrieved_chunks),
        "retrieval_time": round(retrieval_time, 3),
        "generation_time": round(generation_time, 3),
        "total_response_time": round(
            total_response_time,
            3
        ),
        "sources": retrieved_chunks
    }