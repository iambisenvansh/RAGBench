
from pathlib import Path

import pymupdf


def extract_pdf(file_path: str) -> list[dict]:

    pages = []

    with pymupdf.open(file_path) as document:

        for page_number, page in enumerate(
            document, start=1
        ):

            text = page.get_text(sort=True).strip()

            if text:
                pages.append({
                    "page": page_number,
                    "text": text
                })

    return pages


def extract_txt(file_path: str) -> list[dict]:

    text = Path(file_path).read_text(
        encoding="utf-8-sig"
    ).strip()

    if not text:
        return []

    return [{
        "page": 1,
        "text": text
    }]


def extract_text(file_path: str) -> list[dict]:

    path = Path(file_path)

    if not path.is_file():
        raise FileNotFoundError(
            f"Document not found: {file_path}"
        )

    extension = path.suffix.lower()

    if extension == ".pdf":
        pages = extract_pdf(file_path)

    elif extension == ".txt":
        pages = extract_txt(file_path)

    else:
        raise ValueError(
            "Unsupported document format"
        )

    if not pages:
        raise ValueError(
            "No readable text found in document"
        )

    return pages
