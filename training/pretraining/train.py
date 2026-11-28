"""Minimal, honest training entry point (next-token prediction).

    python -m training.pretraining.train --config training/configs/smoke.json

It logs only the loss it actually observes. A falling smoke-test loss proves the code runs; it says nothing
about model quality.
"""
from __future__ import annotations

import argparse
import random

import torch

from core.transformer import DecoderOnlyTransformer
from training.pretraining.config import TrainConfig, check_guardrails
from training.pretraining.data import synthetic_batches


def save_checkpoint(model: DecoderOnlyTransformer, path: str, step: int) -> None:
    torch.save({"config": model.cfg.to_dict(), "state": model.state_dict(), "step": step}, path)


def load_checkpoint(path: str) -> DecoderOnlyTransformer:
    from core.model_config import ModelConfig

    blob = torch.load(path, map_location="cpu", weights_only=True)
    model = DecoderOnlyTransformer(ModelConfig.from_dict(blob["config"]))
    model.load_state_dict(blob["state"])
    return model


def run(cfg: TrainConfig, allow_large: bool = False) -> list[float]:
    random.seed(cfg.seed)
    torch.manual_seed(cfg.seed)
    model = DecoderOnlyTransformer(cfg.model)
    check_guardrails(cfg, model.num_parameters(), allow_large)
    data = synthetic_batches(cfg.data["num_sequences"], cfg.data["sequence_length"], cfg.model.vocab_size, cfg.seed)
    opt = torch.optim.AdamW(model.parameters(), lr=cfg.learning_rate, weight_decay=cfg.weight_decay)
    losses: list[float] = []
    model.train()
    for step in range(1, cfg.steps + 1):
        idx = torch.randint(0, data.size(0), (cfg.batch_size,))
        batch = data[idx]
        _, loss = model(batch[:, :-1], batch[:, 1:])
        opt.zero_grad(set_to_none=True)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
        opt.step()
        losses.append(loss.item())
        if step == 1 or step % cfg.log_every == 0:
            print(f"step {step:>5}  observed loss {loss.item():.4f}")
    if cfg.save_checkpoint:
        save_checkpoint(model, cfg.checkpoint_path, cfg.steps)
        print(f"checkpoint written to {cfg.checkpoint_path}")
    return losses


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--config", required=True)
    p.add_argument("--allow-large", action="store_true", help="skip the CPU smoke-test guardrails")
    a = p.parse_args()
    cfg = TrainConfig.from_json(a.config)
    print(f"run '{cfg.name}': smoke test on synthetic data, not a capability evaluation")
    losses = run(cfg, a.allow_large)
    print(f"first loss {losses[0]:.4f}, last loss {losses[-1]:.4f}")


if __name__ == "__main__":
    main()
