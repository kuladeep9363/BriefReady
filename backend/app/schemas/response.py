"""Strict response and error models for the analysis API."""

from pydantic import BaseModel, ConfigDict, Field


class StrictResponseModel(BaseModel):
    """Base response type that rejects undeclared fields and coercion."""

    model_config = ConfigDict(extra="forbid", strict=True)


class ConfirmedRequirement(StrictResponseModel):
    """Requirement explicitly stated in the client's request."""

    title: str = Field(min_length=1)
    description: str = Field(min_length=1)
    evidence: str = Field(min_length=1)


class UnclearRequirement(StrictResponseModel):
    """Requirement hinted at by the request but needing clarification."""

    title: str = Field(min_length=1)
    reason: str = Field(min_length=1)
    evidence: str = Field(min_length=1)


class MissingRequirement(StrictResponseModel):
    """Decision or requirement absent from the request."""

    title: str = Field(min_length=1)
    reason: str = Field(min_length=1)


class ChecklistItem(StrictResponseModel):
    """Project deliverable with an explicit completion state."""

    title: str = Field(min_length=1)
    completed: bool


class AnalyzeResponse(StrictResponseModel):
    """Structured analysis result returned to frontend clients."""

    original_request: str = Field(min_length=1)
    confirmed: list[ConfirmedRequirement]
    unclear: list[UnclearRequirement]
    missing: list[MissingRequirement]
    questions: list[str]
    brief: str
    checklist: list[ChecklistItem]


class ErrorDetail(StrictResponseModel):
    """Single safe-to-display validation detail."""

    field: str
    message: str


class ErrorBody(StrictResponseModel):
    """Consistent API error envelope."""

    code: str
    message: str
    details: list[ErrorDetail] = Field(default_factory=list)


class ErrorResponse(StrictResponseModel):
    """Top-level JSON error response."""

    error: ErrorBody
