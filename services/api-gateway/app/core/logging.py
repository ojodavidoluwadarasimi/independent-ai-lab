"""Small logging helper so every module logs the same way."""
import logging


def get_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(f"ail.{name}")
    if not logging.getLogger("ail").handlers:
        handler = logging.StreamHandler()
        handler.setFormatter(logging.Formatter("%(asctime)s %(levelname)s %(name)s: %(message)s"))
        root = logging.getLogger("ail")
        root.addHandler(handler)
        root.setLevel(logging.INFO)
    return logger
