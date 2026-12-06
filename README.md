# Urusei Yatsura: Endless Summer English Translation
## I am sorry for resorting to GPT for assistance here.
Static English fan translation site, local ROM patcher and spoiler-light route guide for GitHub Pages.

## Publish a new English patch

1. Export a full BPS against the original Japanese cartridge dump in the workdesk. Rename it `current.bps`.
2. Open [Upload files in the published assets folder](https://github.com/fearoftheflesh/endless-summer/upload/gh-pages/assets). Drop in `current.bps` and commit directly to `gh-pages`.
3. GitHub Pages publishes the commit. Both the download button and browser patcher read `assets/current.bps`. Open **File verification** on the site to see the SHA-256 of the served file.

## Preview
Run python3 -m http.server 8000 from this directory and open http://localhost:8000. The self-contained HTML supplied alongside this package also works without a server.

## Assets and verification
The package includes only the English BPS, page assets and browser code. ROM processing takes place on the player's device. The patcher verifies the original ROM by SHA-256 and validates the source, patch and output against the BPS checksums. Fonts are distributed with their OFL notices in assets/fonts.
