# Wikibox Alliance Emulator

[Português](../README.md) · [English](../en/README.md) · [Español](../es/README.md) · **Français** · [Русский](../ru/README.md)

**Un émulateur d'infobox pour les alliances et les organisations supranationales.** Il reprend l'apparence des boîtes d'information des encyclopédies MediaWiki et propose un éditeur visuel complet : drapeaux, États membres, cartes, couleurs, textes et bien plus.

Il fonctionne **entièrement sur GitHub**. C'est un site statique publié avec GitHub Pages : ni serveur, ni base de données, ni étape de compilation. Vous pouvez aussi l'utiliser dans GitHub Codespaces ou simplement ouvrir `index.html` dans votre navigateur.

> 🌐 **Démo :** https://regulusanon.github.io/wikibox-alliance-emulator/fr/

---

## ✨ Fonctionnalités

| | |
|---|---|
| 🎨 **Apparence fidèle** | Même typographie, bordures, espacements, en-têtes, liens et petits drapeaux que l'infobox standard (habillage Vector). La boîte peut s'afficher dans une page d'article. |
| 🧱 **Éditeur par blocs** | En-têtes, lignes libellé/valeur (avec sous-éléments « • »), texte libre, images côte à côte (drapeau + emblème), carte et listes de membres. Glissez pour réordonner, dupliquez, masquez ou supprimez. |
| 🏳️ **Drapeaux à volonté** | Plus de 270 drapeaux de pays et d'organisations (UE, ONU, ASEAN, Ligue arabe…), images par URL, fichiers envoyés ou le **créateur de drapeaux** intégré (bandes, croix, canton, triangle, étoiles, croissant, texte/emoji). |
| 🗺️ **Carte automatique** | Chaque liste de membres colorie ses pays sur la carte du monde, dans la couleur choisie. Cadrage automatique, par région ou manuel, légende des couleurs et cercles pour les micro-États. Les éléments fictifs peuvent être liés à un pays réel sur la carte. |
| 🌍 **5 langues** | Interface et modèles en portugais, anglais, espagnol, français et russe. Les noms de pays sont générés automatiquement dans la langue choisie (plus de 10 options). |
| ✍️ **Balisage de style wiki** | `[[liens]]`, `'''gras'''`, `''italique''`, `{{flag|br}}`, `{{small|…}}`, `{{ref|1}}`, listes avec `*` et plus (voir l'onglet **Aide**). |
| 📤 **Export** | PNG haute résolution (boîte seule ou page entière), SVG de la carte, projet `.json` et **wikicode** prêt pour le modèle `{{Infobox}}`. |
| 🔗 **Partage** | Crée un lien contenant tout le projet compressé dans l'URL, sans serveur. |
| 💾 **Enregistrement automatique** | Le projet est conservé dans le navigateur, avec annuler/rétablir (Ctrl+Z / Ctrl+Y). Changer de langue garde le projet ouvert. |
| 📱 **Adaptatif** | Fonctionne sur mobile, en alternant entre éditeur et aperçu. |

### Modèles inclus
Union européenne · OTAN · Mercosur · BRICS · ASEAN · Ligue arabe · Groupe de Visegrád · Union économique eurasiatique

Du mod *The Fire Rises* : Organisation du traité de défense du Pacifique · Axe de la résistance

Autres : *Pacte Pantheon* (exemple fictif) · Vierge

Ouvrez un modèle directement depuis l'URL avec `?preset=eu`, `?preset=nato`, `?preset=mercosul`, `?preset=brics`, `?preset=asean`, `?preset=arab`, `?preset=v4`, `?preset=eaeu`, `?preset=pdto`, `?preset=axis`, `?preset=pantheon` ou `?preset=blank`.

> Les données des modèles sont illustratives et peuvent devenir obsolètes. Vérifiez-les avant de publier.

---

## 🚀 Publier sur GitHub Pages

1. **Créez le dépôt.** Envoyez le projet dans un nouveau dépôt nommé `wikibox-alliance-emulator` (ou faites un *fork*).
2. **Activez Pages.** Dans **Settings → Pages → Build and deployment → Source**, choisissez **Deploy from a branch**, branche **main**, dossier **/ (root)**. Cliquez sur **Save**.
3. **Patientez 1 à 2 minutes.** L'adresse s'affiche dans **Settings → Pages**. La version française se trouve dans `/fr/`.

> **Publication avec GitHub Actions (facultatif) :** si `.github/workflows/` est présent dans le dépôt, vous pouvez choisir **GitHub Actions** comme *Source*. Le workflow vérifie les fichiers et les versions linguistiques avant de publier. Attention : l'envoi de dossiers depuis le site de GitHub ignore ceux dont le nom commence par un point (`.github`, `.devcontainer`). Utilisez `git`, ou créez ces fichiers avec **Add file → Create new file**.

### GitHub Codespaces
Cliquez sur **Code → Codespaces → Create codespace on main**. Un serveur local démarre sur le port 8000 et l'aperçu s'ouvre automatiquement (voir `.devcontainer/`).

### En local
Ouvrez simplement `index.html` dans le navigateur, ou servez le dossier :
```bash
python3 -m http.server 8000
# ouvrez http://localhost:8000/fr/
```

---

## 🗂️ Structure

```
wikibox-alliance-emulator/
├── index.html                 # application (portugais)
├── en/ es/ fr/ ru/            # autres langues (index.html + README.md)
├── assets/
│   ├── css/infobox.css        # apparence de l'infobox (l'« émulateur »)
│   ├── css/editor.css         # interface de l'éditeur
│   ├── js/i18n.js             # traductions de l'interface
│   ├── js/app.js              # rendu, éditeur, carte, exports
│   ├── js/presets.js          # modèles (ajoutez les vôtres !)
│   └── img/                   # icône et images de l'exemple fictif
├── flags/4x3/*.svg            # 271 drapeaux (flag-icons, MIT)
├── vendor/
│   ├── html2canvas.min.js     # export PNG (MIT)
│   ├── world-map.js           # carte du monde vectorielle (CC BY 4.0)
│   └── flag-list.js           # codes/noms des drapeaux
├── tools/build-langs.py       # génère en/ es/ fr/ ru/ à partir d'index.html
├── .github/workflows/pages.yml
├── .github/ISSUE_TEMPLATE/
└── .devcontainer/devcontainer.json
```

Toutes les dépendances sont **dans le dépôt**. Rien n'est chargé depuis un CDN externe.

### Traductions
- Textes de l'interface : `assets/js/i18n.js` (clé en portugais → `[en, es, fr, ru]`).
- Textes des modèles : `assets/js/presets.js` (`P(pt, en, es, fr, ru)`).
- Après avoir modifié l'`index.html` racine, lancez `python3 tools/build-langs.py` pour mettre à jour les dossiers de langue.

---

## 🧩 Proposer des modèles

1. Composez la boîte dans l'émulateur.
2. Utilisez **Exporter → Projet (.json)**.
3. Ajoutez-la comme nouvelle entrée dans `assets/js/presets.js` et ouvrez une Pull Request, ou ouvrez une *issue* avec le formulaire **« Sugerir novo modelo »** en joignant le JSON.

Vos propres drapeaux peuvent aussi vivre dans le dépôt : placez le fichier dans `assets/img/` et utilisez son chemin relatif (par exemple `assets/img/mon-drapeau.svg`) dans l'onglet **Lien (URL)** du sélecteur de drapeaux.

---

## ⚖️ Avertissement

Ce projet indépendant **émule la mise en page** des boîtes d'information de style MediaWiki. Il n'a aucun lien avec la Wikimedia Foundation ni avec aucune encyclopédie, et n'utilise ni leurs noms, ni leurs logos, ni leurs marques. Les drapeaux et les données d'organisations réelles sont donnés à titre d'illustration.

## 📜 Crédits et licences

- **Code :** MIT © Pantheon Team (voir [`LICENSE`](../LICENSE)).
- **Drapeaux :** [flag-icons](https://github.com/lipis/flag-icons), MIT.
- **Carte du monde :** [@svg-maps/world](https://github.com/VictorCazanave/svg-maps), CC BY 4.0.
- **Drapeau de l'Axe de la résistance** (`assets/img/axis-of-resistance.webp`) : image publiée par [Workers World](https://www.workers.org/wp-content/uploads/axis-of-resistance072724.png) ; droits réservés à leurs titulaires.
- **Export PNG :** [html2canvas](https://github.com/niklasvh/html2canvas), MIT.

---

<p align="center"><b>Powered by Pantheon Team</b></p>
