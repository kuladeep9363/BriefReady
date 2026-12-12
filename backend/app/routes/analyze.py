"""Analysis endpoint."""

from fastapi import APIRouter

from app.schemas.request import AnalyzeRequest
from app.schemas.response import AnalyzeResponse
from app.services.analyzer import analyze_request

router = APIRouter(prefix="/api", tags=["analysis"])


@router.post("/analyze", response_model=AnalyzeResponse)
def analyze(payload: AnalyzeRequest) -> AnalyzeResponse:
    """Return a structured requirements analysis for a client request."""
    return analyze_request(payload)
