"""Complaint management API routes."""

import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.complaint import (
    ComplaintCreate, ComplaintUpdate, ComplaintResponse,
    ComplaintListResponse, AIExtractedData, DashboardStats,
)
from app.services.complaint_service import ComplaintService
from app.utils.file_handler import validate_file, save_upload_file
from app.utils.security import get_current_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api", tags=["Complaints"])
complaint_service = ComplaintService()


@router.get("/complaints", response_model=ComplaintListResponse)
async def list_complaints(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    status: Optional[str] = None,
    category: Optional[str] = None,
    severity: Optional[str] = None,
    sort_by: str = Query("created_at", regex="^(created_at|customer_name|product_name|severity|status)$"),
    sort_order: str = Query("desc", regex="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get paginated list of complaints with filtering and sorting."""
    result = complaint_service.get_complaints(
        db, page, page_size, search, status, category, severity, sort_by, sort_order
    )
    return result


@router.get("/complaint/{complaint_id}", response_model=ComplaintResponse)
async def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get a single complaint by ID."""
    complaint = complaint_service.get_complaint_by_id(db, complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


@router.post("/complaint", response_model=ComplaintResponse, status_code=status.HTTP_201_CREATED)
async def create_complaint(
    complaint_data: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Create a new complaint manually."""
    complaint = complaint_service.create_complaint(db, complaint_data)
    return complaint


@router.put("/complaint/{complaint_id}", response_model=ComplaintResponse)
async def update_complaint(
    complaint_id: int,
    update_data: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Update an existing complaint."""
    complaint = complaint_service.update_complaint(db, complaint_id, update_data)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


@router.delete("/complaint/{complaint_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Delete a complaint."""
    deleted = complaint_service.delete_complaint(db, complaint_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return None


@router.post("/upload", response_model=dict)
async def upload_file(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Upload a complaint file (PDF, Image, or Email)."""
    file_type = validate_file(file)
    file_path = save_upload_file(file)
    return {
        "message": "File uploaded successfully",
        "filename": file.filename,
        "filepath": file_path,
        "file_type": file_type,
    }


@router.post("/extract", response_model=dict)
async def extract_complaint(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Upload file, extract text, and process through AI workflow."""
    file_type = validate_file(file)
    file_path = save_upload_file(file)

    complaint = await complaint_service.process_complaint_with_ai(
        db, file_path, file_type, file.filename
    )

    return {
        "message": "Complaint processed successfully",
        "complaint_id": complaint.id,
        "complaint": ComplaintResponse.model_validate(complaint).model_dump(),
    }


@router.post("/summary", response_model=dict)
async def generate_summary(
    text: str = Form(...),
    current_user: dict = Depends(get_current_user),
):
    """Generate AI summary for complaint text."""
    from app.ai.services import AIComplaintService
    ai_service = AIComplaintService()
    summary = await ai_service.generate_summary(text)
    return {"summary": summary}


@router.post("/risk", response_model=dict)
async def assess_risk(
    text: str = Form(...),
    current_user: dict = Depends(get_current_user),
):
    """Assess risk for complaint text."""
    from app.ai.services import AIComplaintService
    ai_service = AIComplaintService()
    risk = await ai_service.assess_risk(text)
    return risk


@router.post("/duplicate", response_model=dict)
async def check_duplicate(
    text: str = Form(...),
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Check for duplicate complaints."""
    from app.ai.services import AIComplaintService
    from app.models.complaint import Complaint

    ai_service = AIComplaintService()
    existing = db.query(Complaint).order_by(Complaint.created_at.desc()).limit(20).all()
    result = await ai_service.detect_duplicate(text, existing)
    return result


@router.post("/capa", response_model=dict)
async def recommend_capa(
    text: str = Form(...),
    current_user: dict = Depends(get_current_user),
):
    """Get CAPA recommendations for complaint text."""
    from app.ai.services import AIComplaintService
    ai_service = AIComplaintService()
    capa = await ai_service.recommend_capa(text)
    return {"capa": capa}


@router.get("/dashboard/stats", response_model=DashboardStats)
async def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: dict = Depends(get_current_user),
):
    """Get dashboard statistics."""
    stats = complaint_service.get_dashboard_stats(db)
    return stats
