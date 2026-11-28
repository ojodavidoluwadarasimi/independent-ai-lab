# training

A minimal next-token training skeleton.

- `configs/smoke.json`: tiny CPU run on synthetic data. Proves the code path only.
- `pretraining/train.py`: entry point. Seeded, config driven, logs observed loss only.
- `pretraining/config.py`: guardrails that refuse large runs unless `--allow-large` is passed.
- `checkpoints/` and `data/`: ignored by git except their READMEs.

```bash
python -m training.pretraining.train --config training/configs/smoke.json
```

Real pretraining needs licensed data, a trained tokenizer, GPU compute and an evaluation plan. See
`docs/model-research.md`. Nothing in this folder claims a trained model exists.
