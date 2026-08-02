"""LLM configuration and client setup using LangChain with Groq."""

import logging
from typing import Optional
from langchain_groq import ChatGroq
from langchain_core.language_models.chat_models import BaseChatModel
from app.config import settings

logger = logging.getLogger(__name__)


import logging
from langchain_groq import ChatGroq
from app.config import settings

logger = logging.getLogger(__name__)

def get_llm():
    print("=" * 60)
    print("DEBUG KEY:", repr(settings.GROQ_API_KEY))
    print("DEBUG MODEL:", repr(settings.GROQ_MODEL))
    print("=" * 60)

    if settings.GROQ_API_KEY is None:
        print("KEY IS NONE")
        return None

    if settings.GROQ_API_KEY.strip() == "":
        print("KEY IS EMPTY")
        return None

    if settings.GROQ_API_KEY == "your_groq_api_key_here":
        print("PLACEHOLDER KEY")
        return None

    try:
        llm = ChatGroq(
            api_key=settings.GROQ_API_KEY,
            model=settings.GROQ_MODEL,
            temperature=0.1,
            max_tokens=2048,
        )
        print("LLM CREATED SUCCESSFULLY")
        return llm
    except Exception as e:
        print("CHATGROQ ERROR:", repr(e))
        raise


def get_llm_with_structured_output(pydantic_object):
    """Get LLM with structured JSON output."""
    llm = get_llm()
    if llm is None:
        return None
    return llm.with_structured_output(pydantic_object)
