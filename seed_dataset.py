import json
from pathlib import Path

from backend.database.connection import SessionLocal
from backend.database.models import Dataset, Question, Document

BASE_DIR = Path(__file__).resolve().parent

DATASET_PATH = BASE_DIR / "data" / "evaluation" / "sample_dataset.json"

DATASET_NAME = "Resume Evaluation Dataset"


def seed_dataset():

    db = SessionLocal()

    try:

        with open(DATASET_PATH, "r", encoding="utf-8") as file:
            questions = json.load(file)

        if not questions:
            raise ValueError("Dataset is empty")

        dataset = db.query(Dataset).filter(Dataset.name == DATASET_NAME).first()

        if dataset is None:

            dataset = Dataset(
                name=DATASET_NAME,
                description="Ground-truth questions for RAG benchmarking",
            )

            db.add(dataset)
            db.flush()

        inserted = 0

        for item in questions:

            document = db.get(Document, item["document_id"])

            if document is None:
                raise ValueError(f"Document {item['document_id']} not found")

            existing_question = (
                db.query(Question)
                .filter(
                    Question.dataset_id == dataset.id,
                    Question.document_id == item["document_id"],
                    Question.question == item["question"],
                )
                .first()
            )

            if existing_question is not None:
                continue

            question = Question(
                dataset_id=dataset.id,
                document_id=item["document_id"],
                question=item["question"],
                ground_truth=item["expected_answer"],
                expected_evidence=json.dumps(
                    {"relevant_chunk_indices": item["relevant_chunk_indices"]}
                ),
            )

            db.add(question)

            inserted += 1

        db.commit()

        print("\nDataset imported successfully")
        print("Dataset ID:", dataset.id)
        print("Dataset Name:", dataset.name)
        print("New Questions Inserted:", inserted)

    except Exception:

        db.rollback()
        raise

    finally:

        db.close()


if __name__ == "__main__":

    seed_dataset()
