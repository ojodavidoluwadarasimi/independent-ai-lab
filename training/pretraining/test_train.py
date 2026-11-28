import json
from pathlib import Path

import pytest

from training.pretraining.config import TrainConfig
from training.pretraining.train import load_checkpoint, run

SMOKE = Path(__file__).resolve().parents[1] / "configs" / "smoke.json"


def test_smoke_run_reduces_loss():
    losses = run(TrainConfig.from_json(SMOKE))
    assert losses[-1] < losses[0]


def test_guardrail_blocks_large_runs(tmp_path):
    raw = json.loads(SMOKE.read_text())
    raw["train"]["steps"] = 50_000
    p = tmp_path / "big.json"
    p.write_text(json.dumps(raw))
    with pytest.raises(SystemExit):
        run(TrainConfig.from_json(p))


def test_checkpoint_round_trip(tmp_path):
    raw = json.loads(SMOKE.read_text())
    raw["train"]["steps"] = 2
    raw["checkpoint"] = {"save": True, "path": str(tmp_path / "m.pt")}
    p = tmp_path / "c.json"
    p.write_text(json.dumps(raw))
    run(TrainConfig.from_json(p))
    assert load_checkpoint(str(tmp_path / "m.pt")).cfg.d_model == 32
