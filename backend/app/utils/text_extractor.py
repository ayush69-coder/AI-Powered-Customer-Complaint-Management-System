"""Text extraction from PDF, images, and email files."""

import logging
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


def extract_text_from_pdf(filepath: str) -> str:
    """Extract text from a PDF file."""
    try:
        from pypdf import PdfReader
        reader = PdfReader(filepath)
        text = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text.append(page_text)
        result = "\n".join(text)
        logger.info(f"Extracted {len(result)} characters from PDF: {filepath}")
        return result
    except ImportError:
        logger.error("pypdf not installed. Install with: pip install pypdf")
        return ""
    except Exception as e:
        logger.error(f"Failed to extract text from PDF {filepath}: {e}")
        return ""


def extract_text_from_image(filepath: str) -> str:
    """Extract text from an image using OCR."""
    try:
        from PIL import Image
        import pytesseract
        image = Image.open(filepath)
        text = pytesseract.image_to_string(image)
        logger.info(f"Extracted {len(text)} characters from image: {filepath}")
        return text
    except ImportError:
        logger.error("Pillow or pytesseract not installed.")
        return ""
    except Exception as e:
        logger.error(f"Failed to extract text from image {filepath}: {e}")
        return ""


def extract_text_from_email(filepath: str) -> str:
    """Extract text from an email/text file."""
    try:
        with open(filepath, "r", encoding="utf-8", errors="replace") as f:
            text = f.read()
        logger.info(f"Extracted {len(text)} characters from email: {filepath}")
        return text
    except Exception as e:
        logger.error(f"Failed to extract text from email {filepath}: {e}")
        return ""


def extract_text(filepath: str, file_type: str) -> str:
    """Extract text based on file type."""
    if file_type == "pdf":
        return extract_text_from_pdf(filepath)
    elif file_type == "image":
        return extract_text_from_image(filepath)
    elif file_type == "email":
        return extract_text_from_email(filepath)
    else:
        logger.warning(f"Unknown file type: {file_type}")
        return ""
