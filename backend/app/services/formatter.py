"""Clean, parse, and validate raw Gemini responses."""

from __future__ import annotations

import json
import re
from typing import Any

from pydantic import ValidationError

from app.schemas.response import AnalyzeResponse
from app.utils.logger import get_logger

logger = get_logger(__name__)


class FormattingError(ValueError):
    """Base exception for Gemini response formatting failures."""


class EmptyResponseError(FormattingError):
    """Raised when Gemini returns no content."""


class JSONExtractionError(FormattingError):
    """Raised when no JSON object can be found in the response."""


class InvalidJSONError(FormattingError):
    """Raised when candidate JSON cannot be parsed."""


class ResponseValidationError(FormattingError):
    """Raised when parsed JSON does not match the response schema."""


def _remove_markdown_fences(raw_response: str) -> str:
    """Remove JSON markdown fence markers while preserving enclosed text."""
    without_opening_fences = re.sub(
        r"```[ \t]*(?:json)?[ \t]*(?:\r?\n)?",
        "",
        raw_response,
        flags=re.IGNORECASE,
    )
    return without_opening_fences.replace("```", "").strip()


def _parse_and_validate_json(cleaned_response: str) -> AnalyzeResponse:
    """Find a JSON object in surrounding text and validate it with Pydantic."""
    decoder = json.JSONDecoder()
    cursor = 0
    found_json_start = False
    found_parseable_object = False
    last_parse_error: json.JSONDecodeError | None = None
    last_validation_error: ValidationError | None = None

    while True:
        object_start = cleaned_response.find("{", cursor)
        if object_start < 0:
            break

        found_json_start = True
        try:
            candidate: Any
            candidate, object_end = decoder.raw_decode(cleaned_response, object_start)
        except json.JSONDecodeError as exc:
            last_parse_error = exc
            cursor = object_start + 1
            continue

        found_parseable_object = True
        cursor = object_end
        logger.info("JSON object extracted from Gemini response")

        try:
            validated_response = AnalyzeResponse.model_validate(candidate)
        except ValidationError as exc:
            last_validation_error = exc
            continue

        logger.info("Gemini response validation successful")
        return validated_response

    if last_validation_error is not None:
        logger.warning("Gemini response validation failed")
        raise ResponseValidationError(
            "The JSON response does not match the required analysis schema."
        ) from None

    if found_parseable_object:
        # A parseable JSON value was found but the schema rejected it. This
        # fallback is defensive; schema failures normally set the error above.
        logger.warning("Gemini response validation failed")
        raise ResponseValidationError(
            "The JSON response does not match the required analysis schema."
        ) from None

    if last_parse_error is not None or found_json_start:
        logger.warning("Gemini response JSON parsing failed")
        raise InvalidJSONError("The response contains malformed JSON.") from None

    logger.warning("No JSON object found in Gemini response")
    raise JSONExtractionError("The response did not contain a JSON object.") from None


def format_analysis_response(raw_response: str) -> AnalyzeResponse:
    """Clean Gemini text and return a Pydantic-validated analysis response.

    The function accepts prose, whitespace, and optional Markdown JSON fences
    around the object. It returns only the validated response model.
    """
    logger.info("Formatter started")
    if not isinstance(raw_response, str):
        logger.warning("Formatter received a non-text response")
        raise InvalidJSONError("The response must be text containing a JSON object.")

    cleaned_response = _remove_markdown_fences(raw_response)
    if not cleaned_response:
        logger.warning("Formatter received an empty response")
        raise EmptyResponseError("Gemini returned an empty response.")

    return _parse_and_validate_json(cleaned_response)
