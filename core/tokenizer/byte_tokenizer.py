"""Initial tokenizer: raw UTF-8 bytes plus three special tokens.

Limitations (on purpose, documented):
* sequences are long (one token per byte), so it wastes context on non-English text;
* it learns nothing from data. A trained BPE/unigram tokenizer is a planned experiment (exp-002).
"""
from __future__ import annotations


class ByteTokenizer:
    PAD, BOS, EOS = 256, 257, 258
    vocab_size = 259
    pad_id, bos_id, eos_id = PAD, BOS, EOS

    def encode(self, text: str, add_special: bool = False) -> list[int]:
        ids = list(text.encode("utf-8"))
        return [self.BOS, *ids, self.EOS] if add_special else ids

    def decode(self, ids: list[int]) -> str:
        data = bytes(i for i in ids if 0 <= i < 256)
        return data.decode("utf-8", errors="replace")
