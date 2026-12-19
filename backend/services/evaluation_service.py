import re

from collections import Counter
from decimal import Decimal

from backend.services.embedding_service import generate_embeddings


# ==========================================
# 1. TEXT NORMALIZATION
# ==========================================

def normalize_text(text: str) -> str:

    text = text.lower().strip()

    text = text.replace("’", "'")

    text = re.sub(r"\b(\w+)'s\b", r"\1", text)

    text = re.sub(r"(\d)\s+%", r"\1%", text)

    tokens = re.findall(
        r"[+-]?\d+(?:\.\d+)?%?|[^\W\d_]+",
        text
    )

    tokens = [
        token for token in tokens
        if token not in {"a", "an", "the"}
    ]

    return " ".join(tokens)


# ==========================================
# 2. EXACT MATCH
# ==========================================

def exact_match(
    expected_answer: str,
    generated_answer: str
) -> float:

    expected = normalize_text(expected_answer)

    generated = normalize_text(generated_answer)

    return float(expected == generated)


# ==========================================
# 3. TOKEN F1 SCORE
# ==========================================

def calculate_f1(
    expected_answer: str,
    generated_answer: str
) -> float:

    expected_tokens = normalize_text(
        expected_answer
    ).split()

    generated_tokens = normalize_text(
        generated_answer
    ).split()

    if not expected_tokens or not generated_tokens:

        return float(
            expected_tokens == generated_tokens
        )

    common = (
        Counter(expected_tokens)
        & Counter(generated_tokens)
    )

    matches = sum(common.values())

    if matches == 0:
        return 0.0

    precision = matches / len(generated_tokens)

    recall = matches / len(expected_tokens)

    f1 = (
        2 * precision * recall
        / (precision + recall)
    )

    return round(f1, 4)


# ==========================================
# 4. SEMANTIC SIMILARITY
# ==========================================

def semantic_similarity(
    expected_answer: str,
    generated_answer: str
) -> float:

    embeddings = generate_embeddings([
        expected_answer,
        generated_answer
    ])

    expected_vector = embeddings[0]

    generated_vector = embeddings[1]

    similarity = sum(
        a * b
        for a, b in zip(
            expected_vector,
            generated_vector
        )
    )

    return round(
        max(-1.0, min(1.0, similarity)),
        4
    )


# ==========================================
# 5. ANSWER CONTAINMENT
# ==========================================

def answer_containment(
    expected_answer: str,
    generated_answer: str
) -> float:

    expected_tokens = normalize_text(
        expected_answer
    ).split()

    generated_tokens = normalize_text(
        generated_answer
    ).split()

    if not expected_tokens:
        return 0.0

    length = len(expected_tokens)

    for index in range(
        len(generated_tokens) - length + 1
    ):

        if (
            generated_tokens[index:index + length]
            == expected_tokens
        ):

            return 1.0

    return 0.0


# ==========================================
# 6. EXTRACT NUMERIC VALUES
# ==========================================

def extract_numbers(text: str) -> list:

    pattern = (
        r"(?<![\w.])"
        r"([+-]?\d+(?:\.\d+)?)"
        r"(\s*%)?"
        r"(?!\w|\.\d)"
    )

    matches = re.findall(pattern, text)

    numbers = []

    for number, percentage in matches:

        numbers.append((
            Decimal(number),
            bool(percentage)
        ))

    return numbers


# ==========================================
# 7. NUMERIC MATCH
# ==========================================

def numeric_match(
    expected_answer: str,
    generated_answer: str
) -> float | None:

    expected_numbers = extract_numbers(
        expected_answer
    )

    generated_numbers = extract_numbers(
        generated_answer
    )

    # Not applicable to non-numeric answers
    if not expected_numbers:
        return None

    expected_counts = Counter(expected_numbers)

    generated_counts = Counter(generated_numbers)

    matches = all(
        generated_counts[number] >= count
        for number, count in expected_counts.items()
    )

    return float(matches)


# ==========================================
# 8. PRECISION@K
# ==========================================

def precision_at_k(
    retrieved_indices: list[int],
    relevant_indices: list[int],
    k: int
) -> float:

    if k <= 0:
        raise ValueError("k must be positive")

    retrieved = retrieved_indices[:k]

    relevant = set(relevant_indices)

    matches = len(
        set(retrieved) & relevant
    )

    return round(matches / k, 4)


# ==========================================
# 9. RECALL@K
# ==========================================

def recall_at_k(
    retrieved_indices: list[int],
    relevant_indices: list[int],
    k: int
) -> float:

    if k <= 0:
        raise ValueError("k must be positive")

    relevant = set(relevant_indices)

    if not relevant:
        return 0.0

    retrieved = set(retrieved_indices[:k])

    matches = len(retrieved & relevant)

    return round(
        matches / len(relevant),
        4
    )


# ==========================================
# 10. RECIPROCAL RANK
# ==========================================

def reciprocal_rank(
    retrieved_indices: list[int],
    relevant_indices: list[int]
) -> float:

    relevant = set(relevant_indices)

    for rank, chunk_index in enumerate(
        retrieved_indices,
        start=1
    ):

        if chunk_index in relevant:

            return round(1 / rank, 4)

    return 0.0


# ==========================================
# 11. COMBINE ALL EVALUATION METRICS
# ==========================================

def evaluate_response(
    expected_answer: str,
    generated_answer: str,
    retrieved_indices: list[int],
    relevant_indices: list[int],
    top_k: int = 3
):

    return {
        "exact_match": exact_match(
            expected_answer,
            generated_answer
        ),

        "f1_score": calculate_f1(
            expected_answer,
            generated_answer
        ),

        "semantic_similarity": semantic_similarity(
            expected_answer,
            generated_answer
        ),

        "answer_containment": answer_containment(
            expected_answer,
            generated_answer
        ),

        "numeric_match": numeric_match(
            expected_answer,
            generated_answer
        ),

        "precision_at_k": precision_at_k(
            retrieved_indices,
            relevant_indices,
            top_k
        ),

        "recall_at_k": recall_at_k(
            retrieved_indices,
            relevant_indices,
            top_k
        ),

        "reciprocal_rank": reciprocal_rank(
            retrieved_indices[:top_k],
            relevant_indices
        )
    }