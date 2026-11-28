"""Training configuration plus guardrails against launching a huge job by accident."""
from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

from core.model_config import ModelConfig

# A run bigger than this needs the explicit --allow-large flag.
SMOKE_MAX_PARAMS = 2_000_000
SMOKE_MAX_STEPS = 2_000


@dataclass(frozen=True)
class TrainConfig:
    name: str
    seed: int
    data: dict
    model: ModelConfig
    steps: int
    batch_size: int
    learning_rate: float
    weight_decay: float
    log_every: int
    save_checkpoint: bool
    checkpoint_path: str

    @classmethod
    def from_json(cls, path: str | Path) -> "TrainConfig":
        raw = json.loads(Path(path).read_text())
        t, c = raw["train"], raw.get("checkpoint", {})
        return cls(
            name=raw.get("name", "run"), seed=int(raw.get("seed", 0)), data=raw["data"],
            model=ModelConfig.from_dict(raw["model"]), steps=int(t["steps"]), batch_size=int(t["batch_size"]),
            learning_rate=float(t["learning_rate"]), weight_decay=float(t.get("weight_decay", 0.0)),
            log_every=int(t.get("log_every", 10)), save_checkpoint=bool(c.get("save", False)),
            checkpoint_path=c.get("path", "training/checkpoints/model.pt"),
        )


def check_guardrails(cfg: TrainConfig, n_params: int, allow_large: bool) -> None:
    if allow_large:
        return
    if n_params > SMOKE_MAX_PARAMS or cfg.steps > SMOKE_MAX_STEPS:
        raise SystemExit(
            f"Refusing to start: {n_params:,} parameters and {cfg.steps} steps exceed the CPU smoke limits "
            f"({SMOKE_MAX_PARAMS:,} parameters, {SMOKE_MAX_STEPS} steps). Pass --allow-large only on purpose, "
            "with real data and the compute plan described in docs/model-research.md."
        )
    if cfg.data.get("kind") != "synthetic":
        raise SystemExit("Only synthetic smoke data is supported without --allow-large (see datasets/README.md).")
