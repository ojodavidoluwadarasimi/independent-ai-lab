"""Tiny synthetic data for smoke tests. It teaches nothing real: the sequences just count upwards."""
from __future__ import annotations

import torch


def synthetic_batches(num_sequences: int, length: int, vocab_size: int, seed: int) -> torch.Tensor:
    g = torch.Generator().manual_seed(seed)
    starts = torch.randint(0, vocab_size - length - 1, (num_sequences, 1), generator=g)
    return starts + torch.arange(length + 1)[None, :]  # shape (n, length + 1): inputs and shifted targets
