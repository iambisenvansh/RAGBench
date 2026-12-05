
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


# ==========================================
# 1. Dataset Schemas
# ==========================================

class DatasetCreate(BaseModel):

    name: str = Field(
        min_length=1,
        max_length=255
    )

    description: str | None = None


class DatasetResponse(BaseModel):

    id: int
    name: str
    description: str | None
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================
# 2. Document Schema
# ==========================================

class DocumentResponse(BaseModel):

    id: int
    filename: str
    file_type: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================
# 3. Question Schemas
# ==========================================

class QuestionCreate(BaseModel):

    question: str = Field(min_length=1)

    ground_truth: str = Field(min_length=1)

    document_id: int | None = None

    expected_source: str | None = None

    expected_page: int | None = Field(
        default=None,
        ge=1
    )

    expected_evidence: str | None = None


class QuestionResponse(QuestionCreate):

    id: int
    dataset_id: int

    model_config = ConfigDict(
        from_attributes=True
    )
 