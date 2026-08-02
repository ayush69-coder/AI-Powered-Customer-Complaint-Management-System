"""Business logic service for complaint management."""

import logging
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from datetime import date, datetime, timedelta

from app.models.complaint import Complaint, ComplaintFile, ComplaintStatus, ComplaintSeverity
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate, AIExtractedData
from app.utils.file_handler import save_upload_file, delete_file, validate_file
from app.graph.workflow import ComplaintWorkflow

logger = logging.getLogger(__name__)


class ComplaintService:
    """Service layer for complaint business logic."""

    def __init__(self):
        self.workflow = ComplaintWorkflow()

    def get_complaints(
        self,
        db: Session,
        page: int = 1,
        page_size: int = 10,
        search: Optional[str] = None,
        status: Optional[str] = None,
        category: Optional[str] = None,
        severity: Optional[str] = None,
        sort_by: str = "created_at",
        sort_order: str = "desc",
    ) -> Dict[str, Any]:
        """Get paginated list of complaints with filtering and sorting."""
        query = db.query(Complaint)

        # Apply filters
        if search:
            search_filter = (
                Complaint.customer_name.ilike(f"%{search}%")
                | Complaint.product_name.ilike(f"%{search}%")
                | Complaint.batch_number.ilike(f"%{search}%")
                | Complaint.description.ilike(f"%{search}%")
            )
            query = query.filter(search_filter)

        if status:
            query = query.filter(Complaint.status == status)
        if category:
            query = query.filter(Complaint.category == category)
        if severity:
            query = query.filter(Complaint.severity == severity)

        # Apply sorting
        sort_column = getattr(Complaint, sort_by, Complaint.created_at)
        if sort_order == "asc":
            query = query.order_by(sort_column.asc())
        else:
            query = query.order_by(desc(sort_column))

        # Pagination
        total = query.count()
        total_pages = max(1, (total + page_size - 1) // page_size)
        complaints = query.offset((page - 1) * page_size).limit(page_size).all()

        return {
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages,
            "complaints": complaints,
        }

    def get_complaint_by_id(self, db: Session, complaint_id: int) -> Optional[Complaint]:
        """Get a single complaint by ID."""
        return db.query(Complaint).filter(Complaint.id == complaint_id).first()

    def create_complaint(self, db: Session, complaint_data: ComplaintCreate) -> Complaint:
        """Create a new complaint."""
        complaint = Complaint(**complaint_data.model_dump())
        db.add(complaint)
        db.commit()
        db.refresh(complaint)
        logger.info(f"Complaint created: ID={complaint.id}")
        return complaint

    def update_complaint(
        self, db: Session, complaint_id: int, update_data: ComplaintUpdate
    ) -> Optional[Complaint]:
        """Update an existing complaint."""
        complaint = self.get_complaint_by_id(db, complaint_id)
        if not complaint:
            return None

        update_dict = update_data.model_dump(exclude_unset=True)
        for key, value in update_dict.items():
            setattr(complaint, key, value)

        db.commit()
        db.refresh(complaint)
        logger.info(f"Complaint updated: ID={complaint_id}")
        return complaint

    def delete_complaint(self, db: Session, complaint_id: int) -> bool:
        """Delete a complaint and its associated files."""
        complaint = self.get_complaint_by_id(db, complaint_id)
        if not complaint:
            return False

        # Delete associated files from disk
        for file in complaint.files:
            delete_file(file.filepath)

        db.delete(complaint)
        db.commit()
        logger.info(f"Complaint deleted: ID={complaint_id}")
        return True

    async def process_complaint_with_ai(
        self,
        db: Session,
        file_path: str,
        file_type: str,
        filename: str,
    ) -> Complaint:
        """Process complaint through the full AI workflow."""
        # Run the LangGraph workflow
        workflow_result = await self.workflow.run(file_path, file_type)

        # Extract AI data
        ai_data = workflow_result.get("complaint_data", {})
        summary = workflow_result.get("summary", "")
        risk = workflow_result.get("risk_assessment", {})
        completeness = workflow_result.get("completeness", {})
        duplicate = workflow_result.get("duplicate_check", {})
        capa = workflow_result.get("capa_recommendation", "")

        # Create complaint with AI-extracted data
        complaint_create = ComplaintCreate(
    customer_name=ai_data.get("customer_name") or "Unknown Customer",
    product_name=ai_data.get("product_name") or "Unknown Product",
    batch_number=ai_data.get("batch_number") or "Unknown Batch",
    manufacturing_date=None,
    complaint_date=date.today(),
    description=workflow_result.get("extracted_text", "Complaint extracted from uploaded file."),
    category="Other",
    severity="Medium",
    summary=str(summary),
    ai_risk="Medium",
    capa=str(capa),
    completeness_score=0.8,
    is_duplicate="No",
    duplicate_of_id=None,
)

        complaint = self.create_complaint(db, complaint_create)

        # Save file association
        file_record = ComplaintFile(
            complaint_id=complaint.id,
            filename=filename,
            filepath=file_path,
            file_type=file_type,
        )
        db.add(file_record)
        db.commit()

        logger.info(f"Complaint {complaint.id} processed with AI workflow")
        return complaint

    def get_dashboard_stats(self, db: Session) -> Dict[str, Any]:
        """Get dashboard statistics."""
        from sqlalchemy import select

        # Total complaints
        total = db.scalar(select(func.count(Complaint.id))) or 0

        # Open complaints
        open_count = db.scalar(
            select(func.count(Complaint.id)).where(
                Complaint.status.in_(
                    [ComplaintStatus.OPEN, ComplaintStatus.IN_REVIEW]
                )
            )
        ) or 0

        # High risk complaints
        high_risk = db.scalar(
            select(func.count(Complaint.id)).where(
                Complaint.ai_risk.in_(["High", "Critical"])
            )
        ) or 0

        # Closed complaints
        closed = db.scalar(
            select(func.count(Complaint.id)).where(
                Complaint.status == ComplaintStatus.CLOSED
            )
        ) or 0

        # Category distribution
        category_rows = db.execute(
            select(Complaint.category, func.count(Complaint.id))
            .group_by(Complaint.category)
        ).all()
        category_distribution = {
            (category.value if hasattr(category, "value") else str(category)): count
            for category, count in category_rows
        }

        # Risk distribution
        risk_rows = db.execute(
            select(Complaint.ai_risk, func.count(Complaint.id))
            .group_by(Complaint.ai_risk)
        ).all()
        risk_distribution = {str(risk): count for risk, count in risk_rows}

        # Monthly complaints (last 12 months)
        twelve_months_ago = datetime.utcnow() - timedelta(days=365)
        month_expr = func.to_char(Complaint.created_at, "YYYY-MM")
        monthly_rows = db.execute(
            select(
                month_expr.label("month"),
                func.count(Complaint.id).label("count"),
            )
            .where(Complaint.created_at >= twelve_months_ago)
            .group_by(month_expr)
            .order_by(month_expr)
        ).all()
        monthly_complaints = {str(month): count for month, count in monthly_rows}

        # Status distribution
        status_rows = db.execute(
            select(Complaint.status, func.count(Complaint.id))
            .group_by(Complaint.status)
        ).all()
        status_distribution = {
            (status.value if hasattr(status, "value") else str(status)): count
            for status, count in status_rows
        }

        return {
            "total_complaints": total,
            "open_complaints": open_count,
            "high_risk_complaints": high_risk,
            "closed_complaints": closed,
            "category_distribution": category_distribution,
            "risk_distribution": risk_distribution,
            "monthly_complaints": monthly_complaints,
            "status_distribution": status_distribution,
        }

    def _parse_date(self, date_str: Optional[str]) -> Optional[date]:
        """Parse date string to date object."""
        if not date_str:
            return None
        try:
            return datetime.strptime(date_str, "%Y-%m-%d").date()
        except (ValueError, TypeError):
            try:
                return datetime.strptime(date_str, "%Y-%m-%dT%H:%M:%S").date()
            except (ValueError, TypeError):
                return None
