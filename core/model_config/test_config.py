import pytest

from core.model_config import ModelConfig


def test_defaults_are_valid():
    assert ModelConfig().head_dim == 16


def test_heads_must_divide_dimension():
    with pytest.raises(ValueError):
        ModelConfig(d_model=30, n_heads=4)


def test_head_dim_must_be_even_for_rope():
    with pytest.raises(ValueError):
        ModelConfig(d_model=12, n_heads=4)


def test_round_trip_dict():
    c = ModelConfig(d_model=32, n_heads=2)
    assert ModelConfig.from_dict(c.to_dict()) == c
