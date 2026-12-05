
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    Float,
    ForeignKey,
    DateTime,
    JSON,
    UniqueConstraint
)

from sqlalchemy.sql import func
from backend.database.connection import Base


# ==========================================
# 1. Document Model
# Stores uploaded document information
# ==========================================

class Document(Base):

    __tablename__ = "documents"

    id = Column(Integer, primary_key=True)

    filename = Column(String(255), nullable=False)

    file_path = Column(Text, nullable=False)

    file_type = Column(String(20))

    status = Column(String(30), default="uploaded")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# ==========================================
# 2. Dataset Model
# Stores collections of evaluation questions
# ==========================================

class Dataset(Base):

    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True)

    name = Column(
        String(255),
        nullable=False,
        unique=True
    )

    description = Column(Text)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# ==========================================
# 3. Question Model
# Stores questions and expected answers
# ==========================================

class Question(Base):

    __tablename__ = "questions"

    id = Column(Integer, primary_key=True)

    dataset_id = Column(
        Integer,
        ForeignKey("datasets.id"),
        nullable=False
    )

    document_id = Column(
        Integer,
        ForeignKey("documents.id"),
        nullable=True
    )

    question = Column(Text, nullable=False)

    ground_truth = Column(Text, nullable=False)

    expected_source = Column(Text)

    expected_page = Column(Integer)

    expected_evidence = Column(Text)


# ==========================================
# 4. Experiment Model
# Stores RAG experiment configurations
# ==========================================

class Experiment(Base):

    __tablename__ = "experiments"

    id = Column(Integer, primary_key=True)

    dataset_id = Column(
        Integer,
        ForeignKey("datasets.id"),
        nullable=False
    )

    chunking_strategy = Column(String(50))

    retrieval_strategy = Column(String(50))

    chunk_size = Column(Integer, default=200)

    chunk_overlap = Column(Integer, default=40)

    top_k = Column(Integer, default=5)

    status = Column(String(30), default="pending")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )


# ==========================================
# 5. Evaluation Result Model
# Stores benchmark results and metrics
# ==========================================

class EvaluationResult(Base):

    __tablename__ = "evaluation_results"

    __table_args__ = (
        UniqueConstraint(
            "experiment_id",
            "question_id",
            name="unique_experiment_question"
        ),
    )

    id = Column(Integer, primary_key=True)

    experiment_id = Column(
        Integer,
        ForeignKey("experiments.id"),
        nullable=False
    )

    question_id = Column(
        Integer,
        ForeignKey("questions.id"),
        nullable=False
    )

    generated_answer = Column(Text)

    retrieved_context = Column(JSON)

    metrics = Column(JSON)

    latency_ms = Column(Float)

    estimated_cost = Column(Float)
