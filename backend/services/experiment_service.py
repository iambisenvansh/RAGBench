import json

from statistics import mean
from sqlalchemy.orm import Session

from backend.database.models import (
    Dataset,
    Question,
    Experiment,
    EvaluationResult
)

from backend.services.benchmark_service import (
    evaluate_single,
    aggregate_metrics
)

from backend.services.retrieval_service import (
    SUPPORTED_STRATEGIES
)


EVALUATION_VERSION = "v2"


# ==========================================
# 1. HELPER FUNCTIONS
# ==========================================

def safe_average(values):

    valid_values = [
        value for value in values
        if value is not None
    ]

    if not valid_values:
        return None

    return round(mean(valid_values), 3)


def average_time_ms(results, field):

    values = []

    for result in results:

        context = result.retrieved_context or {}

        value = context.get(field)

        if value is not None:
            values.append(value * 1000)

    return safe_average(values)


# ==========================================
# 2. RUN EXPERIMENT
# ==========================================

def run_experiment(
    db: Session,
    dataset_id: int,
    top_k: int = 3,
    chunk_size: int = 500,
    chunk_overlap: int = 100,
    retrieval_strategy: str = "cosine_similarity"
):

    # Validate retrieval strategy
    if retrieval_strategy not in SUPPORTED_STRATEGIES:

        raise ValueError(
            f"Unsupported retrieval strategy: "
            f"{retrieval_strategy}"
        )

    # Validate configuration
    if top_k <= 0:
        raise ValueError("top_k must be positive")

    if chunk_size <= 0 or not 0 <= chunk_overlap < chunk_size:

        raise ValueError(
            "Invalid chunk size or overlap"
        )

    # Validate dataset
    dataset = db.get(Dataset, dataset_id)

    if dataset is None:
        raise LookupError("Dataset not found")

    # Retrieve dataset questions
    questions = db.query(Question).filter(
        Question.dataset_id == dataset_id
    ).order_by(Question.id).all()

    if not questions:

        raise ValueError(
            "Dataset contains no questions"
        )

    inputs = []

    # Validate questions and relevance labels
    for question in questions:

        if question.document_id is None:

            raise ValueError(
                f"Question {question.id} has no document"
            )

        try:

            evidence = json.loads(
                question.expected_evidence or "{}"
            )

            config_key = (
                f"{chunk_size}_{chunk_overlap}"
            )

            if not isinstance(evidence, dict):

                raise ValueError(
                    "Invalid evidence format"
                )

            labels = evidence.get(
                "relevance_by_config", {}
            )

            if not isinstance(labels, dict):

                raise ValueError(
                    "Invalid relevance labels"
                )

            if config_key in labels:

                relevant_indices = labels[config_key]

            elif chunk_size == 500 and chunk_overlap == 100:

                relevant_indices = evidence[
                    "relevant_chunk_indices"
                ]

            else:

                raise ValueError(
                    "Missing configuration-specific labels"
                )

        except (ValueError, KeyError, TypeError):

            raise ValueError(
                f"Question {question.id} has no valid "
                f"relevance labels for configuration "
                f"{chunk_size}_{chunk_overlap}"
            )

        if (
            not isinstance(relevant_indices, list)
            or not relevant_indices
            or any(
                type(i) is not int or i < 0
                for i in relevant_indices
            )
        ):

            raise ValueError(
                f"Invalid labels for question {question.id}"
            )

        inputs.append({
            "question_id": question.id,
            "document_id": question.document_id,
            "question": question.question,
            "expected_answer": question.ground_truth,
            "relevant_chunk_indices": relevant_indices
        })

    # Create experiment
    experiment = Experiment(
        dataset_id=dataset_id,
        chunking_strategy="fixed_size",
        retrieval_strategy=retrieval_strategy,
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        top_k=top_k,
        status="running"
    )

    db.add(experiment)
    db.commit()
    db.refresh(experiment)

    experiment_id = experiment.id

    # Release database transaction
    db.commit()

    print("\n" + "=" * 50)

    print("Starting experiment:", experiment_id)
    print("Dataset ID:", dataset_id)
    print("Evaluation version:", EVALUATION_VERSION)
    print("Retrieval strategy:", retrieval_strategy)
    print("Chunk size:", chunk_size)
    print("Chunk overlap:", chunk_overlap)
    print("Top K:", top_k)

    print("=" * 50)

    try:

        results = []

        # Evaluate every question
        for item in inputs:

            print(
                f"Evaluating question {item['question_id']} "
                f"using {retrieval_strategy}"
            )

            result = evaluate_single(
                document_id=item["document_id"],
                question=item["question"],
                expected_answer=item["expected_answer"],
                relevant_chunk_indices=item[
                    "relevant_chunk_indices"
                ],
                top_k=top_k,
                chunk_size=chunk_size,
                chunk_overlap=chunk_overlap,
                retrieval_strategy=retrieval_strategy
            )

            evaluation_result = EvaluationResult(

                experiment_id=experiment_id,

                question_id=item["question_id"],

                generated_answer=result[
                    "generated_answer"
                ],

                retrieved_context={

                    "document_id": item["document_id"],

                    "question": item["question"],

                    "expected_answer": item[
                        "expected_answer"
                    ],

                    "retrieved_indices": result[
                        "retrieved_indices"
                    ],

                    "relevant_indices": result[
                        "relevant_indices"
                    ],

                    "model": result["model"],

                    "evaluation_version": EVALUATION_VERSION,

                    "retrieval_strategy": retrieval_strategy,

                    "chunk_size": chunk_size,

                    "chunk_overlap": chunk_overlap,

                    "retrieval_time": result[
                        "retrieval_time"
                    ],

                    "generation_time": result[
                        "generation_time"
                    ],

                    "evaluation_time": result[
                        "evaluation_time"
                    ],

                    "total_response_time": result[
                        "total_response_time"
                    ]
                },

                metrics=result["metrics"],

                latency_ms=round(
                    result["total_response_time"] * 1000,
                    3
                ),

                estimated_cost=None
            )

            results.append(evaluation_result)

        # Save results
        db.add_all(results)

        experiment = db.get(
            Experiment,
            experiment_id
        )

        experiment.status = "completed"

        db.commit()

        print(
            f"Experiment {experiment_id} "
            "completed successfully"
        )

    except Exception:

        db.rollback()

        experiment = db.get(
            Experiment,
            experiment_id
        )

        if experiment is not None:

            experiment.status = "failed"

            db.commit()

        print(
            f"Experiment {experiment_id} failed"
        )

        raise

    return get_experiment_details(
        db,
        experiment_id
    )


# ==========================================
# 3. GET ALL EXPERIMENTS
# ==========================================

def get_all_experiments(db: Session):

    return db.query(Experiment).order_by(
        Experiment.id.desc()
    ).all()


# ==========================================
# 4. GET EXPERIMENT DETAILS
# ==========================================

def get_experiment_details(
    db: Session,
    experiment_id: int
):

    experiment = db.get(
        Experiment,
        experiment_id
    )

    if experiment is None:

        raise LookupError(
            "Experiment not found"
        )

    results = db.query(EvaluationResult).filter(
        EvaluationResult.experiment_id == experiment_id
    ).order_by(
        EvaluationResult.question_id
    ).all()

    # Null-safe metric aggregation
    average_metrics = aggregate_metrics([
        result.metrics or {}
        for result in results
    ])

    # Determine evaluation version
    versions = {
        (result.retrieved_context or {}).get(
            "evaluation_version", "v1"
        )
        for result in results
    }

    if not versions:

        evaluation_version = None

    elif len(versions) == 1:

        evaluation_version = next(iter(versions))

    else:

        evaluation_version = "mixed"

    # Average RAG response latency
    average_latency_ms = safe_average([
        result.latency_ms
        for result in results
    ])

    # Separate latency measurements
    average_retrieval_latency_ms = average_time_ms(
        results,
        "retrieval_time"
    )

    average_generation_latency_ms = average_time_ms(
        results,
        "generation_time"
    )

    average_evaluation_latency_ms = average_time_ms(
        results,
        "evaluation_time"
    )

    # RAG response + evaluation latency
    total_latencies = []

    for result in results:

        context = result.retrieved_context or {}

        evaluation_time = context.get(
            "evaluation_time"
        )

        if (
            result.latency_ms is not None
            and evaluation_time is not None
        ):

            total_latencies.append(
                result.latency_ms
                + evaluation_time * 1000
            )

    average_pipeline_latency_ms = safe_average(
        total_latencies
    )

    return {

        "experiment_id": experiment.id,

        "dataset_id": experiment.dataset_id,

        "status": experiment.status,

        "evaluation_version": evaluation_version,

        "chunking_strategy": experiment.chunking_strategy,

        "retrieval_strategy": experiment.retrieval_strategy,

        "chunk_size": experiment.chunk_size,

        "chunk_overlap": experiment.chunk_overlap,

        "top_k": experiment.top_k,

        "created_at": experiment.created_at,

        "total_questions": len(results),

        "average_metrics": average_metrics,

        "average_latency_ms": average_latency_ms,

        "average_retrieval_latency_ms":
            average_retrieval_latency_ms,

        "average_generation_latency_ms":
            average_generation_latency_ms,

        "average_evaluation_latency_ms":
            average_evaluation_latency_ms,

        "average_pipeline_latency_ms":
            average_pipeline_latency_ms,

        "results": [

            {
                "id": result.id,

                "question_id": result.question_id,

                "generated_answer": result.generated_answer,

                "retrieved_context": result.retrieved_context,

                "metrics": result.metrics,

                "latency_ms": result.latency_ms,

                "estimated_cost": result.estimated_cost
            }

            for result in results
        ]
    }


# ==========================================
# 5. COMPARE MULTIPLE EXPERIMENTS
# ==========================================

def compare_experiments(
    db: Session,
    experiment_ids: list[int]
):

    if len(experiment_ids) < 2:

        raise ValueError(
            "At least two experiments are required"
        )

    if any(i <= 0 for i in experiment_ids):

        raise ValueError(
            "Experiment IDs must be positive"
        )

    if len(set(experiment_ids)) != len(experiment_ids):

        raise ValueError(
            "Duplicate experiment IDs are not allowed"
        )

    comparisons = []

    dataset_id = None

    reference_questions = None

    reference_models = None

    reference_version = None

    reference_labels = {}

    for experiment_id in experiment_ids:

        details = get_experiment_details(
            db=db,
            experiment_id=experiment_id
        )

        # Validate experiment status
        if details["status"] != "completed":

            raise ValueError(
                f"Experiment {experiment_id} "
                "is not completed"
            )

        # Validate dataset consistency
        if dataset_id is None:

            dataset_id = details["dataset_id"]

        elif dataset_id != details["dataset_id"]:

            raise ValueError(
                "Experiments must use the same dataset"
            )

        # Validate evaluation version
        version = details["evaluation_version"]

        if version not in {"v1", "v2"}:

            raise ValueError(
                "Invalid or mixed evaluation version"
            )

        if reference_version is None:

            reference_version = version

        elif version != reference_version:

            raise ValueError(
                "Experiments must use the same "
                "evaluation version"
            )

        # Validate metrics
        metrics = details["average_metrics"]

        required_metrics = {

            "exact_match",

            "f1_score",

            "semantic_similarity",

            "precision_at_k",

            "recall_at_k",

            "mrr"
        }

        if version == "v2":

            required_metrics.update({
                "answer_containment",
                "numeric_match"
            })

        if not required_metrics.issubset(metrics):

            raise ValueError(
                f"Experiment {experiment_id} "
                "has incomplete metrics"
            )

        # Numeric match may legitimately be None
        for metric in required_metrics:

            if (
                metric != "numeric_match"
                and metrics[metric] is None
            ):

                raise ValueError(
                    f"Missing value for metric {metric}"
                )

        if details["average_latency_ms"] is None:

            raise ValueError(
                f"Experiment {experiment_id} "
                "has no latency data"
            )

        # Check individual question metrics
        question_metrics = (
            required_metrics - {"mrr"}
        ) | {"reciprocal_rank"}

        for result in details["results"]:

            record = result["metrics"] or {}

            if not question_metrics.issubset(record):

                raise ValueError(
                    "Incomplete question-level metrics"
                )

            for metric in question_metrics:

                if (
                    metric != "numeric_match"
                    and record[metric] is None
                ):

                    raise ValueError(
                        f"Missing question metric: {metric}"
                    )

        # Check question consistency
        question_snapshot = {

            result["question_id"]: (

                result["retrieved_context"][
                    "document_id"
                ],

                result["retrieved_context"][
                    "question"
                ],

                result["retrieved_context"][
                    "expected_answer"
                ]
            )

            for result in details["results"]
        }

        # Check model consistency per question
        models = {

            result["question_id"]:
                result["retrieved_context"]["model"]

            for result in details["results"]
        }

        if reference_questions is None:

            reference_questions = question_snapshot

            reference_models = models

        elif question_snapshot != reference_questions:

            raise ValueError(
                "Experiments must evaluate "
                "the same questions"
            )

        elif models != reference_models:

            raise ValueError(
                "Experiments must use the same "
                "model for each question"
            )

        # Validate relevance labels for identical
        # chunking configurations
        config = (
            details["chunking_strategy"],
            details["chunk_size"],
            details["chunk_overlap"]
        )

        label_snapshot = {

            result["question_id"]: tuple(
                sorted(set(
                    result["retrieved_context"][
                        "relevant_indices"
                    ]
                ))
            )

            for result in details["results"]
        }

        if config not in reference_labels:

            reference_labels[config] = label_snapshot

        elif reference_labels[config] != label_snapshot:

            raise ValueError(
                "Experiments use different relevance "
                "labels for the same chunk configuration"
            )

        # Prepare comparison record
        comparisons.append({

            "experiment_id": experiment_id,

            "dataset_id": details["dataset_id"],

            "evaluation_version": version,

            "chunking_strategy":
                details["chunking_strategy"],

            "retrieval_strategy":
                details["retrieval_strategy"],

            "chunk_size": details["chunk_size"],

            "chunk_overlap": details["chunk_overlap"],

            "top_k": details["top_k"],

            "total_questions": details["total_questions"],

            "average_metrics": metrics,

            "average_latency_ms":
                details["average_latency_ms"],

            "average_retrieval_latency_ms":
                details["average_retrieval_latency_ms"],

            "average_generation_latency_ms":
                details["average_generation_latency_ms"],

            "average_evaluation_latency_ms":
                details["average_evaluation_latency_ms"],

            "average_pipeline_latency_ms":
                details["average_pipeline_latency_ms"]
        })

    # Common experiment configuration
    def experiment_config(item):

        return {

            "experiment_id": item["experiment_id"],

            "retrieval_strategy":
                item["retrieval_strategy"],

            "top_k": item["top_k"],

            "chunk_size": item["chunk_size"],

            "chunk_overlap": item["chunk_overlap"]
        }

    # Find best experiments by metric
    def best_by_metric(metric_name):

        valid_experiments = [

            item for item in comparisons

            if item["average_metrics"].get(
                metric_name
            ) is not None
        ]

        if not valid_experiments:

            return {
                "score": None,
                "experiments": []
            }

        best_score = max(

            item["average_metrics"][metric_name]

            for item in valid_experiments
        )

        winners = [

            item for item in valid_experiments

            if item["average_metrics"][metric_name]
            == best_score
        ]

        return {

            "score": best_score,

            "experiments": [
                experiment_config(item)
                for item in winners
            ]
        }

    # Find fastest experiment by latency type
    def fastest_by_latency(field):

        valid_experiments = [

            item for item in comparisons

            if item.get(field) is not None
        ]

        # Require latency data for every experiment
        if len(valid_experiments) != len(comparisons):

            return None

        fastest = min(

            valid_experiments,

            key=lambda item: item[field]
        )

        return {

            **experiment_config(fastest),

            "latency_ms": fastest[field]
        }

    # Return final comparison
    return {

        "total_experiments": len(comparisons),

        "dataset_id": dataset_id,

        "evaluation_version": reference_version,

        "best_exact_match":
            best_by_metric("exact_match"),

        "best_f1":
            best_by_metric("f1_score"),

        "best_semantic_similarity":
            best_by_metric("semantic_similarity"),

        "best_answer_containment":
            best_by_metric("answer_containment"),

        "best_numeric_match":
            best_by_metric("numeric_match"),

        "best_precision":
            best_by_metric("precision_at_k"),

        "best_recall":
            best_by_metric("recall_at_k"),

        "best_mrr":
            best_by_metric("mrr"),

        "fastest_experiment":
            fastest_by_latency("average_latency_ms"),

        "fastest_retrieval":
            fastest_by_latency(
                "average_retrieval_latency_ms"
            ),

        "fastest_generation":
            fastest_by_latency(
                "average_generation_latency_ms"
            ),

        "fastest_evaluation":
            fastest_by_latency(
                "average_evaluation_latency_ms"
            ),

        "fastest_pipeline":
            fastest_by_latency(
                "average_pipeline_latency_ms"
            ),

        "experiments": comparisons
    }