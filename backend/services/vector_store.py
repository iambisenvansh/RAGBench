
import chromadb
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parents[2]

CHROMA_PATH = BASE_DIR / "data" / "chroma_db"


# Create persistent ChromaDB client
client = chromadb.PersistentClient(
    path=str(CHROMA_PATH)
)


# ==========================================
# 1. GET CONFIGURATION-SPECIFIC COLLECTION
# ==========================================

def get_collection(
    chunk_size: int = 500,
    overlap: int = 100
):

    if chunk_size <= 0 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("Invalid chunk size or overlap")

    # Preserve our existing default collection
    if chunk_size == 500 and overlap == 100:

        collection_name = "ragbench_documents"

    else:

        collection_name = (
            f"ragbench_documents_{chunk_size}_{overlap}"
        )

    return client.get_or_create_collection(
        name=collection_name,
        embedding_function=None,
        metadata={"hnsw:space": "cosine"}
    )


# Preserve compatibility with existing code
collection = get_collection()


# ==========================================
# 2. STORE EMBEDDINGS
# ==========================================

def store_embeddings(
    document_id: str,
    chunks: list[str],
    embeddings: list[list[float]],
    chunk_size: int = 500,
    overlap: int = 100
):

    if not chunks or len(chunks) != len(embeddings):
        raise ValueError("Invalid chunks or embeddings")

    document_id = str(document_id)

    active_collection = get_collection(
        chunk_size,
        overlap
    )

    ids = [
        f"{document_id}_chunk_{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "document_id": document_id,
            "chunk_index": i,
            "chunk_size": chunk_size,
            "chunk_overlap": overlap
        }
        for i in range(len(chunks))
    ]

    # Find existing chunks in this configuration
    existing = active_collection.get(
        where={"document_id": document_id},
        include=[]
    )

    # Store or update current chunks
    active_collection.upsert(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )

    # Remove outdated chunks
    stale_ids = list(
        set(existing["ids"]) - set(ids)
    )

    if stale_ids:

        active_collection.delete(
            ids=stale_ids
        )

    return len(ids)


# ==========================================
# 3. RETRIEVE SIMILAR CHUNKS
# ==========================================

def search_similar_chunks(
    query_embedding: list[float],
    top_k: int = 3,
    document_id: str | None = None,
    chunk_size: int = 500,
    overlap: int = 100
):

    if top_k <= 0:
        raise ValueError(
            "top_k must be greater than zero"
        )

    active_collection = get_collection(
        chunk_size,
        overlap
    )

    filters = {}

    if document_id is not None:

        filters["where"] = {
            "document_id": str(document_id)
        }

    # Check available indexed chunks
    existing = active_collection.get(
        include=[],
        **filters
    )

    available_chunks = len(existing["ids"])

    if available_chunks == 0:

        raise ValueError(
            "No indexed chunks found for this "
            "configuration. Process the document first."
        )

    results = active_collection.query(
        query_embeddings=[query_embedding],
        n_results=min(top_k, available_chunks),
        include=[
            "documents",
            "metadatas",
            "distances"
        ],
        **filters
    )

    return results


# ==========================================
# 4. GET TOTAL CHUNKS
# ==========================================

def get_total_chunks(
    chunk_size: int = 500,
    overlap: int = 100
):

    active_collection = get_collection(
        chunk_size,
        overlap
    )

    return active_collection.count()


# ==========================================
# 5. CHECK DOCUMENT INDEX
# ==========================================

def is_document_indexed(
    document_id: str,
    chunk_size: int = 500,
    overlap: int = 100
):

    active_collection = get_collection(
        chunk_size,
        overlap
    )

    existing = active_collection.get(
        where={
            "document_id": str(document_id)
        },
        limit=1,
        include=[]
    )

    return bool(existing["ids"])
