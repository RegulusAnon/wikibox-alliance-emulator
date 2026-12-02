# Wikibox Alliance Emulator

**Português** · [English](en/README.md) · [Español](es/README.md) · [Français](fr/README.md) · [Русский](ru/README.md)

**Emulador de infoboxes de alianças e organizações supranacionais**, com a mesma estética das caixas de informação das enciclopédias MediaWiki e um editor visual completo: bandeiras, Estados-membros, mapas, cores, textos e muito mais.

Roda **100% dentro do GitHub**. É um site estático publicado pelo GitHub Pages, sem servidor, sem banco de dados e sem etapa de build. Também dá para usar no GitHub Codespaces ou simplesmente abrindo o `index.html` no navegador.

> 🌐 **Demo:** https://regulusanon.github.io/wikibox-alliance-emulator/
> Outros idiomas: [English](https://regulusanon.github.io/wikibox-alliance-emulator/en/) · [Español](https://regulusanon.github.io/wikibox-alliance-emulator/es/) · [Français](https://regulusanon.github.io/wikibox-alliance-emulator/fr/) · [Русский](https://regulusanon.github.io/wikibox-alliance-emulator/ru/)

---

## ✨ Recursos

| | |
|---|---|
| 🎨 **Visual fiel** | Mesma tipografia, bordas, espaçamentos, cabeçalhos, links e bandeirinhas do infobox padrão (skin Vector). Opcionalmente, a caixa aparece dentro de uma página de artigo. |
| 🧱 **Editor por blocos** | Cabeçalhos, linhas rótulo/valor (com subitens "•"), texto livre, imagens lado a lado (bandeira + emblema), mapa e listas de membros. Arraste para reordenar, duplique, oculte ou remova. |
| 🏳️ **Bandeiras à vontade** | 270+ bandeiras de países e organizações (UE, ONU, ASEAN, Liga Árabe…), imagens por URL, envio de arquivo ou o **criador de bandeiras** embutido (faixas, cruzes, cantão, triângulo, estrelas, crescente, texto/emoji). |
| 🗺️ **Mapa automático** | Cada lista de membros pinta os países no mapa-múndi com a cor que você escolher. Enquadramento automático, por região ou manual, chave de cores e círculos para microestados. Itens fictícios podem ser ligados a um país real no mapa. |
| 🌍 **5 idiomas** | Interface e modelos em português, inglês, espanhol, francês e russo. Os nomes dos países saem automaticamente no idioma escolhido (mais de 10 opções). |
| ✍️ **Marcação estilo wiki** | `[[links]]`, `'''negrito'''`, `''itálico''`, `{{flag|br}}`, `{{small|…}}`, `{{ref|1}}`, listas com `*` e mais (veja a aba **Ajuda**). |
| 📤 **Exportação** | PNG em alta resolução (só a caixa ou a página inteira), SVG do mapa, projeto `.json` e **wikitexto** pronto para a predefinição `{{Infobox}}`. |
| 🔗 **Compartilhamento** | Gera um link com todo o projeto comprimido dentro da URL, sem nenhum servidor. |
| 💾 **Salvamento automático** | O projeto fica no navegador, com desfazer/refazer (Ctrl+Z / Ctrl+Y). Trocar de idioma mantém o projeto aberto. |
| 📱 **Responsivo** | Funciona no celular, alternando entre editor e pré-visualização. |

### Modelos incluídos
União Europeia · OTAN · Mercosul · BRICS · ASEAN · Liga Árabe · Grupo de Visegrado · União Econômica Eurasiática

Do mod *The Fire Rises*: Organização do Tratado de Defesa do Pacífico · Eixo da Resistência

Outros: *Pacto Pantheon* (exemplo fictício) · Em branco

Abra um modelo direto pela URL com `?preset=eu`, `?preset=nato`, `?preset=mercosul`, `?preset=brics`, `?preset=asean`, `?preset=arab`, `?preset=v4`, `?preset=eaeu`, `?preset=pdto`, `?preset=axis`, `?preset=pantheon` ou `?preset=blank`.

> Os dados dos modelos são ilustrativos e podem ficar desatualizados. Confira as informações antes de publicar.

---

## 🚀 Publicar no GitHub Pages

1. **Crie o repositório.** Envie esta pasta para um repositório novo chamado `wikibox-alliance-emulator` (ou faça um *fork*).
2. **Ative o Pages.** Em **Settings → Pages → Build and deployment → Source**, escolha **Deploy from a branch**, branch **main** e pasta **/ (root)**. Clique em **Save**.
3. **Aguarde 1 a 2 minutos.** O endereço aparece em **Settings → Pages**.

> **Publicação via GitHub Actions (opcional):** se a pasta `.github/workflows/` estiver no repositório, você pode escolher **GitHub Actions** como *Source*. O workflow valida os arquivos e as versões de idioma antes de publicar. Atenção: o envio de pastas pelo site do GitHub ignora pastas que começam com ponto (`.github`, `.devcontainer`). Para incluí-las, use `git` ou crie os arquivos com **Add file → Create new file**.

### Usar no GitHub Codespaces
Clique em **Code → Codespaces → Create codespace on main**. O servidor local sobe sozinho na porta 8000 e a pré-visualização abre automaticamente (configuração em `.devcontainer/`).

### Usar localmente
Basta abrir o `index.html` no navegador. Se preferir, sirva a pasta:
```bash
python3 -m http.server 8000
# acesse http://localhost:8000
```

---

## 🗂️ Estrutura

```
wikibox-alliance-emulator/
├── index.html                 # aplicação (português)
├── en/ es/ fr/ ru/            # versões em outros idiomas (index.html + README.md)
├── assets/
│   ├── css/infobox.css        # estética do infobox (o "emulador")
│   ├── css/editor.css         # interface do editor
│   ├── js/i18n.js             # traduções da interface
│   ├── js/app.js              # renderização, editor, mapa, exportações
│   ├── js/presets.js          # modelos prontos (adicione os seus aqui!)
│   └── img/                   # ícone e imagens do exemplo fictício
├── flags/4x3/*.svg            # 271 bandeiras (flag-icons, MIT)
├── vendor/
│   ├── html2canvas.min.js     # exportação PNG (MIT)
│   ├── world-map.js           # mapa-múndi vetorial (CC BY 4.0)
│   └── flag-list.js           # lista de códigos/nomes das bandeiras
├── tools/build-langs.py       # gera en/ es/ fr/ ru/ a partir do index.html
├── .github/workflows/pages.yml
├── .github/ISSUE_TEMPLATE/
└── .devcontainer/devcontainer.json
```

Todas as dependências estão **dentro do repositório**. Nada é carregado de CDNs externas.

### Traduções
- Textos da interface: `assets/js/i18n.js` (chave em português → `[en, es, fr, ru]`).
- Textos dos modelos: `assets/js/presets.js` (`P(pt, en, es, fr, ru)`).
- Depois de alterar o `index.html` da raiz, rode `python3 tools/build-langs.py` para atualizar as pastas de idioma.
- Ao publicar uma atualização, aumente o número `?v=` dos arquivos no `index.html` (ex.: `?v=2.0.0` → `?v=2.1.0`) para que os navegadores não usem versões antigas em cache.

---

## 🧩 Contribuindo com modelos

1. Monte a caixa no emulador.
2. Use **Exportar → Projeto (.json)**.
3. Adicione o conteúdo como uma nova entrada em `assets/js/presets.js` e abra um Pull Request, ou abra uma *issue* com o modelo **"Sugerir novo modelo"** e anexe o JSON.

Bandeiras próprias também podem ficar no repositório: coloque o arquivo em `assets/img/` e use o caminho relativo (por exemplo, `assets/img/minha-bandeira.svg`) na aba **Link (URL)** do seletor de bandeiras.

---

## ⚖️ Aviso

Este é um projeto independente que **emula o layout** de caixas de informação no estilo MediaWiki. Ele não tem vínculo com a Wikimedia Foundation nem com qualquer enciclopédia, e não usa nomes, logotipos ou marcas delas. As bandeiras e os dados de organizações reais servem apenas para ilustração.

## 📜 Créditos e licenças

- **Código:** MIT © Pantheon Team (veja [`LICENSE`](LICENSE)).
- **Bandeiras:** [flag-icons](https://github.com/lipis/flag-icons), MIT (`flags/LICENSE-flag-icons.txt`).
- **Mapa-múndi:** [@svg-maps/world](https://github.com/VictorCazanave/svg-maps), CC BY 4.0 (`vendor/LICENSE-svg-maps-world.md`).
- **Bandeira do Eixo da Resistência** (`assets/img/axis-of-resistance.webp`): imagem publicada por [Workers World](https://www.workers.org/wp-content/uploads/axis-of-resistance072724.png); direitos de seus respectivos titulares.
- **Exportação PNG:** [html2canvas](https://github.com/niklasvh/html2canvas), MIT (`vendor/LICENSE-html2canvas.txt`).

---

<p align="center"><b>Powered by Pantheon Team</b></p>
