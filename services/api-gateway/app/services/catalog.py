"""Honest catalogue: everything here is planned or a prototype. No scores, no invented results."""
from app.schemas.catalog import ExperimentEntry, ModelEntry

MODELS = [
    ModelEntry(
        id="tiny-decoder-smoke",
        name="Tiny decoder (smoke test)",
        status="prototype",
        description="A very small decoder only Transformer used to prove the code path on a CPU.",
        parameters="well under 1M, configurable",
        notes="Untrained by default. Not useful for answering questions.",
    ),
    ModelEntry(
        id="lab-small-1",
        name="Lab small 1",
        status="planned",
        description="First real research model. Needs licensed data and GPU compute that this repo does not include.",
    ),
]

EXPERIMENTS = [
    ExperimentEntry(
        id="exp-001-overfit-tiny-batch",
        title="Overfit a tiny batch",
        status="prototype",
        question="Can the Transformer drive loss down on a handful of synthetic sequences? (a correctness check, not a capability claim)",
    ),
    ExperimentEntry(
        id="exp-002-tokenizer-baseline",
        title="Tokenizer baseline",
        status="planned",
        question="How does a trained subword tokenizer compare with the byte tokenizer on the lab's own data?",
    ),
]
