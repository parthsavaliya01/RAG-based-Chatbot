from pathlib import Path

import fitz
import openpyxl
from docx import Document

from app.config import get_settings


def chunk_text(text: str, chunk_size: int, chunk_overlap: int) -> list[str]:
    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than zero")
    if chunk_overlap < 0 or chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be greater than or equal to zero and smaller than chunk_size")

    chunks: list[str] = []
    step = chunk_size - chunk_overlap

    for start in range(0, len(text), step):
        chunk = text[start : start + chunk_size].strip()
        if chunk:
            chunks.append(chunk)

    return chunks


def _extract_pdf(file_path: str) -> str:
    text_parts: list[str] = []
    with fitz.open(file_path) as pdf:
        for page in pdf:
            text_parts.append(page.get_text())
    return "\n".join(text_parts)


def _extract_docx(file_path: str) -> str:
    document = Document(file_path)
    text_parts: list[str] = []

    for paragraph in document.paragraphs:
        if paragraph.text:
            text_parts.append(paragraph.text)

    for table in document.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text and cell.text.strip()]
            if cells:
                text_parts.append(" | ".join(cells))

    return "\n".join(text_parts)


def _extract_xlsx(file_path: str) -> str:
    workbook = openpyxl.load_workbook(file_path, data_only=True, read_only=True)
    text_parts: list[str] = []

    try:
        for sheet in workbook.worksheets:
            for row in sheet.iter_rows(values_only=True):
                values = [str(cell) for cell in row if cell is not None]
                if values:
                    text_parts.append(", ".join(values))
    finally:
        workbook.close()

    return "\n".join(text_parts)


def _extract_txt(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()


def extract_and_chunk(file_path: str, filename: str) -> list[str]:
    settings = get_settings()
    extension = Path(filename).suffix.lower()

    if extension == ".pdf":
        text = _extract_pdf(file_path)
    elif extension == ".docx":
        text = _extract_docx(file_path)
    elif extension == ".xlsx":
        text = _extract_xlsx(file_path)
    elif extension == ".txt":
        text = _extract_txt(file_path)
    else:
        raise ValueError("Unsupported file type")

    return chunk_text(text, settings.CHUNK_SIZE, settings.CHUNK_OVERLAP)
