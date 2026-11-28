# core

The model research foundation. It is small on purpose and does not need a GPU.

| Folder | What it holds | State |
| --- | --- | --- |
| `tokenizer/` | Tokenizer interface and a byte level tokenizer | Implemented, tested |
| `transformer/` | Decoder only Transformer with RoPE and causal attention | Implemented, tested |
| `generation/` | Sampling (greedy, temperature, top k) | Implemented, no KV cache yet |
| `model_config/` | Validated hyperparameters | Implemented, tested |

Run the tests: `python -m pytest core`. Install PyTorch first (`pip install torch`).
