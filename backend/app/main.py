"""FastAPI application entrypoint."""

from __future__ import annotations

import logging
import time
from contextlib import asynccontextmanager
from typing import AsyncIterator

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from starlette.middleware.base import RequestResponseEndpoint
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.config import API_VERSION, DEBUG, FRONTEND_ORIGINS, PROJECT_NAME
from app.routes.analyze import router as analyze_router
from app.schemas.response import ErrorDetail, ErrorResponse
from app.utils.logger import configure_logging, get_logger

configure_logging(DEBUG)
logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Log application lifecycle events and provide a future resource hook."""
    logger.info("Starting %s v%s", PROJECT_NAME, API_VERSION)
    yield
    logger.info("Stopping %s", PROJECT_NAME)


app = FastAPI(
    title=PROJECT_NAME,
    version=API_VERSION,
    description="Mock requirements analysis API for the BriefReady frontend.",
    debug=False,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=False,
    allow_methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def log_requests(request: Request, call_next: RequestResponseEndpoint) -> Response:
    """Log request metadata without logging the client's source text."""
    started_at = time.perf_counter()
    logger.info("Incoming request: %s %s", request.method, request.url.path)
    try:
        response = await call_next(request)
    except Exception:
        elapsed_ms = (time.perf_counter() - started_at) * 1000
        logger.exception("Request failed: %s %s (%.1f ms)", request.method, request.url.path, elapsed_ms)
        raise
    elapsed_ms = (time.perf_counter() - started_at) * 1000
    logger.info(
        "Response generated: %s %s -> %d (%.1f ms)",
        request.method,
        request.url.path,
        response.status_code,
        elapsed_ms,
    )
    return response


def _error_response(
    *, status_code: int, code: str, message: str, details: list[ErrorDetail] | None = None
) -> JSONResponse:
    """Create the consistent public error envelope."""
    body = ErrorResponse(
        error={"code": code, "message": message, "details": details or []}
    )
    return JSONResponse(status_code=status_code, content=body.model_dump())


@app.exception_handler(RequestValidationError)
async def handle_validation_error(
    _request: Request, exception: RequestValidationError
) -> JSONResponse:
    """Return safe field-level validation messages without echoing input values."""
    details = [
        ErrorDetail(
            field=".".join(str(part) for part in error.get("loc", ()) if part != "body"),
            message=str(error.get("msg", "Invalid value.")),
        )
        for error in exception.errors()
    ]
    return _error_response(
        status_code=422,
        code="VALIDATION_ERROR",
        message="The request did not match the expected schema.",
        details=details,
    )


@app.exception_handler(StarletteHTTPException)
async def handle_http_error(
    _request: Request, exception: StarletteHTTPException
) -> JSONResponse:
    """Normalize framework HTTP errors into the API error envelope."""
    message = exception.detail if isinstance(exception.detail, str) else "Request could not be completed."
    code = "NOT_FOUND" if exception.status_code == 404 else "HTTP_ERROR"
    return _error_response(
        status_code=exception.status_code,
        code=code,
        message=message,
    )


@app.exception_handler(Exception)
async def handle_unexpected_error(_request: Request, exception: Exception) -> JSONResponse:
    """Log internal failures while returning a generic message to clients."""
    logger.error("Unhandled application error", exc_info=(type(exception), exception, exception.__traceback__))
    return _error_response(
        status_code=500,
        code="INTERNAL_SERVER_ERROR",
        message="An unexpected error occurred.",
    )


app.include_router(analyze_router)


