# benchmarks

Structure for honest evaluation. **There are no benchmark results in this repository**, and none may be invented.

- `schemas/benchmark.schema.json`: how a benchmark is defined.
- `runners/base.py`: the interface an evaluation runner implements, plus a result store and regression comparison.
- Development tests (does the code run?) live next to the code. Capability evaluation (is the model good?) belongs here and needs a real model and held out data.
