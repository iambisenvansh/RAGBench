import pymupdf
from pathlib import Path


def extract_text_from_pdf(file_path: str) -> str:

    if not Path(file_path).is_file():
        raise FileNotFoundError(f"File not found: {file_path}")

    text = ""

    with pymupdf.open(file_path) as document:

        for page in document:
            text += page.get_text() + "\n"

    return text.strip()
