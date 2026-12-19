
from backend.services.evaluation_service import (
    normalize_text,
    exact_match,
    calculate_f1
)


test_cases = [
    (
        "8.06",
        "The candidate's CGPA is 8.06."
    ),
    (
        "2027",
        "The candidate will graduate in 2027."
    ),
    (
        "88.17%",
        "The percentage is 88.17 %."
    ),
    (
        "91.40%",
        "91.40%."
    ),
    (
        "8.06",
        "8.60"
    )
]


for expected, generated in test_cases:

    print("\n" + "=" * 50)

    print("Expected:", expected)

    print("Generated:", generated)

    print(
        "Normalized Expected:",
        normalize_text(expected)
    )

    print(
        "Normalized Generated:",
        normalize_text(generated)
    )

    print(
        "Exact Match:",
        exact_match(expected, generated)
    )

    print(
        "F1 Score:",
        calculate_f1(expected, generated)
    )


# Verify important normalization behavior
assert normalize_text("8.06.") == "8.06"

assert normalize_text("88.17 %") == "88.17%"

assert calculate_f1(
    "8.06",
    "The candidate's CGPA is 8.06."
) == 0.4

assert exact_match(
    "91.40%",
    "91.40%."
) == 1.0

assert calculate_f1("8.06", "8.60") == 0.0

print("\nAll normalization tests passed!")
