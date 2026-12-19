import ollama

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path
)

from sqlalchemy.orm import Session

from backend.database.connection import get_db
from backend.database.models import Document

from backend.database.schemas import (
    SearchRequest,
    ProcessDocumentRequest
)

from backend.services.rag_service import (
    process_document,
    ask_document
)

from backend.services.retrieval_service import (
    retrieve_chunks
)


router = APIRouter(
    prefix="/rag",
    tags=["RAG"]
)


# ==========================================
# 1. GET DOCUMENT OR RETURN 404
# ==========================================

def get_document_or_404(
    document_id: int,
    db: Session
):

    document = db.get(
        Document,
        document_id
    )

    if document is None:

        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


# ==========================================
# 2. PROCESS DOCUMENT
# ==========================================

@router.post("/process/{document_id}")
def process_pdf(
    document_id: int = Path(gt=0),
    request: ProcessDocumentRequest | None = None,
    db: Session = Depends(get_db)
):

    document = get_document_or_404(
        document_id,
        db
    )

    # Use default configuration if no body is sent
    if request is None:

        request = ProcessDocumentRequest()

    try:

        return process_document(
            document_id=str(document_id),
            file_path=document.file_path,
            chunk_size=request.chunk_size,
            overlap=request.chunk_overlap
        )

    except FileNotFoundError:

        raise HTTPException(
            status_code=404,
            detail="PDF file not found"
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# 3. SEARCH DOCUMENT
# ==========================================

@router.post("/search")
def search_pdf(
    request: SearchRequest,
    db: Session = Depends(get_db)
):

    get_document_or_404(
        request.document_id,
        db
    )

    try:

        return retrieve_chunks(
            question=request.question,
            document_id=str(request.document_id),
            top_k=request.top_k,
            chunk_size=request.chunk_size,
            overlap=request.chunk_overlap,
            retrieval_strategy=request.retrieval_strategy
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# 4. ASK DOCUMENT
# ==========================================

@router.post("/ask")
def ask_pdf(
    request: SearchRequest,
    db: Session = Depends(get_db)
):

    get_document_or_404(
        request.document_id,
        db
    )

    try:

        return ask_document(
            question=request.question,
            document_id=str(request.document_id),
            top_k=request.top_k,
            chunk_size=request.chunk_size,
            overlap=request.chunk_overlap,
            retrieval_strategy=request.retrieval_strategy
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except ConnectionError:

        raise HTTPException(
            status_code=503,
            detail=(
                "Unable to connect to Ollama. "
                "Check whether the local server is running."
            )
        )

    except ollama.ResponseError as e:

        raise HTTPException(
            status_code=502,
            detail=f"Ollama returned an error: {str(e)}"
        )