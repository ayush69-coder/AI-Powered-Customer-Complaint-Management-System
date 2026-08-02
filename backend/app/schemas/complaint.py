"""Pydantic schemas for complaint data validation and serialization."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator


class ComplaintFileBase(BaseModel):
    """Base schema for complaint files."""
    filename: str
    file_type: str


class ComplaintFileResponse(ComplaintFileBase):
    """Response schema for complaint files."""
    id: int
    complaint_id: int
    filepath: str
    file_size: Optional[int] = None
    uploaded_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ComplaintBase(BaseModel):
    """Base schema for complaint data."""
    customer_name: str = Field(..., min_length=1, max_length=255)
    product_name: str = Field(..., min_length=1, max_length=255)
    batch_number: str = Field(..., min_length=1, max_length=100)
    manufacturing_date: Optional[date] = None
    complaint_date: Optional[date] = None
    description: str = Field(..., min_length=10)


class ComplaintCreate(ComplaintBase):
    """Schema for creating a new complaint."""
    category: Optional[str] = "Other"
    severity: Optional[str] = "Medium"
    summary: Optional[str] = None
    ai_risk: Optional[str] = None
    capa: Optional[str] = None
    status: Optional[str] = "Open"
    completeness_score: Optional[float] = 0.0
    is_duplicate: Optional[str] = "No"
    duplicate_of_id: Optional[int] = None


class ComplaintUpdate(BaseModel):
    """Schema for updating an existing complaint."""
    customer_name: Optional[str] = None
    product_name: Optional[str] = None
    batch_number: Optional[str] = None
    manufacturing_date: Optional[date] = None
    complaint_date: Optional[date] = None
    category: Optional[str] = None
    severity: Optional[str] = None
    description: Optional[str] = None
    summary: Optional[str] = None
    ai_risk: Optional[str] = None
    capa: Optional[str] = None
    status: Optional[str] = None

    @field_validator("status")
    @classmethod
    def validate_status(cls, v):
        allowed = ["Open", "In Review", "Investigating", "CAPA Initiated", "Closed", "Rejected"]
        if v and v not in allowed:
            raise ValueError(f"Status must be one of: {', '.join(allowed)}")
        return v


class ComplaintResponse(ComplaintBase):
    """Response schema for complaint data."""
    id: int
    category: str
    severity: str
    summary: Optional[str] = None
    ai_risk: Optional[str] = None
    capa: Optional[str] = None
    status: str
    completeness_score: Optional[float] = None
    is_duplicate: Optional[str] = None
    duplicate_of_id: Optional[int] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None
    files: List[ComplaintFileResponse] = []

    model_config = {"from_attributes": True}


class ComplaintListResponse(BaseModel):
    """Schema for paginated complaint list."""
    total: int
    page: int
    page_size: int
    total_pages: int
    complaints: List[ComplaintResponse]


class AIExtractedData(BaseModel):
    """Schema for AI-extracted complaint data."""
    customer_name: str = ""
    product_name: str = ""
    batch_number: str = ""
    manufacturing_date: Optional[str] = None
    complaint_date: Optional[str] = None
    category: str = "Other"
    severity: str = "Medium"
    description: str = ""
    summary: str = ""
    ai_risk: str = "Unassessed"
    capa: str = ""
    completeness_score: float = 0.0
    is_duplicate: str = "No"
    duplicate_of_id: Optional[int] = None
    confidence_score: float = 0.0


class DashboardStats(BaseModel):
    """Schema for dashboard statistics."""
    total_complaints: int
    open_complaints: int
    high_risk_complaints: int
    closed_complaints: int
    category_distribution: dict
    risk_distribution: dict
    monthly_complaints: dict
    status_distribution: dict
