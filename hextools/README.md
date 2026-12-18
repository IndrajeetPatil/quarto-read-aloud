# hextools

This folder contains the script that renders the `quarto-read-aloud` hex
sticker logo.

## Generating the logo

The sticker artwork is `data.svg`, an original vector drawing of a slide
beside a speaker. `sticker.py` is a self-contained
[uv script](https://docs.astral.sh/uv/guides/scripts/): its dependencies are
declared inline, and it downloads the Rubik and Aller fonts on first run.
Regenerate the logo with:

```bash
./hextools/sticker.py
```

The logo is written to `docs/images/logo.png`.
