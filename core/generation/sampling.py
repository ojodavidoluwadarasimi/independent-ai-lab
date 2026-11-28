"""Simple autoregressive sampling (no KV cache yet: fine for tiny models, a TODO for real ones)."""
from __future__ import annotations

import torch
from torch import Tensor


@torch.no_grad()
def generate(model, ids: Tensor, max_new_tokens: int, temperature: float = 1.0, top_k: int | None = None,
             eos_id: int | None = None) -> Tensor:
    if temperature < 0:
        raise ValueError("temperature must be >= 0")
    model.eval()
    ctx = model.cfg.context_length
    for _ in range(max_new_tokens):
        logits, _ = model(ids[:, -ctx:])
        logits = logits[:, -1, :]
        if temperature == 0:
            nxt = logits.argmax(dim=-1, keepdim=True)
        else:
            logits = logits / temperature
            if top_k:
                kth = torch.topk(logits, min(top_k, logits.size(-1))).values[:, -1, None]
                logits = logits.masked_fill(logits < kth, float("-inf"))
            nxt = torch.multinomial(torch.softmax(logits, dim=-1), 1)
        ids = torch.cat([ids, nxt], dim=1)
        if eos_id is not None and bool((nxt == eos_id).all()):
            break
    return ids
