/* ==========================================================================
   Wikibox Alliance Emulator — aplicação principal
   100% estática: roda no GitHub Pages, em Codespaces ou abrindo o index.html.
   Powered by Pantheon Team.
   ========================================================================== */
(() => {
  'use strict';

  const I18N = window.WBX_I18N;
  const t = I18N.t;
  const BASE = I18N.base; // '' na raiz, '../' nas pastas de idioma
  const rel = (u) => (u && !/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(u) ? BASE + u : u);

  /* ------------------------------------------------------------------ utils */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
  const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

  function el(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'value') e.value = v;
      else if (k === 'checked') e.checked = !!v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(k));
    return e;
  }

  function toast(msg, ms = 2200) {
    const node = $('#toast'); node.textContent = msg; node.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => node.classList.remove('show'), ms);
  }
  function download(data, name, type = 'application/octet-stream') {
    const blob = data instanceof Blob ? data : new Blob([data], { type });
    const a = el('a', { href: URL.createObjectURL(blob), download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch { return false; }
  }
  function safeUrl(u) {
    u = String(u ?? '').trim();
    if (!u) return '';
    const m = u.match(/^([a-z][a-z0-9+.-]*):/i);
    if (m && !/^(https?|data)$/i.test(m[1])) return '';
    if (/^data:/i.test(u) && !/^data:image\//i.test(u)) return '';
    return u;
  }
  const cssColor = (c) => (/^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i.test(String(c || '').trim()) ? String(c).trim() : '');

  /* -------------------------------------------------------------- países */
  const ORG_CODES = new Set(['arab', 'asean', 'cefta', 'eac', 'pc', 'un', 'eu', 'xx']);
  const dnCache = {};
  function displayNames(lang) {
    if (!(lang in dnCache)) { try { dnCache[lang] = new Intl.DisplayNames([lang], { type: 'region' }); } catch { dnCache[lang] = null; } }
    return dnCache[lang];
  }
  const COUNTRIES = (window.WBX_FLAGS || []).map(([code, en]) => ({ code, en, pt: nameIn(code, 'pt-BR', en), loc: nameIn(code, I18N.locale, en) }))
    .sort((a, b) => a.loc.localeCompare(b.loc, I18N.locale));
  const BYCODE = Object.fromEntries(COUNTRIES.map((c) => [c.code, c]));
  const BYNAME = new Map();
  COUNTRIES.forEach((c) => { BYNAME.set(norm(c.loc), c.code); BYNAME.set(norm(c.pt), c.code); BYNAME.set(norm(c.en), c.code); BYNAME.set(c.code, c.code); });

  function nameIn(code, lang, en) {
    const fix = I18N.ORG_NAMES[lang.slice(0, 2)]?.[code];
    if (fix) return fix;
    if (/^[a-z]{2}$/.test(code)) {
      const dn = displayNames(lang);
      if (dn) { try { const n = dn.of(code.toUpperCase()); if (n && n !== code.toUpperCase()) return n; } catch { /* */ } }
    }
    return en ?? BYCODE[code]?.en ?? code;
  }
  const nameFor = (code) => nameIn(code, state?.theme?.nameLang || I18N.locale, BYCODE[code]?.en);
  const resolveCode = (s) => BYNAME.get(norm(s)) || null;

  function flagSrc(f) {
    if (!f) return '';
    if (f.kind === 'iso') return BYCODE[f.value] ? `${BASE}flags/4x3/${f.value}.svg` : '';
    if (f.kind === 'url') return rel(safeUrl(f.value));
    if (f.kind === 'upload' || f.kind === 'custom') return safeUrl(f.value);
    return '';
  }
  const flagImg = (src) => (src ? `<img class="wbx-flag" src="${esc(src)}" alt="">` : '');

  /* ------------------------------------------------------- marcação wiki */
  function wiki(src) {
    if (src == null || src === '') return '';
    let s = esc(src).replace(/&lt;br\s*\/?&gt;/gi, '\n');
    // [[Alvo|texto]]  ·  [[!Alvo]] = link vermelho
    s = s.replace(/\[\[([^[\]|]+)(?:\|([^[\]]+))?\]\]/g, (m, tg, l) => {
      const red = tg.startsWith('!'); if (red) tg = tg.slice(1);
      return `<a href="#"${red ? ' class="new"' : ''} title="${tg}">${l ?? tg}</a>`;
    });
    // [https://url texto]
    s = s.replace(/\[(https?:\/\/[^\s\]]+)(?:\s+([^\]]+))?\]/g, (m, u, l) => `<a href="${u}" target="_blank" rel="noopener" class="external">${l ?? u}</a>`);
    // {{predefinições}} — das mais internas para fora
    for (let i = 0; i < 12 && /\{\{[^{}]*\}\}/.test(s); i++) {
      s = s.replace(/\{\{([^{}]*)\}\}/g, (m, inner) => tpl(inner.split('|').map((x) => x.trim())));
    }
    s = s.replace(/'''(.+?)'''/g, '<b>$1</b>').replace(/''(.+?)''/g, '<i>$1</i>');
    // linhas e listas
    let html = ''; let buf = []; let list = [];
    const fb = () => { if (buf.length) { html += buf.join('<br>'); buf = []; } };
    const fl = () => { if (list.length) { html += `<ul class="wbx-ul">${list.join('')}</ul>`; list = []; } };
    for (const ln of s.split('\n')) {
      const m = ln.match(/^\s*\*\s?(.*)$/);
      if (m) { fb(); list.push(`<li>${m[1]}</li>`); } else { fl(); buf.push(ln); }
    }
    fb(); fl();
    return html;
  }

  function tpl(a) {
    const n = (a[0] || '').toLowerCase();
    const rest = a.slice(1).join('|');
    const raw = (x) => String(x ?? '').replace(/&amp;/g, '&').replace(/&quot;/g, '"');
    switch (n) {
      case 'flag': case 'flagcountry': case 'bandeira': {
        const c = resolveCode(raw(a[1])); if (!c) return a[1] || '';
        return flagImg(`${BASE}flags/4x3/${c}.svg`) + `<a href="#" title="${esc(nameFor(c))}">${a[2] || esc(nameFor(c))}</a>`;
      }
      case 'flagicon': case 'bandeirinha': {
        const c = resolveCode(raw(a[1])); return c ? flagImg(`${BASE}flags/4x3/${c}.svg`) : '';
      }
      case 'small': return `<small>${rest}</small>`;
      case 'big': return `<span style="font-size:120%">${rest}</span>`;
      case 'nowrap': return `<span style="white-space:nowrap">${rest}</span>`;
      case 'ref': case 'efn': case 'nota': return `<sup class="reference"><a href="#">[${a[1] || '*'}]</a></sup>`;
      case 'color': case 'cor': { const c = cssColor(raw(a[1])); return c ? `<span style="color:${c}">${a.slice(2).join('|')}</span>` : a.slice(2).join('|'); }
      case 'swatch': case 'legenda': {
        const c = cssColor(raw(a[1]));
        return `<span class="wbx-swatch" style="display:inline-block;width:1em;height:1em;border:1px solid #72777d;vertical-align:-2px;margin-right:.35em;background:${c}"></span>${a.slice(2).join('|')}`;
      }
      case 'lang': { const l = /^[a-z-]+$/i.test(a[1] || '') ? a[1] : ''; return `<i lang="${l}">${a.slice(2).join('|')}</i>`; }
      case 'img': case 'imagem': {
        const u = rel(safeUrl(raw(a[1]))); const w = Math.min(600, parseInt(a[2], 10) || 100);
        return u ? `<img src="${esc(u)}" alt="" style="width:${w}px;max-width:100%">` : '';
      }
      case 'hr': return '<hr style="border:0;border-top:1px solid #a2a9b1;margin:.3em 0">';
      default: return '&#123;&#123;' + a.join('|') + '&#125;&#125;';
    }
  }
  const stripTags = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; };

  /* --------------------------------------------------------------- estado */
  const DEFAULT_THEME = {
    width: 22, fontScale: 88, boxBg: '#f8f9fa', border: '#a2a9b1', headerBg: '#eaecf0', titleBg: '', titleColor: '#000000',
    link: '#3366cc', mapLand: '#d0d0d0', mapStroke: '#ffffff', mapSea: '#ffffff', nameLang: I18N.locale,
    showText: t('mostrar'), hideText: t('esconder'), flagBorder: true,
  };
  const BLOCK_DEFAULTS = {
    header: { text: t('Cabeçalho'), bg: '' },
    row: { label: t('Rótulo'), value: t('Valor'), indent: false },
    text: { text: t('Texto livre'), align: 'center' },
    images: { items: [] },
    map: { mode: 'auto', fit: 'auto', viewBox: '', caption: '', legend: true, frame: true, micro: true, src: { kind: 'none', value: '' } },
    members: { label: t('Membros'), items: [], layout: 'full', collapsible: true, collapsed: false, columns: 1, linkNames: true, onMap: true, mapColor: '#2a4f8f', legend: '' },
  };
  const TYPE_LABEL = { header: t('Cabeçalho'), row: t('Linha'), text: t('Texto'), images: t('Imagens'), map: t('Mapa'), members: t('Membros') };

  let state = null;
  const openBlocks = new Set();
  let currentTab = 'blocos';

  function normalize(s) {
    s = s && typeof s === 'object' ? s : {};
    s.title = s.title ?? '';
    s.subtitle = s.subtitle ?? '';
    s.theme = { ...DEFAULT_THEME, ...(s.theme || {}) };
    s.page = { show: false, tagline: t('Origem: a enciclopédia livre.'), intro: '', ...(s.page || {}) };
    s.blocks = (Array.isArray(s.blocks) ? s.blocks : []).filter((b) => b && BLOCK_DEFAULTS[b.type]).map((b) => {
      const nb = { ...clone(BLOCK_DEFAULTS[b.type]), ...b, id: b.id || uid() };
      if (nb.items) nb.items = nb.items.map((it) => ({ ...it, id: it.id || uid() }));
      if (b.type === 'images') nb.items = nb.items.map((it) => ({ src: { kind: 'none', value: '' }, caption: '', width: 125, border: true, ...it }));
      if (b.type === 'members') nb.items = nb.items.map((it) => ({ flag: { kind: 'none', value: '' }, name: '', note: '', mapAs: '', ...it }));
      return nb;
    });
    return s;
  }

  /* ----------------------------------------------------------------- mapa */
  const WORLD = window.WBX_WORLD;
  const VB_FULL = WORLD ? WORLD.viewBox.split(' ').map(Number) : [0, 0, 1010, 666];
  let BBOX = null;
  function bboxes() {
    if (BBOX) return BBOX;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', WORLD.viewBox);
    svg.style.cssText = `position:absolute;left:-99999px;top:0;width:${VB_FULL[2]}px;height:${VB_FULL[3]}px;visibility:hidden`;
    for (const [id, , d] of WORLD.locations) { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.dataset.id = id; svg.append(p); }
    document.body.append(svg);
    BBOX = {};
    for (const p of svg.children) { const b = p.getBBox(); BBOX[p.dataset.id] = { x: b.x, y: b.y, w: b.width, h: b.height }; }
    svg.remove();
    return BBOX;
  }
  const REGIONS = {
    world: { label: t('Mundo inteiro'), ids: null },
    europe: { label: t('Europa'), ids: ['is', 'pt', 'fi', 'cy', 'gr', 'ua', 'es', 'gb'] },
    atlantic: { label: t('Atlântico Norte'), ids: ['us', 'ca', 'tr', 'fi', 'is', 'pt', 'mx'] },
    africa: { label: t('África'), ids: ['ma', 'za', 'eg', 'so', 'sn', 'mg', 'tn'] },
    'north-america': { label: t('América do Norte e Central'), ids: ['ca', 'us', 'mx', 'pa', 'cu'] },
    'south-america': { label: t('América do Sul'), ids: ['co', 've', 'br', 'cl', 'ar', 'ec'] },
    americas: { label: t('Américas'), ids: ['ca', 'us', 'br', 'cl', 'ar', 'mx'] },
    'middle-east': { label: t('Oriente Médio'), ids: ['eg', 'tr', 'ir', 'ye', 'om', 'iq'] },
    asia: { label: t('Ásia'), ids: ['tr', 'jp', 'id', 'in', 'mn', 'sa', 'kz'] },
    'se-asia': { label: t('Sudeste Asiático'), ids: ['mm', 'ph', 'id', 'tl', 'vn'] },
    oceania: { label: t('Oceania'), ids: ['au', 'nz', 'pg', 'fj'] },
  };

  function mapColors(st) {
    const col = {};
    const ids = new Set(WORLD ? WORLD.locations.map((l) => l[0]) : []);
    for (const b of st.blocks) {
      if (b.type !== 'members' || b.onMap === false || !cssColor(b.mapColor)) continue;
      for (const it of b.items) {
        let id = it.mapAs ? String(it.mapAs).toLowerCase().trim() : (it.flag?.kind === 'iso' ? it.flag.value : '');
        if (id && !ids.has(id)) id = resolveCode(id) || '';
        if (id && ids.has(id) && !(id in col)) col[id] = cssColor(b.mapColor);
      }
    }
    return col;
  }

  function viewBoxFor(b, colors) {
    const [FX, FY, FW, FH] = VB_FULL;
    if (b.fit === 'custom') {
      const v = String(b.viewBox || '').trim().split(/[\s,]+/).map(Number);
      if (v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0) return v;
    }
    let ids = b.fit === 'auto' ? Object.keys(colors) : (REGIONS[b.fit]?.ids || null);
    const bb = bboxes();
    if (!ids || !ids.length) ids = Object.keys(bb);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const id of ids) { const r = bb[id]; if (!r) continue; x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h); }
    if (!Number.isFinite(x0)) return VB_FULL;
    let w = x1 - x0, h = y1 - y0;
    const pad = Math.max(w, h) * 0.07 + 3;
    let x = x0 - pad, y = y0 - pad; w += pad * 2; h += pad * 2;
    if (h / w < 0.55) { const nh = w * 0.55; y -= (nh - h) / 2; h = nh; }
    if (h / w > 0.95) { const nw = h / 0.95; x -= (nw - w) / 2; w = nw; }
    if (w > FW) { x = FX; w = FW; }
    if (h > FH) { y = FY; h = FH; }
    x = Math.max(FX, Math.min(x, FX + FW - w));
    y = Math.max(FY, Math.min(y, FY + FH - h));
    return [x, y, w, h].map((n) => +n.toFixed(2));
  }

  function mapSVG(st, b) {
    if (!WORLD) return `<div style="padding:1em">${t('Mapa indisponível')}</div>`;
    const th = st.theme;
    const colors = mapColors(st);
    const vb = viewBoxFor(b, colors);
    const k = vb[2] / VB_FULL[2];
    const land = cssColor(th.mapLand) || '#d0d0d0';
    const sw = Math.max(0.08, 0.35 * k);
    const paths = WORLD.locations.map(([id, , d]) => `<path d="${d}" fill="${colors[id] || land}"/>`).join('');
    let circles = '';
    if (b.micro !== false) {
      const bb = bboxes();
      for (const [id, c] of Object.entries(colors)) {
        const r = bb[id]; if (!r) continue;
        if (Math.max(r.w, r.h) < vb[2] * 0.014) {
          circles += `<circle cx="${(r.x + r.w / 2).toFixed(2)}" cy="${(r.y + r.h / 2).toFixed(2)}" r="${(vb[2] * 0.011).toFixed(2)}" fill="none" stroke="${c}" stroke-width="${(vb[2] * 0.003).toFixed(2)}"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(' ')}" preserveAspectRatio="xMidYMid meet">` +
      `<rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${cssColor(th.mapSea) || '#fff'}"/>` +
      `<g stroke="${cssColor(th.mapStroke) || '#fff'}" stroke-width="${sw.toFixed(3)}" stroke-linejoin="round">${paths}</g>${circles}</svg>`;
  }

  /* -------------------------------------------------------- render infobox */
  function renderInfobox(st) {
    const th = st.theme;
    const bgAttr = (c) => (cssColor(c) ? ` style="background-color:${cssColor(c)}"` : '');
    const out = [];
    const titleStyle = [cssColor(th.titleBg) && `background-color:${cssColor(th.titleBg)}`, cssColor(th.titleColor) && `color:${cssColor(th.titleColor)}`].filter(Boolean).join(';');
    out.push(`<tbody><tr><th colspan="2" class="infobox-above"${titleStyle ? ` style="${titleStyle}"` : ''}>${wiki(st.title)}</th></tr>` +
      (st.subtitle ? `<tr><td colspan="2" class="infobox-subheader">${wiki(st.subtitle)}</td></tr>` : '') + '</tbody>');

    for (const b of st.blocks) {
      if (b.hidden) continue;
      switch (b.type) {
        case 'header':
          out.push(`<tbody><tr><th colspan="2" class="infobox-header"${bgAttr(b.bg || th.headerBg)}>${wiki(b.text)}</th></tr></tbody>`); break;
        case 'row':
          out.push(b.label
            ? `<tbody><tr><th scope="row" class="infobox-label${b.indent ? ' wbx-indent' : ''}">${wiki(b.label)}</th><td class="infobox-data">${wiki(b.value)}</td></tr></tbody>`
            : `<tbody><tr><td colspan="2" class="infobox-full-data">${wiki(b.value)}</td></tr></tbody>`);
          break;
        case 'text':
          out.push(`<tbody><tr><td colspan="2" class="infobox-full-data" style="text-align:${b.align === 'left' ? 'left' : b.align === 'right' ? 'right' : 'center'} !important">${wiki(b.text)}</td></tr></tbody>`); break;
        case 'images': {
          const figs = b.items.map((it) => {
            const src = flagSrc(it.src);
            const w = Math.max(10, Math.min(300, +it.width || 125));
            const img = src ? `<img src="${esc(src)}" alt="" style="width:${w}px"${it.border ? ' class="wbx-bordered"' : ''}>`
              : `<div class="wbx-ph" style="width:${w}px;height:${Math.round(w * 2 / 3)}px">${t('sem imagem')}</div>`;
            return `<figure${src ? '' : ' class="wbx-ph-fig"'}>${img}${it.caption ? `<figcaption>${wiki(it.caption)}</figcaption>` : ''}</figure>`;
          }).join('');
          const allEmpty = b.items.every((it) => !flagSrc(it.src));
          if (figs) out.push(`<tbody${allEmpty ? ' class="wbx-ph-fig"' : ''}><tr><td colspan="2" class="infobox-image"><div class="wbx-imgrow">${figs}</div></td></tr></tbody>`);
          break;
        }
        case 'map': {
          let body;
          if (b.mode === 'image') {
            const src = flagSrc(b.src);
            body = src ? `<img src="${esc(src)}" alt="" style="width:100%;display:block">` : `<div class="wbx-ph" style="height:140px">${t('mapa: escolha uma imagem')}</div>`;
          } else body = mapSVG(st, b);
          let legend = '';
          if (b.legend !== false) {
            const items = st.blocks.filter((m) => m.type === 'members' && m.onMap !== false && cssColor(m.mapColor) && m.legend);
            if (items.length) legend = `<div class="wbx-legend">${items.map((m) => `<div><span class="wbx-swatch" style="background:${cssColor(m.mapColor)}"></span>${wiki(m.legend)}</div>`).join('')}</div>`;
          }
          out.push(`<tbody><tr><td colspan="2" class="infobox-image wbx-map"><div class="${b.frame !== false ? 'wbx-map-frame' : ''}" style="line-height:0">${body}</div>` +
            `${b.caption ? `<div class="infobox-caption">${wiki(b.caption)}</div>` : ''}${legend}</td></tr></tbody>`);
          break;
        }
        case 'members': {
          const cols = +b.columns > 1 ? ` wbx-cols-${Math.min(3, +b.columns)}` : '';
          const lis = b.items.map((it) => {
            const src = flagSrc(it.flag);
            const nm = it.name || (it.flag?.kind === 'iso' ? nameFor(it.flag.value) : '');
            const label = it.name ? wiki(it.name) : esc(nm);
            const name = b.linkNames !== false && !it.name ? `<a href="#" title="${esc(nm)}">${label}</a>` : label;
            const fi = src ? flagImg(src).replace('class="wbx-flag"', `class="wbx-flag"${th.flagBorder === false ? ' style="border-color:transparent"' : ''}`) : '';
            return `<li>${fi}${name}${it.note ? ` <span class="wbx-note">(${esc(it.note)})</span>` : ''}</li>`;
          }).join('');
          const list = `<ul class="wbx-members${cols}">${lis}</ul>`;
          const tg = (c) => `<span class="wbx-toggle" data-bid="${b.id}">[${esc(c ? th.showText : th.hideText)}]</span>`;
          if (b.layout === 'row') {
            out.push(`<tbody><tr><th scope="row" class="infobox-label">${wiki(b.label)}</th><td class="infobox-data">` +
              (b.collapsible ? `<div class="wbx-collapsible${b.collapsed ? ' wbx-collapsed' : ''}">${tg(b.collapsed)}<div class="wbx-collapse-body">${list}</div></div>` : list) + '</td></tr></tbody>');
          } else {
            out.push(`<tbody class="${b.collapsible ? 'wbx-collapsible' : ''}${b.collapsible && b.collapsed ? ' wbx-collapsed' : ''}">` +
              `<tr><th colspan="2" class="wbx-collapse-head"${bgAttr(th.headerBg)}>${b.collapsible ? tg(b.collapsed) : ''}${wiki(b.label)}</th></tr>` +
              `<tr class="wbx-collapse-body"><td colspan="2" class="infobox-data">${list}</td></tr></tbody>`);
          }
          break;
        }
      }
    }
    const style = [
      `width:${Math.max(10, Math.min(60, +th.width || 22))}em`,
      `font-size:${Math.max(50, Math.min(200, +th.fontScale || 88))}%`,
      cssColor(th.boxBg) && `background-color:${cssColor(th.boxBg)}`,
      cssColor(th.border) && `border-color:${cssColor(th.border)}`,
      cssColor(th.link) && `--wbx-link:${cssColor(th.link)}`,
    ].filter(Boolean).join(';');
    return `<table class="infobox" style="${style}">${out.join('')}</table>`;
  }

  function renderPreview() {
    const stage = $('#stage');
    const box = renderInfobox(state);
    const zoom = stage.style.zoom;
    if (state.page.show) {
      const paras = String(state.page.intro || '').split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `<p>${wiki(p)}</p>`).join('');
      stage.className = 'wbx-page editing';
      stage.innerHTML = `<div class="wbx-article"><h1>${esc(state.page.title || stripTags(wiki(state.title)))}</h1>` +
        `<div class="wbx-tagline">${esc(state.page.tagline)}</div><div class="wbx-body">${box}${paras}</div></div>`;
    } else {
      stage.className = 'wbx-page wbx-solo editing';
      stage.innerHTML = box;
    }
    stage.style.zoom = zoom;
  }

  /* ----------------------------------------------------- persistência/hist */
  const LS_KEY = 'wbx-alliance-state-v1';
  let hist = []; let hpos = -1;
  function snapshot() {
    const s = JSON.stringify(state);
    if (hist[hpos] === s) return;
    hist = hist.slice(0, hpos + 1); hist.push(s);
    if (hist.length > 120) hist.shift();
    hpos = hist.length - 1; updUndo();
  }
  const snapLater = debounce(snapshot, 450);
  const persist = debounce(() => {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); }
    catch { toast(t('Aviso: armazenamento local cheio (imagens enviadas muito grandes?)')); }
  }, 400);
  function updUndo() { $('#btn-undo').disabled = hpos <= 0; $('#btn-redo').disabled = hpos >= hist.length - 1; }
  function undo() { if (hpos > 0) { hpos--; state = normalize(JSON.parse(hist[hpos])); refreshAll(); updUndo(); } }
  function redo() { if (hpos < hist.length - 1) { hpos++; state = normalize(JSON.parse(hist[hpos])); refreshAll(); updUndo(); } }

  function changed(opts = {}) {
    renderPreview(); persist(); snapLater();
    if (opts.editor) renderEditor();
  }
  function refreshAll() { renderEditor(); renderPreview(); persist(); }
  function load(data, msg) {
    state = normalize(clone(data));
    openBlocks.clear();
    refreshAll(); snapshot();
    if (msg) toast(msg);
  }

  /* ---------------------------------------------------- campos do editor */
  const F = (label, input, hint) => el('label', { class: 'field' }, el('span', {}, label), input, hint ? el('div', { class: 'hint', html: hint }) : null);
  const txt = (o, k, ph, after) => el('input', { type: 'text', value: o[k] ?? '', placeholder: ph || '', oninput: (e) => { o[k] = e.target.value; changed(); after?.(); } });
  const area = (o, k, ph, rows = 3) => el('textarea', { rows, placeholder: ph || '', value: o[k] ?? '', oninput: (e) => { o[k] = e.target.value; changed(); } });
  const num = (o, k, min, max, step = 1) => el('input', { type: 'number', min, max, step, value: o[k] ?? '', oninput: (e) => { o[k] = e.target.value === '' ? '' : +e.target.value; changed(); } });
  const chk = (o, k, label, rerender, def = false) => el('label', { class: 'check' },
    el('input', { type: 'checkbox', checked: o[k] ?? def, onchange: (e) => { o[k] = e.target.checked; changed({ editor: rerender }); } }), label);
  const sel = (o, k, opts, rerender) => el('select', { onchange: (e) => { o[k] = e.target.value; changed({ editor: rerender }); } },
    opts.map(([v, l]) => el('option', { value: v, selected: String(o[k]) === String(v) ? 'selected' : null }, l)));
  function colorIn(o, k, label, allowEmpty) {
    const tIn = el('input', { type: 'text', value: o[k] || '', placeholder: allowEmpty ? t('(padrão)') : '' });
    const cIn = el('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(o[k] || '') ? o[k] : '#ffffff' });
    cIn.oninput = () => { o[k] = cIn.value; tIn.value = cIn.value; changed(); };
    tIn.oninput = () => { o[k] = tIn.value.trim(); if (/^#[0-9a-f]{6}$/i.test(o[k])) cIn.value = o[k]; changed(); };
    return el('div', { class: 'color-line' }, el('span', {}, label), cIn, tIn,
      allowEmpty ? el('button', { class: 'btn sm', title: t('Limpar'), onclick: () => { o[k] = ''; tIn.value = ''; changed(); } }, '×') : null);
  }
  const btn = (label, onclick, cls = '', title = '') => el('button', { class: `btn ${cls}`, onclick, title: title || null, type: 'button' }, label);

  function flagButton(f, onPick, title) {
    const src = flagSrc(f);
    return el('button', { class: 'flagbtn', type: 'button', title: title || t('Escolher imagem/bandeira'), onclick: () => pickFlag(f, onPick) },
      src ? el('img', { src, alt: '' }) : t('nenhuma'));
  }

  /* --------------------------------------------------------------- abas */
  function renderEditor() {
    const box = $('#tab-content');
    const scroll = box.scrollTop;
    box.innerHTML = '';
    document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === currentTab));
    ({ geral: tabGeral, blocos: tabBlocos, aparencia: tabAparencia, ajuda: tabAjuda }[currentTab])(box);
    box.scrollTop = scroll;
    const pc = $('#pv-context'); if (pc) pc.checked = !!state.page.show;
  }

  function tabGeral(box) {
    box.append(
      el('h3', { class: 'sec' }, t('Identificação')),
      F(t('Título (nome da organização)'), txt(state, 'title', t('Ex.: Organização do Tratado do Atlântico Norte'))),
      F(t('Subtítulo / nomes nativos'), area(state, 'subtitle', t('Um por linha. Aceita marcação.'), 3), t("Use <code>''itálico''</code> e quebre linhas com Enter.")),
      el('h3', { class: 'sec' }, t('Contexto de artigo')),
      chk(state.page, 'show', t('Exibir a caixa dentro de uma página de artigo'), true),
      F(t('Título da página (vazio = igual ao título)'), txt(state.page, 'title', '')),
      F(t('Linha abaixo do título'), txt(state.page, 'tagline', t('Origem: a enciclopédia livre.'))),
      F(t('Texto do artigo'), area(state.page, 'intro', t('Parágrafos separados por linha em branco.'), 6)),
    );
  }

  function tabAparencia(box) {
    const th = state.theme;
    box.append(
      el('h3', { class: 'sec' }, t('Caixa')),
      el('div', { class: 'row2' }, F(t('Largura (em)'), num(th, 'width', 10, 60, 0.5)), F(t('Tamanho da fonte (%)'), num(th, 'fontScale', 50, 200, 1))),
      colorIn(th, 'boxBg', t('Fundo da caixa')),
      colorIn(th, 'border', t('Borda')),
      colorIn(th, 'headerBg', t('Fundo dos cabeçalhos'), true),
      colorIn(th, 'titleBg', t('Fundo do título'), true),
      colorIn(th, 'titleColor', t('Cor do título')),
      colorIn(th, 'link', t('Cor dos links')),
      chk(th, 'flagBorder', t('Borda fina nas bandeirinhas'), false, true),
      el('h3', { class: 'sec' }, t('Mapa')),
      colorIn(th, 'mapLand', t('Países não destacados')),
      colorIn(th, 'mapStroke', t('Fronteiras')),
      colorIn(th, 'mapSea', t('Oceano / fundo')),
      el('h3', { class: 'sec' }, t('Idioma do conteúdo')),
      F(t('Nomes automáticos dos países em'), sel(th, 'nameLang', [['pt-BR', 'Português (Brasil)'], ['pt-PT', 'Português (Portugal)'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['zh', '中文'], ['ja', '日本語'], ['ar', 'العربية']])),
      el('div', { class: 'row2' }, F(t('Texto "mostrar"'), txt(th, 'showText')), F(t('Texto "esconder"'), txt(th, 'hideText'))),
      btn(t('Restaurar aparência padrão'), () => { state.theme = { ...DEFAULT_THEME, nameLang: th.nameLang }; changed({ editor: true }); }, 'danger'),
    );
  }

  function tabAjuda(box) {
    const rows = [
      [t("[[Página]] · [[Página|texto]]"), t('Link azul (decorativo)')],
      [t('[[!Página]]'), t('Link vermelho (página inexistente)')],
      [t('[https://site.org texto]'), t('Link externo real')],
      [t("'''negrito''' · ''itálico''"), t('Formatação')],
      [t('{{flag|br}} · {{flag|Brasil}}'), t('Bandeirinha + nome do país (código ISO ou nome)')],
      ['{{flagicon|fr}}', t('Somente a bandeirinha')],
      [t('{{small|texto}} · {{big|texto}}'), t('Texto menor / maior')],
      ['{{ref|1}}', t('Nota de rodapé [1]')],
      [t('{{cor|#c00|texto}}'), t('Texto colorido')],
      [t('{{legenda|#c00|texto}}'), t('Quadradinho de legenda')],
      ['{{img|https://…/x.png|80}}', t('Imagem inline (largura em px)')],
      ['* item', t('Lista com marcadores (início da linha)')],
      [t('Enter ou <br>'), t('Quebra de linha')],
    ];
    box.append(el('div', { class: 'help' },
      el('h3', { class: 'sec' }, t('Marcação aceita nos campos')),
      el('table', {}, rows.map(([a, b]) => el('tr', {}, el('td', {}, el('code', {}, a)), el('td', {}, b)))),
      el('h3', { class: 'sec' }, t('Dicas')),
      el('ul', {},
        el('li', {}, t('Cada bloco de membros pode colorir o mapa automático: defina a cor e a legenda no próprio bloco.')),
        el('li', {}, t('Bandeiras personalizadas (URL, arquivo enviado ou criadas no editor) podem ser associadas a um país no mapa pelo campo "mapa".')),
        el('li', {}, t('Arraste os blocos pelo ⠿ ou use ↑ ↓. O olho oculta um bloco sem apagá-lo.')),
        el('li', {}, t('Tudo é salvo automaticamente no navegador. Use Exportar → JSON para guardar um arquivo, ou Compartilhar para gerar um link.')),
        el('li', {}, t('Atalhos: Ctrl+Z desfaz, Ctrl+Y (ou Ctrl+Shift+Z) refaz.')),
      ),
      el('p', { class: 'hint', style: 'margin-top:14px' }, t('Wikibox Alliance Emulator · Powered by Pantheon Team. Projeto independente, sem vínculo com a Wikimedia Foundation.')),
    ));
  }

  /* ------------------------------------------------------------- blocos */
  function summary(b) {
    const s = (x) => stripTags(wiki(x || '').replace(/<br>|<\/li>/g, ' ')).replace(/\s+/g, ' ').trim();
    switch (b.type) {
      case 'header': return s(b.text);
      case 'row': return `${s(b.label) || t('(largura total)')}: ${s(b.value)}`;
      case 'text': return s(b.text);
      case 'images': return t('{n} imagem(ns)', { n: b.items.length });
      case 'map': return b.mode === 'image' ? t('imagem personalizada') : `${t('automático')} · ${REGIONS[b.fit]?.label || (b.fit === 'auto' ? t('enquadrar membros') : t('personalizado'))}`;
      case 'members': return `${s(b.label)} · ${t('{n} itens', { n: b.items.length })}`;
      default: return '';
    }
  }

  function addBlock(type) {
    const b = { ...clone(BLOCK_DEFAULTS[type]), type, id: uid() };
    if (type === 'images') b.items = [{ id: uid(), src: { kind: 'none', value: '' }, caption: t('Bandeira'), width: 125, border: true }];
    if (type === 'members') b.legend = t('Membros');
    state.blocks.push(b); openBlocks.add(b.id);
    changed({ editor: true });
    setTimeout(() => { const c = document.querySelector(`[data-block="${b.id}"]`); c?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
  }
  function moveIn(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return false; [arr[i], arr[j]] = [arr[j], arr[i]]; return true; }

  let dragFrom = null;
  function tabBlocos(box) {
    box.append(el('div', { class: 'add-bar' },
      ...Object.keys(TYPE_LABEL).map((tp) => btn(`+ ${TYPE_LABEL[tp]}`, () => addBlock(tp), 'sm'))));
    if (!state.blocks.length) box.append(el('p', { class: 'hint' }, t('Nenhum bloco ainda. Adicione um acima.')));
    state.blocks.forEach((b, i) => {
      const open = openBlocks.has(b.id);
      const sum = el('span', { class: 'sum' }, summary(b));
      const stop = (fn) => (e) => { e.stopPropagation(); fn(); };
      const head = el('div', { class: 'block-head', onclick: () => { open ? openBlocks.delete(b.id) : openBlocks.add(b.id); renderEditor(); } },
        el('span', { class: 'grip', title: t('Arrastar'), onmousedown: () => { card.draggable = true; }, onmouseup: () => { card.draggable = false; } }, '⠿'),
        el('span', { class: 'type' }, TYPE_LABEL[b.type]), sum,
        btn(b.hidden ? '◌' : '👁', stop(() => { b.hidden = !b.hidden; changed({ editor: true }); }), 'icon sm', b.hidden ? t('Mostrar') : t('Ocultar')),
        btn('↑', stop(() => { if (moveIn(state.blocks, i, -1)) changed({ editor: true }); }), 'icon sm', t('Subir')),
        btn('↓', stop(() => { if (moveIn(state.blocks, i, 1)) changed({ editor: true }); }), 'icon sm', t('Descer')),
        btn('⧉', stop(() => { const c = { ...clone(b), id: uid() }; if (c.items) c.items.forEach((x) => { x.id = uid(); }); state.blocks.splice(i + 1, 0, c); changed({ editor: true }); }), 'icon sm', t('Duplicar')),
        btn('✕', stop(() => { if (confirm(t('Remover este bloco?'))) { state.blocks.splice(i, 1); changed({ editor: true }); } }), 'icon sm danger', t('Remover')),
      );
      const body = el('div', { class: 'block-body', oninput: () => { sum.textContent = summary(b); } });
      if (open) BLOCK_EDITORS[b.type](body, b);
      const card = el('div', { class: `block${open ? ' open' : ''}${b.hidden ? ' hidden-block' : ''}`, 'data-block': b.id }, head, body);
      card.addEventListener('dragstart', (e) => { dragFrom = i; card.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', String(i)); });
      card.addEventListener('dragend', () => { card.draggable = false; card.classList.remove('dragging'); });
      card.addEventListener('dragover', (e) => { if (dragFrom == null) return; e.preventDefault(); card.classList.add('drag-over'); });
      card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
      card.addEventListener('drop', (e) => {
        e.preventDefault(); card.classList.remove('drag-over');
        if (dragFrom == null || dragFrom === i) return;
        const [m] = state.blocks.splice(dragFrom, 1); state.blocks.splice(i, 0, m); dragFrom = null; changed({ editor: true });
      });
      box.append(card);
    });
  }

  const BLOCK_EDITORS = {
    header(body, b) {
      body.append(F(t('Texto do cabeçalho'), txt(b, 'text')), colorIn(b, 'bg', t('Cor de fundo (vazio = tema)'), true));
    },
    row(body, b) {
      body.append(
        F(t('Rótulo (vazio = linha de largura total)'), txt(b, 'label')),
        F(t('Valor'), area(b, 'value', t('Aceita marcação — veja a aba Ajuda'), 3)),
        chk(b, 'indent', t('Subitem (recuado, com "•")')),
      );
    },
    text(body, b) {
      body.append(F(t('Texto'), area(b, 'text', '', 3)), F(t('Alinhamento'), sel(b, 'align', [['center', t('Centro')], ['left', t('Esquerda')], ['right', t('Direita')]])));
    },
    images(body, b) {
      const list = el('div', { class: 'items' });
      b.items.forEach((it, i) => {
        list.append(el('div', { class: 'item' },
          flagButton(it.src, (f) => { it.src = f; changed({ editor: true }); }),
          el('div', { class: 'stack' },
            el('input', { type: 'text', value: it.caption || '', placeholder: t('Legenda (ex.: [[Bandeira de X|Bandeira]])'), oninput: (e) => { it.caption = e.target.value; changed(); } }),
            el('div', { style: 'display:flex;gap:6px;align-items:center;font-size:12px' },
              t('Largura'), el('input', { type: 'number', min: 10, max: 300, value: it.width, style: 'width:70px', oninput: (e) => { it.width = +e.target.value; changed(); } }), 'px',
              el('label', { style: 'display:flex;gap:4px;align-items:center' }, el('input', { type: 'checkbox', checked: it.border, onchange: (e) => { it.border = e.target.checked; changed(); } }), t('borda')))),
          el('div', { class: 'ctrls' },
            btn('↑', () => { if (moveIn(b.items, i, -1)) changed({ editor: true }); }, 'icon sm'),
            btn('↓', () => { if (moveIn(b.items, i, 1)) changed({ editor: true }); }, 'icon sm'),
            btn('✕', () => { b.items.splice(i, 1); changed({ editor: true }); }, 'icon sm danger')),
        ));
      });
      body.append(list, el('div', { class: 'item-actions' },
        btn(t('+ Imagem'), () => { b.items.push({ id: uid(), src: { kind: 'none', value: '' }, caption: '', width: 85, border: false }); changed({ editor: true }); }, 'sm')),
      el('p', { class: 'hint', style: 'margin-top:8px' }, t('Várias imagens ficam lado a lado (ex.: bandeira + emblema).')));
    },
    map(body, b) {
      body.append(F(t('Tipo de mapa'), sel(b, 'mode', [['auto', t('Automático (colore os blocos de membros)')], ['image', t('Imagem própria')]], true)));
      if (b.mode === 'image') {
        body.append(el('div', { class: 'field' }, el('span', {}, t('Imagem do mapa')), flagButton(b.src, (f) => { b.src = f; changed({ editor: true }); })));
      } else {
        body.append(F(t('Enquadramento'), sel(b, 'fit', [['auto', t('Automático (enquadrar membros)')], ...Object.entries(REGIONS).map(([k, v]) => [k, v.label]), ['custom', t('Personalizado (viewBox)')]], true)));
        if (b.fit === 'custom') body.append(F(t('viewBox: x y largura altura'), txt(b, 'viewBox', '400 60 200 160'), `${t('Mapa completo:')} <code>${VB_FULL.join(' ')}</code>`));
        body.append(chk(b, 'micro', t('Círculos em países muito pequenos'), false, true));
      }
      body.append(
        F(t('Legenda (abaixo do mapa)'), txt(b, 'caption')),
        chk(b, 'legend', t('Mostrar chave de cores (dos blocos de membros)'), false, true),
        chk(b, 'frame', t('Moldura em volta do mapa'), false, true),
      );
    },
    members(body, b) {
      body.append(
        F(t('Título da lista'), txt(b, 'label')),
        el('div', { class: 'row2' },
          F(t('Formato'), sel(b, 'layout', [['full', t('Cabeçalho + lista')], ['row', t('Rótulo à esquerda')]])),
          F(t('Colunas'), sel(b, 'columns', [[1, '1'], [2, '2'], [3, '3']]))),
        el('div', { class: 'row2' }, chk(b, 'collapsible', t('Recolhível'), true), b.collapsible ? chk(b, 'collapsed', t('Começa recolhido')) : el('span')),
        chk(b, 'linkNames', t('Nomes automáticos como links'), false, true),
        el('h3', { class: 'sec' }, t('No mapa')),
        chk(b, 'onMap', t('Colorir estes países no mapa automático'), true, true),
      );
      if (b.onMap !== false) body.append(colorIn(b, 'mapColor', t('Cor no mapa')), F(t('Texto na chave de cores'), txt(b, 'legend', t('Ex.: Estados-membros'))));
      body.append(el('h3', { class: 'sec' }, t('Itens ({n})', { n: b.items.length })));
      const list = el('div', { class: 'items' });
      b.items.forEach((it, i) => {
        const auto = it.flag?.kind === 'iso' ? nameFor(it.flag.value) : t('Nome');
        list.append(el('div', { class: 'item' },
          flagButton(it.flag, (f) => { it.flag = f; changed({ editor: true }); }),
          el('div', { class: 'stack' },
            el('input', { type: 'text', value: it.name || '', placeholder: auto, title: t('Vazio = nome automático do país'), oninput: (e) => { it.name = e.target.value; changed(); } }),
            el('div', { style: 'display:flex;gap:4px' },
              el('input', { type: 'text', class: 'note', value: it.note || '', placeholder: t('nota (ex.: 1949)'), oninput: (e) => { it.note = e.target.value; changed(); } }),
              it.flag?.kind !== 'iso' ? el('input', { type: 'text', class: 'note', style: 'width:84px', value: it.mapAs || '', placeholder: t('mapa: ISO'), title: t('País do mapa a colorir para este item (código ISO ou nome)'), oninput: (e) => { it.mapAs = e.target.value; changed(); } }) : null)),
          el('div', { class: 'ctrls' },
            btn('↑', () => { if (moveIn(b.items, i, -1)) changed({ editor: true }); }, 'icon sm'),
            btn('↓', () => { if (moveIn(b.items, i, 1)) changed({ editor: true }); }, 'icon sm'),
            btn('✕', () => { b.items.splice(i, 1); changed({ editor: true }); }, 'icon sm danger')),
        ));
      });
      body.append(list, el('div', { class: 'item-actions' },
        btn(t('+ País'), () => pickFlag(null, (f) => { b.items.push({ id: uid(), flag: f, name: '', note: '', mapAs: '' }); changed({ editor: true }); }, { onlyList: false }), 'sm primary'),
        btn(t('+ Item personalizado'), () => { b.items.push({ id: uid(), flag: { kind: 'none', value: '' }, name: t('Novo membro'), note: '', mapAs: '' }); changed({ editor: true }); }, 'sm'),
        btn(t('Adicionar vários…'), () => bulkAdd(b), 'sm'),
        btn(t('Ordenar A–Z'), () => {
          const nm = (it) => it.name || (it.flag?.kind === 'iso' ? nameFor(it.flag.value) : '');
          b.items.sort((x, y) => nm(x).localeCompare(nm(y), state.theme.nameLang)); changed({ editor: true });
        }, 'sm'),
        btn(t('Limpar'), () => { if (confirm(t('Remover todos os itens desta lista?'))) { b.items = []; changed({ editor: true }); } }, 'sm danger'),
      ));
    },
  };

  function bulkAdd(b) {
    const ta = el('textarea', { class: 'code', style: 'min-height:160px', placeholder: t('br, ar, uy\nParaguai\nBolívia:2024\n(código ISO ou nome; ":nota" opcional)') });
    const m = modal(t('Adicionar vários países'), [el('p', { class: 'hint', style: 'margin:0 0 8px' }, t('Separe por vírgula ou por linha. Aceita códigos ISO (br) ou nomes em português/inglês. Use ":" para anotar (ex.: fr:1949).')), ta], [
      btn(t('Cancelar'), () => m.close()),
      btn(t('Adicionar'), () => {
        const miss = [];
        ta.value.split(/[,\n;]+/).map((x) => x.trim()).filter(Boolean).forEach((tok) => {
          const [n, ...note] = tok.split(':');
          const c = resolveCode(n);
          if (c) b.items.push({ id: uid(), flag: { kind: 'iso', value: c }, name: '', note: note.join(':').trim(), mapAs: '' });
          else miss.push(n);
        });
        m.close(); changed({ editor: true });
        if (miss.length) toast(t('Não reconhecidos: {list}', { list: miss.join(', ') }), 4000);
      }, 'primary'),
    ]);
    ta.focus();
  }

  /* -------------------------------------------------------------- modal */
  function modal(title, content, buttons = [], wide) {
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    const back = el('div', { class: 'modal-back', onmousedown: (e) => { if (e.target === back) close(); } },
      el('div', { class: 'modal', style: wide ? 'width:min(900px,100%)' : '' },
        el('header', {}, title, btn('✕', () => close(), 'icon sm x')),
        el('div', { class: 'mbody' }, content),
        buttons.length ? el('footer', {}, buttons) : null));
    document.addEventListener('keydown', onKey);
    document.body.append(back);
    return { close, root: back };
  }

  /* -------------------------------------------------- seletor de bandeira */
  function pickFlag(current, cb) {
    let tab = current?.kind === 'custom' ? 'criar' : current?.kind === 'url' ? 'url' : current?.kind === 'upload' ? 'upload' : 'lista';
    const content = el('div');
    const m = modal(t('Escolher bandeira / imagem'), content, [], true);
    const done = (f) => { m.close(); cb(f); };
    const tabs = [['lista', t('Países e organizações')], ['criar', t('Criar bandeira')], ['url', t('Link (URL)')], ['upload', t('Enviar arquivo')], ['none', t('Nenhuma')]];
    function draw() {
      content.innerHTML = '';
      content.append(el('div', { class: 'mtabs' }, tabs.map(([k, l]) => btn(l, () => { if (k === 'none') return done({ kind: 'none', value: '' }); tab = k; draw(); }, `sm${tab === k ? ' active' : ''}`))));
      ({ lista: drawList, criar: drawDesigner, url: drawUrl, upload: drawUpload }[tab])();
    }
    function drawList() {
      const q = el('input', { type: 'text', placeholder: t('Buscar por nome ou código…'), style: 'width:100%;padding:7px;border:1px solid #d8dbe0;border-radius:6px;font:inherit' });
      const grid = el('div', { class: 'flag-grid' });
      const fill = () => {
        const n = norm(q.value);
        grid.innerHTML = '';
        COUNTRIES.filter((c) => !n || norm(c.loc).includes(n) || norm(c.pt).includes(n) || norm(c.en).includes(n) || c.code === n)
          .sort((a, b) => (ORG_CODES.has(b.code) - ORG_CODES.has(a.code)) || a.loc.localeCompare(b.loc, I18N.locale))
          .forEach((c) => grid.append(el('button', { type: 'button', class: current?.kind === 'iso' && current.value === c.code ? 'sel' : '', onclick: () => done({ kind: 'iso', value: c.code }) },
            el('img', { src: `${BASE}flags/4x3/${c.code}.svg`, alt: '', loading: 'lazy' }), nameFor(c.code), el('small', {}, c.code))));
      };
      q.oninput = fill; fill();
      content.append(q, grid); setTimeout(() => q.focus(), 20);
    }
    function drawUrl() {
      const inp = el('input', { type: 'url', value: current?.kind === 'url' ? current.value : '', placeholder: t('https://… ou caminho relativo no repositório (ex.: assets/img/minha.svg)'), style: 'width:100%;padding:7px;border:1px solid #d8dbe0;border-radius:6px;font:inherit' });
      const pv = el('div', { style: 'margin-top:10px;min-height:80px' });
      const upd = () => { const u = rel(safeUrl(inp.value)); pv.innerHTML = u ? `<img src="${esc(u)}" style="max-width:220px;max-height:160px;border:1px solid #ddd">` : ''; };
      inp.oninput = upd; upd();
      content.append(inp,
        el('p', { class: 'hint', style: 'margin-top:8px' }, t('Dica: imagens de outros sites podem não sair no PNG exportado por restrições de CORS. Para garantir, salve a imagem na pasta assets/img do seu repositório ou use "Enviar arquivo".')),
        pv, el('div', { style: 'text-align:right' }, btn(t('Usar esta imagem'), () => { const u = safeUrl(inp.value); if (u) done({ kind: 'url', value: u }); else toast(t('URL inválida')); }, 'primary')));
    }
    function drawUpload() {
      const pv = el('div', { style: 'margin:10px 0;min-height:80px' });
      let data = current?.kind === 'upload' ? current.value : '';
      const show = () => { pv.innerHTML = data ? `<img src="${esc(data)}" style="max-width:220px;max-height:160px;border:1px solid #ddd">` : ''; };
      const inp = el('input', { type: 'file', accept: 'image/*', onchange: async (e) => { const f = e.target.files[0]; if (!f) return; data = await fileToDataUrl(f); show(); } });
      show();
      content.append(inp, el('p', { class: 'hint', style: 'margin-top:8px' }, t('PNG, JPG, SVG, WebP… Imagens grandes são reduzidas para no máximo 600 px. A imagem fica embutida no projeto (JSON/link).')), pv,
        el('div', { style: 'text-align:right' }, btn(t('Usar esta imagem'), () => { if (data) done({ kind: 'upload', value: data }); }, 'primary')));
    }
    function drawDesigner() {
      const d = { ...FLAG_DESIGN_DEFAULT, ...(current?.kind === 'custom' && current.design ? current.design : {}) };
      d.colors = [...(d.colors || FLAG_DESIGN_DEFAULT.colors)];
      const pv = el('div', { style: 'display:grid;place-items:center;background:#f3f4f6;border-radius:8px;padding:14px;min-height:170px' });
      const upd = () => { pv.innerHTML = `<img src="${designFlag(d)}" style="max-width:100%;width:260px;border:1px solid #c8ccd1">`; };
      const s = (k, opts) => el('select', { onchange: (e) => { d[k] = e.target.value; upd(); } }, opts.map(([v, l]) => el('option', { value: v, selected: d[k] === v ? 'selected' : null }, l)));
      const colors = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, d.colors.map((c, i) => el('input', { type: 'color', value: c, title: t('Cor {n}', { n: i + 1 }), oninput: (e) => { d.colors[i] = e.target.value; upd(); } })));
      const form = el('div', {},
        el('div', { class: 'row2' },
          F(t('Padrão'), s('pattern', [['solid', t('Liso')], ['h2', t('2 faixas horizontais')], ['h3', t('3 faixas horizontais')], ['h3c', t('3 faixas (central larga)')], ['h4', t('4 faixas horizontais')], ['h5', t('5 faixas horizontais')], ['v2', t('2 faixas verticais')], ['v3', t('3 faixas verticais')], ['nordic', t('Cruz nórdica')], ['cross', t('Cruz centrada')], ['saltire', t('Aspa (X)')], ['canton', t('Cantão')], ['triangle', t('Triângulo no mastro')], ['diag', t('Diagonal')], ['border', t('Moldura')]])),
          F(t('Proporção'), s('ratio', [['3:2', '3:2'], ['2:1', '2:1'], ['5:3', '5:3'], ['4:3', '4:3'], ['1:1', '1:1']]))),
        el('div', { class: 'field' }, el('span', {}, t('Cores (na ordem do padrão)')), colors),
        el('div', { class: 'row2' },
          F(t('Símbolo'), s('symbol', [['none', t('Nenhum')], ['star', t('Estrela')], ['stars3', t('3 estrelas')], ['ring', t('Círculo de estrelas')], ['disc', t('Disco')], ['crescent', t('Crescente e estrela')], ['text', t('Texto / emoji')]])),
          F(t('Posição'), s('symPos', [['center', t('Centro')], ['canton', t('Cantão (canto)')], ['hoist', t('Junto ao mastro')]]))),
        el('div', { class: 'row2' },
          el('div', { class: 'field' }, el('span', {}, t('Cor do símbolo')), el('input', { type: 'color', value: d.symColor, oninput: (e) => { d.symColor = e.target.value; upd(); } })),
          F(t('Tamanho do símbolo (%)'), el('input', { type: 'range', min: 10, max: 90, value: d.symSize, oninput: (e) => { d.symSize = +e.target.value; upd(); } }))),
        F(t('Texto / emoji (para o símbolo "Texto")'), el('input', { type: 'text', value: d.text, maxlength: 6, oninput: (e) => { d.text = e.target.value; upd(); } })),
      );
      upd();
      content.append(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px' }, form, el('div', {}, pv,
        el('div', { style: 'display:flex;gap:6px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap' },
          btn(t('Baixar SVG'), () => download(designFlagSVG(d), 'bandeira.svg', 'image/svg+xml'), 'sm'),
          btn(t('Usar esta bandeira'), () => done({ kind: 'custom', value: designFlag(d), design: clone(d) }), 'primary')))));
      if (window.innerWidth < 700) content.lastChild.style.gridTemplateColumns = '1fr';
    }
    draw();
  }

  function fileToDataUrl(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onerror = rej;
      r.onload = () => {
        const url = r.result;
        if (file.type === 'image/svg+xml' || file.type === 'image/gif') return res(url);
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, 600 / Math.max(img.width, img.height));
          if (k === 1 && url.length < 400000) return res(url);
          const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/png'));
        };
        img.onerror = () => res(url);
        img.src = url;
      };
      r.readAsDataURL(file);
    });
  }

  /* ---------------------------------------------- criador de bandeiras */
  const FLAG_DESIGN_DEFAULT = { pattern: 'h3', ratio: '3:2', colors: ['#1f4e9c', '#ffffff', '#c8102e', '#000000', '#f2c200'], symbol: 'none', symPos: 'center', symColor: '#f2c200', symSize: 40, text: '★' };
  function starPath(cx, cy, r, rot = -90) {
    const p = [];
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? r * 0.382 : r; const a = (rot + i * 36) * Math.PI / 180;
      p.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
    }
    return `<polygon points="${p.join(' ')}"/>`;
  }
  function designFlagSVG(d) {
    const [rw, rh] = d.ratio.split(':').map(Number);
    const W = 300, H = Math.round(W * rh / rw);
    const c = d.colors; let g = '';
    const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
    const p = d.pattern;
    if (/^h\d$/.test(p)) { const n = +p[1]; for (let i = 0; i < n; i++) g += R(0, H * i / n, W, H / n + 0.5, c[i % c.length]); }
    else if (p === 'h3c') { g += R(0, 0, W, H, c[0]) + R(0, H / 4, W, H / 2, c[1]) + R(0, H * 3 / 4, W, H / 4, c[2]); }
    else if (/^v\d$/.test(p)) { const n = +p[1]; for (let i = 0; i < n; i++) g += R(W * i / n, 0, W / n + 0.5, H, c[i % c.length]); }
    else if (p === 'nordic') { const x = W * 0.36; g += R(0, 0, W, H, c[0]) + R(x - H * 0.13, 0, H * 0.26, H, c[1]) + R(0, H * 0.37, W, H * 0.26, c[1]) + R(x - H * 0.065, 0, H * 0.13, H, c[2]) + R(0, H * 0.435, W, H * 0.13, c[2]); }
    else if (p === 'cross') { g += R(0, 0, W, H, c[0]) + R(W / 2 - H * 0.1, 0, H * 0.2, H, c[1]) + R(0, H * 0.4, W, H * 0.2, c[1]); }
    else if (p === 'saltire') { g += R(0, 0, W, H, c[0]) + `<path d="M0,0L${W},${H}M${W},0L0,${H}" stroke="${c[1]}" stroke-width="${H * 0.18}"/>`; }
    else if (p === 'canton') { g += R(0, 0, W, H / 2, c[0]) + R(0, H / 2, W, H / 2, c[2]) + R(0, 0, W * 0.4, H / 2, c[1]); }
    else if (p === 'triangle') { g += R(0, 0, W, H / 2, c[0]) + R(0, H / 2, W, H / 2, c[1]) + `<polygon points="0,0 ${W * 0.42},${H / 2} 0,${H}" fill="${c[2]}"/>`; }
    else if (p === 'diag') { g += `<polygon points="0,0 ${W},0 0,${H}" fill="${c[0]}"/><polygon points="${W},0 ${W},${H} 0,${H}" fill="${c[1]}"/><path d="M0,${H}L${W},0" stroke="${c[2]}" stroke-width="${H * 0.16}"/>`; }
    else if (p === 'border') { g += R(0, 0, W, H, c[1]) + R(H * 0.12, H * 0.12, W - H * 0.24, H * 0.76, c[0]); }
    else g += R(0, 0, W, H, c[0]);

    const pos = { center: [W / 2, H / 2], canton: [W * 0.2, H / 4], hoist: [W * 0.16, H / 2] }[d.symPos] || [W / 2, H / 2];
    const r = (d.symPos === 'canton' ? H / 2 : H) * (d.symSize / 100) / 2;
    const sc = d.symColor; const [x, y] = pos;
    let s = '';
    if (d.symbol === 'star') s = `<g fill="${sc}">${starPath(x, y, r)}</g>`;
    else if (d.symbol === 'stars3') s = `<g fill="${sc}">${[-1, 0, 1].map((k) => starPath(x + k * r * 0.95, y, r * 0.42)).join('')}</g>`;
    else if (d.symbol === 'ring') { s = `<g fill="${sc}">`; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += starPath(x + r * Math.cos(a), y + r * Math.sin(a), r * 0.16); } s += '</g>'; }
    else if (d.symbol === 'disc') s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${sc}"/>`;
    else if (d.symbol === 'crescent') s = `<mask id="m"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${x + r * 0.28}" cy="${y}" r="${r * 0.8}" fill="#000"/></mask><circle cx="${x}" cy="${y}" r="${r}" fill="${sc}" mask="url(#m)"/><g fill="${sc}">${starPath(x + r * 0.62, y, r * 0.3, -90)}</g>`;
    else if (d.symbol === 'text' && d.text) s = `<text x="${x}" y="${y}" font-size="${r * 1.7}" text-anchor="middle" dominant-baseline="central" fill="${sc}" font-family="sans-serif" font-weight="bold">${esc(d.text)}</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}${s}</svg>`;
  }
  const designFlag = (d) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(designFlagSVG(d));

  /* ------------------------------------------------------------ exportar */
  const fileBase = () => (stripTags(wiki(state.title)) || 'wikibox').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'wikibox';

  async function exportPNG(which) {
    if (!window.html2canvas) return toast(t('html2canvas não carregou.'));
    const stage = $('#stage');
    const zoom = stage.style.zoom; stage.style.zoom = '';
    stage.classList.remove('editing');
    try {
      const target = which === 'page' ? stage : stage.querySelector('.infobox');
      const canvas = await window.html2canvas(target, { scale: 2, backgroundColor: which === 'page' ? '#ffffff' : null, useCORS: true, logging: false });
      await new Promise((r) => canvas.toBlob((b) => { download(b, `${fileBase()}${which === 'page' ? '-pagina' : ''}.png`); r(); }, 'image/png'));
      toast(t('PNG exportado'));
    } catch (e) {
      toast(t('Falha ao exportar PNG (imagem externa sem CORS?): ') + e.message, 5000);
    } finally { stage.classList.add('editing'); stage.style.zoom = zoom; }
  }

  function exportMapSVG() {
    const b = state.blocks.find((x) => x.type === 'map' && x.mode !== 'image');
    if (!b) return toast(t('Não há mapa automático neste projeto.'));
    download(mapSVG(state, b), `${fileBase()}-mapa.svg`, 'image/svg+xml');
  }

  const THE = new Set(['United States', 'United Kingdom', 'Netherlands', 'Philippines', 'Czech Republic', 'United Arab Emirates', 'Bahamas', 'Gambia', 'Central African Republic', 'Dominican Republic', 'Comoros', 'Maldives', 'Marshall Islands', 'Solomon Islands', 'Seychelles', 'Vatican City', 'Democratic Republic of the Congo', 'Republic of the Congo']);
  const enName = (c) => ({ eu: 'European Union', un: 'United Nations' }[c] || BYCODE[c]?.en || c);
  const fileName = (f, fallback) => {
    if (f?.kind === 'iso') { const n = f.value === 'eu' ? 'Europe' : enName(f.value); return `Flag of ${THE.has(n) ? 'the ' : ''}${n}.svg`; }
    return fallback;
  };
  function toWikiText(v) {
    return String(v ?? '')
      .replace(/\{\{\s*(flag|flagcountry|bandeira)\s*\|\s*([^|}]+)(\|[^}]*)?\}\}/gi, (m, t, c, rest) => { const k = resolveCode(c); return k ? `{{flag|${enName(k)}${rest || ''}}}` : m; })
      .replace(/\{\{\s*(flagicon|bandeirinha)\s*\|\s*([^|}]+)\}\}/gi, (m, t, c) => { const k = resolveCode(c); return k ? `{{flagicon|${enName(k)}}}` : m; })
      .replace(/\{\{\s*(ref|nota|efn)\s*\|\s*([^}]*)\}\}/gi, '<sup>[$2]</sup>')
      .replace(/\{\{\s*(img|imagem)\s*\|[^}]*\}\}/gi, t('<!-- imagem externa -->'))
      .replace(/\{\{\s*(cor)\s*\|/gi, '{{color|')
      .replace(/\{\{\s*(legenda|swatch)\s*\|/gi, '{{legend inline|')
      .replace(/\[\[!/g, '[[')
      .replace(/\n/g, '<br />');
  }
  function wikitext() {
    const th = state.theme; const L = ['{{Infobox', `| bodystyle  = width:${th.width}em;`, `| above      = ${toWikiText(state.title)}`];
    if (state.subtitle) L.push(`| subheader  = ${toWikiText(state.subtitle)}`);
    if (th.headerBg) L.push(`| headerstyle = background:${th.headerBg};`);
    let n = 1;
    for (const b of state.blocks) {
      if (b.hidden) continue;
      switch (b.type) {
        case 'header': L.push(`| header${n} = ${toWikiText(b.text)}`); n++; break;
        case 'row':
          if (b.label) { L.push(`| label${n} = ${b.indent ? '&nbsp;•&nbsp;' : ''}${toWikiText(b.label)}`, `| data${n}  = ${toWikiText(b.value)}`); }
          else L.push(`| data${n}  = ${toWikiText(b.value)}`);
          n++; break;
        case 'text': L.push(`| data${n}  = ${toWikiText(b.text)}`); n++; break;
        case 'images': {
          const imgs = b.items.map((it, k) => `[[File:${fileName(it.src, `IMAGE_${k + 1}.svg`)}|${it.width || 125}px${it.border ? '|border' : ''}]]`).join('&nbsp;&nbsp;');
          const caps = b.items.map((it) => toWikiText(it.caption)).filter(Boolean).join(' · ');
          L.push(`| data${n}  = ${imgs}${caps ? `<br />${caps}` : ''}`); n++; break;
        }
        case 'map':
          L.push(`| data${n}  = [[File:${fileBase()}-mapa.svg|250px]]${t('<!-- envie o SVG exportado pelo emulador -->')}${b.caption ? `<br />${toWikiText(b.caption)}` : ''}`); n++; break;
        case 'members': {
          const items = b.items.map((it) => {
            const nm = it.name ? toWikiText(it.name) : (it.flag?.kind === 'iso' ? `{{flag|${enName(it.flag.value)}}}` : '');
            return `${nm}${it.note ? ` (${it.note})` : ''}`;
          });
          if (b.collapsible) L.push(`| data${n}  = {{Collapsible list\n  | title = ${toWikiText(b.label)}\n  | expand = ${b.collapsed ? 'no' : 'yes'}\n${items.map((x) => `  | ${x}`).join('\n')}\n  }}`);
          else if (b.layout === 'row') L.push(`| label${n} = ${toWikiText(b.label)}`, `| data${n}  = {{plainlist|\n${items.map((x) => `* ${x}`).join('\n')}\n}}`);
          else { L.push(`| header${n} = ${toWikiText(b.label)}`); n++; L.push(`| data${n}  = {{plainlist|\n${items.map((x) => `* ${x}`).join('\n')}\n}}`); }
          n++; break;
        }
      }
    }
    L.push('}}');
    return L.join('\n');
  }

  function exportDialog() {
    const ta = el('textarea', { class: 'code', readonly: true, value: wikitext() });
    const m = modal(t('Exportar'), [
      el('div', { class: 'add-bar' },
        btn(t('PNG — só a caixa'), () => { m.close(); setTimeout(() => exportPNG('box'), 50); }, 'primary'),
        btn(t('PNG — página inteira'), () => { m.close(); setTimeout(() => exportPNG('page'), 50); }),
        btn(t('SVG do mapa'), exportMapSVG),
        btn(t('Projeto (.json)'), () => download(JSON.stringify(state, null, 2), `${fileBase()}.json`, 'application/json'))),
      el('h3', { class: 'sec' }, t('Wikitexto (predefinição genérica {{Infobox}})')),
      el('p', { class: 'hint' }, t('Bandeiras de países viram {{flag|…}}; imagens personalizadas e o mapa precisam ser enviados ao seu repositório de mídia e ter os nomes de arquivo ajustados.')),
      ta,
    ], [btn(t('Copiar wikitexto'), async () => { toast(await copyText(ta.value) ? t('Wikitexto copiado') : t('Selecione e copie manualmente')); }), btn(t('Fechar'), () => m.close())], true);
  }

  /* --------------------------------------------- abrir / compartilhar */
  function openJSON() {
    const inp = el('input', { type: 'file', accept: '.json,application/json' });
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try { const d = JSON.parse(await f.text()); if (!Array.isArray(d.blocks)) throw new Error('arquivo sem "blocks"'); load(d, t('Projeto carregado')); }
      catch (e) { toast(t('JSON inválido: ') + e.message, 4000); }
    };
    inp.click();
  }

  const b64u = (buf) => { let s = ''; const a = new Uint8Array(buf); for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode(...a.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = (s) => { s = s.replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(s + '==='.slice((s.length + 3) % 4)); return Uint8Array.from(bin, (c) => c.charCodeAt(0)); };
  async function encodeState(obj) {
    const json = JSON.stringify(obj);
    if ('CompressionStream' in window) {
      const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
      return 'z' + b64u(buf);
    }
    return 'j' + b64u(new TextEncoder().encode(json));
  }
  async function decodeState(s) {
    const kind = s[0]; const bytes = unb64u(s.slice(1));
    if (kind === 'z') return JSON.parse(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  async function shareDialog() {
    const lean = clone(state); lean.blocks.forEach((b) => { delete b.id; b.items?.forEach((i) => delete i.id); });
    const code = await encodeState(lean);
    const url = `${location.origin}${location.pathname}#s=${code}`;
    const ta = el('textarea', { class: 'code', style: 'min-height:110px', readonly: true, value: url });
    const m = modal(t('Compartilhar'), [
      el('p', { class: 'hint', style: 'margin:0 0 8px' }, t('Todo o projeto fica dentro do link — nada é enviado a servidores.')),
      url.length > 8000 ? el('p', { style: 'color:#c62828;font-size:13px' }, t('Link longo ({n} caracteres), provavelmente por imagens enviadas. Prefira exportar o JSON ou usar imagens por URL.', { n: url.length.toLocaleString(I18N.locale) })) : null,
      ta,
    ], [btn(t('Copiar link'), async () => { toast(await copyText(url) ? t('Link copiado') : t('Selecione e copie manualmente')); }, 'primary'), btn(t('Fechar'), () => m.close())]);
  }

  /* -------------------------------------------------------------- init */
  function repoUrl() {
    const h = location.hostname.match(/^([\w-]+)\.github\.io$/i);
    if (h) { const repo = location.pathname.split('/').filter(Boolean)[0]; return `https://github.com/${h[1]}${repo && !repo.includes('.') ? '/' + repo : ''}`; }
    return null;
  }

  async function init() {
    // textos estáticos do HTML
    document.querySelectorAll('[data-i18n]').forEach((e) => { e.textContent = t(e.dataset.i18n || e.textContent.trim()); });
    document.querySelectorAll('[data-i18n-title]').forEach((e) => { e.title = t(e.dataset.i18nTitle); });
    // seletor de idioma
    const ls = $('#lang');
    Object.entries(I18N.langs).forEach(([k, v]) => ls.append(el('option', { value: k, selected: k === I18N.lang ? 'selected' : null }, v.label)));
    ls.onchange = () => { location.href = (BASE + I18N.langs[ls.value].path) || './'; };
    // modelos
    const ps = $('#preset');
    Object.entries(window.WBX_PRESETS).forEach(([k, v]) => ps.append(el('option', { value: k }, v.label)));
    ps.onchange = () => {
      const k = ps.value; ps.value = '';
      if (k && confirm(t('Carregar o modelo "{name}"? O projeto atual será substituído (você pode desfazer).', { name: window.WBX_PRESETS[k].label }))) load(window.WBX_PRESETS[k].data, t('Modelo carregado'));
    };
    $('#btn-undo').onclick = undo; $('#btn-redo').onclick = redo;
    $('#btn-open').onclick = openJSON;
    $('#btn-export').onclick = exportDialog;
    $('#btn-share').onclick = shareDialog;
    $('#btn-png').onclick = () => exportPNG('box');
    document.querySelectorAll('.tabs button').forEach((b) => { b.onclick = () => { currentTab = b.dataset.tab; renderEditor(); $('#tab-content').scrollTop = 0; }; });
    document.querySelectorAll('.mobile-switch button').forEach((b) => {
      b.onclick = () => { document.body.dataset.view = b.dataset.view; document.querySelectorAll('.mobile-switch button').forEach((x) => x.classList.toggle('active', x === b)); };
    });
    $('#pv-context').onchange = (e) => { state.page.show = e.target.checked; changed({ editor: currentTab === 'geral' }); };
    $('#pv-zoom').onchange = (e) => { $('#stage').style.zoom = e.target.value; };
    $('#pv-ph').onchange = (e) => { $('#stage-wrap').classList.toggle('hide-ph', !e.target.checked); };

    // clique no [mostrar]/[esconder] e links decorativos
    $('#stage').addEventListener('click', (e) => {
      const tg = e.target.closest('.wbx-toggle');
      if (tg) {
        const b = state.blocks.find((x) => x.id === tg.dataset.bid);
        if (b) { b.collapsed = !b.collapsed; changed({ editor: currentTab === 'blocos' }); }
        return;
      }
      const a = e.target.closest('a');
      if (a && a.getAttribute('href') === '#') e.preventDefault();
    });
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.target.closest('input,textarea')) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    });

    const gh = repoUrl();
    if (gh) { const a = $('#repo-link'); a.href = gh; a.hidden = false; }

    // estado inicial: link compartilhado > ?preset= > armazenamento local > modelo padrão
    let initial = null;
    const hm = location.hash.match(/^#s=(.+)$/);
    if (hm) { try { initial = await decodeState(hm[1]); toast(t('Projeto aberto a partir do link')); } catch { toast(t('Link de compartilhamento inválido')); } history.replaceState(null, '', location.pathname + location.search); }
    const qp = new URLSearchParams(location.search).get('preset');
    if (!initial && qp && window.WBX_PRESETS[qp]) initial = window.WBX_PRESETS[qp].data;
    if (!initial) { try { initial = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch { initial = null; } }
    if (!initial) initial = window.WBX_PRESETS[window.WBX_DEFAULT_PRESET].data;
    load(initial);
  }

  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
