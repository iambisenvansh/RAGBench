import json
import time

from pathlib import Path
from statistics import mean

from backend.services.rag_service import ask_document
from backend.services.evaluation_service import evaluate_response


BASE_DIR = Path(__file__).resolve().parents[2]

DATASET_PATH = (
    BASE_DIR / "data" / "evaluation" / "sample_dataset.json"
)


# ==========================================
# 1. EVALUATE A SINGLE QUESTION
# ==========================================

def evaluate_single(
    document_id: int,
    question: str,
    expected_answer: str,
    relevant_chunk_indices: list[int],
    top_k: int = 3,
    chunk_size: int = 500,
    chunk_overlap: int = 100,
    retrieval_strategy: str = "cosine_similarity"
):

    rag_result = ask_document(
        question=question,
        document_id=str(document_id),
        top_k=top_k,
        chunk_size=chunk_size,
        overlap=chunk_overlap,
        retrieval_strategy=retrieval_strategy
    )

    retrieved_indices = [
        source["metadata"]["chunk_index"]
        for source in rag_result["sources"]
    ]

    evaluation_start = time.perf_counter()

    metrics = evaluate_response(
        expected_answer=expected_answer,
        generated_answer=rag_result["answer"],
        retrieved_indices=retrieved_indices,
        relevant_indices=relevant_chunk_indices,
        top_k=top_k
    )

    evaluation_time = round(
        time.perf_counter() - evaluation_start,
        3
    )

    return {
        "document_id": document_id,
        "question": question,
        "expected_answer": expected_answer,
        "generated_answer": rag_result["answer"],
        "model": rag_result["model"],
        "retrieval_strategy": retrieval_strategy,
        "top_k": top_k,
        "chunk_size": chunk_size,
        "chunk_overlap": chunk_overlap,
        "retrieved_indices": retrieved_indices,
        "relevant_indices": relevant_chunk_indices,
        "metrics": metrics,
        "retrieval_time": rag_result["retrieval_time"],
        "generation_time": rag_result["generation_time"],
        "evaluation_time": evaluation_time,
        "total_response_time": rag_result[
            "total_response_time"
        ]
    }


# ==========================================
# 2. AGGREGATE EVALUATION METRICS
# ==========================================

def aggregate_metrics(
    metric_records: list[dict]
) -> dict:

    if not metric_records:
        return {}

    metric_names = list(dict.fromkeys(
        name
        for record in metric_records
        for name in record
    ))

    average_metrics = {}

    for name in metric_names:

        valid_values = [
            record[name]
            for record in metric_records
            if name in record
            and record[name] is not None
        ]

        average_metrics[name] = (
            round(mean(valid_values), 4)
            if valid_values
            else None
        )

    if "reciprocal_rank" in average_metrics:

        average_metrics["mrr"] = (
            average_metrics.pop("reciprocal_rank")
        )

    return average_metrics


# ==========================================
# 3. EVALUATE COMPLETE DATASET
# ==========================================

def evaluate_batch(top_k: int = 3):

    start_time = time.perf_counter()

    with open(
        DATASET_PATH,
        "r",
        encoding="utf-8"
    ) as file:

        dataset = json.load(file)

    if not dataset:
        raise ValueError("Evaluation dataset is empty")

    results = []

    for item in dataset:

        print(
            f"Evaluating question {item['id']}: "
            f"{item['question']}"
        )

        result = evaluate_single(
            document_id=item["document_id"],
            question=item["question"],
            expected_answer=item["expected_answer"],
            relevant_chunk_indices=item[
                "relevant_chunk_indices"
            ],
            top_k=top_k
        )

        result["question_id"] = item["id"]

        results.append(result)

    average_metrics = aggregate_metrics([
        result["metrics"]
        for result in results
    ])

    return {
        "total_questions": len(results),

        "top_k": top_k,

        "model": results[0]["model"],

        "average_metrics": average_metrics,

        "average_retrieval_time": round(
            mean(
                r["retrieval_time"]
                for r in results
            ),
            3
        ),

        "average_generation_time": round(
            mean(
                r["generation_time"]
                for r in results
            ),
            3
        ),

        "average_evaluation_time": round(
            mean(
                r["evaluation_time"]
                for r in results
            ),
            3
        ),

        "average_response_time": round(
            mean(
                r["total_response_time"]
                for r in results
            ),
            3
        ),

        "benchmark_execution_time": round(
            time.perf_counter() - start_time,
            3
        ),

        "results": results
    }