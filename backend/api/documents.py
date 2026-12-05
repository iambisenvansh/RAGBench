
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.config import UPLOAD_DIR
from backend.database.connection import get_db
from backend.database.models import Document, Question
from backend.database.schemas import DocumentResponse


router = APIRouter(
    prefix="/api/documents",
    tags=["Documents"]
)

ALLOWED_EXTENSIONS = {".pdf", ".txt"}

MAX_FILE_SIZE = 10 * 1024 * 1024


# ==========================================
# 1. UPLOAD DOCUMENT
# ==========================================

@router.post(
    "/upload",
    response_model=DocumentResponse,
    status_code=201
)
def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):

    original_filename = Path(file.filename or "").name

    extension = Path(original_filename).suffix.lower()

    # Validate file extension
    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and TXT files are allowed"
        )

    # Read file content with size limit
    content = file.file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB"
        )

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Empty files are not allowed"
        )

    # Basic content validation
    if extension == ".pdf" and not content.startswith(b"%PDF-"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file"
        )

    if extension == ".txt":
        try:
            content.decode("utf-8-sig")
        except UnicodeDecodeError:
            raise HTTPException(
                status_code=400,
                detail="TXT file must use UTF-8 encoding"
            )

    # Generate unique filename
    unique_filename = f"{uuid4().hex}{extension}"

    file_path = UPLOAD_DIR / unique_filename

    # Create database record
    document = Document(
        filename=original_filename,
        file_path=str(file_path),
        file_type=extension,
        status="uploaded"
    )

    try:

        # Save actual file
        file_path.write_bytes(content)

        # Save metadata in PostgreSQL
        db.add(document)
        db.commit()

    except Exception:

        db.rollback()
        file_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Failed to save document"
        )

    db.refresh(document)

    return document


# ==========================================
# 2. GET ALL DOCUMENTS
# ==========================================

@router.get(
    "",
    response_model=list[DocumentResponse]
)
def get_documents(
    db: Session = Depends(get_db)
):

    return db.query(Document).order_by(
        Document.id
    ).all()


# ==========================================
# 3. GET DOCUMENT BY ID
# ==========================================

@router.get(
    "/{document_id}",
    response_model=DocumentResponse
)
def get_document(
    document_id: int,
    db: Session = Depends(get_db)
):

    document = db.get(Document, document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    return document


# ==========================================
# 4. DELETE DOCUMENT
# ==========================================

@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    db: Session = Depends(get_db)
):

    document = db.get(Document, document_id)

    if document is None:
        raise HTTPException(
            status_code=404,
            detail="Document not found"
        )

    # Check whether questions reference this document
    linked_question = db.query(Question).filter(
        Question.document_id == document_id
    ).first()

    if linked_question:
        raise HTTPException(
            status_code=409,
            detail="Document is linked to evaluation questions"
        )

    file_path = Path(document.file_path)

    try:
        db.delete(document)
        db.commit()

    except IntegrityError:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Document is referenced by another record"
        )

    # Remove the physical file
    try:
        file_path.unlink(missing_ok=True)

    except OSError:
        return {
            "message": "Database record deleted",
            "warning": "Physical file cleanup failed"
        }

    return {
        "message": "Document deleted successfully"
    }
