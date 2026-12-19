
import ollama

from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from sqlalchemy.orm import Session

from backend.database.connection import get_db

from backend.database.schemas import (
    ExperimentCreate,
    ExperimentResponse,
    ExperimentCompareRequest
)

from backend.services.experiment_service import (
    run_experiment,
    get_all_experiments,
    get_experiment_details,
    compare_experiments
)


router = APIRouter(
    prefix="/experiments",
    tags=["Experiments"]
)


# ==========================================
# 1. RUN EXPERIMENT
# ==========================================

@router.post("/run")
def create_experiment(
    data: ExperimentCreate,
    db: Session = Depends(get_db)
):

    try:

       return run_experiment(
    db=db,
    dataset_id=data.dataset_id,
    top_k=data.top_k,
    chunk_size=data.chunk_size,
    chunk_overlap=data.chunk_overlap,
    retrieval_strategy=data.retrieval_strategy
)

    except LookupError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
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
            detail=str(e)
        )


# ==========================================
# 2. GET ALL EXPERIMENTS
# ==========================================

@router.get(
    "",
    response_model=list[ExperimentResponse]
)
def list_experiments(
    db: Session = Depends(get_db)
):

    return get_all_experiments(db)


# ==========================================
# 3. COMPARE EXPERIMENTS
# ==========================================

@router.post("/compare")
def compare_experiment_results(
    data: ExperimentCompareRequest,
    db: Session = Depends(get_db)
):

    try:

        return compare_experiments(
            db=db,
            experiment_ids=data.experiment_ids
        )

    except LookupError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )

    except ValueError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


# ==========================================
# 4. GET EXPERIMENT DETAILS
# ==========================================

@router.get("/{experiment_id}")
def get_experiment(
    experiment_id: int,
    db: Session = Depends(get_db)
):

    try:

        return get_experiment_details(
            db=db,
            experiment_id=experiment_id
        )

    except LookupError as e:

        raise HTTPException(
            status_code=404,
            detail=str(e)
        )
