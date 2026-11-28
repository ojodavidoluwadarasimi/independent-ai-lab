# datasets

A registry foundation for tracking every dataset used by the lab.

## Rules before any data is used
1. **Legal sourcing.** Record the licence and the source. If you cannot show the right to train on it, do not use it.
2. **Privacy.** No personal data, secrets or private conversations unless there is consent and a documented basis.
3. **Quality.** Record filtering and deduplication steps. Note known biases and gaps.
4. **Contamination control.** Keep evaluation data out of training data. Record how that was checked.

The schema is in `registry/dataset.schema.json`. Entries describe data; the data itself is never committed.
`registry/example-entry.json` is an **example only** and does not refer to a real dataset.
