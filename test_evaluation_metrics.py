from backend.services.evaluation_service import (
    exact_match,
    calculate_f1,
    answer_containment,
    numeric_match
)

from backend.services.benchmark_service import (
    aggregate_metrics
)


test_cases = [

    ("8.06", "The candidate's CGPA is 8.06.", 1.0, 1.0),

    ("2027", "The candidate will graduate in 2027.", 1.0, 1.0),

    ("88.17%", "The percentage is 88.17%.", 1.0, 1.0),

    ("91.40%", "The percentage is 91.4%.", 0.0, 1.0),

    ("8.06", "The candidate's CGPA is 8.50.", 0.0, 0.0),

    ("Python", "The programming language is Python.", 1.0, None),

    ("2027", "The value is 12027.", 0.0, 0.0),

    ("88.17%", "The value is 88.17.", 0.0, 0.0)
]


print("\n========== EVALUATION METRICS TEST ==========")


for index, case in enumerate(test_cases, start=1):

    expected, generated, expected_containment, expected_numeric = case

    containment = answer_containment(
        expected,
        generated
    )

    numeric = numeric_match(
        expected,
        generated
    )

    print("\n" + "=" * 60)

    print("Test case:", index)

    print("Expected answer:", expected)

    print("Generated answer:", generated)

    print(
        "Exact Match:",
        exact_match(expected, generated)
    )

    print(
        "F1 Score:",
        calculate_f1(expected, generated)
    )

    print("Answer Containment:", containment)

    print("Numeric Match:", numeric)

    assert containment == expected_containment

    assert numeric == expected_numeric

    print("Status: PASSED")


print("\n========== AGGREGATION TEST ==========")


records = [
    {"numeric_match": 1.0},
    {"numeric_match": 1.0},
    {"numeric_match": None},
    {"numeric_match": 0.0}
]

result = aggregate_metrics(records)

print("Aggregated metrics:", result)

assert result["numeric_match"] == 0.6667

assert aggregate_metrics([
    {"numeric_match": None}
])["numeric_match"] is None


print("\nAll evaluation metric tests passed!")