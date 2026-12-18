/* Management Playbook: style prototypes. Shared data and rendering.
 * FICTITIOUS DATA. Quotes, numbers and names are invented to judge style only.
 * Each style page supplies CSS tokens + layout; this file fills containers:
 *   [data-mp="timeline|ask|evidence|saydo|evals"], tabs [data-mp-tab]/[data-mp-view],
 *   theme toggle [data-mp-theme].
 * Chart colors are read as CSS variables (validated with the dataviz validator):
 *   --series-1 (CEO) --series-2 (CFO) --mix-1..5 (capital uses) --regime --grid --axis
 *   --ink --ink-2 --surface --muted-series --status-good|warn|crit|neutral
 */
(function () {
  'use strict';

  // ---------- data ----------
  const Q = [];
  for (let y = 15; y <= 25; y++) for (let q = 1; q <= 4; q++) Q.push(q + 'T' + y);
  const N = Q.length;

  const CEO = [
    { name: 'CEO A', from: 0, to: 5 }, { name: 'CEO B', from: 6, to: 13 },
    { name: 'CEO C', from: 14, to: 15 }, { name: 'CEO D', from: 16, to: 25 },
    { name: 'CEO E', from: 26, to: 31 }, { name: 'CEO F', from: 32, to: 43 }];
  const CFO = [
    { name: 'CFO A', from: 0, to: 9 }, { name: 'CFO B', from: 10, to: 19 },
    { name: 'CFO C', from: 20, to: 33 }, { name: 'CFO D', from: 34, to: 43 }];
  const ROLES = [{ key: 'ceo', label: 'CEO', tenures: CEO, color: 'var(--series-1)' },
                 { key: 'cfo', label: 'CFO', tenures: CFO, color: 'var(--series-2)' }];

  const SELIC = [12.75, 13.75, 14.25, 14.25, 14.25, 14.25, 14.25, 13.75, 12.25, 10.25, 8.25, 7.0,
    6.5, 6.5, 6.5, 6.5, 6.5, 6.5, 5.5, 4.5, 3.75, 2.25, 2.0, 2.0, 2.75, 4.25, 6.25, 9.25,
    11.75, 13.25, 13.75, 13.75, 13.75, 13.75, 12.75, 11.75, 10.75, 10.5, 10.75, 12.25,
    14.25, 15.0, 15.0, 15.0];
  const REGIMES = [{ from: 0, to: 7 }, { from: 29, to: 34 }, { from: 40, to: 43 }];

  const DIMS = [
    { key: 'leverage', label: 'Postura sobre alavancagem', min: -2, max: 2, bipolar: true, status: 'production', kappa: 0.72, ci: [0.63, 0.80], ceil: 0.81 },
    { key: 'ma', label: 'Apetite por M&A e crescimento', min: -2, max: 2, bipolar: true, status: 'production', kappa: 0.66, ci: [0.55, 0.75], ceil: 0.78 },
    { key: 'guidance', label: 'Confiança no guidance', min: 1, max: 5, status: 'production', kappa: 0.69, ci: [0.60, 0.77], ceil: 0.80 },
    { key: 'costs', label: 'Foco em custos e eficiência', min: 1, max: 5, status: 'production', kappa: 0.74, ci: [0.66, 0.81], ceil: 0.83 },
    { key: 'rates', label: 'Sensibilidade a juros', min: 1, max: 5, status: 'experimental', kappa: 0.58, ci: [0.46, 0.68], ceil: 0.75 },
    { key: 'risk', label: 'Linguagem de risco', min: 1, max: 5, status: 'production', kappa: 0.63, ci: [0.53, 0.72], ceil: 0.76 },
    { key: 'evasion', label: 'Evasividade no Q&A', min: 0, max: 2, status: 'insufficient', kappa: 0.41, ci: [0.27, 0.54], ceil: 0.70 }];
  const MIX = [
    { key: 'capex', label: 'Capex', color: 'var(--mix-1)' },
    { key: 'ma', label: 'M&A', color: 'var(--mix-2)' },
    { key: 'debt', label: 'Redução de dívida', color: 'var(--mix-3)' },
    { key: 'returns', label: 'Acionistas', color: 'var(--mix-4)' },
    { key: 'cash', label: 'Caixa', color: 'var(--mix-5)' }];

  function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function tenureAt(tenures, qi) { return tenures.find(t => qi >= t.from && qi <= t.to); }
  const inRegime = qi => REGIMES.some(r => qi >= r.from && qi <= r.to);

  const QUOTES = {
    leverage: ['A desalavancagem continua sendo a nossa prioridade número um.', 'Estamos confortáveis com o nível atual de endividamento.', 'Não vamos aumentar a dívida para financiar crescimento.'],
    ma: ['Olhamos oportunidades, mas com muita disciplina de capital.', 'Não vemos aquisições relevantes no horizonte do plano.', 'Queremos crescer em novas energias de forma seletiva.'],
    guidance: ['Reafirmamos o guidance de produção para o ano.', 'Há incertezas, mas mantemos a faixa divulgada.', 'Estamos revisando as premissas do plano.'],
    costs: ['O programa de eficiência já capturou boa parte da meta.', 'O custo de extração seguiu em queda no trimestre.', 'Vamos manter a disciplina de custos.'],
    rates: ['O custo de capital mais alto pesa nas decisões de investimento.', 'Os juros afetam pouco a nossa estrutura, que é majoritariamente em dólar.', 'Acompanhamos a curva de juros com atenção.'],
    risk: ['O cenário segue desafiador e volátil.', 'Vemos riscos controlados no curto prazo.', 'Há incerteza relevante sobre preços.'],
    evasion: ['Não vamos comentar especificamente esse ponto.', 'Respondendo diretamente: sim, revisamos o número.', 'Prefiro tratar disso no próximo trimestre.']
  };

  const SERIES = {}; // SERIES[dim][role] = [{v, ci, status, quote, exec}]
  DIMS.forEach((d, di) => {
    SERIES[d.key] = {};
    ROLES.forEach((r, ri) => {
      const rand = rng(1000 + di * 97 + ri * 13);
      const arr = []; let v = null; let prevExec = null;
      for (let qi = 0; qi < N; qi++) {
        const t = tenureAt(r.tenures, qi);
        if (t.name !== prevExec) { v = d.min + (d.max - d.min) * (0.25 + rand() * 0.5); prevExec = t.name; }
        const drift = d.key === 'leverage' && inRegime(qi) ? 0.18 : 0;
        v = Math.max(d.min, Math.min(d.max, v + (rand() - 0.5) * (d.max - d.min) * 0.16 + drift * (d.max - d.min) / 4));
        const gap = rand() < 0.06;
        const na = !gap && di === 6 && (qi === 9 || qi === 10);
        const val = Math.round(v * 10) / 10;
        const w = (d.max - d.min) * (0.06 + rand() * 0.08);
        const ciNull = rand() < 0.12;
        const qs = QUOTES[d.key];
        arr.push(na ? { status: 'not_applicable', reason: 'sem Q&A nesta call', exec: t.name } : gap ? { status: 'not_addressed', exec: t.name } : {
          v: val, status: 'ok', exec: t.name,
          ci: ciNull ? null : [Math.max(d.min, val - w), Math.min(d.max, val + w)],
          units: 2 + Math.floor(rand() * 9),
          quote: qs[Math.floor(rand() * qs.length)]
        });
      }
      SERIES[d.key][r.key] = arr;
    });
  });

  const MIXDATA = {};
  ROLES.forEach((r, ri) => {
    const rand = rng(777 + ri * 31); MIXDATA[r.key] = [];
    for (let qi = 0; qi < N; qi++) {
      const hi = inRegime(qi);
      const raw = [0.35 + rand() * 0.2, 0.03 + rand() * (hi ? 0.04 : 0.12), (hi ? 0.3 : 0.12) + rand() * 0.12, 0.1 + rand() * (hi ? 0.08 : 0.2), 0.05 + rand() * 0.08];
      const s = raw.reduce((a, b) => a + b, 0);
      MIXDATA[r.key].push(raw.map(x => x / s));
    }
  });

  const DOCS = {
    d1: { title: 'Teleconferência 3T23', kind: 'Transcrição', date: '2023-11-07', lang: 'pt' },
    d2: { title: 'Release de resultados 3T23', kind: 'Release PDF', date: '2023-11-07', lang: 'pt' },
    d3: { title: 'Fato relevante: Plano Estratégico 2024–2028', kind: 'CVM IPE', date: '2023-11-23', lang: 'pt' },
    d4: { title: 'Teleconferência 4T15', kind: 'Transcrição', date: '2016-03-22', lang: 'pt' },
    d5: { title: 'DFP 2016', kind: 'CVM DFP', date: '2017-03-21', lang: 'pt' },
    d6: { title: 'Release de resultados 2T16', kind: 'Release PDF', date: '2016-08-11', lang: 'pt' },
    d7: { title: 'BCB SGS 432: Selic meta', kind: 'Série macro', date: '—', lang: 'pt' },
    d8: { title: 'Exxon · Q2 2016 earnings call', kind: 'Transcrição', date: '2016-07-29', lang: 'en' }
  };
  const SPANS = {
    s1: { doc: 'd1', page: 4, speaker: 'CFO D', before: '…sobre a estrutura de capital, ', text: 'nossa prioridade segue sendo manter a dívida bruta abaixo de US$ 65 bilhões', after: ', mesmo com o plano de investimentos mais robusto…' },
    s2: { doc: 'd2', page: 12, speaker: null, before: 'Tabela 7 · Endividamento · ', text: 'Dívida bruta: US$ 62,4 bilhões', after: ' (2T23: US$ 61,9 bilhões)' },
    s3: { doc: 'd3', page: 1, speaker: null, before: '…comunica que o Conselho de Administração ', text: 'aprovou o Plano Estratégico 2024–2028, com investimentos de US$ 102 bilhões', after: ', dos quais…' },
    s4: { doc: 'd4', page: 7, speaker: 'CEO A', before: '…quero deixar claro para o mercado: ', text: 'a desalavancagem é a prioridade absoluta desta gestão', after: '. Todas as decisões de capital passam por isso…' },
    s5: { doc: 'd5', page: 41, speaker: null, before: 'Nota 18 · ', text: 'a dívida bruta foi reduzida em 15% em relação a 31/12/2015', after: ', refletindo pré-pagamentos…' },
    s6: { doc: 'd6', page: 3, speaker: null, before: 'Destaques · ', text: 'o Conselho decidiu não distribuir dividendos intermediários no período', after: ', em linha com…' },
    x1: { doc: 'd8', page: 6, speaker: 'CFO (Exxon)', before: '…on capital allocation, ', text: 'we will continue to prioritize the balance sheet over buybacks', after: ' until the cycle turns…' },
    m1: { doc: 'd7', page: null, speaker: null, before: 'macro:bcb-432:2016-06-30 · ', text: 'Selic meta 14,25% a.a.', after: '' },
    m2: { doc: 'd7', page: null, speaker: null, before: 'macro:bcb-432:2023-03-31 · ', text: 'Selic meta 13,75% a.a.', after: '' },
    m3: { doc: 'd7', page: null, speaker: null, before: 'macro:bcb-432:2025-12-17 (data-base) · ', text: 'Selic meta 15,00% a.a.', after: '' }
  };
  const FACTS = [
    { id: 'f1', parts: ['No 3T23, o CFO afirmou que a prioridade é manter a dívida bruta abaixo de US$ 65 bilhões ', { c: 's1' }, '; a dívida bruta reportada no trimestre foi de US$ 62,4 bilhões ', { c: 's2' }, '.'] },
    { id: 'f2', parts: ['Em novembro de 2023, o Conselho aprovou investimentos de US$ 102 bilhões para 2024–2028 ', { c: 's3' }, '.'] },
    { id: 'f3', parts: ['Em 2015–16, com a Selic em 14,25% ', { c: 'm1' }, ', o então CEO chamou a desalavancagem de “prioridade absoluta” ', { c: 's4' }, ' e a dívida bruta caiu 15% ', { c: 's5' }, '.'] },
    { id: 'f4', parts: ['No 2T16, a companhia não distribuiu dividendos intermediários ', { c: 's6' }, '.'] }
  ];
  const ANALOGUES = [
    { level: 'Executivo', who: 'CEO F', n: 1, insufficient: true, nReq: 3, items: [{ period: '1T23–3T23', parts: ['Selic 13,75% ', { c: 'm2' }, ' (na data-base 15,00% ', { c: 'm3' }, ') · disse ', { c: 's1' }, ' · fez ', { c: 's2' }] }] },
    { level: 'Empresa', who: 'Petrobras, todas as gestões', n: 4, insufficient: false, items: [{ period: '2015–16 · CEO A', parts: ['Selic 14,25% ', { c: 'm1' }, ' · disse ', { c: 's4' }, ' · fez ', { c: 's5' }] }],
      outcomes: [
        { label: 'Reduziu dívida bruta em 4 tri', rate: 0.62, ci: [0.41, 0.80], base: 0.35, baseCi: [0.27, 0.44], res: 'semestral', lag: 1, state: 'ok' },
        { label: 'Anunciou recompra de ações', rate: 0.25, ci: [0.07, 0.52], base: 0.30, baseCi: [0.22, 0.39], res: 'semestral', lag: 1, state: 'ok' },
        { label: 'Revisou guidance de capex para baixo', state: 'not_observable', res: 'anual', lag: 0 }] },
    { level: 'Pares US', who: 'Exxon (agregada a semestres)', n: 6, insufficient: false, warn: 'condição relativizada', items: [{ period: '2016 · Exxon', parts: ['Fed funds relativizado · disse ', { c: 'x1' }] }],
      outcomes: [
        { label: 'Reduziu dívida bruta em 4 tri', rate: 0.50, ci: [0.24, 0.76], base: 0.41, baseCi: [0.33, 0.50], res: 'semestral', lag: 1, state: 'ok' },
        { label: 'Recompra em 4 tri', rate: 0.33, ci: [0.10, null], base: 0.38, baseCi: [0.30, 0.47], res: 'semestral', lag: 1, state: 'right_censored' }] }
  ];
  const SAYDO = [
    { q: '1T23', who: 'CFO D', said: 'manter a dívida bruta abaixo de US$ 65 bi', metric: 'dívida bruta · 12m', did: 'US$ 62,4 bi · Release 3T23 p.12', status: 'good', delta: '−4,0%', conf: 0.93 },
    { q: '1T23', who: 'CEO F', said: 'não vemos aquisições relevantes', metric: 'intenção · 12m', did: 'nenhum fato relevante de M&A · IPE', status: 'good', delta: '—', conf: 0.81 },
    { q: '2T23', who: 'CEO F', said: 'produção entre 2,8 e 2,9 MMboed', metric: 'produção · FY23', did: '2,78 MMboed · DFP 2023 p.9', status: 'warn', delta: '−0,7%', conf: 0.95 },
    { q: '3T23', who: 'CFO D', said: 'capex de US$ 12–13 bi no ano', metric: 'capex · FY23', did: 'US$ 12,7 bi · DFP 2023 p.41', status: 'good', delta: '—', conf: 0.97 },
    { q: '4T23', who: 'CEO F', said: 'retomar investimentos em refino', metric: 'intenção · 24m', did: 'fato relevante 2024-… · IPE p.1', status: 'good', delta: '—', conf: 0.62, review: true },
    { q: '1T24', who: 'CFO D', said: 'dividendos extraordinários não estão no plano', metric: 'intenção · 12m', did: 'dividendo extraordinário aprovado · IPE', status: 'crit', delta: '—', conf: 0.88 },
    { q: '2T24', who: 'CEO F', said: 'custo de extração abaixo de US$ 6/boe', metric: 'lifting cost · FY24', did: 'US$ 6,3/boe · DFP 2024 p.17', status: 'crit', delta: '+5,0%', conf: 0.94 },
    { q: '4T24', who: 'CFO D', said: 'dívida bruta abaixo de US$ 75 bi em 2025', metric: 'dívida bruta · FY25', did: 'pendente', status: 'neutral', delta: '—', conf: null },
    { q: '2T25', who: 'CEO F', said: 'capex de US$ 18,5 bi em 2025', metric: 'capex · FY25', did: 'pendente', status: 'neutral', delta: '—', conf: null }
  ];
  const STATUS = { good: ['✓', 'Cumprido'], warn: ['½', 'Parcial'], crit: ['✕', 'Não cumprido'], neutral: ['○', 'Pendente'] };

  // ---------- helpers ----------
  const fmt = (x, d = 1) => x == null ? '—' : new Intl.NumberFormat('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x).replace('-', '−');
  const pct = x => x == null ? '—' : Math.round(x * 100) + '%';
  const SVGNS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, parent) { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function h(tag, cls, text, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }
  function stext(parent, x, y, txt, attrs) { const t = s('text', Object.assign({ x, y }, attrs || {}), parent); t.textContent = txt; return t; }
  function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); }

  // ---------- tooltip & hover card ----------
  let tip, card;
  function ensureFloat() {
    if (!tip) { tip = h('div', 'mp-tooltip', null, document.body); tip.setAttribute('role', 'tooltip'); tip.hidden = true; }
    if (!card) { card = h('div', 'mp-hovercard', null, document.body); card.hidden = true; }
  }
  function place(elm, x, y) {
    elm.hidden = false;
    const r = elm.getBoundingClientRect();
    let left = x + 14, top = y + 14;
    if (left + r.width > window.innerWidth - 8) left = x - r.width - 14;
    if (top + r.height > window.innerHeight - 8) top = y - r.height - 14;
    elm.style.left = (left + window.scrollX) + 'px'; elm.style.top = (top + window.scrollY) + 'px';
  }
  function tipRows(title, rows, foot) {
    clear(tip); h('div', 'mp-tip-title', title, tip);
    rows.forEach(r => {
      const row = h('div', 'mp-tip-row', null, tip);
      if (r.color) { const k = h('span', 'mp-tip-key', null, row); k.style.background = r.color; }
      h('strong', 'mp-num', r.value, row); h('span', 'mp-tip-label', r.label, row);
    });
    if (foot) h('div', 'mp-tip-foot', foot, tip);
  }
  function showCard(spanId, x, y) {
    const sp = SPANS[spanId]; const doc = DOCS[sp.doc];
    clear(card);
    const meta = h('div', 'mp-card-meta', null, card);
    h('span', 'mp-chip', doc.kind, meta); h('span', 'mp-chip', doc.lang.toUpperCase(), meta);
    if (sp.page) h('span', 'mp-chip', 'p. ' + sp.page, meta);
    h('div', 'mp-card-title', doc.title + (sp.speaker ? ' · ' + sp.speaker : ''), card);
    const q = h('div', 'mp-card-quote', null, card);
    q.appendChild(document.createTextNode(sp.before)); h('mark', null, sp.text, q); q.appendChild(document.createTextNode(sp.after));
    h('div', 'mp-card-foot', 'publicado ' + doc.date + ' · ingerido 2026-12-15 · ' + spanId, card);
    place(card, x, y);
  }
  function hideCard() { if (card) card.hidden = true; }

  // ---------- viewer (deep link target) ----------
  let viewer;
  function openViewer(spanId) {
    const sp = SPANS[spanId]; const doc = DOCS[sp.doc];
    if (!viewer) {
      viewer = h('div', 'mp-viewer', null, document.body); viewer.hidden = true;
      viewer.addEventListener('click', e => { if (e.target === viewer || e.target.classList.contains('mp-viewer-close')) viewer.hidden = true; });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && viewer) viewer.hidden = true; });
    }
    clear(viewer);
    const box = h('div', 'mp-viewer-box', null, viewer);
    const top = h('div', 'mp-viewer-top', null, box);
    h('span', null, doc.title + (sp.page ? ' · página ' + sp.page : ''), top);
    h('span', 'mp-viewer-link', 'deep_link ↗', top);
    const x = h('button', 'mp-btn mp-viewer-close', 'Fechar', top); x.type = 'button';
    const page = h('div', 'mp-viewer-page', null, box);
    for (let i = 0; i < 5; i++) h('div', 'mp-viewer-line', null, page);
    const p = h('p', null, null, page);
    p.appendChild(document.createTextNode(sp.before)); h('mark', null, sp.text, p); p.appendChild(document.createTextNode(sp.after));
    for (let i = 0; i < 9; i++) h('div', 'mp-viewer-line', null, page);
    h('div', 'mp-viewer-note', 'Protótipo: o real abre o PDF (pdf.js) ou a página HTML no trecho destacado.', box);
    viewer.hidden = false;
  }

  function citeButton(spanId, num, parent) {
    const b = h('button', 'mp-cite', String(num), parent); b.type = 'button';
    b.dataset.span = spanId;
    const lang = DOCS[SPANS[spanId].doc].lang;
    b.setAttribute('aria-label', 'Citação ' + num + (lang === 'en' ? ', em inglês' : ''));
    if (lang === 'en') { const t = h('span', 'mp-lang', 'EN', parent); t.title = 'Citação verbatim em inglês, sem tradução'; }
    return b;
  }
  function wireCites(root) {
    root.addEventListener('pointerover', e => { const b = e.target.closest('.mp-cite'); if (b) showCard(b.dataset.span, e.clientX, e.clientY); });
    root.addEventListener('pointerout', e => { if (e.target.closest('.mp-cite')) hideCard(); });
    root.addEventListener('focusin', e => { const b = e.target.closest('.mp-cite'); if (b) { const r = b.getBoundingClientRect(); showCard(b.dataset.span, r.right, r.bottom); } });
    root.addEventListener('focusout', e => { if (e.target.closest('.mp-cite')) hideCard(); });
    root.addEventListener('click', e => { const b = e.target.closest('.mp-cite'); if (b) { hideCard(); highlightEvidence(b.dataset.span); openViewer(b.dataset.span); } });
  }

  // ---------- timeline ----------
  const tl = { panels: [], qi: null };
  function xScale(W, ml, mr) { const inner = W - ml - mr; return qi => ml + (qi + 0.5) * inner / N; }

  function drawRegime(svg, x, W, top, height, ml, mr) {
    const step = (W - ml - mr) / N;
    REGIMES.forEach(r => s('rect', { x: x(r.from) - step / 2, y: top, width: (r.to - r.from + 1) * step, height, style: 'fill:var(--regime)' }, svg));
  }
  function xAxis(svg, x, y) {
    Q.forEach((q, qi) => { if (q.startsWith('1T') && qi % 12 === 0) stext(svg, x(qi), y, q, { class: 'mp-axis-text', 'text-anchor': 'middle' }); });
  }

  function renderLanes(host, W) {
    const ml = 64, mr = 40, rowH = 22, svg = s('svg', { width: W, height: rowH * 2 + 6, class: 'mp-svg' }, host);
    const x = xScale(W, ml, mr), step = (W - ml - mr) / N;
    ROLES.forEach((r, ri) => {
      const y = ri * (rowH + 4);
      stext(svg, 0, y + 15, r.label, { class: 'mp-lane-label' });
      r.tenures.forEach(t => {
        const g = s('g', {}, svg);
        const w = (t.to - t.from + 1) * step - 2;
        s('rect', { x: x(t.from) - step / 2 + 1, y, width: w, height: rowH, rx: 2, class: 'mp-lane', style: 'stroke:' + r.color }, g);
        if (w > 40) stext(g, x(t.from) - step / 2 + 7, y + 15, t.name, { class: 'mp-lane-text' });
        const ttl = s('title', {}, g); ttl.textContent = r.label + ': ' + t.name + ' · ' + Q[t.from] + '–' + Q[t.to];
      });
    });
  }

  function renderMacro(host, W) {
    const ml = 64, mr = 40, H = 78, top = 8, bottom = 18, svg = s('svg', { width: W, height: H, class: 'mp-svg' }, host);
    const x = xScale(W, ml, mr), y = v => top + (16 - v) / 16 * (H - top - bottom);
    drawRegime(svg, x, W, top, H - top - bottom, ml, mr);
    [0, 8, 16].forEach(v => { s('line', { x1: ml, x2: W - mr, y1: y(v), y2: y(v), class: 'mp-grid' }, svg); stext(svg, ml - 6, y(v) + 4, fmt(v, 0) + '%', { class: 'mp-axis-text', 'text-anchor': 'end' }); });
    let d = ''; SELIC.forEach((v, qi) => { d += (qi ? 'L' : 'M') + x(qi) + ',' + y(v); });
    s('path', { d: d + 'L' + x(N - 1) + ',' + y(0) + 'L' + x(0) + ',' + y(0) + 'Z', style: 'fill:var(--ink-2);opacity:.08' }, svg);
    s('path', { d, class: 'mp-line', style: 'stroke:var(--ink-2)' }, svg);
    stext(svg, 0, top + 10, 'Selic', { class: 'mp-lane-label' });
    stext(svg, 0, top + 24, '% a.a.', { class: 'mp-axis-text' });
    stext(svg, x(N - 1) + 6, y(SELIC[N - 1]) + 4, fmt(SELIC[N - 1], 2), { class: 'mp-end-label' });
    const vl = s('line', { y1: top, y2: H - bottom, class: 'mp-crosshair', visibility: 'hidden' }, svg);
    tl.panels.push({ kind: 'macro', svg, x, vl, update(qi) { vl.setAttribute('visibility', qi == null ? 'hidden' : 'visible'); if (qi != null) { vl.setAttribute('x1', x(qi)); vl.setAttribute('x2', x(qi)); } } });
    hoverLayer(svg, x, W, ml, mr, top, H - bottom, qi => ({ title: Q[qi] + ' · Selic meta', rows: [{ value: fmt(SELIC[qi], 2) + '%', label: inRegime(qi) ? 'regime alto (definição v1)' : 'fora do regime alto' }], foot: 'fonte: BCB SGS 432 (fictício)' }));
  }

  function renderMix(host, W) {
    const ml = 64, mr = 40, rowH = 34, gap = 8, H = rowH * 2 + gap + 22, svg = s('svg', { width: W, height: H, class: 'mp-svg' }, host);
    const x = xScale(W, ml, mr), step = (W - ml - mr) / N, bw = Math.min(24, step - 2);
    ROLES.forEach((r, ri) => {
      const y0 = ri * (rowH + gap);
      stext(svg, 0, y0 + rowH / 2 + 4, r.label, { class: 'mp-lane-label' });
      MIXDATA[r.key].forEach((shares, qi) => {
        let yy = y0 + rowH; const g = s('g', { class: 'mp-col', tabindex: -1 }, svg);
        shares.forEach((sh, k) => {
          const hh = sh * rowH - (k < shares.length - 1 ? 2 : 0);
          if (hh <= 0) { yy -= sh * rowH; return; }
          s('rect', { x: x(qi) - bw / 2, y: yy - hh, width: bw, height: hh, rx: k === shares.length - 1 ? 1.5 : 0, style: 'fill:' + MIX[k].color }, g);
          yy -= sh * rowH;
        });
        s('rect', { x: x(qi) - step / 2, y: y0, width: step, height: rowH, style: 'fill:transparent' }, g);
        g.addEventListener('pointermove', e => {
          const top = shares.indexOf(Math.max.apply(null, shares));
          tipRows(Q[qi] + ' · ' + r.label + ' ' + tenureAt(r.tenures, qi).name, MIX.map((m, k) => ({ color: m.color, value: pct(shares[k]), label: m.label })), 'prioridade principal: ' + MIX[top].label);
          place(tip, e.clientX, e.clientY);
        });
        g.addEventListener('pointerleave', () => { tip.hidden = true; });
      });
    });
    xAxis(svg, x, H - 4);
  }

  function renderSmall(host, d, W) {
    const ml = 30, mr = 36, top = 8, bottom = 18, H = 118;
    const panel = h('div', 'mp-panel' + (d.status !== 'production' ? ' is-' + d.status : ''), null, host);
    const head = h('div', 'mp-panel-title', null, panel);
    h('span', null, d.label, head);
    h('span', 'mp-range', '(' + fmt(d.min, 0) + '..' + fmt(d.max, 0) + ')', head);
    if (d.status === 'experimental') h('span', 'mp-badge is-experimental', 'experimental', head);
    if (d.status === 'insufficient') h('span', 'mp-badge is-insufficient', 'κ abaixo da meta', head);
    const pw = Math.max(200, panel.clientWidth || W);
    const svg = s('svg', { width: pw, height: H, class: 'mp-svg' }, panel);
    const x = xScale(pw, ml, mr), y = v => top + (d.max - v) / (d.max - d.min) * (H - top - bottom);
    drawRegime(svg, x, pw, top, H - top - bottom, ml, mr);
    [d.min, (d.min + d.max) / 2, d.max].forEach(v => { s('line', { x1: ml, x2: pw - mr, y1: y(v), y2: y(v), class: v === 0 && d.bipolar ? 'mp-baseline' : 'mp-grid' }, svg); stext(svg, ml - 5, y(v) + 4, fmt(v, 0), { class: 'mp-axis-text', 'text-anchor': 'end' }); });
    CEO.slice(1).forEach(t => s('line', { x1: x(t.from) - (pw - ml - mr) / N / 2, x2: x(t.from) - (pw - ml - mr) / N / 2, y1: top, y2: H - bottom, class: 'mp-succession' }, svg));
    const ends = [];
    ROLES.forEach(r => {
      const arr = SERIES[d.key][r.key]; let dd = ''; let pen = false; let prevExec = null;
      arr.forEach((p, qi) => {
        if (p.status !== 'ok' || p.exec !== prevExec) pen = false;
        prevExec = p.exec;
        if (p.status !== 'ok') return;
        dd += (pen ? 'L' : 'M') + x(qi).toFixed(1) + ',' + y(p.v).toFixed(1); pen = true;
      });
      const col = d.status === 'insufficient' ? 'var(--muted-series)' : r.color;
      s('path', { d: dd, class: 'mp-line', style: 'stroke:' + col }, svg);
      arr.forEach((p, qi) => { if (p.status !== 'ok') return; const prev = arr[qi - 1], next = arr[qi + 1];
        const joinedPrev = prev && prev.status === 'ok' && prev.exec === p.exec, joinedNext = next && next.status === 'ok' && next.exec === p.exec;
        if (!joinedPrev && !joinedNext) s('circle', { cx: x(qi), cy: y(p.v), r: 2.5, style: 'fill:' + col }, svg); });
      const last = [...arr].reverse().find(p => p.status === 'ok'); ends.push({ r, y: y(last.v) });
    });
    if (Math.abs(ends[0].y - ends[1].y) < 11) { const m = (ends[0].y + ends[1].y) / 2; const up = ends[0].y <= ends[1].y ? 0 : 1; ends[up].y = m - 6; ends[1 - up].y = m + 6; }
    ends.forEach(e => stext(svg, pw - mr + 5, e.y + 4, e.r.label, { class: 'mp-end-label' }));
    xAxis(svg, x, H - 4);
    const vl = s('line', { y1: top, y2: H - bottom, class: 'mp-crosshair', visibility: 'hidden' }, svg);
    const dots = ROLES.map(r => s('circle', { r: 4, class: 'mp-dot', style: 'fill:' + (d.status === 'insufficient' ? 'var(--muted-series)' : r.color), visibility: 'hidden' }, svg));
    tl.panels.push({ kind: 'dim', svg, update(qi) {
      vl.setAttribute('visibility', qi == null ? 'hidden' : 'visible');
      if (qi != null) { vl.setAttribute('x1', x(qi)); vl.setAttribute('x2', x(qi)); }
      ROLES.forEach((r, ri) => { const p = qi == null ? null : SERIES[d.key][r.key][qi]; if (!p || p.status !== 'ok') { dots[ri].setAttribute('visibility', 'hidden'); return; } dots[ri].setAttribute('cx', x(qi)); dots[ri].setAttribute('cy', y(p.v)); dots[ri].setAttribute('visibility', 'visible'); });
    } });
    hoverLayer(svg, x, pw, ml, mr, top, H - bottom, qi => ({
      title: Q[qi] + ' · ' + d.label,
      rows: ROLES.map(r => { const p = SERIES[d.key][r.key][qi]; return { color: r.color, value: p.status === 'ok' ? fmt(p.v) : p.status === 'not_applicable' ? 'não se aplica' : 'não abordado', label: p.exec + (p.status === 'not_applicable' ? ' · ' + p.reason : '') + (p.status === 'ok' ? (p.ci ? ' · IC 90% ' + fmt(p.ci[0]) + ' a ' + fmt(p.ci[1]) : ' · IC indisponível (< 3 trechos)') : '') }; }),
      foot: (() => { const p = SERIES[d.key].ceo[qi]; return p.status === 'ok' ? '“' + p.quote + '” · clique para a evidência' : 'sem fala do CEO sobre o tema neste trimestre'; })()
    }), qi => openScoreEvidence(d, qi));
  }

  function hoverLayer(svg, x, W, ml, mr, top, bottomY, content, onClick) {
    const step = (W - ml - mr) / N;
    const r = s('rect', { x: ml, y: top, width: W - ml - mr, height: bottomY - top, style: 'fill:transparent;cursor:' + (onClick ? 'pointer' : 'crosshair'), tabindex: 0 }, svg);
    const qiAt = e => { const b = svg.getBoundingClientRect(); return Math.max(0, Math.min(N - 1, Math.floor((e.clientX - b.left - ml) / step))); };
    r.addEventListener('pointermove', e => { const qi = qiAt(e); setQi(qi); const c = content(qi); tipRows(c.title, c.rows, c.foot); place(tip, e.clientX, e.clientY); });
    r.addEventListener('pointerleave', () => { setQi(null); tip.hidden = true; });
    if (onClick) r.addEventListener('click', e => onClick(qiAt(e)));
    r.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const qi = Math.max(0, Math.min(N - 1, (tl.qi == null ? N - 1 : tl.qi) + (e.key === 'ArrowRight' ? 1 : -1))); setQi(qi); const c = content(qi); tipRows(c.title, c.rows, c.foot); const b = r.getBoundingClientRect(); place(tip, b.left + ml + qi * step, b.top); }
      if (e.key === 'Enter' && onClick && tl.qi != null) onClick(tl.qi);
    });
    r.addEventListener('blur', () => { tip.hidden = true; setQi(null); });
  }
  function setQi(qi) { tl.qi = qi; tl.panels.forEach(p => p.update(qi)); }

  function openScoreEvidence(d, qi) {
    const host = document.querySelector('[data-mp="evidence"]'); if (!host) return;
    clear(host); host.closest('[data-mp-evidence-wrap]')?.classList.add('is-open');
    h('div', 'mp-ev-head', 'Evidência · ' + d.label + ' · ' + Q[qi], host);
    ROLES.forEach(r => {
      const p = SERIES[d.key][r.key][qi];
      const it = h('div', 'mp-source', null, host);
      h('div', 'mp-source-title', r.label + ' ' + p.exec + ' · Teleconferência ' + Q[qi], it);
      if (p.status !== 'ok') { h('div', 'mp-empty', p.status === 'not_applicable' ? 'Não se aplica: ' + p.reason + ' (call_completeness = speech_only). Lacuna, não zero.' : 'Não abordado neste trimestre: lacuna na série, não zero.', it); return; }
      h('div', 'mp-source-meta', 'nota ' + fmt(p.v) + ' · ' + p.units + ' trechos · ' + (p.ci ? 'IC 90% ' + fmt(p.ci[0]) + ' a ' + fmt(p.ci[1]) : 'IC indisponível (< 3 trechos)'), it);
      const q = h('blockquote', 'mp-quote', null, it); h('mark', null, p.quote, q);
      h('div', 'mp-source-meta', 'claude-opus-5-5 · prompt v3 · rubrica v2 · p. ' + (3 + qi % 9) + ' ↗', it);
    });
  }

  function renderTimeline(root) {
    clear(root); tl.panels = [];
    const W = Math.max(520, root.clientWidth);
    const bar = h('div', 'mp-legend', null, root);
    ROLES.forEach(r => { const k = h('span', 'mp-legend-item', null, bar); const sw = h('span', 'mp-key-line', null, k); sw.style.background = r.color; k.appendChild(document.createTextNode(r.label)); });
    const rg = h('span', 'mp-legend-item', null, bar); h('span', 'mp-key-rect mp-key-regime', null, rg); rg.appendChild(document.createTextNode('regime de juros alto (definição v1)'));
    h('span', 'mp-legend-note', 'dados fictícios · lacuna = não abordado · linha quebra na troca de executivo', bar);
    h('div', 'mp-section-label', 'Mandatos', root); renderLanes(h('div', 'mp-chart', null, root), W);
    h('div', 'mp-section-label', 'Juros', root); renderMacro(h('div', 'mp-chart', null, root), W);
    const mixHead = h('div', 'mp-section-label', 'Alocação de capital · mix (soma 100%)', root);
    const ml = h('span', 'mp-legend mp-legend-inline', null, mixHead);
    MIX.forEach(m => { const k = h('span', 'mp-legend-item', null, ml); const sw = h('span', 'mp-key-rect', null, k); sw.style.background = m.color; k.appendChild(document.createTextNode(m.label)); });
    renderMix(h('div', 'mp-chart', null, root), W);
    h('div', 'mp-section-label', 'Dimensões do discurso · escala da rubrica por painel', root);
    const grid = h('div', 'mp-grid-multiples', null, root);
    DIMS.forEach(d => renderSmall(grid, d, 300));
    const tbl = h('div', 'mp-table-wrap', null, root); tbl.hidden = true; tbl.dataset.mpTableFor = 'timeline';
    const t = h('table', 'mp-table', null, tbl); const hr = h('tr', null, null, h('thead', null, null, t));
    ['Tri', 'CEO', 'Selic'].concat(DIMS.map(d => d.label + ' (CEO)')).forEach(c => h('th', null, c, hr));
    const tb = h('tbody', null, null, t);
    Q.forEach((q, qi) => { const tr = h('tr', null, null, tb); [q, tenureAt(CEO, qi).name, fmt(SELIC[qi], 2)].concat(DIMS.map(d => { const p = SERIES[d.key].ceo[qi]; return p.status === 'ok' ? fmt(p.v) : '—'; })).forEach(c => h('td', 'mp-num', c, tr)); });
  }

  // ---------- ask ----------
  const ask = { removed: new Set(), version: 1, abstain: false, streaming: false };
  function factDocs(f) { return f.parts.filter(p => p.c).map(p => SPANS[p.c].doc); }

  function renderParts(parts, parent, numbering) {
    parts.forEach(p => {
      if (typeof p === 'string') parent.appendChild(document.createTextNode(p));
      else { if (!numbering.has(p.c)) numbering.set(p.c, numbering.size + 1); citeButton(p.c, numbering.get(p.c), parent); }
    });
  }

  function outcomeRow(o, parent) {
    const row = h('div', 'mp-outcome', null, parent);
    const lab = h('div', 'mp-outcome-label', null, row);
    h('span', null, o.label, lab);
    h('span', 'mp-outcome-res', o.res + ' · defasagem ' + o.lag + ' tri', lab);
    const W = 220, H = 26, x = v => 8 + v * (W - 16);
    const svg = s('svg', { width: W, height: H, class: 'mp-svg mp-outcome-svg' }, row);
    s('line', { x1: x(0), x2: x(1), y1: H / 2, y2: H / 2, class: 'mp-grid' }, svg);
    [0, 0.5, 1].forEach(v => s('line', { x1: x(v), x2: x(v), y1: H / 2 - 3, y2: H / 2 + 3, class: 'mp-axis' }, svg));
    const txt = h('div', 'mp-outcome-text mp-num', null, row);
    if (o.state === 'not_observable') {
      s('circle', { cx: x(0.5), cy: H / 2, r: 4, class: 'mp-dot-hollow' }, svg);
      h('span', 'mp-state', '○ não observável', txt); return;
    }
    s('rect', { x: x(o.baseCi[0]), y: H / 2 - 7, width: x(o.baseCi[1]) - x(o.baseCi[0]), height: 14, rx: 2, style: 'fill:var(--ink-2);opacity:.16' }, svg);
    s('line', { x1: x(o.base), x2: x(o.base), y1: H / 2 - 8, y2: H / 2 + 8, style: 'stroke:var(--ink-2);stroke-width:1.5' }, svg);
    const hiEnd = o.ci[1] == null ? 1 : o.ci[1];
    s('line', { x1: x(o.ci[0]), x2: x(hiEnd), y1: H / 2, y2: H / 2, style: 'stroke:var(--series-1);stroke-width:2' }, svg);
    if (o.ci[1] == null) s('path', { d: `M${x(1) - 6},${H / 2 - 4}L${x(1)},${H / 2}L${x(1) - 6},${H / 2 + 4}`, style: 'fill:none;stroke:var(--series-1);stroke-width:2' }, svg);
    s('circle', { cx: x(o.rate), cy: H / 2, r: 4.5, class: 'mp-dot', style: 'fill:var(--series-1)' }, svg);
    h('strong', null, pct(o.rate), txt);
    txt.appendChild(document.createTextNode(o.ci[1] == null ? ' (IC ' + pct(o.ci[0]) + '–?) ' : ' (IC ' + pct(o.ci[0]) + '–' + pct(o.ci[1]) + ') '));
    h('span', 'mp-muted', '· base ' + pct(o.base), txt);
    if (o.state === 'right_censored') h('span', 'mp-state', ' ⟶ censurado à direita', txt);
  }

  function renderAnswer(host) {
    clear(host); const numbering = new Map();
    const facts = FACTS.filter(f => !factDocs(f).some(d => ask.removed.has(d)));
    const dropped = FACTS.length - facts.length;
    if (ask.version > 1) {
      const b = h('div', 'mp-banner', null, host);
      h('strong', null, 'Versão ' + ask.version + ' (de a81f): ', b);
      b.appendChild(document.createTextNode(dropped ? dropped + ' fato(s) removido(s) com as fontes desmarcadas; a inferência não mudou.' : 'nenhum fato dependia das fontes removidas; resposta igual.'));
    }
    const fb = h('section', 'mp-block mp-facts', null, host);
    const fh = h('div', 'mp-block-head', null, fb); h('span', 'mp-block-kicker', 'Fatos', fh); h('span', 'mp-block-sub', 'citados · números conferidos no trecho', fh);
    const ol = h('ol', 'mp-fact-list', null, fb);
    facts.forEach(f => {
      const li = h('li', 'mp-fact', null, ol); const p = h('span', 'mp-fact-text', null, li);
      renderParts(f.parts, p, numbering);
      h('span', 'mp-verified', '✓ números', li);
      const fbk = h('span', 'mp-feedback', null, li); ['👍', '👎'].forEach(e => { const bt = h('button', 'mp-icon-btn', e, fbk); bt.type = 'button'; bt.setAttribute('aria-label', e === '👍' ? 'Fato útil' : 'Fato com problema'); });
    });
    const ab = h('section', 'mp-block mp-analogues', null, host);
    const ah = h('div', 'mp-block-head', null, ab); h('span', 'mp-block-kicker', 'Análogos', ah); h('span', 'mp-block-sub', 'por nível, nunca agregados · regime alto (definição v1)', ah);
    ANALOGUES.forEach(a => {
      const lv = h('div', 'mp-level' + (a.insufficient ? ' is-insufficient' : ''), null, ab);
      const lh = h('div', 'mp-level-head', null, lv);
      h('strong', null, a.level, lh); h('span', 'mp-muted', a.who + ' · n = ' + a.n + (a.n > 1 ? ' episódios' : ' episódio'), lh);
      if (a.insufficient) h('span', 'mp-chip is-warn', 'anedótico · mínimo ' + a.nReq, lh);
      if (a.warn) h('span', 'mp-chip is-warn', '⚠ ' + a.warn, lh);
      a.items.forEach(it => { const d = h('div', 'mp-level-item', null, lv); h('span', 'mp-level-period', it.period, d); renderParts(it.parts, d, numbering); });
      if (a.outcomes) a.outcomes.forEach(o => outcomeRow(o, lv));
    });
    const warns = h('div', 'mp-warnings', null, ab);
    ['⚠ janela à direita censurada (pares US)', '⚠ dimensão pouco confiável: evasividade no Q&A'].forEach(w => h('span', 'mp-chip is-warn', w, warns));
    if (!ask.abstain) {
      const ib = h('section', 'mp-block mp-inference', null, host);
      const ih = h('div', 'mp-block-head', null, ib); h('span', 'mp-block-kicker', 'Inferência', ih); h('span', 'mp-block-sub mp-notfact', 'não é fato', ih);
      h('p', 'mp-inference-text', 'Se a Selic seguir acima de 14% por mais quatro trimestres, é mais provável que a gestão priorize a redução de dívida do que recompras: no nível empresa, a dívida caiu em 62% dos episódios comparáveis, contra uma base de 35%.', ib);
      const pr = h('div', 'mp-assumptions', null, ib); h('div', 'mp-mini-head', 'Premissas', pr);
      const ul = h('ul', null, null, pr);
      ['a gestão atual reage como as gestões anteriores da mesma empresa (nível empresa)', 'o Plano 2024–2028 não é revisto no período', 'o preço do petróleo fica na faixa observada nos episódios'].forEach(t => h('li', null, t, ul));
      h('div', 'mp-method mp-num', 'Método: análogos por regime (definição v1) · nível empresa · n = 4 episódios · IC 41–80% · confiança baixa', ib);
    } else {
      const xb = h('section', 'mp-block mp-abstain', null, host);
      const xh = h('div', 'mp-block-head', null, xb); h('span', 'mp-block-kicker', 'Sem inferência', xh);
      h('p', null, 'Histórico insuficiente: n = 1 episódio com Selic alta sob a gestão atual (mínimo 3). Os fatos acima continuam válidos.', xb);
      const acts = h('div', 'mp-actions', null, xb);
      ['Ampliar para todas as gestões', 'Incluir pares US'].forEach(t => { const bt = h('button', 'mp-btn', t, acts); bt.type = 'button'; });
    }
    const meta = h('div', 'mp-meta mp-num', null, host);
    h('div', null, 'Resposta a81f' + (ask.version > 1 ? '-v' + ask.version : '') + ' · anthropic / claude-sonnet-5-5 · prompt v3 · política v1 · base de 2026-12-15 · data-base hoje', meta);
    h('div', null, (facts.length + 1) + ' afirmações · ' + facts.length + ' aprovadas · 1 descartada na verificação · 31 s · US$ 0,21', meta);
  }

  function renderAsk(root) {
    clear(root);
    const qb = h('form', 'mp-question', null, root);
    const inp = h('textarea', 'mp-input', null, qb); inp.rows = 2; inp.id = 'mp-q';
    inp.value = 'O que a gestão da Petrobras tende a fazer se a Selic ficar acima de 14% por mais quatro trimestres?';
    inp.setAttribute('aria-label', 'Pergunta');
    const row = h('div', 'mp-question-row', null, qb);
    ['Empresa: Petrobras', 'Executivos: atuais', 'Data-base: hoje'].forEach(t => h('span', 'mp-chip', t, row));
    const go = h('button', 'mp-btn mp-btn-primary', 'Perguntar ⏎', row); go.type = 'submit';
    const tog = h('button', 'mp-btn', 'Ver estado de abstenção', row); tog.type = 'button';
    const prog = h('div', 'mp-progress', null, root); prog.hidden = true;
    const ans = h('div', 'mp-answer', null, root);
    renderAnswer(ans);
    tog.addEventListener('click', () => { ask.abstain = !ask.abstain; tog.textContent = ask.abstain ? 'Ver inferência' : 'Ver estado de abstenção'; renderAnswer(ans); });
    qb.addEventListener('submit', e => {
      e.preventDefault(); if (ask.streaming) return; ask.streaming = true;
      ans.style.opacity = 0.35; prog.hidden = false;
      const steps = ['Recuperando fontes…', 'Ferramenta: análogos por regime…', 'Verificando citações e números…', 'Redigindo…'];
      let i = 0; prog.textContent = steps[0];
      const t = setInterval(() => { i++; if (i < steps.length) { prog.textContent = steps.slice(0, i + 1).join('  ·  '); return; } clearInterval(t); prog.hidden = true; ans.style.opacity = 1; ask.streaming = false; renderAnswer(ans); }, 650);
    });
  }

  function renderEvidence(root) {
    clear(root);
    h('div', 'mp-ev-head', 'Evidências · ' + Object.keys(DOCS).length + ' fontes', root);
    Object.keys(DOCS).forEach(did => {
      const doc = DOCS[did];
      const it = h('div', 'mp-source' + (ask.removed.has(did) ? ' is-removed' : ''), null, root); it.dataset.doc = did;
      const lab = h('label', 'mp-source-title', null, it);
      const cb = h('input', null, null, lab); cb.type = 'checkbox'; cb.checked = !ask.removed.has(did);
      lab.appendChild(document.createTextNode(' ' + doc.title));
      h('div', 'mp-source-meta', doc.kind + ' · ' + doc.date, it);
      Object.keys(SPANS).filter(k => SPANS[k].doc === did).forEach(k => {
        const sp = SPANS[k]; const q = h('div', 'mp-source-span', null, it); q.dataset.span = k;
        h('span', null, '“' + sp.text + '”', q);
        const open = h('button', 'mp-link', sp.page ? 'p. ' + sp.page + ' ↗' : 'série ↗', q); open.type = 'button';
        open.addEventListener('click', () => openViewer(k));
      });
      cb.addEventListener('change', () => { if (cb.checked) ask.removed.delete(did); else ask.removed.add(did); it.classList.toggle('is-removed', !cb.checked); rerun.disabled = false; });
    });
    const rerun = h('button', 'mp-btn mp-btn-primary', 'Refazer sem as removidas', root); rerun.type = 'button'; rerun.disabled = true;
    rerun.addEventListener('click', () => { ask.version++; rerun.disabled = true; const a = document.querySelector('.mp-answer'); if (a) renderAnswer(a); });
    h('div', 'mp-ev-note', 'Desmarque uma fonte e refaça: gera uma nova versão com diff, sem recomeçar.', root);
  }
  function highlightEvidence(spanId) {
    document.querySelectorAll('.mp-source-span.is-hit').forEach(e => e.classList.remove('is-hit'));
    const el = document.querySelector('.mp-source-span[data-span="' + spanId + '"]');
    if (el) { el.classList.add('is-hit'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }

  // ---------- say vs do ----------
  function renderSayDo(root) {
    clear(root);
    const ctl = h('div', 'mp-question-row', null, root);
    const sel = h('select', 'mp-select', null, ctl); sel.setAttribute('aria-label', 'Executivo');
    [['f', 'CEO F (atual) e CFO D'], ['c', 'CEO C (2018, 2 trimestres)']].forEach(([v, t]) => { const o = h('option', null, t, sel); o.value = v; });
    ['Tipo: guidance + intenções', 'Status: todos', 'Data-base: hoje'].forEach(t => h('span', 'mp-chip', t, ctl));
    const body = h('div', 'mp-saydo-body', null, root);
    function draw() {
      clear(body); const cur = sel.value === 'f';
      const top = h('div', 'mp-saydo-top', null, body);
      const tile = h('div', 'mp-tile mp-cred', null, top);
      h('div', 'mp-tile-label', 'Credibilidade', tile);
      if (cur) {
        const v = h('div', 'mp-tile-value', null, tile); v.appendChild(document.createTextNode('0,71'));
        h('span', 'mp-badge', 'Executivo', v);
        h('div', 'mp-tile-sub mp-num', 'IC 95% 0,55–0,84 · n = 14 resolvidos · 3 pendentes', tile);
        h('div', 'mp-tile-sub', 'método: share cumprida ponderada por confiança do match', tile);
      } else {
        h('div', 'mp-tile-empty', 'Histórico insuficiente', tile);
        h('div', 'mp-tile-sub mp-num', 'n = 2 resolvidos; mínimo 6 (política v1)', tile);
        const fb = h('div', 'mp-tile-sub', null, tile); fb.appendChild(document.createTextNode('Fallback: 0,64 '));
        h('span', 'mp-badge is-secondary', 'Empresa (fallback)', fb);
      }
      const strip = h('div', 'mp-tile mp-strip', null, top);
      h('div', 'mp-tile-label', 'Linha de resolução', strip);
      const st = h('div', 'mp-strip-row', null, strip);
      (cur ? SAYDO : SAYDO.slice(0, 2)).forEach(it => { const m = h('span', 'mp-status is-' + it.status, STATUS[it.status][0], st); m.title = it.q + ' · ' + STATUS[it.status][1] + ' · ' + it.said; });
      const lg = h('div', 'mp-strip-legend', null, strip);
      Object.keys(STATUS).forEach(k => { const s2 = h('span', null, null, lg); h('span', 'mp-status is-' + k, STATUS[k][0], s2); s2.appendChild(document.createTextNode(' ' + STATUS[k][1])); });
      const wrap = h('div', 'mp-table-wrap', null, body);
      const t = h('table', 'mp-table', null, wrap); const hr = h('tr', null, null, h('thead', null, null, t));
      ['Dito em', 'Quem', 'O que foi dito', 'Métrica · horizonte', 'O que aconteceu (fonte)', 'Status', 'Δ'].forEach(c => h('th', null, c, hr));
      const tb = h('tbody', null, null, t);
      (cur ? SAYDO : SAYDO.slice(0, 2)).forEach((it, i) => {
        const tr = h('tr', null, null, tb);
        h('td', 'mp-num', it.q, tr); h('td', null, it.who, tr);
        const said = h('td', null, null, tr); said.appendChild(document.createTextNode('“' + it.said + '” ')); citeButton(i % 2 ? 's1' : 's4', i + 1, said);
        if (it.review) h('div', 'mp-chip is-warn', '⚠ match automático ' + fmt(it.conf, 2) + ' · revisar', said);
        h('td', null, it.metric, tr); h('td', null, it.did, tr);
        const stc = h('td', null, null, tr); h('span', 'mp-status is-' + it.status, STATUS[it.status][0] + ' ' + STATUS[it.status][1], stc);
        h('td', 'mp-num', it.delta, tr);
      });
    }
    sel.addEventListener('change', draw); draw();
  }

  // ---------- evals ----------
  function spark(parent, vals) {
    const W = 96, H = 24, mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    const svg = s('svg', { width: W, height: H, class: 'mp-svg mp-spark' }, parent);
    let d = ''; vals.forEach((v, i) => { d += (i ? 'L' : 'M') + (2 + i * (W - 4) / (vals.length - 1)) + ',' + (H - 3 - (v - mn) / (mx - mn || 1) * (H - 6)); });
    s('path', { d, class: 'mp-line', style: 'stroke:var(--series-1);stroke-width:1.5' }, svg);
    s('circle', { cx: W - 2, cy: H - 3 - (vals[vals.length - 1] - mn) / (mx - mn || 1) * (H - 6), r: 2.5, style: 'fill:var(--series-1)' }, svg);
  }
  function renderEvals(root) {
    clear(root);
    const ctl = h('div', 'mp-question-row', null, root);
    ['Execução: 2026-12-16 · full · git a1b2c3', 'Suíte: todas'].forEach(t => h('span', 'mp-chip', t, ctl));
    const tiles = h('div', 'mp-tiles', null, root);
    [['Fidelidade', '96%', 'afirmações suportadas · n = 210', [0.91, 0.93, 0.92, 0.95, 0.96]],
     ['Abstenção', '18%', '83% das abstenções corretas · n = 60', [0.25, 0.22, 0.2, 0.19, 0.18]],
     ['Extração', 'P 0,94 · R 0,89', 'valores numéricos · n = 400', [0.88, 0.9, 0.92, 0.93, 0.94]],
     ['Lookahead', '0,71 → 0,52', 'pré → pós-corte · mascarado 0,55 · n = 40/40', null]].forEach(([l, v, sub, sp]) => {
      const t = h('div', 'mp-tile', null, tiles); h('div', 'mp-tile-label', l, t); h('div', 'mp-tile-value', v, t); h('div', 'mp-tile-sub mp-num', sub, t); if (sp) spark(t, sp); else h('div', 'mp-tile-sub', 'sem histórico: 1ª execução', t);
    });
    h('div', 'mp-section-label', 'Concordância modelo × humano · κ com IC 95% · meta 0,6 · ▲ teto intra-avaliador · anotador único', root);
    const W = Math.max(480, Math.min(820, root.clientWidth)), lw = 230, rowH = 26, H = DIMS.length * rowH + 26;
    const svg = s('svg', { width: W, height: H, class: 'mp-svg' }, h('div', 'mp-chart', null, root));
    const x = v => lw + v * (W - lw - 70);
    [0, 0.2, 0.4, 0.6, 0.8, 1].forEach(v => { s('line', { x1: x(v), x2: x(v), y1: 0, y2: H - 18, class: 'mp-grid' }, svg); stext(svg, x(v), H - 4, fmt(v, 1), { class: 'mp-axis-text', 'text-anchor': 'middle' }); });
    const sorted = [...DIMS].sort((a, b) => b.kappa - a.kappa);
    sorted.forEach((d, i) => {
      const y = 12 + i * rowH; const g = s('g', { tabindex: 0 }, svg);
      stext(g, 0, y + 4, d.label, { class: 'mp-row-label' + (d.status !== 'production' ? ' is-muted' : '') });
      s('line', { x1: x(d.ci[0]), x2: x(d.ci[1]), y1: y, y2: y, style: 'stroke:var(--series-1);stroke-width:2' }, g);
      s('circle', { cx: x(d.kappa), cy: y, r: 4.5, class: 'mp-dot', style: 'fill:var(--series-1)' }, g);
      s('path', { d: `M${x(d.ceil)},${y - 9}l4,6h-8z`, style: 'fill:var(--ink-2)' }, g);
      stext(g, W - 62, y + 4, fmt(d.kappa, 2) + (d.status === 'production' ? '' : d.status === 'experimental' ? ' exp.' : ' insuf.'), { class: 'mp-end-label' });
      s('rect', { x: 0, y: y - rowH / 2, width: W, height: rowH, style: 'fill:transparent' }, g);
      const show = e => { tipRows(d.label, [{ color: 'var(--series-1)', value: 'κ ' + fmt(d.kappa, 2), label: 'IC 95% ' + fmt(d.ci[0], 2) + '–' + fmt(d.ci[1], 2) + ' · n = 120' }, { value: fmt(d.ceil, 2), label: 'teto intra-avaliador (anotador único)' }], 'status: ' + d.status + ' · clique: matriz de confusão'); place(tip, e.clientX, e.clientY); };
      g.addEventListener('pointermove', show); g.addEventListener('pointerleave', () => { tip.hidden = true; });
    });
    s('line', { x1: x(0.6), x2: x(0.6), y1: 0, y2: H - 18, class: 'mp-ref' }, svg);
    stext(svg, x(0.6) + 4, 9, 'meta 0,6', { class: 'mp-ref-label' });
    h('div', 'mp-section-label', 'E0 · banco local · papel × modelo (escolhido em destaque)', root);
    const bw = h('div', 'mp-table-wrap mp-bench', null, root);
    const bt = h('table', 'mp-table', null, bw); const bh = h('tr', null, null, h('thead', null, null, bt));
    const MODELS = ['local-A 32B', 'local-B 14B', 'local-C 8B'];
    ['Papel'].concat(MODELS).forEach(c => h('th', null, c, bh));
    const bb = h('tbody', null, null, bt);
    [['Pontuador', [[1, 'κ 0,66 (0,57–0,74)', 21, '41 min'], [1, 'κ 0,61 (0,51–0,70)', 48, '18 min'], [0, 'κ 0,49 (0,38–0,59)', 95, '9 min']], 1],
     ['Segundo avaliador', [[1, 'κ 0,63 (0,53–0,72)', 21, '40 min'], [1, 'κ 0,60 (0,50–0,69)', 47, '18 min'], [0, 'κ 0,47 (0,36–0,57)', 96, '9 min']], 0],
     ['Juiz', [[1, 'acordo 0,91 (0,86–0,95)', 22, '12 min'], [0, 'acordo 0,82 (0,75–0,88)', 50, '6 min'], [0, 'acordo 0,74 (0,66–0,81)', 98, '3 min']], 0],
     ['Extrator', [[1, 'F1 0,93 (0,90–0,95)', 20, '33 min'], [1, 'F1 0,92 (0,89–0,94)', 46, '15 min'], [1, 'F1 0,90 (0,87–0,93)', 94, '8 min']], 2],
     ['Gerador', [[1, 'fidelidade 0,95 (0,92–0,97)', 19, '25 min'], [0, 'fidelidade 0,86 (0,81–0,90)', 45, '11 min'], [0, 'fidelidade 0,79 (0,73–0,84)', 92, '6 min']], 0]
    ].forEach(([role, cells, pick]) => {
      const tr = h('tr', null, null, bb); h('td', null, role, tr);
      cells.forEach(([ok, m, tps, wall], i) => {
        const td = h('td', 'mp-num' + (i === pick ? ' is-picked' : ''), null, tr);
        h('span', 'mp-status ' + (ok ? 'is-good' : 'is-crit'), ok ? '✓ passa' : '✕ falha', td);
        h('div', null, m, td); h('div', 'mp-muted', tps + ' tok/s · ' + wall + (i === pick ? ' · escolhido' : ''), td);
      });
    });
    h('div', 'mp-section-label', 'Itens que falharam (3 de 120)', root);
    const ul = h('ul', 'mp-fail-list', null, root);
    [['Evasividade no Q&A', 'modelo 2 · humano 0', 's4'], ['Sensibilidade a juros', 'modelo 4 · humano 2', 's1'], ['Evasividade no Q&A', 'modelo 1 · humano 2', 's1']].forEach(([d, v, sp], i) => { const li = h('li', null, null, ul); h('strong', null, d, li); li.appendChild(document.createTextNode(' · ' + v + ' ')); citeButton(sp, i + 1, li); });
  }

  // ---------- shell ----------
  function mountTabs() {
    const tabs = document.querySelectorAll('[data-mp-tab]');
    const show = name => {
      tabs.forEach(t => { const on = t.dataset.mpTab === name; t.classList.toggle('is-active', on); t.setAttribute('aria-selected', on); });
      document.querySelectorAll('[data-mp-view]').forEach(v => { v.hidden = v.dataset.mpView !== name; });
      document.body.dataset.view = name;
      renderVisible();
    };
    tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.mpTab)));
    document.addEventListener('keydown', e => {
      if (e.target.matches('input,textarea,select')) return;
      const i = '1234'.indexOf(e.key); if (i >= 0 && tabs[i]) show(tabs[i].dataset.mpTab);
      if (e.key === '/') { e.preventDefault(); show('ask'); setTimeout(() => document.getElementById('mp-q')?.focus(), 0); }
      if (e.key === 'e') document.querySelector('[data-mp-evidence-wrap]')?.classList.toggle('is-open');
      if (e.key === 't') document.querySelector('[data-mp-table]')?.click();
    });
    const first = document.querySelector('[data-mp-tab].is-active') || tabs[0];
    if (first) show(first.dataset.mpTab);
  }
  function renderVisible() {
    document.querySelectorAll('[data-mp]').forEach(el => {
      if (el.closest('[hidden]')) return;
      const k = el.dataset.mp, w = el.clientWidth;
      if (el._w === w && k !== 'evidence') return; el._w = w;
      if (k === 'timeline') renderTimeline(el);
      if (k === 'ask' && !el.firstChild) renderAsk(el);
      if (k === 'evidence' && !el.firstChild) renderEvidence(el);
      if (k === 'saydo' && !el.firstChild) renderSayDo(el);
      if (k === 'evals') renderEvals(el);
    });
  }
  function mount() {
    ensureFloat(); wireCites(document.body);
    document.querySelectorAll('[data-mp-theme]').forEach(b => b.addEventListener('click', () => {
      const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
      b.textContent = r.dataset.theme === 'dark' ? (b.dataset.light || 'Tema claro') : (b.dataset.dark || 'Tema escuro');
    }));
    document.querySelectorAll('[data-mp-table]').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('[data-mp-table-for]').forEach(t => { if (!t.closest('[hidden]')) t.hidden = !t.hidden; });
    }));
    document.querySelectorAll('[data-mp-evidence-toggle]').forEach(b => b.addEventListener('click', () => document.querySelector('[data-mp-evidence-wrap]')?.classList.toggle('is-open')));
    mountTabs();
    let to; window.addEventListener('resize', () => { clearTimeout(to); to = setTimeout(renderVisible, 150); });
  }
  window.MP = { mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
