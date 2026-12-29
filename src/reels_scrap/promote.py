"""Promote a stored variant to be the reel's primary record, losslessly.

Owns the swap only: which fields move, where the old primary goes, and how the
variant's run metadata survives. Does not run a model (`compare.py` does) and
does not touch the HTTP layer (`api/routes/compare.py`).

The old primary becomes a variant, so promoting it back restores the record
field for field. A variant key that is taken gets `-previous` appended rather
than overwriting what is there.
"""

from __future__ import annotations

from typing import Any

from .models import Reel

# The fields a variant replaces on the primary. A variant also carries `backend`
# and `model` (both copied from its tokens) and run metadata such as elapsed_s,
# frames and created_at; see run_variant in extract/vision.py for the shape.
PROMOTED_FIELDS = ("summary", "key_points", "on_screen_text", "genre", "tags",
                   "structured", "facts", "tokens")
_DERIVED = ("backend", "model")   # read back from tokens, so not stored twice
RUN_KEY = "run"                   # tokens[RUN_KEY] holds a promoted variant's run metadata


def promote(reel: Reel, name: str) -> tuple[Reel, str]:
    """Return (new reel, key the old primary was stored under). Raises KeyError."""
    variants: dict[str, Any] = dict(reel.variants or {})
    if name not in variants:
        raise KeyError(f"no variant {name!r} on {reel.id}")
    new = variants.pop(name)

    # old primary -> variant: its own fields, plus any run metadata it was promoted with
    cur = reel.model_dump(mode="json")
    old = {k: cur[k] for k in PROMOTED_FIELDS}
    old["tokens"] = dict(old["tokens"] or {})
    old.update(old["tokens"].pop(RUN_KEY, {}))
    for k in _DERIVED:
        old.setdefault(k, old["tokens"].get(k, ""))

    # variant -> primary: missing fields reset to the default so models never mix
    defaults = Reel.model_fields
    fields = {k: new.get(k, defaults[k].get_default(call_default_factory=True))
              for k in PROMOTED_FIELDS}
    tokens = dict(fields["tokens"] or {})
    run = {k: v for k, v in new.items()
           if k not in PROMOTED_FIELDS and not (k in _DERIVED and v == tokens.get(k))}
    if run:
        tokens[RUN_KEY] = run
    fields["tokens"] = tokens

    key = str(old["tokens"].get("backend") or "primary")
    while key in variants:
        key += "-previous"
    variants[key] = old
    return Reel.model_validate({**cur, **fields, "variants": variants}), key
