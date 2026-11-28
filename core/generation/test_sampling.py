import torch

from core.generation import generate
from core.model_config import ModelConfig
from core.transformer import DecoderOnlyTransformer


def test_generates_requested_length_and_greedy_is_deterministic():
    torch.manual_seed(1)
    m = DecoderOnlyTransformer(ModelConfig(vocab_size=30, context_length=16, d_model=16, n_heads=2, n_layers=1))
    start = torch.tensor([[1, 2, 3]])
    a = generate(m, start, 5, temperature=0)
    b = generate(m, start, 5, temperature=0)
    assert a.shape == (1, 8) and torch.equal(a, b)
