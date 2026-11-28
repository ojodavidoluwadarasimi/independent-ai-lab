# Development roadmap

Progressive scaling: small, measurable steps. Each stage needs a written result before the next begins.

1. **Foundation (this repo).** Web, gateway, tiny Transformer, smoke training, honest catalogue. *Done in code; no trained model.*
2. **Real tokenizer.** Train a subword tokenizer on licensed data; compare with the byte tokenizer (exp-002).
3. **First real data.** Register datasets with licences, filter, deduplicate, hold out an evaluation split.
4. **First real model.** Small model on a rented GPU with a written budget. Evaluate on held out data.
5. **Inference server.** Serve checkpoints behind the provider contract; add streaming and a KV cache.
6. **David AI on the lab model.** Switch `AIL_CHAT_PROVIDER` once evaluation shows it is good enough for the job.
7. **Authentication and storage.** Real sign in and PostgreSQL before any private data is stored.

Voice for David AI comes after text works well.
