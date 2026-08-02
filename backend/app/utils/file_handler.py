"""File handling utilities for uploads, validation, and text extraction."""

import os
import uuid
import logging
from pathlib import Path
from typing import Optional
from fastapi import UploadFile, HTTPException, status
from app.config import settings

logger = logging.getLogger(__name__)

ALLOWED_CONTENT_TYPES = {
    "application/pdf": "pdf",
    "image/jpeg": "image",
    "image/png": "image",
    "image/tiff": "image",
    "image/bmp": "image",
    "text/plain": "email",
    "message/rfc822": "email",
}

MAX_FILE_SIZE = settings.MAX_UPLOAD_SIZE


def validate_file(file: UploadFile) -> str:
    """Validate uploaded file type and size."""
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file type: {file.content_type}. "
                   f"Allowed: PDF, JPEG, PNG, TIFF, BMP, TXT",
        )

    file.file.seek(0, 2)  # Seek to end
    file_size = file.file.tell()
    file.file.seek(0)  # Reset to beginning

    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum size is {MAX_FILE_SIZE // (1024*1024)}MB",
        )

    return ALLOWED_CONTENT_TYPES[file.content_type]


def save_upload_file(file: UploadFile) -> str:
    """Save uploaded file to disk and return the filepath."""
    upload_dir = Path(settings.UPLOAD_DIR)
    upload_dir.mkdir(parents=True, exist_ok=True)

    file_ext = Path(file.filename).suffix if file.filename else ".bin"
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    file_path = upload_dir / unique_filename

    try:
        content = file.file.read()
        with open(file_path, "wb") as f:
            f.write(content)
        logger.info(f"File saved: {file_path}")
        return str(file_path)
    except Exception as e:
        logger.error(f"Failed to save file: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}",
        )


def delete_file(filepath: str) -> bool:
    """Delete a file from disk."""
    try:
        path = Path(filepath)
        if path.exists():
            path.unlink()
            logger.info(f"File deleted: {filepath}")
            return True
        return False
    except Exception as e:
        logger.error(f"Failed to delete file {filepath}: {e}")
        return False
