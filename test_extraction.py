
from backend.ingestion.extractor import extract_text

from backend.database.connection import SessionLocal
from backend.database.models import Document


db = SessionLocal()

try:

    document = db.get(Document, 2)

    if document is None:
        print("Document not found")

    else:
        pages = extract_text(document.file_path)

        print("Filename:", document.filename)
        print("Extracted pages:", len(pages))

        for page in pages:
            print("\nPage:", page["page"])
            print(page["text"][:500])

finally:
    db.close()
