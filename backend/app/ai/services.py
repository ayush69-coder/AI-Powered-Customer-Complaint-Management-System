"""AI services for complaint processing."""

import json
import logging
from typing import Optional, Dict, Any
from datetime import datetime
from app.ai.llm import get_llm
from app.schemas.complaint import AIExtractedData
from app.prompts.prompts import (
    EXTRACTION_PROMPT,
    SUMMARY_PROMPT,
    RISK_PROMPT,
    CAPA_PROMPT,
    COMPLETENESS_PROMPT,
    DUPLICATE_PROMPT,
)

logger = logging.getLogger(__name__)


class AIComplaintService:
    """Service for AI-powered complaint processing."""

    def __init__(self):
        self.llm = get_llm()

    async def extract_complaint_data(self, text: str) -> AIExtractedData:
        """Extract complaint details from text using AI."""
        try:
            if not self.llm:
                return self._get_mock_extraction(text)

            prompt = EXTRACTION_PROMPT.format(text=text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return AIExtractedData(**result.get("complaint_data", {}))
        except Exception as e:
            logger.error(f"Extraction failed: {e}")
            return self._get_mock_extraction(text)

    async def generate_summary(self, text: str) -> str:
        """Generate complaint summary using AI."""
        try:
            if not self.llm:
                return "AI summary unavailable. Configure GROQ_API_KEY."

            prompt = SUMMARY_PROMPT.format(text=text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return result.get("summary", "Summary generation failed.")
        except Exception as e:
                import traceback
                traceback.print_exc()
                logger.error(f"Summary generation failed: {e}")
                return f"Summary generation failed: {str(e)}"

    async def assess_risk(self, text: str) -> Dict[str, Any]:
        """Assess complaint risk using AI."""
        try:
            if not self.llm:
                return {"risk": "Unassessed", "reason": "AI not configured"}

            prompt = RISK_PROMPT.format(text=text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return {
                "risk": result.get("risk", "Medium"),
                "reason": result.get("reason", ""),
                "score": result.get("score", 5),
            }
        except Exception as e:
            import traceback
            traceback.print_exc()
            logger.error(f"Risk assessment failed: {e}")
        return {
            "risk": "Medium",
            "reason": str(e),
            "score": 5,
        }
    async def recommend_capa(self, text: str) -> str:
        """Recommend CAPA actions using AI."""
        try:
            if not self.llm:
                return "CAPA recommendation unavailable. Configure GROQ_API_KEY."

            prompt = CAPA_PROMPT.format(text=text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return result.get("capa", "CAPA recommendation failed.")
        except Exception as e:
            import traceback
            traceback.print_exc()
            logger.error(f"CAPA recommendation failed: {e}")
            return f"CAPA recommendation failed: {str(e)}"

    async def check_completeness(self, text: str) -> Dict[str, Any]:
        """Check complaint completeness using AI."""
        try:
            if not self.llm:
                return {"complete": False, "score": 0, "missing_fields": []}

            prompt = COMPLETENESS_PROMPT.format(text=text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return {
                "complete": result.get("complete", False),
                "score": result.get("score", 0),
                "missing_fields": result.get("missing_fields", []),
            }
        except Exception as e:
            logger.error(f"Completeness check failed: {e}")
            return {"complete": False, "score": 0, "missing_fields": []}

    async def detect_duplicate(self, text: str, existing_complaints: list) -> Dict[str, Any]:
        """Detect duplicate complaints using AI."""
        try:
            if not self.llm:
                return {"is_duplicate": False, "matches": []}

            existing_text = self._format_existing_complaints(existing_complaints)
            prompt = DUPLICATE_PROMPT.format(text=text, existing_complaints=existing_text)
            response = await self.llm.ainvoke(prompt)
            result = self._parse_json_response(response.content)
            return {
                "is_duplicate": result.get("is_duplicate", False),
                "matched_complaint_id": result.get("matched_complaint_id"),
                "confidence": result.get("confidence", 0),
                "reason": result.get("reason", ""),
            }
        except Exception as e:
            logger.error(f"Duplicate detection failed: {e}")
            return {"is_duplicate": False, "matches": []}

    def _parse_json_response(self, content: str) -> Dict[str, Any]:
        """Parse JSON from LLM response, handling markdown code blocks."""
        try:
            # Try direct JSON parse
            if content.strip().startswith("{"):
                return json.loads(content)

            # Try extracting from markdown code blocks
            if "```json" in content:
                json_str = content.split("```json")[1].split("```")[0].strip()
                return json.loads(json_str)
            if "```" in content:
                json_str = content.split("```")[1].split("```")[0].strip()
                return json.loads(json_str)

            return json.loads(content)
        except (json.JSONDecodeError, IndexError) as e:
            logger.error(f"Failed to parse JSON response: {e}")
            return {}

    def _get_mock_extraction(self, text: str) -> AIExtractedData:
        """Return mock extraction when AI is unavailable."""
        return AIExtractedData(
            customer_name="[AI Unavailable]",
            product_name="[AI Unavailable]",
            batch_number="[AI Unavailable]",
            description=text[:500] if text else "No text provided",
            summary="AI features require GROQ_API_KEY configuration.",
            category="Other",
            severity="Medium",
            ai_risk="Unassessed",
            completeness_score=0.0,
        )

    def _format_existing_complaints(self, complaints: list) -> str:
        """Format existing complaints for duplicate detection."""
        formatted = []
        for c in complaints[:20]:  # Limit to 20 recent complaints
            formatted.append(
                f"ID: {c.id}, Customer: {c.customer_name}, "
                f"Product: {c.product_name}, Batch: {c.batch_number}, "
                f"Description: {c.description[:200]}"
            )
        return "\n".join(formatted)
