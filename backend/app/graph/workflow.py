"""LangGraph workflow for AI-powered complaint processing.

Workflow:
START -> Document Upload -> Extract Text -> Complaint Extraction ->
Summary -> Risk Assessment -> Completeness Check -> Duplicate Check ->
CAPA Recommendation -> Save Complaint -> END
"""

import logging
from typing import Dict, Any, TypedDict, Optional, List
from datetime import date, datetime

from langgraph.graph import StateGraph, END

from app.ai.services import AIComplaintService
from app.schemas.complaint import AIExtractedData

logger = logging.getLogger(__name__)


class GraphState(TypedDict):
    """State schema for the LangGraph workflow."""
    file_path: Optional[str]
    file_type: Optional[str]
    extracted_text: Optional[str]
    complaint_data: Optional[Dict[str, Any]]
    summary: Optional[str]
    risk_assessment: Optional[Dict[str, Any]]
    completeness: Optional[Dict[str, Any]]
    duplicate_check: Optional[Dict[str, Any]]
    capa_recommendation: Optional[str]
    saved_complaint_id: Optional[int]
    error: Optional[str]
    status: str


class ComplaintWorkflow:
    """LangGraph workflow for processing pharmaceutical complaints."""

    def __init__(self):
        self.ai_service = AIComplaintService()
        self.workflow = self._build_workflow()

    def _build_workflow(self):
        """Build the LangGraph workflow graph."""
        workflow = StateGraph(GraphState)

        # Add nodes
        workflow.add_node("extract_text_node", self.extract_text_node)
        workflow.add_node("complaint_extraction_node", self.complaint_extraction_node)
        workflow.add_node("summary_node", self.summary_node)
        workflow.add_node("risk_assessment_node", self.risk_assessment_node)
        workflow.add_node("completeness_check_node", self.completeness_check_node)
        workflow.add_node("duplicate_check_node", self.duplicate_check_node)
        workflow.add_node("capa_recommendation_node", self.capa_recommendation_node)

        # Set entry point
        workflow.set_entry_point("extract_text_node")

        # Define edges
        workflow.add_edge("extract_text_node", "complaint_extraction_node")
        workflow.add_edge("complaint_extraction_node", "summary_node")
        workflow.add_edge("summary_node", "risk_assessment_node")
        workflow.add_edge("risk_assessment_node", "completeness_check_node")
        workflow.add_edge("completeness_check_node", "duplicate_check_node")
        workflow.add_edge("duplicate_check_node", "capa_recommendation_node")
        workflow.add_edge("capa_recommendation_node", END)

        return workflow.compile()

    async def extract_text_node(self, state: GraphState) -> GraphState:
        """Node 1: Extract text from uploaded file."""
        try:
            from app.utils.text_extractor import extract_text

            if not state.get("file_path"):
                state["error"] = "No file path provided"
                state["status"] = "failed"
                return state

            text = extract_text(state["file_path"], state["file_type"])
            if not text:
                state["error"] = "No text could be extracted from the file"
                state["status"] = "failed"
                return state

            state["extracted_text"] = text
            state["status"] = "text_extracted"
            logger.info(f"Text extracted: {len(text)} characters")
        except Exception as e:
            logger.error(f"Text extraction node failed: {e}")
            state["error"] = str(e)
            state["status"] = "failed"
        return state

    async def complaint_extraction_node(self, state: GraphState) -> GraphState:
        """Node 2: Extract structured complaint data from text."""
        try:
            if not state.get("extracted_text"):
                state["error"] = "No extracted text available"
                return state

            extracted = await self.ai_service.extract_complaint_data(state["extracted_text"])
            state["complaint_data"] = extracted.model_dump()
            state["status"] = "complaint_extracted"
            logger.info("Complaint data extracted successfully")
        except Exception as e:
            logger.error(f"Complaint extraction node failed: {e}")
            state["error"] = str(e)
        return state

    async def summary_node(self, state: GraphState) -> GraphState:
        """Node 3: Generate complaint summary."""
        try:
            text = state.get("extracted_text", "")
            summary = await self.ai_service.generate_summary(text)
            state["summary"] = summary
            state["status"] = "summary_generated"
            logger.info("Summary generated successfully")
        except Exception as e:
            logger.error(f"Summary node failed: {e}")
            state["error"] = str(e)
        return state

    async def risk_assessment_node(self, state: GraphState) -> GraphState:
        """Node 4: Assess complaint risk."""
        try:
            text = state.get("extracted_text", "")
            risk = await self.ai_service.assess_risk(text)
            state["risk_assessment"] = risk
            state["status"] = "risk_assessed"
            logger.info(f"Risk assessment: {risk}")
        except Exception as e:
            logger.error(f"Risk assessment node failed: {e}")
            state["error"] = str(e)
        return state

    async def completeness_check_node(self, state: GraphState) -> GraphState:
        """Node 5: Check complaint completeness."""
        try:
            text = state.get("extracted_text", "")
            completeness = await self.ai_service.check_completeness(text)
            state["completeness"] = completeness
            state["status"] = "completeness_checked"
            logger.info(f"Completeness: {completeness}")
        except Exception as e:
            logger.error(f"Completeness check node failed: {e}")
            state["error"] = str(e)
        return state

    async def duplicate_check_node(self, state: GraphState) -> GraphState:
        """Node 6: Check for duplicate complaints."""
        try:
            from app.database import SessionLocal
            from app.models.complaint import Complaint

            db = SessionLocal()
            try:
                existing = db.query(Complaint).order_by(Complaint.created_at.desc()).limit(20).all()
                text = state.get("extracted_text", "")
                duplicate_result = await self.ai_service.detect_duplicate(text, existing)
                state["duplicate_check"] = duplicate_result
                state["status"] = "duplicate_checked"
                logger.info(f"Duplicate check: {duplicate_result}")
            finally:
                db.close()
        except Exception as e:
            logger.error(f"Duplicate check node failed: {e}")
            state["error"] = str(e)
        return state

    async def capa_recommendation_node(self, state: GraphState) -> GraphState:
        """Node 7: Recommend CAPA actions."""
        try:
            text = state.get("extracted_text", "")
            capa = await self.ai_service.recommend_capa(text)
            state["capa_recommendation"] = capa
            state["status"] = "capa_recommended"
            logger.info("CAPA recommendation generated")
        except Exception as e:
            logger.error(f"CAPA node failed: {e}")
            state["error"] = str(e)
        return state

    async def run(self, file_path: str, file_type: str) -> Dict[str, Any]:
        """Run the complete workflow for a complaint."""
        initial_state: GraphState = {
            "file_path": file_path,
            "file_type": file_type,
            "extracted_text": None,
            "complaint_data": None,
            "summary": None,
            "risk_assessment": None,
            "completeness": None,
            "duplicate_check": None,
            "capa_recommendation": None,
            "saved_complaint_id": None,
            "error": None,
            "status": "started",
        }

        try:
            final_state = await self.workflow.ainvoke(initial_state)
            return final_state
        except Exception as e:
            logger.error(f"Workflow execution failed: {e}")
            return {**initial_state, "error": str(e), "status": "failed"}
