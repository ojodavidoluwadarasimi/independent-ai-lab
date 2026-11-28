import json

from benchmarks.runners.base import BenchmarkResult, compare, save_result


def test_compare_directions():
    a = BenchmarkResult("b", "m1", "acc", 0.5)
    assert compare(a, BenchmarkResult("b", "m2", "acc", 0.6)) == "improved"
    assert compare(a, BenchmarkResult("b", "m2", "acc", 0.4)) == "regressed"
    assert compare(a, BenchmarkResult("b", "m2", "acc", 0.5)) == "unchanged"


def test_lower_is_better():
    a = BenchmarkResult("b", "m1", "loss", 2.0, higher_is_better=False)
    assert compare(a, BenchmarkResult("b", "m2", "loss", 1.5, higher_is_better=False)) == "improved"


def test_result_storage(tmp_path):
    p = save_result(BenchmarkResult("b", "m", "acc", 0.1), tmp_path)
    assert json.loads(p.read_text())["metric"] == "acc"
