"""Coordinate prompt assembly, Gemini generation, and response formatting."""

from __future__ import annotations

import asyncio

from app.prompts.analyze_prompt import (
    EXAMPLES,
    OUTPUT_SCHEMA,
    RULES,
    SYSTEM_PROMPT,
    TASK_PROMPT,
)
from app.schemas.request import AnalyzeRequest
from app.schemas.response import AnalyzeResponse
from app.services.formatter import format_analysis_response
from app.services.llm_service import GeminiServiceError, LLMService
from app.utils.logger import get_logger

MASTER_PROMPT = "\n\n".join(
    section.strip()
    for section in (SYSTEM_PROMPT, TASK_PROMPT, RULES, OUTPUT_SCHEMA, EXAMPLES)
)
logger = get_logger(__name__)


class AnalyzerError(RuntimeError):
    """Base exception for analyzer orchestration failures."""


class EmptyRequestError(AnalyzerError):
    """Raised when the analyzer receives an empty client request."""


class GeminiAnalysisError(AnalyzerError):
    """Raised when prompt generation through Gemini fails."""


class AnalysisFormattingError(AnalyzerError):
    """Raised when the formatter cannot process Gemini's raw response."""


def _assemble_prompt(client_request: str) -> str:
    """Append the request to the shared prompt assembled at module load."""
    return f"{MASTER_PROMPT}\n\nCLIENT REQUEST\n\n{client_request}"


def analyze_request(payload: AnalyzeRequest) -> AnalyzeResponse:
    """Run the analysis workflow while remaining provider-agnostic.

    The synchronous signature matches the existing route. The Gemini service
    method is asynchronous, so it is run to completion here without requiring
    changes to the route contract.
    """
    client_request = payload.request
    if not client_request.strip():
        logger.warning("Rejected an empty analysis request")
        raise EmptyRequestError("The client request must not be empty.")

    final_prompt = _assemble_prompt(client_request)
    llm_service = LLMService()

    try:
        raw_response = asyncio.run(
            llm_service.generate_structured_analysis(final_prompt)
        )
    except GeminiServiceError as exc:
        logger.error("Gemini analysis failed (%s)", type(exc).__name__)
        raise GeminiAnalysisError("Gemini could not complete the analysis request.") from exc
    except Exception as exc:
        logger.exception("Unexpected failure during Gemini analysis")
        raise GeminiAnalysisError("Gemini analysis failed unexpectedly.") from exc

    try:
        # The raw response is handed to the formatter unchanged. Decoding and
        # validation belong to that layer, never to the analyzer.
        return format_analysis_response(raw_response)
    except Exception as exc:
        logger.exception("Could not format the Gemini analysis response")
        raise AnalysisFormattingError(
            "The analysis response could not be formatted."
        ) from exc

