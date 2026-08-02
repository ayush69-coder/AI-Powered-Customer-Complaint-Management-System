"""Complaint and ComplaintFiles database models."""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, Date,
    Enum, ForeignKey, Float
)
from sqlalchemy.orm import relationship
from app.database import Base
import enum


class ComplaintStatus(str, enum.Enum):
    """Enum for complaint status values."""
    OPEN = "Open"
    IN_REVIEW = "In Review"
    INVESTIGATING = "Investigating"
    CAPA_INITIATED = "CAPA Initiated"
    CLOSED = "Closed"
    REJECTED = "Rejected"


class ComplaintSeverity(str, enum.Enum):
    """Enum for complaint severity levels."""
    CRITICAL = "Critical"
    HIGH = "High"
    MEDIUM = "Medium"
    LOW = "Low"


class ComplaintCategory(str, enum.Enum):
    """Enum for complaint categories."""
    QUALITY = "Quality"
    SAFETY = "Safety"
    PACKAGING = "Packaging"
    LABELING = "Labeling"
    CONTAMINATION = "Contamination"
    EFFICACY = "Efficacy"
    ADVERSE_REACTION = "Adverse Reaction"
    OTHER = "Other"


class Complaint(Base):
    """Main complaint table for pharmaceutical customer complaints."""
    __tablename__ = "complaints"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(255), nullable=False, index=True)
    product_name = Column(String(255), nullable=False, index=True)
    batch_number = Column(String(100), nullable=False, index=True)
    manufacturing_date = Column(Date, nullable=True)
    complaint_date = Column(Date, nullable=False, default=datetime.utcnow)
    category = Column(
        Enum(ComplaintCategory),
        nullable=False,
        default=ComplaintCategory.OTHER
    )
    severity = Column(
        Enum(ComplaintSeverity),
        nullable=False,
        default=ComplaintSeverity.MEDIUM
    )
    description = Column(Text, nullable=False)
    summary = Column(Text, nullable=True)
    ai_risk = Column(String(50), nullable=True)
    capa = Column(Text, nullable=True)
    status = Column(
        Enum(ComplaintStatus),
        nullable=False,
        default=ComplaintStatus.OPEN
    )
    completeness_score = Column(Float, nullable=True, default=0.0)
    is_duplicate = Column(String(10), nullable=True, default="No")
    duplicate_of_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationship
    files = relationship("ComplaintFile", back_populates="complaint", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Complaint(id={self.id}, product={self.product_name}, batch={self.batch_number})>"


class ComplaintFile(Base):
    """Files associated with a complaint."""
    __tablename__ = "complaint_files"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=False)  # pdf, image, email
    file_size = Column(Integer, nullable=True)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Relationship
    complaint = relationship("Complaint", back_populates="files")

    def __repr__(self):
        return f"<ComplaintFile(id={self.id}, filename={self.filename})>"
