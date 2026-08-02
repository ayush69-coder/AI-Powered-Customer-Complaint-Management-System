"""AI prompt templates for complaint processing.

All prompts are designed to return structured JSON responses
from the Groq LLM (gemma2-9b-it model).
"""

EXTRACTION_PROMPT = """You are an AI assistant for a pharmaceutical Quality Management System.
Extract structured complaint information from the following text.

Text:
{text}

Return a JSON object with these exact fields:
- customer_name: Name of the customer/complainant
- product_name: Name of the pharmaceutical product
- batch_number: Batch/lot number of the product
- manufacturing_date: Manufacturing date (YYYY-MM-DD format, or null if not found)
- complaint_date: Date of complaint (YYYY-MM-DD format, or null if not found)
- category: One of ["Quality", "Safety", "Packaging", "Labeling", "Contamination", "Efficacy", "Adverse Reaction", "Other"]
- severity: One of ["Critical", "High", "Medium", "Low"]
- description: Detailed description of the complaint
- summary: Brief one-line summary
- ai_risk: Risk level - one of ["Critical", "High", "Medium", "Low"]
- capa: Recommended corrective/preventive actions (empty string if unknown)
- completeness_score: Number between 0 and 100 indicating how complete the complaint data is
- is_duplicate: "Yes" or "No"
- confidence_score: Number between 0 and 1 for extraction confidence

Return ONLY valid JSON, no markdown, no explanation.
"""

SUMMARY_PROMPT = """You are a pharmaceutical QMS AI assistant. Generate a concise summary of the following complaint.

Text:
{text}

Return a JSON object:
{{
    "summary": "A 2-3 sentence professional summary of the complaint",
    "key_issues": ["List", "of", "key", "issues"],
    "product_affected": "Product name if identifiable",
    "batch_affected": "Batch number if identifiable"
}}

Return ONLY valid JSON, no markdown.
"""

RISK_PROMPT = """You are a pharmaceutical risk assessment AI. Analyze this complaint for risk.

Text:
{text}

Evaluate based on:
- Potential patient safety impact
- Product quality impact
- Regulatory compliance risk
- Business impact
- Probability of recurrence

Return a JSON object:
{{
    "risk": "One of: Critical, High, Medium, Low",
    "score": "Number 1-10 (10 = highest risk)",
    "reason": "Detailed explanation of risk classification",
    "impact_areas": ["Patient Safety", "Quality", "Regulatory", "Business"],
    "urgency": "Immediate Action Required" or "Action Required Within 24 Hours" or "Action Required Within 7 Days" or "Monitor"
}}

Return ONLY valid JSON.
"""

CAPA_PROMPT = """You are a pharmaceutical CAPA (Corrective and Preventive Action) AI specialist.
Recommend CAPA actions for this complaint.

Complaint Details:
{text}

Return a JSON object:
{{
    "capa": "Detailed CAPA recommendation with corrective actions and preventive measures",
    "root_cause_hypothesis": "Possible root cause hypothesis",
    "corrective_actions": ["List", "of", "immediate", "corrective", "actions"],
    "preventive_actions": ["List", "of", "long-term", "preventive", "actions"],
    "verification_method": "How to verify CAPA effectiveness",
    "timeline": "Suggested timeline for CAPA implementation"
}}

Return ONLY valid JSON.
"""

COMPLETENESS_PROMPT = """You are a pharmaceutical QMS completeness checker.
Evaluate the completeness of this complaint.

Complaint Text:
{text}

Required fields for complete complaint:
1. Customer Name
2. Product Name
3. Batch Number
4. Complaint Description
5. Complaint Date
6. Manufacturing Date

Return a JSON object:
{{
    "complete": true or false,
    "score": "Number 0-100",
    "missing_fields": ["List of missing required fields"],
    "present_fields": ["List of present fields"],
    "recommendations": ["Suggestions to improve completeness"]
}}

Return ONLY valid JSON.
"""

DUPLICATE_PROMPT = """You are a pharmaceutical QMS duplicate detection AI.
Check if this new complaint matches any existing complaints.

New Complaint:
{text}

Existing Complaints:
{existing_complaints}

Return a JSON object:
{{
    "is_duplicate": true or false,
    "matched_complaint_id": "ID of matching complaint if duplicate, or null",
    "confidence": "Match confidence 0.0 to 1.0",
    "reason": "Explanation of why it is or isn't a duplicate",
    "similarity_score": "Similarity score 0-100",
    "matching_fields": ["Fields that match between complaints"]
}}

Return ONLY valid JSON.
"""
