import torch

from core.model_config import ModelConfig
from core.transformer import DecoderOnlyTransformer

CFG = ModelConfig(vocab_size=50, context_length=16, d_model=32, n_layers=2, n_heads=4)


def test_output_shapes():
    m = DecoderOnlyTransformer(CFG)
    logits, loss = m(torch.randint(0, 50, (3, 10)))
    assert logits.shape == (3, 10, 50) and loss is None


def test_loss_is_finite_with_targets():
    m = DecoderOnlyTransformer(CFG)
    ids = torch.randint(0, 50, (2, 8))
    _, loss = m(ids, ids)
    assert torch.isfinite(loss)


def test_causal_mask_future_tokens_do_not_change_past_logits():
    torch.manual_seed(0)
    m = DecoderOnlyTransformer(CFG).eval()
    a = torch.randint(0, 50, (1, 12))
    b = a.clone()
    b[0, 8:] = torch.randint(0, 50, (4,))  # change only the future
    la, _ = m(a)
    lb, _ = m(b)
    assert torch.allclose(la[:, :8], lb[:, :8], atol=1e-5)
    assert not torch.allclose(la[:, 8:], lb[:, 8:], atol=1e-5)


def test_rejects_too_long_sequences():
    m = DecoderOnlyTransformer(CFG)
    try:
        m(torch.zeros(1, 17, dtype=torch.long))
    except ValueError:
        return
    raise AssertionError("expected ValueError")
