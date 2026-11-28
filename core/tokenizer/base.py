"""Tokenizer interface. Swap in a trained subword tokenizer later without touching the model."""
from __future__ import annotations

from typing import Protocol


class Tokenizer(Protocol):
    vocab_size: int
    pad_id: int
    bos_id: int
    eos_id: int

    def encode(self, text: str, add_special: bool = False) -> list[int]: ...

    def decode(self, ids: list[int]) -> str: ...
