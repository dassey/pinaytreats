# Pinay Treats

A menu site with no build step, served by GitHub Pages from `main`.

- `menu.json`: items, prices, stock and shop settings
- `admin/`: page for editing the menu, stock and photos. It needs a fine-grained GitHub token limited to this repository with Contents set to Read and write.
- `index.html`, `site.js`, `style.css`: the shop front

Stock does not go down by itself when someone orders. Change it in the editor.

Run it locally with `python -m http.server`.

Private files: [vault](https://github.com/dassey/private/tree/main/projects/pinaytreats) (owner only). Restore with `./vault.sh pull`.
