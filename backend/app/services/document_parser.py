from pathlib import Path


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
    import fitz

    pages: list[str] = []
    with fitz.open(file_path) as pdf:
        for page in pdf:
            pages.append(page.get_text())
    return "\n".join(pages)


def _extract_docx(file_path: str) -> str:
    from docx import Document

    doc = Document(file_path)
    parts: list[str] = [paragraph.text for paragraph in doc.paragraphs if paragraph.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells if cell.text.strip()]
            if cells:
                parts.append(" | ".join(cells))
    return "\n".join(parts)


def _extract_xlsx(file_path: str) -> str:
    import openpyxl

    workbook = openpyxl.load_workbook(file_path, data_only=True, read_only=True)
    parts: list[str] = []
    try:
        for sheet in workbook.worksheets:
            for row in sheet.iter_rows(values_only=True):
                values = [str(cell) for cell in row if cell is not None]
                if values:
                    parts.append(", ".join(values))
    finally:
        workbook.close()
    return "\n".join(parts)


def _extract_txt(file_path: str) -> str:
    with open(file_path, "r", encoding="utf-8") as file:
        return file.read()


def extract_and_chunk(file_path: str, filename: str, chunk_size: int, chunk_overlap: int) -> list[str]:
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

    return chunk_text(text, chunk_size, chunk_overlap)
