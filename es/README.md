# Wikibox Alliance Emulator

[Português](../README.md) · [English](../en/README.md) · **Español** · [Français](../fr/README.md) · [Русский](../ru/README.md)

**Emulador de infoboxes de alianzas y organizaciones supranacionales.** Reproduce el aspecto de las cajas de información de las enciclopedias MediaWiki e incluye un editor visual completo: banderas, Estados miembros, mapas, colores, textos y mucho más.

Funciona **100 % dentro de GitHub**. Es un sitio estático publicado con GitHub Pages: sin servidor, sin base de datos y sin compilación. También puedes usarlo en GitHub Codespaces o simplemente abrir `index.html` en el navegador.

> 🌐 **Demo:** https://regulusanon.github.io/wikibox-alliance-emulator/es/

---

## ✨ Funciones

| | |
|---|---|
| 🎨 **Aspecto fiel** | Misma tipografía, bordes, espaciados, encabezados, enlaces y banderitas que el infobox estándar (skin Vector). La caja puede mostrarse dentro de una página de artículo. |
| 🧱 **Editor por bloques** | Encabezados, filas etiqueta/valor (con subelementos "•"), texto libre, imágenes una junto a otra (bandera + emblema), mapa y listas de miembros. Arrastra para reordenar, duplica, oculta o elimina. |
| 🏳️ **Banderas a tu gusto** | Más de 270 banderas de países y organizaciones (UE, ONU, ASEAN, Liga Árabe…), imágenes por URL, archivos subidos o el **creador de banderas** integrado (franjas, cruces, cantón, triángulo, estrellas, media luna, texto/emoji). |
| 🗺️ **Mapa automático** | Cada lista de miembros colorea sus países en el mapamundi con el color que elijas. Encuadre automático, por región o manual, clave de colores y círculos para microestados. Los elementos ficticios pueden vincularse a un país real del mapa. |
| 🌍 **5 idiomas** | Interfaz y plantillas en portugués, inglés, español, francés y ruso. Los nombres de los países se generan automáticamente en el idioma elegido (más de 10 opciones). |
| ✍️ **Marcado estilo wiki** | `[[enlaces]]`, `'''negrita'''`, `''cursiva''`, `{{flag|br}}`, `{{small|…}}`, `{{ref|1}}`, listas con `*` y más (mira la pestaña **Ayuda**). |
| 📤 **Exportación** | PNG de alta resolución (solo la caja o la página entera), SVG del mapa, proyecto `.json` y **wikitexto** listo para la plantilla `{{Infobox}}`. |
| 🔗 **Compartir** | Genera un enlace con todo el proyecto comprimido dentro de la URL, sin servidor. |
| 💾 **Guardado automático** | El proyecto se guarda en el navegador, con deshacer/rehacer (Ctrl+Z / Ctrl+Y). Cambiar de idioma mantiene el proyecto abierto. |
| 📱 **Adaptable** | Funciona en el móvil, alternando entre editor y vista previa. |

### Plantillas incluidas
Unión Europea · OTAN · Mercosur · BRICS · ASEAN · Liga Árabe · Grupo de Visegrado · Unión Económica Euroasiática

Del mod *The Fire Rises*: Organización del Tratado de Defensa del Pacífico · Eje de la Resistencia

Otros: *Pacto Pantheon* (ejemplo ficticio) · En blanco

Abre una plantilla directamente desde la URL con `?preset=eu`, `?preset=nato`, `?preset=mercosul`, `?preset=brics`, `?preset=asean`, `?preset=arab`, `?preset=v4`, `?preset=eaeu`, `?preset=pdto`, `?preset=axis`, `?preset=pantheon` o `?preset=blank`.

> Los datos de las plantillas son ilustrativos y pueden quedar desactualizados. Verifica la información antes de publicar.

---

## 🚀 Publicar en GitHub Pages

1. **Crea el repositorio.** Sube el proyecto a un repositorio nuevo llamado `wikibox-alliance-emulator` (o haz un *fork*).
2. **Activa Pages.** En **Settings → Pages → Build and deployment → Source**, elige **Deploy from a branch**, rama **main** y carpeta **/ (root)**. Pulsa **Save**.
3. **Espera 1 o 2 minutos.** La dirección aparece en **Settings → Pages**. La versión en español está en `/es/`.

> **Publicación con GitHub Actions (opcional):** si `.github/workflows/` está en el repositorio, puedes elegir **GitHub Actions** como *Source*. El workflow revisa los archivos y las versiones de idioma antes de publicar. Ojo: al subir carpetas desde la web de GitHub se omiten las que empiezan por punto (`.github`, `.devcontainer`). Usa `git` o crea esos archivos con **Add file → Create new file**.

### GitHub Codespaces
Pulsa **Code → Codespaces → Create codespace on main**. Un servidor local arranca en el puerto 8000 y la vista previa se abre sola (ver `.devcontainer/`).

### En local
Basta con abrir `index.html` en el navegador, o servir la carpeta:
```bash
python3 -m http.server 8000
# abre http://localhost:8000/es/
```

---

## 🗂️ Estructura

```
wikibox-alliance-emulator/
├── index.html                 # aplicación (portugués)
├── en/ es/ fr/ ru/            # otros idiomas (index.html + README.md)
├── assets/
│   ├── css/infobox.css        # aspecto del infobox (el "emulador")
│   ├── css/editor.css         # interfaz del editor
│   ├── js/i18n.js             # traducciones de la interfaz
│   ├── js/app.js              # renderizado, editor, mapa, exportaciones
│   ├── js/presets.js          # plantillas (¡añade las tuyas!)
│   └── img/                   # icono e imágenes del ejemplo ficticio
├── flags/4x3/*.svg            # 271 banderas (flag-icons, MIT)
├── vendor/
│   ├── html2canvas.min.js     # exportación PNG (MIT)
│   ├── world-map.js           # mapamundi vectorial (CC BY 4.0)
│   └── flag-list.js           # códigos/nombres de banderas
├── tools/build-langs.py       # genera en/ es/ fr/ ru/ a partir de index.html
├── .github/workflows/pages.yml
├── .github/ISSUE_TEMPLATE/
└── .devcontainer/devcontainer.json
```

Todas las dependencias están **dentro del repositorio**. No se carga nada desde CDN externas.

### Traducciones
- Textos de la interfaz: `assets/js/i18n.js` (clave en portugués → `[en, es, fr, ru]`).
- Textos de las plantillas: `assets/js/presets.js` (`P(pt, en, es, fr, ru)`).
- Tras editar el `index.html` raíz, ejecuta `python3 tools/build-langs.py` para actualizar las carpetas de idioma.

---

## 🧩 Contribuir con plantillas

1. Crea la caja en el emulador.
2. Usa **Exportar → Proyecto (.json)**.
3. Añádela como nueva entrada en `assets/js/presets.js` y abre un Pull Request, o abre una *issue* con el formulario **"Sugerir novo modelo"** y adjunta el JSON.

Las banderas propias también pueden vivir en el repositorio: pon el archivo en `assets/img/` y usa su ruta relativa (por ejemplo, `assets/img/mi-bandera.svg`) en la pestaña **Enlace (URL)** del selector de banderas.

---

## ⚖️ Aviso

Es un proyecto independiente que **emula el diseño** de las cajas de información estilo MediaWiki. No tiene vínculo con la Wikimedia Foundation ni con ninguna enciclopedia, y no usa sus nombres, logotipos ni marcas. Las banderas y los datos de organizaciones reales son solo ilustrativos.

## 📜 Créditos y licencias

- **Código:** MIT © Pantheon Team (ver [`LICENSE`](../LICENSE)).
- **Banderas:** [flag-icons](https://github.com/lipis/flag-icons), MIT.
- **Mapamundi:** [@svg-maps/world](https://github.com/VictorCazanave/svg-maps), CC BY 4.0.
- **Bandera del Eje de la Resistencia** (`assets/img/axis-of-resistance.webp`): imagen publicada por [Workers World](https://www.workers.org/wp-content/uploads/axis-of-resistance072724.png); derechos de sus respectivos titulares.
- **Exportación PNG:** [html2canvas](https://github.com/niklasvh/html2canvas), MIT.

---

<p align="center"><b>Powered by Pantheon Team</b></p>
