"""Tiny dependency free validator for registry entries (required fields and allowed values)."""
from __future__ import annotations

import json
from pathlib import Path

HERE = Path(__file__).parent


def validate_entry(entry: dict) -> list[str]:
    schema = json.loads((HERE / "dataset.schema.json").read_text())
    problems = [f"missing field: {k}" for k in schema["required"] if k not in entry]
    allowed = schema["properties"]["filtering_status"]["enum"]
    if "filtering_status" in entry and entry["filtering_status"] not in allowed:
        problems.append(f"filtering_status must be one of {allowed}")
    return problems


if __name__ == "__main__":
    for f in sorted(HERE.glob("*-entry.json")):
        issues = validate_entry(json.loads(f.read_text()))
        print(f.name, "OK" if not issues else issues)
