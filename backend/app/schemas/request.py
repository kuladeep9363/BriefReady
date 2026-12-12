"""Strict request models for the analysis API."""

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AnalyzeRequest(BaseModel):
    """Raw client request submitted for analysis."""

    model_config = ConfigDict(extra="forbid", strict=True)

    request: str = Field(
        min_length=1,
        max_length=5000,
        description="The original client request, preserved exactly as provided.",
    )

    @field_validator("request")
    @classmethod
    def reject_whitespace_only(cls, value: str) -> str:
        """Reject empty-looking input without changing the source text."""
        if not value.strip():
            raise ValueError("Request must contain non-whitespace characters.")
        return value
