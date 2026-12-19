
import json
import argparse

from backend.services.benchmark_service import (
    evaluate_single,
    evaluate_batch
)


def test_single():

    result = evaluate_single(
        document_id=2,
        question="What is the candidate's CGPA?",
        expected_answer="8.06",
        relevant_chunk_indices=[0],
        top_k=3
    )

    print("\n--- Single Evaluation Results ---")

    print(json.dumps(result, indent=4))


def test_batch():

    result = evaluate_batch(top_k=3)

    print("\n--- Batch Benchmark Results ---")

    print(json.dumps(result, indent=4))


if __name__ == "__main__":

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--mode",
        choices=["single", "batch"],
        default="single"
    )

    args = parser.parse_args()

    if args.mode == "single":
        test_single()

    else:
        test_batch()
