# Urusei Yatsura: Endless Summer
Static English fan translation site, local ROM patcher and spoiler-light route guide for GitHub Pages.

## Publish
The intended repository is fearoftheflesh/endless-summer. Commit the contents of this folder, including index.html and assets/, to the root of main. In GitHub repository Settings → Pages, select Deploy from a branch → main → /(root) and save. The project URL after successful publication is https://fearoftheflesh.github.io/endless-summer/.

## Preview
Run python3 -m http.server 8000 from this directory and open http://localhost:8000. The self-contained HTML supplied alongside this package also works without a server.

## Assets and verification
The package includes only the English BPS, page assets and browser code. ROM processing takes place on the player's device. The patcher checks the SHA-256 of the source, patch and resulting ROM. The published edition and credits appear on the page. Fonts are distributed with their OFL notices in assets/fonts. When updating the patch, update all three expected hashes and the release information together.
