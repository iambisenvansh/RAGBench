
import json

from backend.services.evaluation_service import (
    evaluate_response
)


expected_answer = "8.06"

generated_answer = "The candidate's CGPA is 8.06"

retrieved_indices = [0, 4, 6]

relevant_indices = [0]

top_k = 3


result = evaluate_response(
    expected_answer=expected_answer,
    generated_answer=generated_answer,
    retrieved_indices=retrieved_indices,
    relevant_indices=relevant_indices,
    top_k=top_k
)


print("\n--- Evaluation Results ---")

print("Expected Answer:", expected_answer)

print("Generated Answer:", generated_answer)

print(json.dumps(result, indent=4))
