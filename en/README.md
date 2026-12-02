# Wikibox Alliance Emulator

[Português](../README.md) · **English** · [Español](../es/README.md) · [Français](../fr/README.md) · [Русский](../ru/README.md)

**An emulator of infoboxes for alliances and supranational organizations.** It looks like the information boxes of MediaWiki encyclopedias and comes with a full visual editor for flags, member states, maps, colors, text and more.

It runs **entirely on GitHub**. It is a static site published with GitHub Pages: no server, no database, no build step. You can also use it in GitHub Codespaces or just open `index.html` in your browser.

> 🌐 **Demo:** https://regulusanon.github.io/wikibox-alliance-emulator/en/

---

## ✨ Features

| | |
|---|---|
| 🎨 **Faithful look** | Same typography, borders, spacing, headers, links and flag icons as the standard infobox (Vector skin). The box can optionally sit inside an article page. |
| 🧱 **Block editor** | Headers, label/value rows (with "•" sub-items), free text, side-by-side images (flag + emblem), a map and member lists. Drag to reorder, duplicate, hide or remove. |
| 🏳️ **Flags your way** | 270+ flags of countries and organizations (EU, UN, ASEAN, Arab League…), images by URL, file uploads, or the built-in **flag creator** (stripes, crosses, canton, triangle, stars, crescent, text/emoji). |
| 🗺️ **Automatic map** | Each member list colors its countries on the world map in the color you choose. Automatic, regional or manual framing, a color key and circles for microstates. Fictional entries can be linked to a real country on the map. |
| 🌍 **5 languages** | Interface and templates in Portuguese, English, Spanish, French and Russian. Country names are generated automatically in the language you pick (10+ options). |
| ✍️ **Wiki-style markup** | `[[links]]`, `'''bold'''`, `''italic''`, `{{flag|br}}`, `{{small|…}}`, `{{ref|1}}`, `*` lists and more (see the **Help** tab). |
| 📤 **Export** | High-resolution PNG (box only or full page), map SVG, `.json` project and **wikitext** ready for the `{{Infobox}}` template. |
| 🔗 **Sharing** | Creates a link with the whole project compressed into the URL. No server involved. |
| 💾 **Autosave** | The project is kept in your browser, with undo/redo (Ctrl+Z / Ctrl+Y). Switching languages keeps your project open. |
| 📱 **Responsive** | Works on phones, switching between editor and preview. |

### Included templates
European Union · NATO · Mercosur · BRICS · ASEAN · Arab League · Visegrád Group · Eurasian Economic Union

From the *The Fire Rises* mod: Pacific Defense Treaty Organization · Axis of Resistance

Other: *Pantheon Pact* (fictional example) · Blank

Open a template straight from the URL with `?preset=eu`, `?preset=nato`, `?preset=mercosul`, `?preset=brics`, `?preset=asean`, `?preset=arab`, `?preset=v4`, `?preset=eaeu`, `?preset=pdto`, `?preset=axis`, `?preset=pantheon` or `?preset=blank`.

> Template data is illustrative and may become outdated. Check the facts before publishing.

---

## 🚀 Publish on GitHub Pages

1. **Create the repository.** Push the project to a new repository named `wikibox-alliance-emulator` (or fork it).
2. **Turn on Pages.** In **Settings → Pages → Build and deployment → Source**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**. Click **Save**.
3. **Wait 1–2 minutes.** The address appears in **Settings → Pages**. The English version is at `/en/`.

> **Publishing with GitHub Actions (optional):** if `.github/workflows/` is in the repository, you can pick **GitHub Actions** as the *Source*. The workflow checks the files and language versions before publishing. Note: uploading folders through the GitHub website skips folders whose names start with a dot (`.github`, `.devcontainer`). Use `git`, or create those files with **Add file → Create new file**.

### GitHub Codespaces
Click **Code → Codespaces → Create codespace on main**. A local server starts on port 8000 and the preview opens automatically (see `.devcontainer/`).

### Locally
Just open `index.html` in your browser, or serve the folder:
```bash
python3 -m http.server 8000
# open http://localhost:8000/en/
```

---

## 🗂️ Structure

```
wikibox-alliance-emulator/
├── index.html                 # app (Portuguese)
├── en/ es/ fr/ ru/            # other languages (index.html + README.md)
├── assets/
│   ├── css/infobox.css        # infobox look (the "emulator")
│   ├── css/editor.css         # editor interface
│   ├── js/i18n.js             # interface translations
│   ├── js/app.js              # rendering, editor, map, exports
│   ├── js/presets.js          # ready-made templates (add yours here!)
│   └── img/                   # icon and fictional example images
├── flags/4x3/*.svg            # 271 flags (flag-icons, MIT)
├── vendor/
│   ├── html2canvas.min.js     # PNG export (MIT)
│   ├── world-map.js           # vector world map (CC BY 4.0)
│   └── flag-list.js           # flag codes/names
├── tools/build-langs.py       # builds en/ es/ fr/ ru/ from index.html
├── .github/workflows/pages.yml
├── .github/ISSUE_TEMPLATE/
└── .devcontainer/devcontainer.json
```

Every dependency lives **inside the repository**. Nothing is loaded from external CDNs.

### Translations
- Interface text: `assets/js/i18n.js` (Portuguese key → `[en, es, fr, ru]`).
- Template text: `assets/js/presets.js` (`P(pt, en, es, fr, ru)`).
- After editing the root `index.html`, run `python3 tools/build-langs.py` to refresh the language folders.

---

## 🧩 Contributing templates

1. Build the box in the emulator.
2. Use **Export → Project (.json)**.
3. Add it as a new entry in `assets/js/presets.js` and open a Pull Request, or open an issue with the **"Sugerir novo modelo"** (suggest a new template) form and attach the JSON.

Custom flags can live in the repository too: put the file in `assets/img/` and use its relative path (for example, `assets/img/my-flag.svg`) in the **Link (URL)** tab of the flag picker.

---

## ⚖️ Disclaimer

This is an independent project that **emulates the layout** of MediaWiki-style information boxes. It is not affiliated with the Wikimedia Foundation or any encyclopedia, and it does not use their names, logos or trademarks. Flags and data about real organizations are for illustration only.

## 📜 Credits and licenses

- **Code:** MIT © Pantheon Team (see [`LICENSE`](../LICENSE)).
- **Flags:** [flag-icons](https://github.com/lipis/flag-icons), MIT.
- **World map:** [@svg-maps/world](https://github.com/VictorCazanave/svg-maps), CC BY 4.0.
- **Axis of Resistance flag** (`assets/img/axis-of-resistance.webp`): image published by [Workers World](https://www.workers.org/wp-content/uploads/axis-of-resistance072724.png); rights belong to their respective owners.
- **PNG export:** [html2canvas](https://github.com/niklasvh/html2canvas), MIT.

---

<p align="center"><b>Powered by Pantheon Team</b></p>
