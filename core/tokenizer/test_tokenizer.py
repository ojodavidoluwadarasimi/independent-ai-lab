from core.tokenizer import ByteTokenizer


def test_round_trip_ascii_and_unicode():
    t = ByteTokenizer()
    for s in ["hello", "Ojo David 👋", "naïve café", ""]:
        assert t.decode(t.encode(s)) == s


def test_special_tokens_are_added_and_ignored_on_decode():
    t = ByteTokenizer()
    ids = t.encode("hi", add_special=True)
    assert ids[0] == t.bos_id and ids[-1] == t.eos_id
    assert t.decode(ids) == "hi"


def test_ids_stay_inside_vocab():
    t = ByteTokenizer()
    assert max(t.encode("zß✓", add_special=True)) < t.vocab_size
