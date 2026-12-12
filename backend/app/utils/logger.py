"""Configure the shared application logger."""

import logging


def configure_logging(debug: bool = False) -> None:
    """Set a readable, consistent format for application and server logs."""
    logging.basicConfig(
        level=logging.DEBUG if debug else logging.INFO,
        format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
        force=True,
    )


def get_logger(name: str) -> logging.Logger:
    """Return a logger using the centralized application configuration."""
    return logging.getLogger(name)
