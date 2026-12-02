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
  const C = (code, name, note = '') => ({ flag: iso(code), name, note });
  const NF = (d) => new Intl.NumberFormat(I18N.locale, { minimumFractionDigits: d, maximumFractionDigits: d });
  const N = (x, d = 0) => NF(d).format(x);
  const TRI = (x, d) => `US$ ${N(x, d)} ${P('trilhões', 'trillion', 'billones', 'billions', 'трлн')}`;
  const EST = (y) => P(`Estimativa de ${y}`, `${y} estimate`, `Estimación de ${y}`, `Estimation ${y}`, `Оценка ${y} г.`);
  const LVL = { h: P('alto', 'high', 'alto', 'élevé', 'высокий'), vh: P('muito alto', 'very high', 'muy alto', 'très élevé', 'очень высокий') };
  // Área, população, PIB e IDH no formato das enciclopédias
  const ECON = (o) => {
    const out = [];
    if (o.area) out.push(R(P('Área', 'Area', 'Superficie', 'Superficie', 'Площадь'), ''), R(P('Total', 'Total', 'Total', 'Totale', 'Всего'), `${N(o.area)} km²`, true));
    if (o.pop) {
      out.push(R(P('População', 'Population', 'Población', 'Population', 'Население'), ''), R(EST(o.pop[1]), N(o.pop[0]), true));
      if (o.dens) out.push(R(P('Densidade', 'Density', 'Densidad', 'Densité', 'Плотность'), `${N(o.dens, o.dens % 1 ? 2 : 0)}/km²`, true));
    }
    const gdp = (lab, g) => out.push(R(`${lab}<br>{{small|${EST(g[3])}}}`, ''), R(P('Total', 'Total', 'Total', 'Total', 'Всего'), TRI(g[0], g[1]), true), R(P('Per capita', 'Per capita', 'Per cápita', 'Par habitant', 'На душу населения'), `US$ ${N(g[2])}`, true));
    if (o.ppp) gdp(P('PIB (PPC)', 'GDP (PPP)', 'PIB (PPA)', 'PIB (PPA)', 'ВВП (ППС)'), o.ppp);
    if (o.nom) gdp(P('PIB (nominal)', 'GDP (nominal)', 'PIB (nominal)', 'PIB (nominal)', 'ВВП (номинал)'), o.nom);
    if (o.hdi) out.push(R(`${P('IDH', 'HDI', 'IDH', 'IDH', 'ИЧР')} (${o.hdi[2]})`, `${N(o.hdi[0], 3)} {{small|(${LVL[o.hdi[1]]})}}`));
    return out;
  };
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
    largestCity: P('Maior cidade', 'Largest city', 'Ciudad más grande', 'Plus grande ville', 'Крупнейший город'),
    leaders: P('Líderes', 'Leaders', 'Líderes', 'Dirigeants', 'Руководители'),
    legislature: P('Legislativo', 'Legislature', 'Legislatura', 'Pouvoir législatif', 'Законодательный орган'),
    demonym: P('Gentílico', 'Demonym', 'Gentilicio', 'Gentilé', 'Название жителей'),
    government: P('Governo', 'Government', 'Gobierno', 'Gouvernement', 'Управление'),
    factionType: P('Tipo de facção', 'Faction type', 'Tipo de facción', 'Type de faction', 'Тип фракции'),
    factionLeader: P('Líder(es) da facção', 'Faction leader(s)', 'Líder(es) de la facción', 'Dirigeant(s) de la faction', 'Лидер(ы) фракции'),
    mainLocation: P('Localização principal', 'Main location(s)', 'Ubicación principal', 'Zone principale', 'Основной регион'),
    rivals: P('Rival(is)', 'Rival(s)', 'Rival(es)', 'Rival(s)', 'Соперник(и)'),
    established: P('Fundação', 'Established', 'Fundación', 'Fondation', 'Основана'),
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
        subtitle: '{{small|Mercado Común del Sur · Mercado Comum do Sul<br>Ñemby Ñemuha · Uksankir Qhathu · Lawpi Qhatu}}',
        theme: theme({ headerBg: '#d9ead3' }),
        page: page(true, P(
          "O '''Mercado Comum do Sul''' ('''Mercosul''') é um [[bloco econômico]] sul-americano criado pelo [[Tratado de Assunção]].",
          "The '''Southern Common Market''' ('''Mercosur''') is a South American [[trade bloc]] established by the [[Treaty of Asunción]].",
          "El '''Mercado Común del Sur''' ('''Mercosur''') es un [[bloque comercial]] sudamericano creado por el [[Tratado de Asunción]].",
          "Le '''Marché commun du Sud''' ('''Mercosur''') est un [[bloc commercial]] sud-américain créé par le [[traité d'Asunción]].",
          "'''Общий рынок стран Южной Америки''' ('''Меркосур''') — южноамериканский [[торговый блок]], созданный [[Асунсьонский договор|Асунсьонским договором]].")),
        blocks: [
          R(V.motto, P("''Nosso norte é o Sul''", "''Our north is the South''", "''Nuestro norte es el Sur''", "''Notre nord est le Sud''", "''Наш север — это юг''") + '<br>{{small|' + P("''Nuestro norte es el Sur''", "''Nuestro norte es el Sur''<br>''Nosso norte é o Sul''", "''Nosso norte é o Sul''", "''Nuestro norte es el Sur''", "''Nuestro norte es el Sur''") + '}}'),
          MAP({ caption: '' }),
          R(V.hq, P('[[Montevidéu]]', '[[Montevideo]]', '[[Montevideo]]', '[[Montevideo]]', '[[Монтевидео]]')),
          R(V.largestCity, P('[[São Paulo]]', '[[São Paulo]]', '[[São Paulo]]', '[[São Paulo]]', '[[Сан-Паулу]]')),
          R(P('Línguas reconhecidas', 'Recognized languages', 'Idiomas reconocidos', 'Langues reconnues', 'Признанные языки'), `${V.portuguese}<br>${V.spanish}<br>${V.guarani}`),
          R(V.type, P('[[Organização intergovernamental]] e [[união aduaneira]]', '[[Intergovernmental organization]] and [[customs union]]', '[[Organización intergubernamental]] y [[unión aduanera]]', '[[Organisation intergouvernementale]] et [[union douanière]]', '[[Межправительственная организация]] и [[таможенный союз]]')),
          MEM(P('Membros plenos (5)', 'Members (5)', 'Miembros plenos (5)', 'Membres de plein droit (5)', 'Полноправные члены (5)'), 'ar bo br py uy', { mapColor: '#1b6e35', legend: P('Estados-membros', 'Member states', 'Estados miembros', 'États membres', 'Государства-члены') }),
          MEM(P('Membro suspenso (1)', 'Suspended (1)', 'Miembro suspendido (1)', 'Membre suspendu (1)', 'Приостановлен (1)'), 've', { mapColor: '#e0a030', legend: P('Membro suspenso', 'Suspended member', 'Miembro suspendido', 'Membre suspendu', 'Приостановленный член') }),
          MEM(P('Estados associados (7)', 'Associated (7)', 'Estados asociados (7)', 'États associés (7)', 'Ассоциированные (7)'), 'cl co ec gy pa pe sr', { collapsed: true, mapColor: '#8cc79d', legend: P('Estados associados', 'Associated states', 'Estados asociados', 'États associés', 'Ассоциированные государства') }),
          H(V.leaders),
          R(P('Presidente pro tempore', 'President pro tempore', 'Presidente pro tempore', 'Président pro tempore', 'Председатель pro tempore'), P('[[Yamandú Orsi]]', '[[Yamandú Orsi]]', '[[Yamandú Orsi]]', '[[Yamandú Orsi]]', '[[Орси, Яманду|Яманду Орси]]'), true),
          R(P('Presidente do [[Parlasul]]', 'President of [[Parlasur]]', 'Presidente del [[Parlasur]]', 'Président du [[Parlasur]]', 'Председатель [[Парласур]]а'), P('[[Arlindo Chinaglia]]', '[[Arlindo Chinaglia]]', '[[Arlindo Chinaglia]]', '[[Arlindo Chinaglia]]', '[[Кинальа, Арлинду|Арлинду Кинальа]]'), true),
          R(V.legislature, P('[[Parlasul]]', '[[Parlasur]]', '[[Parlasur]]', '[[Parlasur]]', '[[Парласур]]')),
          H(V.formation),
          R(P('[[Declaração de Iguaçu]]', '[[Iguaçu Declaration]]', '[[Declaración de Iguazú]]', "[[Déclaration d'Iguaçu]]", '[[Игуасуская декларация]]'), D(30, 11, 1985), true),
          R(P('[[Ata de Buenos Aires]]', '[[Buenos Aires Act]]', '[[Acta de Buenos Aires]]', '[[Acte de Buenos Aires]]', '[[Буэнос-Айресский акт]]'), D(6, 7, 1990), true),
          R(P('[[Tratado de Assunção]]', '[[Treaty of Asunción]]', '[[Tratado de Asunción]]', "[[Traité d'Asunción]]", '[[Асунсьонский договор]]'), D(26, 3, 1991), true),
          R(P('[[Protocolo de Ouro Preto]]', '[[Protocol of Ouro Preto]]', '[[Protocolo de Ouro Preto]]', "[[Protocole d'Ouro Preto]]", '[[Протокол Ору-Прету]]'), D(16, 12, 1994), true),
          ...ECON({ area: 14869775, pop: [295007000, 2024], dens: 23, ppp: [6.681, 3, 23259, 2024], nom: [2.638, 3, 9643, 2022], hdi: [0.8, 'vh', 2023] }),
          R(P('Moedas (5)', 'Currencies (5)', 'Monedas (5)', 'Monnaies (5)', 'Валюты (5)'), P(
            '[[Peso argentino]] (ARS)<br>[[Boliviano]] (BOB)<br>[[Real (moeda)|Real]] (BRL)<br>[[Guarani (moeda)|Guarani]] (PYG)<br>[[Peso uruguaio]] (UYU)',
            '[[Argentine peso]] (ARS)<br>[[Boliviano]] (BOB)<br>[[Brazilian real]] (BRL)<br>[[Paraguayan guaraní|Guaraní]] (PYG)<br>[[Uruguayan peso]] (UYU)',
            '[[Peso argentino]] (ARS)<br>[[Boliviano]] (BOB)<br>[[Real brasileño]] (BRL)<br>[[Guaraní (moneda)|Guaraní]] (PYG)<br>[[Peso uruguayo]] (UYU)',
            '[[Peso argentin]] (ARS)<br>[[Boliviano]] (BOB)<br>[[Real brésilien]] (BRL)<br>[[Guaraní (monnaie)|Guaraní]] (PYG)<br>[[Peso uruguayen]] (UYU)',
            '[[Аргентинское песо]] (ARS)<br>[[Боливиано]] (BOB)<br>[[Бразильский реал]] (BRL)<br>[[Парагвайский гуарани]] (PYG)<br>[[Уругвайское песо]] (UYU)')),
          R(V.tz, '[[UTC−2]] — [[UTC−5]]'),
          R(V.website, '[https://www.mercosur.int www.mercosur.int]'),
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
          IMG([{ src: none(), caption: P('Logo da presidência indiana de 2026', "Logo of BRICS during India's 2026 presidency", 'Logo de la presidencia india de 2026', 'Logo de la présidence indienne de 2026', 'Логотип председательства Индии в 2026 году'), width: 150, border: false }]),
          MAP({ fit: 'world', caption: '' }),
          R(P('Nome derivado de', 'Named after', 'Nombre derivado de', "Nom tiré de", 'Название от'), P('Iniciais em inglês dos cinco primeiros Estados-membros', "First five member states' initials in English", 'Iniciales en inglés de los cinco primeros Estados miembros', 'Initiales en anglais des cinq premiers États membres', 'Первых букв английских названий пяти первых государств-членов')),
          R(P('Antigo nome', 'Formerly called', 'Antes llamado', 'Anciennement', 'Прежнее название'), P('BRIC', 'BRIC', 'BRIC', 'BRIC', 'БРИК')),
          R(V.formation, D(16, 6, 2009)),
          R(P('Local de fundação', 'Founded at', 'Lugar de fundación', 'Lieu de fondation', 'Место основания'), P('[[Ecaterimburgo]], {{flag|ru|Rússia}}<br>{{small|(1.ª cúpula do BRIC)}}', '[[Yekaterinburg]], {{flag|ru|Russia}}<br>{{small|(1st BRIC summit)}}', '[[Ekaterimburgo]], {{flag|ru|Rusia}}<br>{{small|(1.ª cumbre del BRIC)}}', '[[Iekaterinbourg]], {{flag|ru|Russie}}<br>{{small|(1er sommet des BRIC)}}', '[[Екатеринбург]], {{flag|ru|Россия}}<br>{{small|(1-й саммит БРИК)}}')),
          R(V.type, P('[[Organização intergovernamental]]', '[[Intergovernmental organization]]', '[[Organización intergubernamental]]', '[[Organisation intergouvernementale]]', '[[Межправительственная организация]]')),
          R(P('Áreas', 'Fields', 'Campos', 'Domaines', 'Сферы'), P('[[Política internacional]]', '[[International politics]]', '[[Política internacional]]', '[[Politique internationale]]', '[[Международная политика]]')),
          MEM(P('Membros (10)', 'Members (10)', 'Miembros (10)', 'Membres (10)', 'Члены (10)'), 'br cn eg et in id ir ru za ae', { columns: 2, mapColor: '#c0392b', legend: V.members }),
          MEM(P('Países parceiros', 'Partner countries', 'Países socios', 'Pays partenaires', 'Страны-партнёры'), 'by bo kz cu my th ug uz ng vn', { collapsed: true, columns: 2, mapColor: '#f0a59d', legend: P('Países parceiros', 'Partner countries', 'Países socios', 'Pays partenaires', 'Страны-партнёры') }),
          R(P('Presidente', 'Chairman', 'Presidente', 'Président', 'Председатель'), P('[[Narendra Modi]]<br>{{small|[[Primeiro-ministro da Índia]]}}', '[[Narendra Modi]]<br>{{small|[[Prime Minister of India]]}}', '[[Narendra Modi]]<br>{{small|[[Primer ministro de la India]]}}', "[[Narendra Modi]]<br>{{small|[[Premier ministre de l'Inde]]}}", '[[Моди, Нарендра|Нарендра Моди]]<br>{{small|[[Премьер-министр Индии]]}}')),
          R(V.website, '[https://www.brics2026.gov.in www.brics2026.gov.in]'),
        ],
      },
    },

    asean: {
      label: P('ASEAN', 'ASEAN', 'ASEAN', 'ASEAN', 'АСЕАН'),
      data: {
        title: P('Associação de Nações do Sudeste Asiático', 'Association of Southeast Asian Nations', 'Asociación de Naciones del Sudeste Asiático', "Association des nations de l'Asie du Sud-Est", 'Ассоциация государств Юго-Восточной Азии'),
        subtitle: '{{small|Perhimpunan Bangsa-Bangsa Asia Tenggara · Persatuan Negara-negara Asia Tenggara · Samahan ng mga Bansa sa Timog-silangang Asya · Hiệp hội các quốc gia Đông Nam Á · สมาคมประชาชาติแห่งเอเชียตะวันออกเฉียงใต้ · សមាគមប្រជាជាតិអាស៊ីអាគ្នេយ៍ · ສະມາຄົມປະຊາຊາດແຫ່ງອາຊີຕະເວັນອອກສຽງໃຕ້ · အရှေ့တောင်အာရှနိုင်ငံများအသင်း · Asosiasaun ba Nasaun Sudeste Aziátiku · Associação das Nações do Sudeste Asiático · தென்கிழக்காசிய நாடுகளின் கூட்டமைப்பு · 東南亞國家聯盟}}',
        theme: theme(),
        page: page(false),
        blocks: [
          IMG([{ src: iso('asean'), caption: V.flag, width: 120, border: true }]),
          R(V.motto, P('"Uma visão, uma identidade, uma comunidade"', '"One Vision, One Identity, One Community"', '"Una visión, una identidad, una comunidad"', '« Une vision, une identité, une communauté »', '«Одно видение, одна идентичность, одно сообщество»')),
          R(V.anthem, "''[[The ASEAN Way]]''"),
          MAP({ caption: P('Estados-membros em verde-escuro', 'Member states shown in dark green', 'Estados miembros en verde oscuro', 'États membres en vert foncé', 'Государства-члены выделены тёмно-зелёным') }),
          R(V.hq, P('[[Jacarta]], {{flag|id}}', '[[Jakarta]], {{flag|id}}', '[[Yakarta]], {{flag|id}}', '[[Jakarta]], {{flag|id}}', '[[Джакарта]], {{flag|id}}')),
          R(P('Língua de trabalho', 'Working language', 'Idioma de trabajo', 'Langue de travail', 'Рабочий язык'), V.english),
          R(V.demonym, P('Sudeste-asiático', 'Southeast Asian', 'Del Sudeste Asiático', 'Sud-Est-asiatique', 'Юго-восточноазиатский')),
          R(V.type, P('[[Organização regional]]', '[[Regional organisation]]', '[[Organización regional]]', '[[Organisation régionale]]', '[[Региональная организация]]')),
          MEM(P('Membros (11)', 'Members (11)', 'Miembros (11)', 'Membres (11)', 'Члены (11)'), 'bn kh id la my mm ph sg th tl vn', { columns: 2, mapColor: '#1f6b3a', legend: V.memberStates }),
          MEM(P('Observador (1)', 'Observer (1)', 'Observador (1)', 'Observateur (1)', 'Наблюдатель (1)'), 'pg', { collapsible: false, mapColor: '#8fc79f', legend: P('Observador', 'Observer', 'Observador', 'Observateur', 'Наблюдатель') }),
          R(V.government, P('Baseado em consenso e na não interferência', 'Consensus-driven, based on non-interference', 'Basado en el consenso y la no injerencia', 'Fondé sur le consensus et la non-ingérence', 'На основе консенсуса и невмешательства')),
          R(P('Presidente', 'Chairman', 'Presidente', 'Président', 'Председатель'), P('[[Bongbong Marcos]]', '[[Bongbong Marcos]]', '[[Bongbong Marcos]]', '[[Bongbong Marcos]]', '[[Маркос, Бонгбонг|Бонгбонг Маркос]]'), true),
          R(V.sg, P('[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Kao Kim Hourn]]', '[[Као Ким Хорн]]'), true),
          H(V.formation),
          R(P('[[Declaração da ASEAN]]', '[[ASEAN Declaration]]', '[[Declaración de la ASEAN]]', "[[Déclaration de l'ASEAN]]", '[[Декларация АСЕАН]]'), D(8, 8, 1967), true),
          R(P('[[Área de Livre Comércio da ASEAN|Área de Livre Comércio]]', '[[ASEAN Free Trade Area|Free Trade Area]]', '[[Área de Libre Comercio de la ASEAN|Área de Libre Comercio]]', "[[Zone de libre-échange de l'ASEAN|Zone de libre-échange]]", '[[Зона свободной торговли АСЕАН|Зона свободной торговли]]'), D(1, 1, 1993), true),
          R(P('[[Carta da ASEAN]]', '[[ASEAN Charter]]', '[[Carta de la ASEAN]]', "[[Charte de l'ASEAN]]", '[[Устав АСЕАН]]'), D(16, 12, 2008), true),
          ...ECON({ area: 4522518, pop: [683290000, 2023], dens: 144, ppp: [14.275, 3, 20256, 2026], nom: [4.509, 3, 6398, 2026], hdi: [0.745, 'h', 2023] }),
          R(V.currency, 'BND · KHR · IDR · LAK · MYR · MMK · PHP · SGD · THB · USD · VND'),
          R(V.tz, '[[UTC+06:30]] — [[UTC+09:00]]'),
          R(V.website, '[https://asean.org asean.org]'),
        ],
      },
    },

    arab: {
      label: P('Liga Árabe', 'Arab League', 'Liga Árabe', 'Ligue arabe', 'Лига арабских государств'),
      data: {
        title: P('Liga dos Estados Árabes', 'League of Arab States', 'Liga de los Estados Árabes', 'Ligue des États arabes', 'Лига арабских государств'),
        subtitle: "جامعة الدول العربية<br>{{small|''Jāmiʿat ad-Duwal al-ʿArabiyya''}}",
        theme: theme({ headerBg: '#d8e8dc' }),
        page: page(true, P(
          "A '''Liga Árabe''', oficialmente '''Liga dos Estados Árabes''', é uma [[organização regional]] de países do [[mundo árabe]], com sede no [[Cairo]].",
          "The '''Arab League''', formally the '''League of Arab States''', is a [[regional organization]] of countries in the [[Arab world]], headquartered in [[Cairo]].",
          "La '''Liga Árabe''', oficialmente '''Liga de los Estados Árabes''', es una [[organización regional]] de países del [[mundo árabe]], con sede en [[El Cairo]].",
          "La '''Ligue arabe''', officiellement '''Ligue des États arabes''', est une [[organisation régionale]] de pays du [[monde arabe]], dont le siège est au [[Caire]].",
          "'''Лига арабских государств''' — [[региональная организация]] стран [[Арабский мир|арабского мира]] со штаб-квартирой в [[Каир]]е.")),
        blocks: [
          IMG([{ src: iso('arab'), caption: V.flag, width: 125, border: true }]),
          MAP({ caption: P('Estados-membros em verde-escuro', 'Member states shown in dark green', 'Estados miembros en verde oscuro', 'États membres en vert foncé', 'Государства-члены выделены тёмно-зелёным'), legend: false }),
          R(V.hq, P('[[Cairo]], {{flag|eg}}', '[[Cairo]], {{flag|eg}}', '[[El Cairo]], {{flag|eg}}', '[[Le Caire]], {{flag|eg}}', '[[Каир]], {{flag|eg}}')),
          R(P('Língua oficial', 'Official language', 'Idioma oficial', 'Langue officielle', 'Официальный язык'), P('[[Língua árabe|Árabe]]', '[[Arabic]]', '[[Idioma árabe|Árabe]]', '[[Arabe]]', '[[Арабский язык|Арабский]]')),
          R(V.type, P('[[Organização regional]]', '[[Regional organization]]', '[[Organización regional]]', '[[Organisation régionale]]', '[[Региональная организация]]')),
          MEM(P('Membros (22)', 'Membership (22)', 'Miembros (22)', 'Membres (22)', 'Члены (22)'), 'dz bh km dj eg iq jo kw lb ly mr ma om ps qa sa so sd sy tn ae ye', { collapsed: true, columns: 2, mapColor: '#1f6b3a', legend: V.memberStates }),
          H(V.leaders),
          R(V.sg, P('[[Ahmed Aboul Gheit]]', '[[Ahmed Aboul Gheit]]', '[[Ahmed Aboul Gheit]]', '[[Ahmed Aboul Gheit]]', '[[Абуль Гейт, Ахмед|Ахмед Абуль Гейт]]'), true),
          R(P('Presidente do Parlamento', 'Parliament Speaker', 'Presidente del Parlamento', 'Président du Parlement', 'Председатель парламента'), P('[[Mohammed Al-Yamahi]]', '[[Mohammed Al-Yamahi]]', '[[Mohammed Al-Yamahi]]', '[[Mohammed Al-Yamahi]]', '[[Мохаммед аль-Ямахи]]'), true),
          R(V.legislature, P('[[Parlamento Árabe]]', '[[Arab Parliament]]', '[[Parlamento Árabe]]', '[[Parlement arabe]]', '[[Арабский парламент]]')),
          H(V.formation),
          R(P('[[Protocolo de Alexandria]]', '[[Alexandria Protocol]]', '[[Protocolo de Alejandría]]', "[[Protocole d'Alexandrie]]", '[[Александрийский протокол]]'), D(22, 3, 1945), true),
          R(P('Tratado de Defesa Conjunta e Cooperação Econômica', 'Joint Defence and Economic Co-operation Treaty', 'Tratado de Defensa Conjunta y Cooperación Económica', 'Traité de défense commune et de coopération économique', 'Договор о совместной обороне и экономическом сотрудничестве'), D(18, 6, 1950), true),
          R(P('[[Protocolo de Casablanca]]', '[[Casablanca Protocol]]', '[[Protocolo de Casablanca]]', '[[Protocole de Casablanca]]', '[[Касабланкский протокол]]'), D(11, 9, 1965), true),
          R(P('Acordo de Cooperação Judiciária', 'Agreement for Judicial Cooperation', 'Acuerdo de Cooperación Judicial', 'Accord de coopération judiciaire', 'Соглашение о судебном сотрудничестве'), D(6, 4, 1983), true),
          R(P('[[Grande Área Árabe de Livre Comércio]]', '[[Greater Arab Free Trade Area|Greater Free Trade Area]]', '[[Gran Zona Árabe de Libre Comercio]]', '[[Grande zone arabe de libre-échange]]', '[[Большая арабская зона свободной торговли]]'), D(2, 1, 2005), true),
          ...ECON({ area: 13132327, pop: [481233000, 2025], dens: 36.64, ppp: [9.423, 3, 19581, 2025], nom: [3.546, 3, 7369, 2025] }),
          R(P('Moedas', 'Currencies', 'Monedas', 'Monnaies', 'Валюты'), P('21 moedas nacionais', '21 national currencies', '21 monedas nacionales', '21 monnaies nationales', '21 национальная валюта')),
          R(V.tz, '[[UTC+0]] — [[UTC+4]]'),
          R(V.website, '[https://www.leagueofarabstates.org leagueofarabstates.org]'),
        ],
      },
    },

    v4: {
      label: P('Grupo de Visegrado (V4)', 'Visegrád Group (V4)', 'Grupo de Visegrado (V4)', 'Groupe de Visegrád (V4)', 'Вишеградская группа (V4)'),
      data: {
        title: P('Grupo de Visegrado', 'Visegrád Group', 'Grupo de Visegrado', 'Groupe de Visegrád', 'Вишеградская группа'),
        subtitle: '{{small|Visegrádská skupina · Visegrádi Együttműködés<br>Grupa Wyszehradzka · Vyšehradská skupina}}',
        theme: theme(),
        page: page(false),
        blocks: [
          MAP({ caption: '', fit: 'europe' }),
          MEM(P('Membros (4)', 'Membership (4)', 'Miembros (4)', 'Membres (4)', 'Члены (4)'), 'cz hu pl sk', { collapsible: false, mapColor: '#0c5c8a', legend: P('Membros do Grupo de Visegrado', 'Visegrád Group members', 'Miembros del Grupo de Visegrado', 'Membres du groupe de Visegrád', 'Члены Вишеградской группы') }),
          { ...MEM(P('Outros Estados-membros da UE', 'Other EU member states', 'Otros Estados miembros de la UE', "Autres États membres de l'UE", 'Другие государства — члены ЕС'), 'at be bg hr cy dk ee fi fr de gr ie it lv lt lu mt nl pt ro si es se', { mapColor: '#9ec5e3', legend: P('Outros Estados-membros da União Europeia', 'Other member states of the European Union', 'Otros Estados miembros de la Unión Europea', "Autres États membres de l'Union européenne", 'Другие государства — члены Европейского союза') }), hidden: true },
          R(P('Presidência rotativa', 'Rotating presidency', 'Presidencia rotatoria', 'Présidence tournante', 'Председательство'), '{{flag|hu}}'),
          R(V.formation, D(15, 2, 1991)),
          ...ECON({ area: 533616, pop: [62365948, 2025], dens: 117, ppp: [3.63, 2, 57245, 2026], nom: [1.99, 2, 31447, 2026], hdi: [0.9, 'vh', 2023] }),
          R(V.website, '[https://www.visegradgroup.eu www.visegradgroup.eu]'),
        ],
      },
    },

    eaeu: {
      label: P('União Econômica Eurasiática', 'Eurasian Economic Union', 'Unión Económica Euroasiática', 'Union économique eurasiatique', 'Евразийский экономический союз'),
      data: {
        title: P('União Econômica Eurasiática', 'Eurasian Economic Union', 'Unión Económica Euroasiática', 'Union économique eurasiatique', 'Евразийский экономический союз'),
        subtitle: '{{small|Евразийский экономический союз · Еўразійскі эканамічны саюз<br>Եվրասիական տնտեսական միություն · Eurazialyq Ekonomikalyq Odaq<br>Евразиялык экономикалык биримдик}}',
        theme: theme(),
        page: page(true, P(
          "A '''União Econômica Eurasiática''' ('''UEE''') é uma [[união econômica]] de Estados localizados na [[Eurásia]].",
          "The '''Eurasian Economic Union''' ('''EAEU''') is an [[economic union]] of states located in [[Eurasia]].",
          "La '''Unión Económica Euroasiática''' ('''UEE''') es una [[unión económica]] de Estados situados en [[Eurasia]].",
          "L''''Union économique eurasiatique''' ('''UEE''') est une [[union économique]] d'États situés en [[Eurasie]].",
          "'''Евразийский экономический союз''' ('''ЕАЭС''') — [[экономический союз]] государств, расположенных в [[Евразия|Евразии]].")),
        blocks: [
          MAP({ caption: P('Estados-membros', 'Member states', 'Estados miembros', 'États membres', 'Государства-члены') }),
          R(P('Centros administrativos', 'Administrative centres', 'Centros administrativos', 'Centres administratifs', 'Административные центры'), P('[[Moscou]], {{flagicon|ru}} {{small|(Comissão)}}<br>[[Minsk]], {{flagicon|by}} {{small|(Tribunal)}}', '[[Moscow]], {{flagicon|ru}} {{small|(Commission)}}<br>[[Minsk]], {{flagicon|by}} {{small|(Court)}}', '[[Moscú]], {{flagicon|ru}} {{small|(Comisión)}}<br>[[Minsk]], {{flagicon|by}} {{small|(Tribunal)}}', '[[Moscou]], {{flagicon|ru}} {{small|(Commission)}}<br>[[Minsk]], {{flagicon|by}} {{small|(Cour)}}', '[[Москва]], {{flagicon|ru}} {{small|(Комиссия)}}<br>[[Минск]], {{flagicon|by}} {{small|(Суд)}}')),
          R(V.largestCity, P('[[Moscou]]', '[[Moscow]]', '[[Moscú]]', '[[Moscou]]', '[[Москва]]')),
          R(P('Língua de trabalho', 'Working language', 'Idioma de trabajo', 'Langue de travail', 'Рабочий язык'), P('[[Língua russa|Russo]]', '[[Russian language|Russian]]', '[[Idioma ruso|Ruso]]', '[[Russe]]', '[[Русский язык|Русский]]')),
          R(V.type, P('[[União econômica]]', '[[Economic union]]', '[[Unión económica]]', '[[Union économique]]', '[[Экономический союз]]')),
          MEM(V.memberStates, 'am by kz kg ru', { collapsible: false, mapColor: '#2e5a87', legend: V.memberStates }),
          MEM(P('Estados observadores', 'Observer states', 'Estados observadores', 'États observateurs', 'Государства-наблюдатели'), 'cu ir md uz', { collapsed: true, mapColor: '#9db8d6', legend: P('Estados observadores', 'Observer states', 'Estados observadores', 'États observateurs', 'Государства-наблюдатели') }),
          H(V.leaders),
          R(P('Presidente do Conselho Econômico Supremo Eurasiático (2026)', 'Chairman of the Supreme Eurasian Economic Council (2026)', 'Presidente del Consejo Económico Supremo Euroasiático (2026)', 'Président du Conseil économique eurasiatique suprême (2026)', 'Председатель Высшего Евразийского экономического совета (2026)'), P('[[Kassym-Jomart Tokayev]]', '[[Kassym-Jomart Tokayev]]', '[[Kassym-Jomart Tokáyev]]', '[[Kassym-Jomart Tokaïev]]', '[[Токаев, Касым-Жомарт Кемелевич|Касым-Жомарт Токаев]]'), true),
          R(P('Presidente do Colegiado da [[Comissão Econômica Eurasiática]]', 'Chairman of the Board of the [[Eurasian Economic Commission]]', 'Presidente del Colegio de la [[Comisión Económica Euroasiática]]', 'Président du collège de la [[Commission économique eurasiatique]]', 'Председатель Коллегии [[Евразийская экономическая комиссия|Евразийской экономической комиссии]]'), P('[[Bakhytjan Sagintayev]]', '[[Bakhytzhan Sagintayev]]', '[[Bakhytzhan Sagintáyev]]', '[[Bakhytjan Saguintaïev]]', '[[Сагинтаев, Бакытжан Абдирович|Бакытжан Сагинтаев]]'), true),
          H(V.formation),
          R(P('Proposta original', 'Original proposal', 'Propuesta original', 'Proposition initiale', 'Первоначальное предложение'), '1994', true),
          R(P('[[Comunidade Econômica Eurasiática|Comunidade Econômica]]', '[[Eurasian Economic Community|Economic Community]]', '[[Comunidad Económica Euroasiática|Comunidad Económica]]', '[[Communauté économique eurasiatique|Communauté économique]]', '[[Евразийское экономическое сообщество|Экономическое сообщество]]'), D(10, 10, 2000), true),
          R(P('[[União Aduaneira Eurasiática]]', '[[Eurasian Customs Union]]', '[[Unión Aduanera Euroasiática]]', '[[Union douanière eurasiatique]]', '[[Таможенный союз ЕАЭС|Таможенный союз]]'), D(1, 1, 2010), true),
          R(P('Criação acordada', 'Establishment agreed', 'Creación acordada', 'Création convenue', 'Решение о создании'), D(18, 11, 2011), true),
          R(P('[[Espaço Econômico Eurasiático]]', '[[Single Economic Space|Eurasian Economic Space]]', '[[Espacio Económico Euroasiático]]', '[[Espace économique eurasiatique]]', '[[Единое экономическое пространство]]'), D(1, 1, 2012), true),
          R(P('Tratado da UEE assinado', 'EAEU Treaty signed', 'Tratado de la UEE firmado', "Traité de l'UEE signé", 'Договор о ЕАЭС подписан'), D(29, 5, 2014), true),
          R(P('UEE estabelecida', 'EAEU established', 'UEE establecida', 'UEE établie', 'ЕАЭС создан'), D(1, 1, 2015), true),
          ...ECON({ area: 20229248, pop: [190336992, 2025], dens: 9.16, ppp: [9.0, 1, 48967, 2026], nom: [3.17, 2, 17276, 2026] }),
          R(V.currency, P(
            '[[Dram armênio]]<br>[[Rublo bielorrusso]]<br>[[Tenge cazaque]]<br>[[Som quirguiz]]<br>[[Rublo russo]]',
            '[[Armenian dram]]<br>[[Belarusian ruble]]<br>[[Kazakhstani tenge]]<br>[[Kyrgyz som]]<br>[[Russian ruble]]',
            '[[Dram armenio]]<br>[[Rublo bielorruso]]<br>[[Tenge kazajo]]<br>[[Som kirguís]]<br>[[Rublo ruso]]',
            '[[Dram arménien]]<br>[[Rouble biélorusse]]<br>[[Tenge kazakh]]<br>[[Som kirghiz]]<br>[[Rouble russe]]',
            '[[Армянский драм]]<br>[[Белорусский рубль]]<br>[[Казахстанский тенге]]<br>[[Киргизский сом]]<br>[[Российский рубль]]')),
          R(V.tz, '[[UTC+2]] — [[UTC+12]]'),
          R(V.website, '[https://eaeunion.org EAEUnion.org]'),
        ],
      },
    },

    pdto: {
      label: P('The Fire Rises: Organização do Tratado de Defesa do Pacífico', 'The Fire Rises: Pacific Defense Treaty Organization', 'The Fire Rises: Organización del Tratado de Defensa del Pacífico', 'The Fire Rises : Organisation du traité de défense du Pacifique', 'The Fire Rises: Организация Тихоокеанского оборонительного договора'),
      data: {
        title: P('Organização do Tratado de Defesa do Pacífico', 'Pacific Defense Treaty Organization', 'Organización del Tratado de Defensa del Pacífico', 'Organisation du traité de défense du Pacifique', 'Организация Тихоокеанского оборонительного договора'),
        subtitle: "太平洋防衛条約機構<br>{{small|''Taiheiyō Bōei Jōyakukikō''}}",
        theme: theme({ headerBg: '#dbe4ef' }),
        page: page(true, P(
          "A '''Organização do Tratado de Defesa do Pacífico''' ('''PDTO''') é uma [[aliança militar]] intergovernamental localizada na [[Ásia]]. É uma facção do mod ''[[The Fire Rises]]''.",
          "The '''Pacific Defense Treaty Organization''' ('''PDTO''') is an intergovernmental [[military alliance]] located in [[Asia]]. It is a faction in the ''[[The Fire Rises]]'' mod.",
          "La '''Organización del Tratado de Defensa del Pacífico''' ('''PDTO''') es una [[alianza militar]] intergubernamental situada en [[Asia]]. Es una facción del mod ''[[The Fire Rises]]''.",
          "L''''Organisation du traité de défense du Pacifique''' ('''PDTO''') est une [[alliance militaire]] intergouvernementale située en [[Asie]]. C'est une faction du mod ''[[The Fire Rises]]''.",
          "'''Организация Тихоокеанского оборонительного договора''' ('''PDTO''') — межправительственный [[военный союз]] в [[Азия|Азии]]. Фракция мода ''[[The Fire Rises]]''.")),
        blocks: [
          IMG([{ src: none(), caption: P('Logo', 'Logo', 'Logo', 'Logo', 'Логотип'), width: 150, border: false }]),
          MAP({ caption: '' }),
          R(V.factionType, P('Militar/Defesa', 'Military/Defense', 'Militar/Defensa', 'Militaire/Défense', 'Военная/оборонная')),
          R(V.factionLeader, '{{flag|jp|' + P('Estado do Japão', 'State of Japan', 'Estado de Japón', 'État du Japon', 'Государство Япония') + '}}'),
          MEM(P('Fundadores', 'Founders', 'Fundadores', 'Fondateurs', 'Основатели'), 'jp au', { collapsible: false, mapColor: '#1d3f7a', legend: P('Fundadores', 'Founders', 'Fundadores', 'Fondateurs', 'Основатели'), items: [...list('jp au'), C('tw', P('[[República da China]]', '[[Republic of China]]', '[[República de China]]', '[[République de Chine]]', '[[Китайская Республика]]'))] }),
          MEM(P('Membros garantidos', 'Guaranteed members', 'Miembros garantizados', 'Membres garantis', 'Гарантированные члены'), 'nz pg in kr', { collapsible: false, mapColor: '#4f86c6', legend: P('Membros garantidos', 'Guaranteed members', 'Miembros garantizados', 'Membres garantis', 'Гарантированные члены') }),
          MEM(P('Membros potenciais', 'Potential members', 'Miembros potenciales', 'Membres potentiels', 'Потенциальные члены'), 'vn id ph my sg la th kh mm', { collapsed: true, columns: 2, mapColor: '#a9c6e8', legend: P('Membros potenciais', 'Potential members', 'Miembros potenciales', 'Membres potentiels', 'Потенциальные члены') }),
          R(V.mainLocation, P('Ásia e Oceania', 'Asia and Oceania', 'Asia y Oceanía', 'Asie et Océanie', 'Азия и Океания')),
          R(V.rivals, P('[[!Iniciativa de Defesa do Leste Asiático]]', '[[!East Asian Defense Initiative]]', '[[!Iniciativa de Defensa de Asia Oriental]]', "[[!Initiative de défense de l'Asie de l'Est]]", '[[!Восточноазиатская оборонная инициатива]]')),
          R(V.established, '2022'),
        ],
      },
    },

    axis: {
      label: P('The Fire Rises: Eixo da Resistência', 'The Fire Rises: Axis of Resistance', 'The Fire Rises: Eje de la Resistencia', 'The Fire Rises : Axe de la résistance', 'The Fire Rises: Ось сопротивления'),
      data: {
        title: P('Eixo da Resistência', 'Axis of Resistance', 'Eje de la Resistencia', 'Axe de la résistance', 'Ось сопротивления'),
        subtitle: "محور مقاومت<br>{{small|''Mahvar moghavmat''}}",
        theme: theme({ headerBg: '#e3e9dc' }),
        page: page(true, P(
          "O '''Eixo da Resistência''' é uma [[aliança militar]] intergovernamental localizada no [[Oriente Médio]]. É uma facção do mod ''[[The Fire Rises]]''.",
          "The '''Axis of Resistance''' is an intergovernmental [[military alliance]] located in the [[Middle East]]. It is a faction in the ''[[The Fire Rises]]'' mod.",
          "El '''Eje de la Resistencia''' es una [[alianza militar]] intergubernamental situada en [[Oriente Medio]]. Es una facción del mod ''[[The Fire Rises]]''.",
          "L''''Axe de la résistance''' est une [[alliance militaire]] intergouvernementale située au [[Moyen-Orient]]. C'est une faction du mod ''[[The Fire Rises]]''.",
          "'''Ось сопротивления''' — межправительственный [[военный союз]] на [[Ближний Восток|Ближнем Востоке]]. Фракция мода ''[[The Fire Rises]]''.")),
        blocks: [
          IMG([{ src: { kind: 'url', value: 'assets/img/axis-of-resistance.webp' }, caption: V.flag, width: 125, border: true }]),
          MAP({ caption: '' }),
          R(V.factionType, P('Militar/Política', 'Military/Political', 'Militar/Política', 'Militaire/Politique', 'Военная/политическая')),
          MEM(V.factionLeader, '', { collapsible: false, layout: 'row', mapColor: '#2d6a2d', legend: P('Líder da facção', 'Faction leader', 'Líder de la facción', 'Dirigeant de la faction', 'Лидер фракции'), items: [C('ir', P('[[República Islâmica do Irã]]', '[[Islamic Republic of Iran]]', '[[República Islámica de Irán]]', "[[République islamique d'Iran]]", '[[Исламская Республика Иран]]'))] }),
          MEM(P('Membro(s) da facção', 'Faction member(s)', 'Miembro(s) de la facción', 'Membre(s) de la faction', 'Член(ы) фракции'), '', { collapsible: false, layout: 'row', mapColor: '#7fb069', legend: P('Membros da facção', 'Faction members', 'Miembros de la facción', 'Membres de la faction', 'Члены фракции'), items: [
            C('ye', P('[[!República Islâmica do Iêmen]]', '[[!Islamic Republic of Yemen]]', '[[!República Islámica de Yemen]]', '[[!République islamique du Yémen]]', '[[!Исламская Республика Йемен]]')),
            C('iq', P('[[!República Islâmica do Iraque]]', '[[!Islamic Republic of Iraq]]', '[[!República Islámica de Irak]]', "[[!République islamique d'Irak]]", '[[!Исламская Республика Ирак]]')),
            C('iq', P('[[!Governo de Reconstrução Iraquiano]]', '[[!Iraqi Reconstruction Government]]', '[[!Gobierno de Reconstrucción Iraquí]]', '[[!Gouvernement de reconstruction irakien]]', '[[!Иракское правительство восстановления]]')),
            C('lb', P('[[!República Islâmica do Líbano]]', '[[!Islamic Republic of Lebanon]]', '[[!República Islámica del Líbano]]', '[[!République islamique du Liban]]', '[[!Исламская Республика Ливан]]')),
          ] }),
          R(P('Ideologia(s) predominante(s)', 'Prominent ideology(s)', 'Ideología(s) predominante(s)', 'Idéologie(s) dominante(s)', 'Основные идеологии'), P('[[!Democracia da Sharia]]<br>[[!Democracia islâmica]]', '[[!Sharia Democracy]]<br>[[!Islamic Democracy]]', '[[!Democracia de la sharía]]<br>[[!Democracia islámica]]', '[[!Démocratie de la charia]]<br>[[!Démocratie islamique]]', '[[!Шариатская демократия]]<br>[[!Исламская демократия]]')),
          R(V.mainLocation, P('[[Oriente Médio]]', '[[Middle East]]', '[[Oriente Medio]]', '[[Moyen-Orient]]', '[[Ближний Восток]]')),
          R(V.rivals, P('[[!Força Escudo da Península]]<br>[[OTAN]]', '[[!Peninsula Shield Force]]<br>[[NATO]]', '[[!Fuerza Escudo de la Península]]<br>[[OTAN]]', '[[!Force du bouclier de la péninsule]]<br>[[OTAN]]', '[[!Силы «Щит полуострова»]]<br>[[НАТО]]')),
          R(V.established, P('c. 1982', 'c. 1982', 'c. 1982', 'v. 1982', 'ок. 1982')),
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
