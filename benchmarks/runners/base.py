"""Evaluation interfaces. Nothing here produces numbers by itself: a runner must really evaluate a model."""
from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Protocol


@dataclass(frozen=True)
class BenchmarkResult:
    benchmark_id: str
    model_id: str
    metric: str
    value: float
    higher_is_better: bool = True
    n_examples: int = 0


class EvaluationRunner(Protocol):
    benchmark_id: str

    def run(self, model_id: str) -> BenchmarkResult: ...


def save_result(result: BenchmarkResult, directory: str | Path) -> Path:
    path = Path(directory) / f"{result.benchmark_id}__{result.model_id}.json"
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(asdict(result), indent=2))
    return path


def compare(baseline: BenchmarkResult, candidate: BenchmarkResult, tolerance: float = 0.0) -> str:
    """Regression comparison: 'improved', 'regressed' or 'unchanged' (within tolerance)."""
    if baseline.benchmark_id != candidate.benchmark_id or baseline.metric != candidate.metric:
        raise ValueError("results are for different benchmarks or metrics")
    delta = candidate.value - baseline.value
    if not baseline.higher_is_better:
        delta = -delta
    if abs(delta) <= tolerance:
        return "unchanged"
    return "improved" if delta > 0 else "regressed"
