"""Cross-module checks: the pieces named in the docs actually fit together."""
import torch
from fastapi.testclient import TestClient

from app.main import app
from core.generation import generate
from core.model_config import ModelConfig
from core.tokenizer import ByteTokenizer
from core.transformer import DecoderOnlyTransformer


def test_tokenizer_feeds_model_and_generation_decodes():
    tok = ByteTokenizer()
    cfg = ModelConfig(vocab_size=tok.vocab_size, context_length=32, d_model=16, n_heads=2, n_layers=1)
    model = DecoderOnlyTransformer(cfg)
    ids = torch.tensor([tok.encode("hi", add_special=True)])
    out = generate(model, ids, 4, temperature=0)
    assert isinstance(tok.decode(out[0].tolist()), str)


def test_gateway_never_claims_a_trained_model():
    r = TestClient(app).post("/api/v1/chat", json={"messages": [{"role": "user", "content": "model?"}]})
    assert r.json()["provider"]["is_trained_model"] is False
