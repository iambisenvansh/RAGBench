
import ollama

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from backend.services.benchmark_service import (
    evaluate_single,
    evaluate_batch
)


router = APIRouter(
    prefix="/evaluation",
    tags=["Evaluation"]
)


# Request schema for single evaluation
class SingleEvaluationRequest(BaseModel):

    document_id: int = Field(gt=0)

    question: str = Field(min_length=1)

    expected_answer: str = Field(min_length=1)

    relevant_chunk_indices: list[int]

    top_k: int = Field(default=3, ge=1, le=20)


# Request schema for batch evaluation
class BatchEvaluationRequest(BaseModel):

    top_k: int = Field(default=3, ge=1, le=20)


# Single evaluation API
@router.post("/single")
def run_single_evaluation(
    request: SingleEvaluationRequest
):

    try:

        return evaluate_single(
            document_id=request.document_id,
            question=request.question,
            expected_answer=request.expected_answer,
            relevant_chunk_indices=request.relevant_chunk_indices,
            top_k=request.top_k
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except ConnectionError:

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Ollama"
        )

    except ollama.ResponseError as e:

        raise HTTPException(
            status_code=502,
            detail=f"Ollama error: {str(e)}"
        )


# Batch evaluation API
@router.post("/batch")
def run_batch_evaluation(
    request: BatchEvaluationRequest
):

    try:

        return evaluate_batch(
            top_k=request.top_k
        )

    except FileNotFoundError:

        raise HTTPException(
            status_code=404,
            detail="Evaluation dataset not found"
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )

    except ConnectionError:

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Ollama"
        )

    except ollama.ResponseError as e:

        raise HTTPException(
            status_code=502,
            detail=f"Ollama error: {str(e)}"
        )
