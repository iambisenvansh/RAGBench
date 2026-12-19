import json

from backend.database.connection import SessionLocal
from backend.database.models import Question


DATASET_ID = 4


RELEVANCE_LABELS = {

    # CGPA
    2: {
        "250_50": [0, 1],
        "500_100": [0],
        "1000_200": [0]
    },

    # Graduation year
    3: {
        "250_50": [0],
        "500_100": [0],
        "1000_200": [0]
    },

    # Class XII percentage
    4: {
        "250_50": [1],
        "500_100": [0],
        "1000_200": [0]
    },

    # Class X percentage
    5: {
        "250_50": [2],
        "500_100": [0, 1],
        "1000_200": [0]
    }
}


with SessionLocal() as db:

    try:

        questions = db.query(Question).filter(
            Question.dataset_id == DATASET_ID
        ).order_by(Question.id).all()

        if not questions:
            raise ValueError("No questions found")

        question_ids = {q.id for q in questions}

        if question_ids != set(RELEVANCE_LABELS):
            raise ValueError("Question IDs do not match")

        for question in questions:

            labels = RELEVANCE_LABELS[question.id]

            evidence = json.loads(
                question.expected_evidence or "{}"
            )

            evidence["relevant_chunk_indices"] = (
                labels["500_100"]
            )

            evidence["relevance_by_config"] = labels

            question.expected_evidence = json.dumps(
                evidence
            )

            print("\nQuestion ID:", question.id)
            print("Question:", question.question)
            print("Updated Evidence:")

            print(
                json.dumps(evidence, indent=4)
            )

        db.commit()

        print("\nAll relevance labels updated successfully!")

    except Exception as error:

        db.rollback()

        print("Error:", error)

        raise