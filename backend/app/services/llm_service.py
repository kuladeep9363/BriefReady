"""Gemini provider communication boundary."""

from __future__ import annotations

import os

import httpx2
from google import genai
from google.genai import errors

from app.config import GEMINI_API_KEY
from app.utils.logger import get_logger

logger = get_logger(__name__)

DEFAULT_MODEL = "gemini-3.8-flash"


class GeminiServiceError(RuntimeError):
    """Base exception for safe, provider-specific failures."""


class GeminiConfigurationError(GeminiServiceError):
    """Raised when required Gemini configuration is absent."""


class GeminiRequestError(GeminiServiceError):
    """Raised when a prompt cannot be sent as provided."""


class GeminiRateLimitError(GeminiServiceError):
    """Raised when Gemini rejects a request because of rate limits or quota."""


class GeminiAPIError(GeminiServiceError):
    """Raised when Gemini returns an unsuccessful API response."""


class GeminiNetworkError(GeminiServiceError):
    """Raised when a transport or timeout failure prevents a Gemini response."""


class GeminiInvalidResponseError(GeminiServiceError):
    """Raised when Gemini returns no usable text content."""


class LLMService:
    """Send a fully assembled prompt to Gemini and return its raw text."""

    def __init__(self, api_key: str | None = None, model: str = DEFAULT_MODEL) -> None:
        """Create the provider adapter without opening a network connection.

        Args:
            api_key: Optional explicit key, useful for dependency injection.
                Otherwise the existing application setting or environment
                variable is used.
            model: Gemini model identifier to call.
        """
        self._api_key = api_key
        self._model = model

    async def generate_structured_analysis(self, prompt: str) -> str:
        """Send one assembled prompt to Gemini and return only response text.

        This method performs provider communication only. It does not assemble
        prompts, parse JSON, validate a response schema, or transform output.

        Raises:
            GeminiConfigurationError: No API key is configured.
            GeminiRequestError: The supplied prompt is empty or not text.
            GeminiRateLimitError: Gemini reports a rate limit or quota error.
            GeminiNetworkError: The request fails due to timeout or transport.
            GeminiAPIError: Gemini returns another API or SDK-level failure.
            GeminiInvalidResponseError: The response contains no text.
        """
        if not isinstance(prompt, str) or not prompt.strip():
            raise GeminiRequestError("A non-empty prompt string is required.")

        api_key = self._api_key or GEMINI_API_KEY or os.getenv("GEMINI_API_KEY", "")
        if not api_key or not api_key.strip():
            raise GeminiConfigurationError(
                "Gemini API key is not configured. Set GEMINI_API_KEY in the environment."
            )

        logger.info("Sending prompt to Gemini model %s", self._model)
        try:
            async with genai.Client(api_key=api_key.strip()).aio as client:
                response = await client.models.generate_content(
                    model=self._model,
                    contents=prompt,
                )
        except errors.APIError as exc:
            status_code = exc.code
            if status_code == 429:
                logger.warning("Gemini request was rate limited (HTTP %s)", status_code)
                raise GeminiRateLimitError(
                    "Gemini rate limit or quota exceeded. Retry after the limit resets."
                ) from exc
            logger.error("Gemini API request failed (HTTP %s)", status_code)
            raise GeminiAPIError(
                f"Gemini API request failed with status {status_code}."
            ) from exc
        except (httpx2.HTTPError, TimeoutError, OSError) as exc:
            logger.warning("Gemini request failed due to a network or timeout error")
            raise GeminiNetworkError(
                "Could not reach Gemini. Check network connectivity and retry."
            ) from exc
        except Exception as exc:
            # Do not pass SDK exception messages to the caller: they may include
            # provider internals or request metadata.
            logger.exception("Unexpected Gemini SDK failure")
            raise GeminiAPIError("Gemini request failed unexpectedly.") from exc

        try:
            raw_text = response.text
        except Exception as exc:
            logger.warning("Gemini returned a response without readable text")
            raise GeminiInvalidResponseError(
                "Gemini returned an invalid or non-text response."
            ) from exc

        if not isinstance(raw_text, str) or not raw_text.strip():
            logger.warning("Gemini returned an empty text response")
            raise GeminiInvalidResponseError(
                "Gemini returned an empty text response."
            )

        return raw_text
