/* Wikibox Alliance Emulator — modelos prontos.
   Os dados são ilustrativos e podem estar desatualizados: edite à vontade.
   Para contribuir com um novo modelo, adicione uma entrada a WBX_PRESETS e abra um Pull Request. */
(function () {
  const iso = (v) => ({ kind: 'iso', value: v });
  const none = () => ({ kind: 'none', value: '' });
  const H = (text) => ({ type: 'header', text });
  const R = (label, value, indent = false) => ({ type: 'row', label, value, indent });
  const T = (text, extra = {}) => ({ type: 'text', text, ...extra });
  const IMG = (items) => ({ type: 'images', items });
  const MAP = (o = {}) => ({ type: 'map', mode: 'auto', fit: 'auto', caption: '', legend: true, src: none(), ...o });
  // códigos separados por espaço; "br:1991" adiciona uma nota
  const list = (s) => s.trim().split(/\s+/).map((tok) => {
    const [c, note] = tok.split(':');
    return { flag: iso(c), name: '', note: note ? note.replace(/_/g, ' ') : '' };
  });
  const MEM = (label, codes, o = {}) => ({
    type: 'members', label, items: list(codes), layout: 'full', collapsible: true, collapsed: false,
    columns: 1, role: 'member', mapColor: '', legend: '', ...o,
  });

  const theme = (o = {}) => ({
    width: 22, headerBg: '#eaecf0', titleBg: '', titleColor: '#000000', boxBg: '#f8f9fa',
    border: '#a2a9b1', link: '#3366cc', fontScale: 88,
    mapLand: '#d0d0d0', mapStroke: '#ffffff', mapSea: '#ffffff', ...o,
  });

  window.WBX_PRESETS = {
    eu: {
      label: 'União Europeia',
      data: {
        title: 'União Europeia',
        subtitle: 'European Union · Union européenne · Europäische Union',
        theme: theme({ headerBg: '#dde4f5' }),
        page: { show: true, tagline: 'Origem: a enciclopédia livre.', intro: "A '''União Europeia''' ('''UE''') é uma [[união política e econômica]] de 27 [[Estados-membros da União Europeia|Estados-membros]] localizados principalmente na [[Europa]]." },
        blocks: [
          IMG([{ src: iso('eu'), caption: '[[Bandeira da Europa|Bandeira]]', width: 125, border: true }]),
          R('Lema', "''In varietate concordia''<br>{{small|\"Unida na diversidade\"}}"),
          R('Hino', "''[[Hino da Europa|Ode à Alegria]]''"),
          MAP({ caption: 'Estados-membros da UE (azul) e candidatos (azul-claro)' }),
          R('Sedes', '[[Bruxelas]]<br>[[Estrasburgo]]<br>[[Luxemburgo (cidade)|Luxemburgo]]<br>[[Frankfurt]]'),
          R('Línguas oficiais', '24 línguas oficiais'),
          R('Tipo', '[[Organização supranacional|União política e econômica]]'),
          MEM('Estados-membros (27)', 'at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se', { collapsed: true, columns: 2, mapColor: '#1f4e9c', legend: 'Estados-membros' }),
          MEM('Países candidatos', 'al ba ge md me mk rs tr ua', { collapsed: true, columns: 2, role: 'candidate', mapColor: '#8fb1e6', legend: 'Países candidatos' }),
          H('Liderança'),
          R('[[Presidente do Conselho Europeu|Conselho Europeu]]', '[[António Costa]]', true),
          R('[[Presidente da Comissão Europeia|Comissão]]', '[[Ursula von der Leyen]]', true),
          R('[[Presidente do Parlamento Europeu|Parlamento]]', '[[Roberta Metsola]]', true),
          H('Formação'),
          R('[[Tratado de Roma]]', '1 de janeiro de 1958', true),
          R('[[Tratado de Maastricht]]', '1 de novembro de 1993', true),
          R('[[Tratado de Lisboa]]', '1 de dezembro de 2009', true),
          R('Moeda', '[[Euro]] (€) ([[ISO 4217|EUR]])'),
          R('Fuso horário', '[[UTC−1]] a [[UTC+2]]'),
          R('Sítio oficial', '[https://european-union.europa.eu european-union.europa.eu]'),
        ],
      },
    },

    nato: {
      label: 'OTAN / NATO',
      data: {
        title: 'Organização do Tratado do Atlântico Norte',
        subtitle: "North Atlantic Treaty Organization<br>Organisation du traité de l'Atlantique nord",
        theme: theme(),
        page: { show: true, tagline: 'Origem: a enciclopédia livre.', intro: "A '''Organização do Tratado do Atlântico Norte''' ('''OTAN''') é uma [[aliança militar]] intergovernamental baseada no [[Tratado do Atlântico Norte]]." },
        blocks: [
          IMG([{ src: none(), caption: 'Bandeira', width: 125, border: true }]),
          R('Lema', "''Animus in consulendo liber''"),
          MAP({ caption: 'Estados-membros da OTAN' }),
          R('Abreviação', 'OTAN / NATO'),
          R('Tipo', '[[Aliança militar]]'),
          R('Sede', '[[Bruxelas]], {{flag|be}}'),
          R('Línguas oficiais', '[[Língua inglesa|Inglês]]<br>[[Língua francesa|Francês]]'),
          MEM('Membros (32)', 'be:1949 ca:1949 dk:1949 us:1949 fr:1949 nl:1949 is:1949 it:1949 lu:1949 no:1949 pt:1949 gb:1949 gr:1952 tr:1952 de:1955 es:1982 pl:1999 hu:1999 cz:1999 bg:2004 ee:2004 lv:2004 lt:2004 ro:2004 sk:2004 si:2004 al:2009 hr:2009 me:2017 mk:2020 fi:2023 se:2024', { collapsed: true, columns: 1, mapColor: '#2a4f8f', legend: 'Estados-membros' }),
          H('Liderança'),
          R('[[Secretário-geral da OTAN|Secretário-geral]]', '[[Mark Rutte]]', true),
          R('Presidente do [[Comitê Militar da OTAN|Comitê Militar]]', '[[Giuseppe Cavo Dragone]]', true),
          H('Formação'),
          R('[[Tratado do Atlântico Norte|Tratado]] assinado', '4 de abril de 1949', true),
          R('Em vigor', '24 de agosto de 1949', true),
          R('Sítio oficial', '[https://www.nato.int nato.int]'),
        ],
      },
    },

    mercosul: {
      label: 'Mercosul',
      data: {
        title: 'Mercado Comum do Sul',
        subtitle: 'Mercado Común del Sur<br>Ñemby Ñemuha',
        theme: theme({ headerBg: '#d9ead3' }),
        page: { show: true, tagline: 'Origem: a enciclopédia livre.', intro: "O '''Mercado Comum do Sul''' ('''Mercosul''') é um [[bloco econômico]] sul-americano criado pelo [[Tratado de Assunção]]." },
        blocks: [
          MAP({ caption: 'Membros plenos, suspensos e Estados associados', fit: 'auto' }),
          R('Sede', '[[Montevidéu]], {{flag|uy}}'),
          R('Línguas oficiais', '[[Língua portuguesa|Português]]<br>[[Língua espanhola|Espanhol]]<br>[[Língua guarani|Guarani]]'),
          R('Tipo', '[[União aduaneira]]'),
          MEM('Membros plenos', 'ar:1991 br:1991 py:1991 uy:1991 bo:2024', { mapColor: '#1b6e35', legend: 'Membros plenos' }),
          MEM('Membro suspenso', 've:2016', { role: 'suspended', mapColor: '#e0a030', legend: 'Membro suspenso' }),
          MEM('Estados associados', 'cl co ec gy pa pe sr', { collapsed: true, role: 'associate', mapColor: '#8cc79d', legend: 'Estados associados' }),
          H('Formação'),
          R('[[Tratado de Assunção]]', '26 de março de 1991', true),
          R('[[Protocolo de Ouro Preto]]', '17 de dezembro de 1994', true),
          R('Sítio oficial', '[https://www.mercosur.int mercosur.int]'),
        ],
      },
    },

    brics: {
      label: 'BRICS',
      data: {
        title: 'BRICS',
        subtitle: '',
        theme: theme(),
        page: { show: false, tagline: 'Origem: a enciclopédia livre.', intro: '' },
        blocks: [
          MAP({ caption: 'Membros e países parceiros do BRICS', fit: 'world' }),
          R('Tipo', '[[Organização intergovernamental]]'),
          MEM('Membros', 'br ru in cn za eg et ir ae id', { columns: 2, mapColor: '#c0392b', legend: 'Membros' }),
          MEM('Países parceiros', 'by bo kz cu my th ug uz ng vn', { collapsed: true, columns: 2, role: 'partner', mapColor: '#f0a59d', legend: 'Países parceiros' }),
          H('Formação'),
          R('Primeira cúpula (BRIC)', '16 de junho de 2009', true),
          R('Entrada da [[África do Sul]]', '2010', true),
        ],
      },
    },

    asean: {
      label: 'ASEAN',
      data: {
        title: 'Associação de Nações do Sudeste Asiático',
        subtitle: 'Association of Southeast Asian Nations',
        theme: theme(),
        page: { show: false, tagline: 'Origem: a enciclopédia livre.', intro: '' },
        blocks: [
          IMG([{ src: iso('asean'), caption: 'Bandeira', width: 120, border: true }]),
          R('Lema', '"Uma visão, uma identidade, uma comunidade"'),
          MAP({ caption: 'Estados-membros da ASEAN' }),
          R('Secretariado', '[[Jacarta]], {{flag|id}}'),
          R('Língua de trabalho', '[[Língua inglesa|Inglês]]'),
          MEM('Estados-membros (11)', 'bn kh id la my mm ph sg th tl vn', { columns: 2, mapColor: '#1d5fa8', legend: 'Estados-membros' }),
          H('Liderança'),
          R('Secretário-geral', '[[Kao Kim Hourn]]', true),
          H('Formação'),
          R('[[Declaração de Bangkok]]', '8 de agosto de 1967', true),
        ],
      },
    },

    pantheon: {
      label: 'Exemplo fictício: Pacto Pantheon',
      data: {
        title: 'Pacto Pantheon',
        subtitle: "''Pactum Pantheonis''",
        theme: theme({ headerBg: '#e8dcc0', titleBg: '#3b2f1e', titleColor: '#f3e6c4' }),
        page: { show: true, tagline: 'Origem: a enciclopédia livre.', intro: "O '''Pacto Pantheon''' é uma [[aliança]] fictícia usada para demonstrar os recursos do emulador." },
        blocks: [
          IMG([
            { src: { kind: 'url', value: 'assets/img/pantheon-flag.svg' }, caption: '[[Bandeira do Pacto Pantheon|Bandeira]]', width: 125, border: true },
            { src: { kind: 'url', value: 'assets/img/pantheon-emblem.svg' }, caption: '[[Emblema do Pacto Pantheon|Emblema]]', width: 70, border: false },
          ]),
          R('Lema', "''Per unitatem, robur''<br>{{small|\"Pela unidade, força\"}}"),
          R('Hino', "''[[Marcha do Panteão]]''"),
          MAP({ caption: 'Membros (dourado) e observadores (bege)' }),
          R('Tipo', '[[Aliança militar]] e [[união econômica]]'),
          R('Sede', '[[Lisboa]], {{flag|pt}}'),
          R('Línguas de trabalho', '[[Língua portuguesa|Português]]<br>[[Língua espanhola|Espanhol]]'),
          MEM('Estados-membros', 'pt:Fundador br:Fundador ao:Fundador mz:2031 cv:2031 es', { mapColor: '#b8860b', legend: 'Estados-membros' }),
          MEM('Observadores', 'gw st tl', { collapsed: true, role: 'observer', mapColor: '#e6d3a3', legend: 'Observadores' }),
          H('Liderança'),
          R('Secretário-geral', '[[Fulano de Tal]]', true),
          R('Presidência rotativa', '{{flag|br}}', true),
          H('Formação'),
          R('Tratado de Lisboa-Luanda', '12 de outubro de 2029', true),
          R('Em vigor', '1 de janeiro de 2030{{ref|1}}', true),
          H('Dados'),
          R('Área', '• Total: 10 200 000 km²'),
          R('População', '• Estimativa: 290 milhões'),
          R('Moeda', '[[Dracma pantheônica]] (₱)'),
          T("{{small|1. Data de ratificação pelo último signatário.}}", { align: 'left' }),
        ],
      },
    },

    blank: {
      label: 'Em branco',
      data: {
        title: 'Nova organização',
        subtitle: '',
        theme: theme(),
        page: { show: false, tagline: 'Origem: a enciclopédia livre.', intro: '' },
        blocks: [
          IMG([{ src: none(), caption: 'Bandeira', width: 125, border: true }]),
          MAP({ caption: '' }),
          R('Tipo', ''),
          R('Sede', ''),
          MEM('Membros', 'xx', { mapColor: '#2a4f8f', legend: 'Membros' }),
        ],
      },
    },
  };
  window.WBX_DEFAULT_PRESET = 'eu';
})();
