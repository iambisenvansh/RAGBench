
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status
)

from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.database.connection import get_db

from backend.database.models import (
    Dataset,
    Question,
    Document,
    Experiment
)

from backend.database.schemas import (
    DatasetCreate,
    DatasetResponse,
    QuestionCreate,
    QuestionResponse
)


router = APIRouter(
    prefix="/api/datasets",
    tags=["Datasets"]
)


# ==========================================
# 1. CREATE DATASET
# ==========================================

@router.post(
    "",
    response_model=DatasetResponse,
    status_code=status.HTTP_201_CREATED
)
def create_dataset(
    data: DatasetCreate,
    db: Session = Depends(get_db)
):

    dataset = Dataset(
        name=data.name,
        description=data.description
    )

    db.add(dataset)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Dataset name already exists"
        )

    db.refresh(dataset)

    return dataset


# ==========================================
# 2. GET ALL DATASETS
# ==========================================

@router.get(
    "",
    response_model=list[DatasetResponse]
)
def get_datasets(
    db: Session = Depends(get_db)
):

    return db.query(Dataset).all()


# ==========================================
# 3. GET DATASET BY ID
# ==========================================

@router.get(
    "/{dataset_id}",
    response_model=DatasetResponse
)
def get_dataset(
    dataset_id: int,
    db: Session = Depends(get_db)
):

    dataset = db.get(Dataset, dataset_id)

    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    return dataset


# ==========================================
# 4. UPDATE DATASET
# ==========================================

@router.put(
    "/{dataset_id}",
    response_model=DatasetResponse
)
def update_dataset(
    dataset_id: int,
    data: DatasetCreate,
    db: Session = Depends(get_db)
):

    dataset = db.get(Dataset, dataset_id)

    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    dataset.name = data.name
    dataset.description = data.description

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Dataset name already exists"
        )

    db.refresh(dataset)

    return dataset


# ==========================================
# 5. DELETE DATASET
# ==========================================

@router.delete("/{dataset_id}")
def delete_dataset(
    dataset_id: int,
    db: Session = Depends(get_db)
):

    dataset = db.get(Dataset, dataset_id)

    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    has_questions = db.query(Question).filter(
        Question.dataset_id == dataset_id
    ).first()

    has_experiments = db.query(Experiment).filter(
        Experiment.dataset_id == dataset_id
    ).first()

    if has_questions or has_experiments:
        raise HTTPException(
            status_code=409,
            detail="Dataset contains questions or experiments"
        )

    db.delete(dataset)

    db.commit()

    return {
        "message": "Dataset deleted successfully"
    }


# ==========================================
# 6. ADD QUESTION TO DATASET
# ==========================================

@router.post(
    "/{dataset_id}/questions",
    response_model=QuestionResponse,
    status_code=201
)
def add_question(
    dataset_id: int,
    data: QuestionCreate,
    db: Session = Depends(get_db)
):

    dataset = db.get(Dataset, dataset_id)

    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    if data.document_id is not None:

        document = db.get(
            Document,
            data.document_id
        )

        if document is None:
            raise HTTPException(
                status_code=404,
                detail="Document not found"
            )

    question = Question(
        dataset_id=dataset_id,
        **data.model_dump()
    )

    db.add(question)
    db.commit()
    db.refresh(question)

    return question


# ==========================================
# 7. GET QUESTIONS FROM DATASET
# ==========================================

@router.get(
    "/{dataset_id}/questions",
    response_model=list[QuestionResponse]
)
def get_questions(
    dataset_id: int,
    db: Session = Depends(get_db)
):

    if db.get(Dataset, dataset_id) is None:
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    return db.query(Question).filter(
        Question.dataset_id == dataset_id
    ).all()
