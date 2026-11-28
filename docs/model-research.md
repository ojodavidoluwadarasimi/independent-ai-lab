# Model research

## What exists
A decoder only Transformer (token embedding, rotary positions, causal self-attention, GELU feed-forward, LayerNorm,
residuals, tied output head). Configurable vocabulary, context, width, depth and heads, with validation. Tests check
output shapes and the causal mask (changing future tokens never changes earlier logits).

## What does not exist
A trained model. The smoke run teaches the network to continue counting sequences. It proves the training loop runs.

## What real training needs
- Licensed, documented data (see `data-governance.md`).
- A trained tokenizer.
- GPU compute and a written budget; mixed precision, gradient accumulation and distributed training are future work.
- Held out evaluation and regression tracking (`benchmarks/`).
- A scaling plan: start small, measure, then grow.

## Known gaps (TODO, genuine)
KV cache in generation, flash attention, trained tokenizer, data loader for real corpora, learning rate schedule.
