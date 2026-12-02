/* Wikibox Alliance Emulator — modelos prontos / ready-made templates.
   Cada texto traduzível usa P(pt, en, es, fr, ru). Os nomes dos países nas listas são gerados
   automaticamente no idioma da interface. Os dados são ilustrativos e podem estar desatualizados.
   Para contribuir com um novo modelo, adicione uma entrada a WBX_PRESETS e abra um Pull Request. */
(function () {
  const I18N = window.WBX_I18N;
  const P = I18N.pick;
  const t = I18N.t;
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
    border: '#a2a9b1', link: '#3366cc', fontScale: 88, nameLang: I18N.locale,
    showText: t('mostrar'), hideText: t('esconder'), flagBorder: true,
    mapLand: '#d0d0d0', mapStroke: '#ffffff', mapSea: '#ffffff', ...o,
  });
  const page = (show, intro) => ({ show, tagline: t('Origem: a enciclopédia livre.'), intro: intro || '' });

  // Datas: D(1, 11, 1993)
  const MONTHS = {
    pt: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    ru: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
  };
  const D = (d, m, y) => {
    const mo = MONTHS[I18N.lang][m - 1];
    return { pt: `${d} de ${mo} de ${y}`, es: `${d} de ${mo} de ${y}`, en: `${d} ${mo} ${y}`, fr: `${d === 1 ? '1er' : d} ${mo} ${y}`, ru: `${d} ${mo} ${y} г.` }[I18N.lang];
  };

  // Vocabulário comum
  const V = {
    motto: P('Lema', 'Motto', 'Lema', 'Devise', 'Девиз'),
    anthem: P('Hino', 'Anthem', 'Himno', 'Hymne', 'Гимн'),
    hq: P('Sede', 'Headquarters', 'Sede', 'Siège', 'Штаб-квартира'),
    type: P('Tipo', 'Type', 'Tipo', 'Type', 'Тип'),
    offLang: P('Línguas oficiais', 'Official languages', 'Idiomas oficiales', 'Langues officielles', 'Официальные языки'),
    leadership: P('Liderança', 'Leadership', 'Liderazgo', 'Direction', 'Руководство'),
    formation: P('Formação', 'Establishment', 'Formación', 'Fondation', 'Образование'),
    website: P('Sítio oficial', 'Website', 'Sitio web', 'Site web', 'Сайт'),
    currency: P('Moeda', 'Currency', 'Moneda', 'Monnaie', 'Валюта'),
    tz: P('Fuso horário', 'Time zone', 'Huso horario', 'Fuseau horaire', 'Часовой пояс'),
    flag: P('Bandeira', 'Flag', 'Bandera', 'Drapeau', 'Флаг'),
    emblem: P('Emblema', 'Emblem', 'Emblema', 'Emblème', 'Эмблема'),
    members: P('Membros', 'Members', 'Miembros', 'Membres', 'Члены'),
    memberStates: P('Estados-membros', 'Member states', 'Estados miembros', 'États membres', 'Государства-члены'),
    sg: P('Secretário-geral', 'Secretary General', 'Secretario general', 'Secrétaire général', 'Генеральный секретарь'),
    milAlliance: P('[[Aliança militar]]', '[[Military alliance]]', '[[Alianza militar]]', '[[Alliance militaire]]', '[[Военный союз]]'),
    english: P('[[Língua inglesa|Inglês]]', '[[English language|English]]', '[[Idioma inglés|Inglés]]', '[[Anglais]]', '[[Английский язык|Английский]]'),
    french: P('[[Língua francesa|Francês]]', '[[French language|French]]', '[[Idioma francés|Francés]]', '[[Français]]', '[[Французский язык|Французский]]'),
    portuguese: P('[[Língua portuguesa|Português]]', '[[Portuguese language|Portuguese]]', '[[Idioma portugués|Portugués]]', '[[Portugais]]', '[[Португальский язык|Португальский]]'),
    spanish: P('[[Língua espanhola|Espanhol]]', '[[Spanish language|Spanish]]', '[[Idioma español|Español]]', '[[Espagnol]]', '[[Испанский язык|Испанский]]'),
    guarani: P('[[Língua guarani|Guarani]]', '[[Guarani language|Guarani]]', '[[Idioma guaraní|Guaraní]]', '[[Guarani]]', '[[Гуарани (язык)|Гуарани]]'),
    inForce: P('Em vigor', 'In force', 'En vigor', 'Entrée en vigueur', 'Вступил в силу'),
  };

  window.WBX_PRESETS = {
    eu: {
      label: P('União Europeia', 'European Union', 'Unión Europea', 'Union européenne', 'Европейский союз'),
      data: {
        title: P('União Europeia', 'European Union', 'Unión Europea', 'Union européenne', 'Европейский союз'),
        subtitle: P('European Union · Union européenne · Europäische Union', 'Union européenne · Europäische Union · Unione europea', 'European Union · Union européenne · Europäische Union', 'European Union · Europäische Union · Unione europea', 'European Union · Union européenne · Europäische Union'),
        theme: theme({ headerBg: '#dde4f5' }),
        page: page(true, P(
          "A '''União Europeia''' ('''UE''') é uma [[união política e econômica]] de 27 [[Estados-membros da União Europeia|Estados-membros]] localizados principalmente na [[Europa]].",
          "The '''European Union''' ('''EU''') is a [[political and economic union]] of 27 [[member states of the European Union|member states]] located primarily in [[Europe]].",
          "La '''Unión Europea''' ('''UE''') es una [[unión política y económica]] de 27 [[Estados miembros de la Unión Europea|Estados miembros]] situados principalmente en [[Europa]].",
          "L''''Union européenne''' ('''UE''') est une [[union politique et économique]] de 27 [[États membres de l'Union européenne|États membres]] situés principalement en [[Europe]].",
          "'''Европейский союз''' ('''ЕС''') — [[политический и экономический союз]] 27 [[Государства — члены Европейского союза|государств-членов]], расположенных преимущественно в [[Европа|Европе]].")),
        blocks: [
          IMG([{ src: iso('eu'), caption: P('[[Bandeira da Europa|Bandeira]]', '[[Flag of Europe|Flag]]', '[[Bandera de Europa|Bandera]]', '[[Drapeau européen|Drapeau]]', '[[Флаг Европы|Флаг]]'), width: 125, border: true }]),
          R(V.motto, "''In varietate concordia''<br>{{small|\"" + P('Unida na diversidade', 'United in diversity', 'Unida en la diversidad', 'Unie dans la diversité', 'Единство в многообразии') + '"}}'),
          R(V.anthem, P("''[[Hino da Europa|Ode à Alegria]]''", "''[[Anthem of Europe|Ode to Joy]]''", "''[[Himno de Europa|Oda a la Alegría]]''", "''[[Hymne européen|Ode à la joie]]''", "''[[Гимн Европы|Ода к радости]]''")),
          MAP({ caption: P('Estados-membros da UE (azul) e candidatos (azul-claro)', 'EU member states (blue) and candidates (light blue)', 'Estados miembros de la UE (azul) y candidatos (azul claro)', "États membres de l'UE (bleu) et candidats (bleu clair)", 'Государства — члены ЕС (синий) и кандидаты (голубой)') }),
          R(P('Sedes', 'Seats', 'Sedes', 'Sièges', 'Резиденции'), P(
            '[[Bruxelas]]<br>[[Estrasburgo]]<br>[[Luxemburgo (cidade)|Luxemburgo]]<br>[[Frankfurt]]',
            '[[Brussels]]<br>[[Strasbourg]]<br>[[Luxembourg City|Luxembourg]]<br>[[Frankfurt]]',
            '[[Bruselas]]<br>[[Estrasburgo]]<br>[[Luxemburgo (ciudad)|Luxemburgo]]<br>[[Fráncfort del Meno|Fráncfort]]',
            '[[Bruxelles]]<br>[[Strasbourg]]<br>[[Luxembourg (ville)|Luxembourg]]<br>[[Francfort-sur-le-Main|Francfort]]',
            '[[Брюссель]]<br>[[Страсбург]]<br>[[Люксембург (город)|Люксембург]]<br>[[Франкфурт-на-Майне|Франкфурт]]')),
          R(V.offLang, P('24 línguas oficiais', '24 official languages', '24 lenguas oficiales', '24 langues officielles', '24 официальных языка')),
          R(V.type, P('[[Organização supranacional|União política e econômica]]', '[[Supranational union|Political and economic union]]', '[[Organización supranacional|Unión política y económica]]', '[[Organisation supranationale|Union politique et économique]]', '[[Наднациональная организация|Политический и экономический союз]]')),
          MEM(V.memberStates + ' (27)', 'at be bg hr cy cz dk ee fi fr de gr hu ie it lv lt lu mt nl pl pt ro sk si es se', { collapsed: true, columns: 2, mapColor: '#1f4e9c', legend: V.memberStates }),
          MEM(P('Países candidatos', 'Candidate countries', 'Países candidatos', 'Pays candidats', 'Страны-кандидаты'), 'al ba ge md me mk rs tr ua', { collapsed: true, columns: 2, role: 'candidate', mapColor: '#8fb1e6', legend: P('Países candidatos', 'Candidate countries', 'Países candidatos', 'Pays candidats', 'Страны-кандидаты') }),
          H(V.leadership),
          R(P('[[Presidente do Conselho Europeu|Conselho Europeu]]', '[[President of the European Council|European Council]]', '[[Presidente del Consejo Europeo|Consejo Europeo]]', '[[Président du Conseil européen|Conseil européen]]', '[[Председатель Европейского совета|Европейский совет]]'), P('[[António Costa]]', '[[António Costa]]', '[[António Costa]]', '[[António Costa]]', '[[Кошта, Антониу|Антониу Кошта]]'), true),
          R(P('[[Presidente da Comissão Europeia|Comissão]]', '[[President of the European Commission|Commission]]', '[[Presidente de la Comisión Europea|Comisión]]', '[[Président de la Commission européenne|Commission]]', '[[Председатель Европейской комиссии|Комиссия]]'), P('[[Ursula von der Leyen]]', '[[Ursula von der Leyen]]', '[[Ursula von der Leyen]]', '[[Ursula von der Leyen]]', '[[Фон дер Ляйен, Урсула|Урсула фон дер Ляйен]]'), true),
          R(P('[[Presidente do Parlamento Europeu|Parlamento]]', '[[President of the European Parliament|Parliament]]', '[[Presidente del Parlamento Europeo|Parlamento]]', '[[Président du Parlement européen|Parlement]]', '[[Председатель Европейского парламента|Парламент]]'), P('[[Roberta Metsola]]', '[[Roberta Metsola]]', '[[Roberta Metsola]]', '[[Roberta Metsola]]', '[[Мецола, Роберта|Роберта Мецола]]'), true),
          H(V.formation),
          R(P('[[Tratado de Roma]]', '[[Treaty of Rome]]', '[[Tratado de Roma]]', '[[Traité de Rome]]', '[[Римский договор]]'), D(1, 1, 1958), true),
          R(P('[[Tratado de Maastricht]]', '[[Maastricht Treaty]]', '[[Tratado de Maastricht]]', '[[Traité de Maastricht]]', '[[Маастрихтский договор]]'), D(1, 11, 1993), true),
          R(P('[[Tratado de Lisboa]]', '[[Treaty of Lisbon]]', '[[Tratado de Lisboa]]', '[[Traité de Lisbonne]]', '[[Лиссабонский договор]]'), D(1, 12, 2009), true),
          R(V.currency, P('[[Euro]] (€) ([[ISO 4217|EUR]])', '[[Euro]] (€) ([[ISO 4217|EUR]])', '[[Euro]] (€) ([[ISO 4217|EUR]])', '[[Euro]] (€) ([[ISO 4217|EUR]])', '[[Евро]] (€) ([[ISO 4217|EUR]])')),
          R(V.tz, '[[UTC−1]] — [[UTC+2]]'),
          R(V.website, '[https://european-union.europa.eu european-union.europa.eu]'),
        ],
      },
    },

    nato: {
      label: P('OTAN / NATO', 'NATO', 'OTAN', 'OTAN', 'НАТО'),
      data: {
        title: P('Organização do Tratado do Atlântico Norte', 'North Atlantic Treaty Organization', 'Organización del Tratado del Atlántico Norte', "Organisation du traité de l'Atlantique nord", 'Организация Североатлантического договора'),
        subtitle: P("North Atlantic Treaty Organization<br>Organisation du traité de l'Atlantique nord", "Organisation du traité de l'Atlantique nord", "North Atlantic Treaty Organization<br>Organisation du traité de l'Atlantique nord", 'North Atlantic Treaty Organization', "North Atlantic Treaty Organization<br>Organisation du traité de l'Atlantique nord"),
        theme: theme(),
        page: page(true, P(
          "A '''Organização do Tratado do Atlântico Norte''' ('''OTAN''') é uma [[aliança militar]] intergovernamental baseada no [[Tratado do Atlântico Norte]].",
          "The '''North Atlantic Treaty Organization''' ('''NATO''') is an intergovernmental [[military alliance]] based on the [[North Atlantic Treaty]].",
          "La '''Organización del Tratado del Atlántico Norte''' ('''OTAN''') es una [[alianza militar]] intergubernamental basada en el [[Tratado del Atlántico Norte]].",
          "L''''Organisation du traité de l'Atlantique nord''' ('''OTAN''') est une [[alliance militaire]] intergouvernementale fondée sur le [[traité de l'Atlantique nord]].",
          "'''Организация Североатлантического договора''' ('''НАТО''') — межправительственный [[военный союз]], основанный на [[Североатлантический договор|Североатлантическом договоре]].")),
        blocks: [
          IMG([{ src: none(), caption: V.flag, width: 125, border: true }]),
          R(V.motto, "''Animus in consulendo liber''"),
          MAP({ caption: P('Estados-membros da OTAN', 'NATO member states', 'Estados miembros de la OTAN', "États membres de l'OTAN", 'Государства — члены НАТО') }),
          R(P('Abreviação', 'Abbreviation', 'Abreviatura', 'Abréviation', 'Сокращение'), P('OTAN / NATO', 'NATO / OTAN', 'OTAN / NATO', 'OTAN / NATO', 'НАТО / NATO')),
          R(V.type, V.milAlliance),
          R(V.hq, P('[[Bruxelas]], {{flag|be}}', '[[Brussels]], {{flag|be}}', '[[Bruselas]], {{flag|be}}', '[[Bruxelles]], {{flag|be}}', '[[Брюссель]], {{flag|be}}')),
          R(V.offLang, `${V.english}<br>${V.french}`),
          MEM(V.members + ' (32)', 'be:1949 ca:1949 dk:1949 us:1949 fr:1949 nl:1949 is:1949 it:1949 lu:1949 no:1949 pt:1949 gb:1949 gr:1952 tr:1952 de:1955 es:1982 pl:1999 hu:1999 cz:1999 bg:2004 ee:2004 lv:2004 lt:2004 ro:2004 sk:2004 si:2004 al:2009 hr:2009 me:2017 mk:2020 fi:2023 se:2024', { collapsed: true, mapColor: '#2a4f8f', legend: V.memberStates }),
          H(V.leadership),
          R(P('[[Secretário-geral da OTAN|Secretário-geral]]', '[[Secretary General of NATO|Secretary General]]', '[[Secretario general de la OTAN|Secretario general]]', "[[Secrétaire général de l'OTAN|Secrétaire général]]", '[[Генеральный секретарь НАТО|Генеральный секретарь]]'), P('[[Mark Rutte]]', '[[Mark Rutte]]', '[[Mark Rutte]]', '[[Mark Rutte]]', '[[Рютте, Марк|Марк Рютте]]'), true),
          R(P('Presidente do [[Comitê Militar da OTAN|Comitê Militar]]', 'Chair of the [[NATO Military Committee|Military Committee]]', 'Presidente del [[Comité Militar de la OTAN|Comité Militar]]', "Président du [[Comité militaire de l'OTAN|Comité militaire]]", 'Председатель [[Военный комитет НАТО|Военного комитета]]'), P('[[Giuseppe Cavo Dragone]]', '[[Giuseppe Cavo Dragone]]', '[[Giuseppe Cavo Dragone]]', '[[Giuseppe Cavo Dragone]]', '[[Каво Драгоне, Джузеппе|Джузеппе Каво Драгоне]]'), true),
          H(V.formation),
          R(P('[[Tratado do Atlântico Norte|Tratado]] assinado', '[[North Atlantic Treaty|Treaty]] signed', '[[Tratado del Atlántico Norte|Tratado]] firmado', "[[Traité de l'Atlantique nord|Traité]] signé", '[[Североатлантический договор|Договор]] подписан'), D(4, 4, 1949), true),
          R(V.inForce, D(24, 8, 1949), true),
          R(V.website, '[https://www.nato.int nato.int]'),
        ],
      },
    },

    mercosul: {
      label: P('Mercosul', 'Mercosur', 'Mercosur', 'Mercosur', 'Меркосур'),
      data: {
        title: P('Mercado Comum do Sul', 'Southern Common Market', 'Mercado Común del Sur', 'Marché commun du Sud', 'Общий рынок стран Южной Америки'),
        subtitle: P('Mercado Común del Sur<br>Ñemby Ñemuha', 'Mercado Común del Sur<br>Mercado Comum do Sul<br>Ñemby Ñemuha', 'Mercado Comum do Sul<br>Ñemby Ñemuha', 'Mercado Común del Sur<br>Mercado Comum do Sul<br>Ñemby Ñemuha', 'Mercado Común del Sur · Mercado Comum do Sul'),
        theme: theme({ headerBg: '#d9ead3' }),
        page: page(true, P(
          "O '''Mercado Comum do Sul''' ('''Mercosul''') é um [[bloco econômico]] sul-americano criado pelo [[Tratado de Assunção]].",
          "The '''Southern Common Market''' ('''Mercosur''') is a South American [[trade bloc]] established by the [[Treaty of Asunción]].",
          "El '''Mercado Común del Sur''' ('''Mercosur''') es un [[bloque comercial]] sudamericano creado por el [[Tratado de Asunción]].",
          "Le '''Marché commun du Sud''' ('''Mercosur''') est un [[bloc commercial]] sud-américain créé par le [[traité d'Asunción]].",
          "'''Общий рынок стран Южной Америки''' ('''Меркосур''') — южноамериканский [[торговый блок]], созданный [[Асунсьонский договор|Асунсьонским договором]].")),
        blocks: [
          MAP({ caption: P('Membros plenos, suspensos e Estados associados', 'Full members, suspended member and associated states', 'Miembros plenos, suspendido y Estados asociados', 'Membres de plein droit, membre suspendu et États associés', 'Полноправные, приостановленные и ассоциированные члены') }),
          R(V.hq, P('[[Montevidéu]], {{flag|uy}}', '[[Montevideo]], {{flag|uy}}', '[[Montevideo]], {{flag|uy}}', '[[Montevideo]], {{flag|uy}}', '[[Монтевидео]], {{flag|uy}}')),
          R(V.offLang, `${V.portuguese}<br>${V.spanish}<br>${V.guarani}`),
          R(V.type, P('[[União aduaneira]]', '[[Customs union]]', '[[Unión aduanera]]', '[[Union douanière]]', '[[Таможенный союз]]')),
          MEM(P('Membros plenos', 'Full members', 'Miembros plenos', 'Membres de plein droit', 'Полноправные члены'), 'ar:1991 br:1991 py:1991 uy:1991 bo:2024', { mapColor: '#1b6e35', legend: P('Membros plenos', 'Full members', 'Miembros plenos', 'Membres de plein droit', 'Полноправные члены') }),
          MEM(P('Membro suspenso', 'Suspended member', 'Miembro suspendido', 'Membre suspendu', 'Приостановленный член'), 've:2016', { role: 'suspended', mapColor: '#e0a030', legend: P('Membro suspenso', 'Suspended member', 'Miembro suspendido', 'Membre suspendu', 'Приостановленный член') }),
          MEM(P('Estados associados', 'Associated states', 'Estados asociados', 'États associés', 'Ассоциированные государства'), 'cl co ec gy pa pe sr', { collapsed: true, role: 'associate', mapColor: '#8cc79d', legend: P('Estados associados', 'Associated states', 'Estados asociados', 'États associés', 'Ассоциированные государства') }),
          H(V.formation),
          R(P('[[Tratado de Assunção]]', '[[Treaty of Asunción]]', '[[Tratado de Asunción]]', "[[Traité d'Asunción]]", '[[Асунсьонский договор]]'), D(26, 3, 1991), true),
          R(P('[[Protocolo de Ouro Preto]]', '[[Protocol of Ouro Preto]]', '[[Protocolo de Ouro Preto]]', "[[Protocole d'Ouro Preto]]", '[[Протокол Ору-Прету]]'), D(17, 12, 1994), true),
          R(V.website, '[https://www.mercosur.int mercosur.int]'),
        ],
      },
    },

    brics: {
      label: P('BRICS', 'BRICS', 'BRICS', 'BRICS', 'БРИКС'),
      data: {
        title: P('BRICS', 'BRICS', 'BRICS', 'BRICS', 'БРИКС'),
        subtitle: '',
        theme: theme(),
        page: page(false),
        blocks: [
          MAP({ caption: P('Membros e países parceiros do BRICS', 'BRICS members and partner countries', 'Miembros y países socios del BRICS', 'Membres et pays partenaires des BRICS', 'Члены и страны-партнёры БРИКС'), fit: 'world' }),
          R(V.type, P('[[Organização intergovernamental]]', '[[Intergovernmental organization]]', '[[Organización intergubernamental]]', '[[Organisation intergouvernementale]]', '[[Межправительственная организация]]')),
          MEM(V.members, 'br ru in cn za eg et ir ae id', { columns: 2, mapColor: '#c0392b', legend: V.members }),
          MEM(P('Países parceiros', 'Partner countries', 'Países socios', 'Pays partenaires', 'Страны-партнёры'), 'by bo kz cu my th ug uz ng vn', { collapsed: true, columns: 2, role: 'partner', mapColor: '#f0a59d', legend: P('Países parceiros', 'Partner countries', 'Países socios', 'Pays partenaires', 'Страны-партнёры') }),
          H(V.formation),
          R(P('Primeira cúpula (BRIC)', 'First summit (BRIC)', 'Primera cumbre (BRIC)', 'Premier sommet (BRIC)', 'Первый саммит (БРИК)'), D(16, 6, 2009), true),
          R(P('Entrada da [[África do Sul]]', '[[South Africa]] joins', 'Ingreso de [[Sudáfrica]]', "Adhésion de l'[[Afrique du Sud]]", 'Вступление [[ЮАР]]'), '2010', true),
        ],
      },
    },

    asean: {
      label: P('ASEAN', 'ASEAN', 'ASEAN', 'ASEAN', 'АСЕАН'),
      data: {
        title: P('Associação de Nações do Sudeste Asiático', 'Association of Southeast Asian Nations', 'Asociación de Naciones del Sudeste Asiático', "Association des nations de l'Asie du Sud-Est", 'Ассоциация государств Юго-Восточной Азии'),
        subtitle: P('Association of Southeast Asian Nations', 'ASEAN', 'Association of Southeast Asian Nations', 'Association of Southeast Asian Nations', 'Association of Southeast Asian Nations'),
        theme: theme(),
        page: page(false),
        blocks: [
          IMG([{ src: iso('asean'), caption: V.flag, width: 120, border: true }]),
          R(V.motto, P('"Uma visão, uma identidade, uma comunidade"', '"One Vision, One Identity, One Community"', '"Una visión, una identidad, una comunidad"', '« Une vision, une identité, une communauté »', '«Одно видение, одна идентичность, одно сообщество»')),
          MAP({ caption: P('Estados-membros da ASEAN', 'ASEAN member states', 'Estados miembros de la ASEAN', "États membres de l'ASEAN", 'Государства — члены АСЕАН') }),
          R(P('Secretariado', 'Secretariat', 'Secretaría', 'Secrétariat', 'Секретариат'), P('[[Jacarta]], {{flag|id}}', '[[Jakarta]], {{flag|id}}', '[[Yakarta]], {{flag|id}}', '[[Jakarta]], {{flag|id}}', '[[Джакарта]], {{flag|id}}')),
          R(P('Língua de trabalho', 'Working language', 'Idioma de trabajo', 'Langue de travail', 'Рабочий язык'), V.english),
          MEM(V.memberStates + ' (11)', 'bn kh id la my mm ph sg th tl vn', { columns: 2, mapColor: '#1d5fa8', legend: V.memberStates }),
          H(V.leadership),
          R(V.sg, P('[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Као Ким Хорн]]'), true),
          H(V.formation),
          R(P('[[Declaração de Bangkok]]', '[[Bangkok Declaration]]', '[[Declaración de Bangkok]]', '[[Déclaration de Bangkok]]', '[[Бангкокская декларация]]'), D(8, 8, 1967), true),
        ],
      },
    },

    pantheon: {
      label: P('Exemplo fictício: Pacto Pantheon', 'Fictional example: Pantheon Pact', 'Ejemplo ficticio: Pacto Pantheon', 'Exemple fictif : Pacte Pantheon', 'Вымышленный пример: Пакт Пантеон'),
      data: {
        title: P('Pacto Pantheon', 'Pantheon Pact', 'Pacto Pantheon', 'Pacte Pantheon', 'Пакт Пантеон'),
        subtitle: "''Pactum Pantheonis''",
        theme: theme({ headerBg: '#e8dcc0', titleBg: '#3b2f1e', titleColor: '#f3e6c4' }),
        page: page(true, P(
          "O '''Pacto Pantheon''' é uma [[aliança]] fictícia usada para demonstrar os recursos do emulador.",
          "The '''Pantheon Pact''' is a fictional [[alliance]] used to showcase the emulator's features.",
          "El '''Pacto Pantheon''' es una [[alianza]] ficticia usada para mostrar las funciones del emulador.",
          "Le '''Pacte Pantheon''' est une [[alliance]] fictive utilisée pour présenter les fonctions de l'émulateur.",
          "'''Пакт Пантеон''' — вымышленный [[союз]], демонстрирующий возможности эмулятора.")),
        blocks: [
          IMG([
            { src: { kind: 'url', value: 'assets/img/pantheon-flag.svg' }, caption: `[[!${V.flag}|${V.flag}]]`, width: 125, border: true },
            { src: { kind: 'url', value: 'assets/img/pantheon-emblem.svg' }, caption: `[[!${V.emblem}|${V.emblem}]]`, width: 70, border: false },
          ]),
          R(V.motto, "''Per unitatem, robur''<br>{{small|\"" + P('Pela unidade, força', 'Through unity, strength', 'Por la unidad, fuerza', "Par l'unité, la force", 'В единстве — сила') + '"}}'),
          R(V.anthem, P("''[[Marcha do Panteão]]''", "''[[March of the Pantheon]]''", "''[[Marcha del Panteón]]''", "''[[Marche du Panthéon]]''", "''[[Марш Пантеона]]''")),
          MAP({ caption: P('Membros (dourado) e observadores (bege)', 'Members (gold) and observers (beige)', 'Miembros (dorado) y observadores (beige)', 'Membres (or) et observateurs (beige)', 'Члены (золотой) и наблюдатели (бежевый)') }),
          R(V.type, P('[[Aliança militar]] e [[união econômica]]', '[[Military alliance]] and [[economic union]]', '[[Alianza militar]] y [[unión económica]]', '[[Alliance militaire]] et [[union économique]]', '[[Военный союз]] и [[экономический союз]]')),
          R(V.hq, P('[[Lisboa]], {{flag|pt}}', '[[Lisbon]], {{flag|pt}}', '[[Lisboa]], {{flag|pt}}', '[[Lisbonne]], {{flag|pt}}', '[[Лиссабон]], {{flag|pt}}')),
          R(P('Línguas de trabalho', 'Working languages', 'Idiomas de trabajo', 'Langues de travail', 'Рабочие языки'), `${V.portuguese}<br>${V.spanish}`),
          MEM(V.memberStates, `pt:${P('Fundador', 'Founder', 'Fundador', 'Fondateur', 'Основатель')} br:${P('Fundador', 'Founder', 'Fundador', 'Fondateur', 'Основатель')} ao:${P('Fundador', 'Founder', 'Fundador', 'Fondateur', 'Основатель')} mz:2031 cv:2031 es`, { mapColor: '#b8860b', legend: V.memberStates }),
          MEM(P('Observadores', 'Observers', 'Observadores', 'Observateurs', 'Наблюдатели'), 'gw st tl', { collapsed: true, role: 'observer', mapColor: '#e6d3a3', legend: P('Observadores', 'Observers', 'Observadores', 'Observateurs', 'Наблюдатели') }),
          H(V.leadership),
          R(V.sg, P('[[Fulano de Tal]]', '[[John Doe]]', '[[Fulano de Tal]]', '[[Jean Dupont]]', '[[Иван Иванов]]'), true),
          R(P('Presidência rotativa', 'Rotating presidency', 'Presidencia rotatoria', 'Présidence tournante', 'Председательство'), '{{flag|br}}', true),
          H(V.formation),
          R(P('Tratado de Lisboa-Luanda', 'Lisbon–Luanda Treaty', 'Tratado de Lisboa-Luanda', 'Traité de Lisbonne-Luanda', 'Лиссабонско-Луандский договор'), D(12, 10, 2029), true),
          R(V.inForce, D(1, 1, 2030) + '{{ref|1}}', true),
          H(P('Dados', 'Data', 'Datos', 'Données', 'Данные')),
          R(P('Área total', 'Total area', 'Superficie total', 'Superficie totale', 'Общая площадь'), '10 200 000 km²'),
          R(P('População', 'Population', 'Población', 'Population', 'Население'), P('290 milhões', '290 million', '290 millones', '290 millions', '290 млн')),
          R(V.currency, P('[[Dracma pantheônica]] (₱)', '[[Pantheon drachma]] (₱)', '[[Dracma pantheónica]] (₱)', '[[Drachme pantheonienne]] (₱)', '[[Пантеонская драхма]] (₱)')),
          T('{{small|1. ' + P('Data de ratificação pelo último signatário.', 'Date of ratification by the last signatory.', 'Fecha de ratificación del último firmante.', 'Date de ratification par le dernier signataire.', 'Дата ратификации последним участником.') + '}}', { align: 'left' }),
        ],
      },
    },

    blank: {
      label: P('Em branco', 'Blank', 'En blanco', 'Vierge', 'Пустой'),
      data: {
        title: P('Nova organização', 'New organization', 'Nueva organización', 'Nouvelle organisation', 'Новая организация'),
        subtitle: '',
        theme: theme(),
        page: page(false),
        blocks: [
          IMG([{ src: none(), caption: V.flag, width: 125, border: true }]),
          MAP({ caption: '' }),
          R(V.type, ''),
          R(V.hq, ''),
          MEM(V.members, 'xx', { mapColor: '#2a4f8f', legend: V.members }),
        ],
      },
    },
  };
  window.WBX_DEFAULT_PRESET = 'eu';
})();
