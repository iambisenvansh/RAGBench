from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
    field_validator
)


# ==========================================
# 1. SUPPORTED RETRIEVAL STRATEGIES
# ==========================================

RetrievalStrategy = Literal[
    "cosine_similarity",
    "bm25",
    "hybrid",
    "hybrid_rerank"
]


# ==========================================
# 2. DATASET SCHEMAS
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
# 3. DOCUMENT SCHEMA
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
# 4. QUESTION SCHEMAS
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


# ==========================================
# 5. CHUNKING CONFIGURATION
# ==========================================

class ChunkingConfig(BaseModel):

    chunk_size: int = Field(
        default=500,
        ge=100,
        le=2000
    )

    chunk_overlap: int = Field(
        default=100,
        ge=0
    )

    @model_validator(mode="after")
    def validate_chunk_overlap(self):

        if self.chunk_overlap >= self.chunk_size:

            raise ValueError(
                "Chunk overlap must be smaller than chunk size"
            )

        return self


# ==========================================
# 6. RETRIEVAL CONFIGURATION
# ==========================================

class RetrievalConfig(ChunkingConfig):

    top_k: int = Field(
        default=3,
        ge=1,
        le=20
    )

    retrieval_strategy: RetrievalStrategy = (
        "cosine_similarity"
    )


# ==========================================
# 7. RAG REQUEST SCHEMAS
# ==========================================

class ProcessDocumentRequest(ChunkingConfig):

    pass


class SearchRequest(RetrievalConfig):

    document_id: int = Field(gt=0)

    question: str = Field(
        min_length=1,
        max_length=5000
    )

    @field_validator("question")
    @classmethod
    def validate_question(cls, value: str):

        value = value.strip()

        if not value:

            raise ValueError(
                "Question cannot be empty"
            )

        return value


# ==========================================
# 8. EXPERIMENT SCHEMAS
# ==========================================

class ExperimentCreate(RetrievalConfig):

    dataset_id: int = Field(gt=0)


class ExperimentResponse(BaseModel):

    id: int

    dataset_id: int

    chunking_strategy: str | None

    retrieval_strategy: str | None

    chunk_size: int

    chunk_overlap: int

    top_k: int

    status: str

    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================
# 9. EVALUATION RESULT SCHEMA
# ==========================================

class EvaluationResultResponse(BaseModel):

    id: int

    experiment_id: int

    question_id: int

    generated_answer: str | None

    retrieved_context: dict | None

    metrics: dict | None

    latency_ms: float | None

    estimated_cost: float | None

    model_config = ConfigDict(
        from_attributes=True
    )


# ==========================================
# 10. EXPERIMENT COMPARISON SCHEMA
# ==========================================

class ExperimentCompareRequest(BaseModel):

    experiment_ids: list[int] = Field(
        min_length=2,
        max_length=20
    )

    @field_validator("experiment_ids")
    @classmethod
    def validate_experiment_ids(cls, values):

        if any(value <= 0 for value in values):

            raise ValueError(
                "Experiment IDs must be positive"
            )

        if len(set(values)) != len(values):

            raise ValueError(
                "Duplicate experiment IDs are not allowed"
            )

        return values