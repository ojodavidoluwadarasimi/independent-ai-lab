import json
from pathlib import Path

from datasets.registry.validate import validate_entry

HERE = Path(__file__).parent


def test_example_entry_is_valid():
    assert validate_entry(json.loads((HERE / "example-entry.json").read_text())) == []


def test_missing_fields_are_reported():
    assert any("licence" in p for p in validate_entry({"id": "x"}))
