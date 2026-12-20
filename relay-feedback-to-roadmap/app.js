/* Relay prototype: navigation, interactions and guided tour. Data lives in data.js. */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- toast ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200);
  }

  /* ---------- router ---------- */
  const SCREENS = ['dashboard', 'trends', 'pipeline', 'loops', 'sources'];
  function show(name, keepScroll) {
    if (!SCREENS.includes(name)) name = 'dashboard';
    SCREENS.forEach((s) => { $('#s-' + s).hidden = s !== name; });
    $$('header .nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + name));
    if (!keepScroll) window.scrollTo(0, 0);
  }
  let current = 'dashboard';
  function nav(name) {
    show(name); current = name;
    try { history.replaceState(null, '', '#' + name); } catch (err) { /* preview frames block URL changes */ }
  }
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== current) { current = h; show(h); } });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-demo]');
    if (a) { e.preventDefault(); toast('In the real product this opens the source system (CRM, Jira or the feedback inbox).'); return; }
    const l = e.target.closest('a[href^="#"]');
    if (l && l.id !== 'add-pl') { const h = l.getAttribute('href').slice(1); if (SCREENS.includes(h)) { e.preventDefault(); nav(h); } }
  });

  /* ---------- header: tour button ---------- */
  const hdrRight = $('header > div > div:last-child');
  const tb = document.createElement('button'); tb.id = 'tour-btn'; tb.textContent = 'Take the tour';
  hdrRight.prepend(tb);

  /* ======================================================
     TRENDS
     ====================================================== */
  // evidence
  const ROWS = RELAY.evidence;

  const F = [['support', '11 support tickets'], ['gong', '9 Gong calls'], ['nps', '7 NPS comments'], ['crm', '2 CRM records'], ['all', 'All comments']];
  const LAB = { all: 'all comments · 4 of 29', support: 'support tickets · 2 of 11', gong: 'Gong calls · 2 of 9', nps: 'NPS comments · 2 of 7', crm: 'CRM records · 2 of 2' };
  const evBase = 'font: inherit; font-weight: 600; font-size: 13px; padding: 5px 10px; border-radius: 6px; cursor: pointer; ';
  let ev = null;
  function renderEv() {
    $('#ev-chips').innerHTML = F.map(([k, l]) => `<button data-ev="${k}" aria-pressed="${ev === k}" style="${evBase}${ev === k ? 'background: #3346d3; color: #fff; border: 1px solid #3346d3' : 'background: #fff; color: ' + (k === 'all' ? '#3346d3' : '#2f43b8') + '; border: 1px solid #d6dae5'}">${l}</button>`).join('');
    const box = $('#ev-box'); box.hidden = !ev; box.style.display = ev ? 'flex' : 'none';
    if (!ev) return;
    const rows = ev === 'all' ? [ROWS[0], ROWS[2], ROWS[4], ROWS[6]] : ROWS.filter((r) => r.k === ev);
    $('#ev-rows').innerHTML = rows.map((r) => `<div style="background: #fff; border: 1px solid #e3e6ee; border-radius: 10px; padding: 12px 16px; display: flex; flex-direction: column; gap: 10px"><div style="font-size: 14px; line-height: 1.5">${esc(r.text)}</div><div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><span style="font-size: 13px; color: #5b6478">${esc(r.acc)}</span><span style="font-size: 12px; font-weight: 700; color: #4a5265; border: 1px solid #e3e6ee; padding: 2px 8px; border-radius: 5px; white-space: nowrap">${esc(r.src)}</span></div></div>`).join('');
    $('#ev-lab').textContent = LAB[ev];
  }
  $('#ev-chips').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-ev]'); if (!b) return;
    ev = ev === b.dataset.ev ? null : b.dataset.ev; renderEv();
  });
  renderEv();

  // signal table: status + filter
  const sigRows = $$('#s-trends tbody tr');
  const STATUS_STYLE = {
    'New': 'background: #efe7fb; color: #6b2fb0', 'Resurfaced': 'background: #dff3f1; color: #0f6b62',
    'In pipeline': 'background: #eceef3; color: #4a5265', 'Watchlist': 'background: #fbefd2; color: #7a4a06',
    'Dismissed': 'background: #f4f5f8; color: #8e97ad'
  };
  const statusCell = (tr) => tr.lastElementChild.querySelector('span') || tr.lastElementChild;
  sigRows.forEach((tr, i) => {
    tr.dataset.status = statusCell(tr).textContent.trim();
    if (i === 0) tr.classList.add('sig-on');
    tr.addEventListener('click', () => {
      if (i === 0) { $('#sel-signal').scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      toast('In this demo, Credit limit checks is the worked example. Other signals open the same way in the real product.');
    });
  });
  const selSec = $$('#s-trends section').find((s) => s.textContent.includes('Selected signal'));
  selSec.id = 'sel-signal';
  const selPill = $('.st', selSec);
  function setSignalStatus(st) {
    const tr = sigRows[0]; tr.dataset.status = st;
    const c = statusCell(tr); c.textContent = st; c.setAttribute('style', 'font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 5px; white-space: nowrap; ' + STATUS_STYLE[st]);
    selPill.textContent = st; selPill.setAttribute('style', 'font-size: 13px; padding: 4px 9px; font-weight: 700; border-radius: 5px; ' + STATUS_STYLE[st]);
    applyFilter();
  }
  function applyFilter() {
    const v = $('#sig-filter').value;
    let n = { all: 0, nr: 0, ip: 0, wl: 0 };
    sigRows.forEach((tr) => {
      const s = tr.dataset.status;
      n.all++; if (s === 'New' || s === 'Resurfaced') n.nr++; if (s === 'In pipeline') n.ip++; if (s === 'Watchlist') n.wl++;
      let ok = true;
      if (v.startsWith('New')) ok = s === 'New' || s === 'Resurfaced';
      else if (v.startsWith('In pipeline')) ok = s === 'In pipeline';
      else if (v.startsWith('Watchlist')) ok = s === 'Watchlist';
      tr.hidden = !ok;
    });
    const o = $('#sig-filter').options;
    o[0].text = `All signals (${n.all})`; o[1].text = `New or resurfaced (${n.nr})`; o[2].text = `In pipeline (${n.ip})`; o[3].text = `Watchlist (${n.wl})`;
  }
  $('#sig-filter').addEventListener('change', applyFilter);
  applyFilter();

  $('#to-watch').addEventListener('click', () => { setSignalStatus('Watchlist'); toast('Added to Watchlist. Relay will flag it again if mentions keep rising.'); });
  $('#to-dismiss').addEventListener('click', () => { setSignalStatus('Dismissed'); toast('Dismissed. If mentions grow again, it resurfaces here with this history.'); });
  $('#add-pl').addEventListener('click', (e) => {
    e.preventDefault();
    const idea = ($('input[name="credit-idea"]:checked') || {}).value || 'Remaining credit on the RFQ form';
    addCreditItem(idea);
    setSignalStatus('In pipeline');
    nav('pipeline');
    setTimeout(() => toast(`Added “${idea}” to Backlog with its evidence, ranked by RICE.`), 150);
  });

  /* ======================================================
     PIPELINE
     ====================================================== */
  const JIRA = '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 2 12l10 10 10-10L12 2Zm0 5 5 5-5 5-5-5 5-5Z" fill="#2684ff"></path></svg>';
  const linkBtn = 'display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; color: #2e3650; border: 1px solid #d6dae5; border-radius: 6px; padding: 3px 8px; text-decoration: none; background: #fff';
  const ST = { 'Done': 'background: #e3f5ee; color: #1d6b4a', 'In progress': 'background: #e7ecfd; color: #2f43b8', 'To do': 'background: #eceef3; color: #4a5265' };
  const STAGE = { Backlog: 'background: #eceef3', Discovery: 'background: #efe7fb', 'In progress': 'background: #e1e6fb', Released: 'background: #e3f4e8' };
  let nextKey = 221;
  const ITEMS = RELAY.pipeline;

  let selId = 'portfolio', freshId = null;
  const COLS = ['Backlog', 'Discovery', 'In progress', 'Released'];
  function cardHtml(it) {
    const right = it.stage === 'Backlog' || it.stage === 'Discovery'
      ? `<span style="font-size: 14px; color: #1b2440; white-space: nowrap">RICE <b style="color: #3346d3">${it.rice}</b></span>`
      : `<span style="font-size: 14px; color: #1b2440; white-space: nowrap">${it.stage === 'Released' ? it.date : 'Target ' + it.target}</span>`;
    let extra = '';
    if (it.stage === 'Discovery') extra = `<div style="display: flex; gap: 6px; flex-wrap: wrap"><a href="#" data-demo style="${linkBtn}">${it.prd} ↗</a><a href="#" data-demo style="${linkBtn}">${JIRA}${it.key} ↗</a></div>`;
    else if (it.stage === 'In progress') extra = `<div style="display: flex; gap: 6px; flex-wrap: wrap"><a href="#" data-demo style="${linkBtn}">${JIRA}${it.key} ↗</a></div>`;
    const badge = it.fromTrends ? '<span style="align-self: flex-start; font-size: 11px; font-weight: 700; background: #fde7d8; color: #8a3a0c; padding: 2px 7px; border-radius: 5px">New · from Trends</span>' : '';
    return `<div class="op${it.id === selId ? ' on' : ''}${it.id === freshId ? ' fresh' : ''}" data-id="${it.id}" tabindex="0" role="button" aria-pressed="${it.id === selId}">${badge}<div style="font-weight: 700; font-size: 16px">${esc(it.name)}</div><div style="display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 13px; color: #5b6478"><span style="font-size: 12px; font-weight: 700; padding: 3px 8px; border-radius: 5px; white-space: nowrap; background: #e7ecfd; color: #2f43b8">${it.type}</span>${right}</div>${extra}</div>`;
  }
  function renderCols() {
    $('#pl-cols').innerHTML = COLS.map((c) => {
      let its = ITEMS.filter((i) => i.stage === c);
      if (c === 'Backlog' || c === 'Discovery') its = its.slice().sort((a, b) => b.rice - a.rice);
      return `<div style="background: #eceef4; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 12px"><div style="font-weight: 700; font-size: 16px">${c} <span style="color: #3346d3; font-size: 13px; background: #e1e6fb; padding: 2px 7px; border-radius: 6px; margin-left: 4px">${its.length}</span></div>${its.map(cardHtml).join('')}</div>`;
    }).join('');
  }
  function renderDetail() {
    const it = ITEMS.find((i) => i.id === selId);
    const kids = it.kids || [];
    const done = kids.filter((k) => k[3] === 'Done').length;
    const epic = it.key ? `<div style="background: #f4f5f8; border-radius: 10px; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px">
<div style="font-size: 12px; font-weight: 700; color: #5b6478; text-transform: uppercase; letter-spacing: 0.6px">Jira epic</div>
<div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap"><a href="#" data-demo style="${linkBtn}; font-size: 13px; padding: 4px 10px">${JIRA}${it.key} ↗</a><span style="font-weight: 600">${esc(it.name)}</span><span style="margin-left: auto; display: flex; align-items: center; gap: 10px; font-size: 13px; color: #5b6478"><span style="width: 120px; height: 6px; border-radius: 3px; background: #dfe3ec; display: inline-block"><span style="display: block; height: 6px; border-radius: 3px; background: #3346d3; width: ${kids.length ? Math.round(done / kids.length * 100) : 0}%"></span></span>${done} of ${kids.length} done</span></div>
<div>${kids.map((k) => `<div style="display: grid; grid-template-columns: 80px minmax(0, 1fr) 140px 96px; gap: 14px; align-items: center; padding: 10px 0; border-top: 1px solid #e3e6ee; font-size: 14px"><span style="color: #5b6478; font-weight: 600">${k[0]}</span><span>${esc(k[1])}</span><span style="color: #5b6478">${esc(k[2])}</span><span><span style="font-size: 12px; font-weight: 700; ${ST[k[3]]}; padding: 3px 8px; border-radius: 5px; white-space: nowrap">${k[3]}</span></span></div>`).join('')}</div>
</div>` : `<div style="background: #f4f5f8; border-radius: 10px; padding: 16px 20px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between"><span style="font-size: 14px; color: #2e3650">Not started. Starting discovery drafts a PRD from the evidence and opens a Jira epic.</span><button class="btnp" data-prd="${it.id}" style="font-size: 14px; padding: 10px 16px">Start discovery</button></div>`;
    const evid = it.fromTrends || it.id === 'portfolio' ? '<a href="#trends" style="font-weight: 600; text-decoration: none">View evidence →</a>' : `<span>${esc(it.signal || 'Linked to customer signals')}</span>`;
    $('#pl-detail').innerHTML = `<div style="display: flex; flex-wrap: wrap; gap: 20px; justify-content: space-between; align-items: flex-start">
<div><div style="font-size: 12px; font-weight: 700; color: #5b6478; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px">Selected item</div>
<h2 style="margin: 0; font-size: 26px; letter-spacing: -0.5px">${esc(it.name)}</h2>
<div style="font-size: 14px; color: #5b6478; margin-top: 6px">${evid}</div></div>
<div style="display: flex; gap: 20px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #5b6478; align-items: flex-start">Owner<span style="font-size: 14px; font-weight: 600; color: #1b2440; padding: 8px 0">${esc(it.owner)}</span></div><div style="display: flex; flex-direction: column; gap: 6px; font-size: 13px; color: #5b6478; align-items: flex-start">Stage<span style="display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: #1b2440; ${STAGE[it.stage]}; padding: 8px 12px; border-radius: 8px">${it.stage}<span style="font-size: 12px; font-weight: 500; color: #5b6478">· ${it.key ? 'synced from Jira' : 'not in Jira yet'}</span></span></div></div>
</div>
<div style="border-left: 4px solid #3346d3; background: #f6f7fe; border-radius: 0 10px 10px 0; padding: 16px 20px">
<div style="font-size: 12px; font-weight: 700; color: #2f43b8; text-transform: uppercase; letter-spacing: 0.6px">Hypothesis</div>
<div style="font-size: 19px; font-weight: 700; line-height: 1.45; margin-top: 6px">${esc(it.hyp)}</div>
<div style="font-size: 14px; color: #5b6478; margin-top: 6px">Success: ${esc(it.success)}</div>
</div>
<div><div style="font-weight: 700; font-size: 15px; margin-bottom: 8px">What we’re building</div>
<div style="border: 1px solid #e3e6ee; background: #fff; border-radius: 10px; padding: 14px 18px; display: flex; flex-direction: column; gap: 4px; max-width: 640px"><span style="font-weight: 600"><span style="background: #dfe5fb; color: #2f43b8; font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 4px; margin-right: 6px">AI</span>${esc(it.build[0])}</span><span style="font-size: 14px; color: #5b6478">${esc(it.build[1])}</span></div></div>
${epic}`;
  }
  function selectItem(id) {
    const it = ITEMS.find((i) => i.id === id); if (!it) return;
    if (it.stage === 'Released') {
      const row = $(`#s-pipeline tr[data-ship="${it.name}"]`);
      if (row) { $$('#s-pipeline tr.hl').forEach((r) => r.classList.remove('hl')); row.classList.add('hl'); row.scrollIntoView({ behavior: 'smooth', block: 'center' }); toast('Released items are measured in Shipped this quarter.'); }
      return;
    }
    selId = id; renderCols(); renderDetail();
  }
  function createPrd(id) {
    const it = ITEMS.find((i) => i.id === id);
    it.stage = 'Discovery'; it.key = 'PROJ-' + nextKey; it.prd = 'PRD (draft)';
    it.kids = [['PROJ-' + (nextKey + 1), 'PRD: ' + it.build[0].toLowerCase(), 'Jordan Ellis', 'In progress'], ['PROJ-' + (nextKey + 2), 'Validate with 5 customers', 'Jordan Ellis', 'To do']];
    nextKey += 3; selId = id; freshId = id; renderCols(); renderDetail(); freshId = null;
    toast(`Discovery started: PRD drafted and Jira epic ${it.key} created.`);
  }
  $('#pl-cols').addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    const p = e.target.closest('[data-prd]'); if (p) { createPrd(p.dataset.prd); return; }
    const c = e.target.closest('.op'); if (c) selectItem(c.dataset.id);
  });
  $('#pl-cols').addEventListener('keydown', (e) => { const c = e.target.closest('.op'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectItem(c.dataset.id); } });
  $('#pl-detail').addEventListener('click', (e) => { const p = e.target.closest('[data-prd]'); if (p) createPrd(p.dataset.prd); });
  function addCreditItem(idea) {
    let it = ITEMS.find((i) => i.id === 'credit');
    const desc = idea === 'Credit limit warning' ? 'Warn when an RFQ would exceed the limit.' : 'Show available credit before the RFQ is sent.';
    if (!it) {
      it = { id: 'credit', type: 'Feature gap', stage: 'Backlog', name: 'Credit limit checks', owner: 'Product', rice: 33, fromTrends: true, signal: 'Credit limit checks · 29 mentions', hyp: 'Traders only find out they’ve hit a credit limit after sending an RFQ, so they re-send while prices move.', success: 'RFQs blocked by credit limits fall by half' };
      ITEMS.unshift(it);
    }
    it.build = [idea, desc];
    selId = 'credit'; freshId = 'credit'; renderCols(); renderDetail(); freshId = null;
  }
  renderCols(); renderDetail();

  /* ======================================================
     FEEDBACK LOOPS
     ====================================================== */
  const TAG = { 'Close the loop': 'c1', 'Discovery call': 'c5', 'Test an idea': 'c2', 'Tell us more': 'c3' };
  const PEOPLE = RELAY.followUps;

  const draftIdx = {};
  let lpSel = 'lena';
  let cnt = { draft: 28, cont: 52, closed: 22, wait: 43 };
  const NOTE = { green: ['#eaf6f0', '#1d6b4a'], amber: ['#fdf4e0', '#7a4a06'], blue: ['#eef1fc', '#2f43b8'] };
  const STATUS_PILL = { 'Draft ready': 'background: #fbefd2; color: #7a4a06', 'Call booked': 'background: #e7ecfd; color: #2f43b8', 'New': 'background: #eceef3; color: #4a5265', 'Call by 23 Dec': 'background: #fcefec; color: #a3321f', 'Loop closed': 'background: #e3f5ee; color: #1d6b4a', 'Contacted': 'background: #e7ecfd; color: #2f43b8' };
  function renderList() {
    const ty = $('#lp-type').value, q = $('#lp-q').value.trim().toLowerCase();
    const list = PEOPLE.filter((p) => (!ty || p.type === ty) && (!q || (p.name + p.co + p.topic + p.quote).toLowerCase().includes(q)));
    $('#lp-list').innerHTML = list.length ? list.map((p) => `<button class="li${p.id === lpSel ? ' on' : ''}" data-p="${p.id}"><span class="tag ${TAG[p.type]}">${p.type}</span><b>${esc(p.name)} · ${esc(p.co)}</b><span class="k">NPS ${p.nps} · ${esc(p.topic)} · ${esc(p.status)}</span></button>`).join('') : '<div style="padding: 18px; color: #5b6478; font-size: 14px">No one matches.</div>';
    $('#lp-count').textContent = cnt.wait;
  }
  function renderPerson() {
    const p = PEOPLE.find((x) => x.id === lpSel); const n = NOTE[p.note[2]];
    const done = p.status === 'Loop closed' || p.status === 'Contacted';
    let action;
    if (p.call) {
      action = `<div style="background: #f6f7fe; border: 1px solid #e3e6ee; border-radius: 12px; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px"><div style="font-size: 14px; color: #5b6478"><span style="background: #dfe5fb; color: #2f43b8; font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 4px; margin-right: 6px">AI</span>Call brief · detractor with a renewal in 41 days</div><ol style="margin: 0; padding-left: 20px; font-size: 15px; line-height: 1.7">${p.call.map((c) => `<li>${esc(c)}</li>`).join('')}</ol><div style="display: flex; gap: 10px"><button class="btnp" data-act="send" ${done ? 'disabled' : ''}>${done ? 'Call logged ✓' : 'Log call'}</button><button class="btns" data-demo-btn>Schedule in calendar</button></div></div>`;
    } else {
      const d = p.drafts[draftIdx[p.id] || 0];
      const sendLabel = p.type === 'Close the loop' ? 'Send & close loop' : 'Send';
      action = `<div style="background: #f6f7fe; border: 1px solid #e3e6ee; border-radius: 12px; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px"><div style="display: flex; justify-content: space-between; align-items: center"><span style="font-size: 14px; color: #5b6478"><span style="background: #dfe5fb; color: #2f43b8; font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 4px; margin-right: 6px">AI</span>Email draft to ${esc(p.email)}</span><span style="font-size: 13px; color: #5b6478">Simulation only</span></div><div contenteditable="${!done}" aria-label="Email draft" style="background: #fff; border: 1px solid #d6dae5; border-radius: 8px; padding: 14px 16px; font-size: 15px; line-height: 1.6; outline-color: #3346d3">${d.map((x) => `<p style="margin: 0 0 10px">${esc(x)}</p>`).join('')}<p style="margin: 0">Best,<br>Jordan</p></div><div style="display: flex; gap: 10px"><button class="btnp" data-act="send" ${done ? 'disabled' : ''}>${done ? 'Sent ✓' : sendLabel}</button><button class="btns" data-act="regen" ${done ? 'disabled' : ''}>Regenerate</button></div></div>`;
    }
    const a = p.acc;
    $('#lp-detail').innerHTML = `<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px"><div style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start"><span class="tag ${TAG[p.type]}" style="font-size: 13px; padding: 4px 10px">${p.type}</span><h2 style="margin: 0; font-size: 26px; letter-spacing: -0.5px">${esc(p.name)}</h2><div style="font-size: 15px; color: #5b6478">${esc(p.role)}, ${esc(p.co)} · NPS ${p.nps} · <a href="#trends" style="font-weight: 600; text-decoration: none">${esc(p.topic)} ↗</a></div></div><span style="${STATUS_PILL[p.status]}; font-weight: 700; font-size: 13px; padding: 5px 10px; border-radius: 6px; white-space: nowrap">${esc(p.status)}</span></div>
<div style="background: #f4f5f8; border-radius: 8px; padding: 14px 18px; font-size: 15px">“${esc(p.quote)}”</div>
<div style="background: ${n[0]}; border-radius: 10px; padding: 14px 18px; font-size: 15px"><b style="color: ${n[1]}">${esc(p.note[0])}:</b> ${esc(p.note[1])}</div>
<div><div style="display: flex; justify-content: space-between; align-items: baseline"><b style="font-size: 17px">Account &amp; usage</b><a href="#" data-demo style="font-size: 14px; font-weight: 600; text-decoration: none">Open in CRM ↗</a></div>
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 20px; margin-top: 12px"><div><div class="k">Segment</div><div style="font-weight: 600">${a[0]}</div></div><div><div class="k">Region</div><div style="font-weight: 600">${a[1]}</div></div><div><div class="k">ARR</div><div style="font-weight: 600">${a[2]}</div></div><div><div class="k">Uses the platform</div><div style="font-weight: 600">${a[3]} <span style="color: #5b6478; font-weight: 500; font-size: 13px">· ${a[4]}</span></div></div></div></div>
${action}`;
  }
  $('#lp-list').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; lpSel = b.dataset.p; renderList(); renderPerson(); });
  $('#lp-type').addEventListener('change', renderList);
  $('#lp-q').addEventListener('input', renderList);
  $('#lp-detail').addEventListener('click', (e) => {
    if (e.target.closest('[data-demo-btn]')) { toast('In the real product this opens your calendar.'); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const p = PEOPLE.find((x) => x.id === lpSel);
    if (b.dataset.act === 'regen') { draftIdx[p.id] = ((draftIdx[p.id] || 0) + 1) % p.drafts.length; renderPerson(); toast('New draft generated.'); return; }
    const wasDraft = p.status === 'Draft ready';
    if (p.type === 'Close the loop') { p.status = 'Loop closed'; cnt.closed++; toast(`Sent to ${p.name}. Loop closed and logged on the account in CRM.`); }
    else { p.status = 'Contacted'; cnt.cont++; toast(`Sent to ${p.name}. Their reply will be added to the ${p.topic} evidence.`); }
    if (wasDraft) cnt.draft--;
    cnt.wait--;
    $('#f-draft').textContent = cnt.draft; $('#f-cont').textContent = cnt.cont; $('#f-closed').textContent = cnt.closed;
    renderList(); renderPerson();
  });
  renderList(); renderPerson();

  /* ======================================================
     GUIDED TOUR
     ====================================================== */
  const sectionWith = (scr, text) => $$('#s-' + scr + ' section, #s-' + scr + ' .card').find((el) => el.textContent.includes(text));
  const STEPS = [
    ['dashboard', () => $('#s-dashboard main > div:nth-of-type(2)'), 'Start with the health check', 'NPS, active accounts and follow-up rate, plus ARR at risk: the revenue of accounts hit by the top open problems.'],
    ['trends', () => sectionWith('trends', 'Customer & product signals'), 'Signals from feedback and usage', 'Each row joins what customers say (CRM, Gong, NPS, support) with what they do (product usage).'],
    ['trends', () => $('#sel-signal'), 'From signal to decision', 'Credit limit checks was dismissed in August and has resurfaced. Click an evidence chip, choose an action, then Add to pipeline.'],
    ['pipeline', () => $('#pl-cols'), 'The feedback pipeline', 'Stages sync from Jira. Click any card to see its hypothesis and epic. Open a Backlog item and click Start discovery.'],
    ['pipeline', () => sectionWith('pipeline', 'Shipped this quarter'), 'Did it work?', 'Every release is measured against the goal set when it entered the pipeline. One missed, and that is shown too.'],
    ['loops', () => $('#lp-detail'), 'Close the loop', 'PM follow-ups: tell customers when their issue ships, or reach detractors to learn what would change things for them. Try Sofia: a liquidity problem seen through a product lens.'],
    ['sources', () => sectionWith('sources', 'Can you trust the AI'), 'Where the data comes from', 'Six sources, account matching, and how the AI’s topic tags are checked against a PM’s.']
  ];
  let step = -1, hl = null;
  function go(i) {
    if (hl) hl.classList.remove('tour-hl');
    step = i; const s = STEPS[i];
    if (current !== s[0]) { show(s[0], true); current = s[0]; try { history.replaceState(null, '', '#' + s[0]); } catch (err) {} }
    hl = s[1](); if (hl) { hl.classList.add('tour-hl'); hl.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    $('#tour').hidden = false;
    $('#tour-n').textContent = `Step ${i + 1} of ${STEPS.length}`;
    $('#tour-h').textContent = s[2]; $('#tour-t').textContent = s[3];
    $('#tour-back').disabled = i === 0;
    $('#tour-next').textContent = i === STEPS.length - 1 ? 'Finish' : 'Next';
  }
  function endTour() { if (hl) hl.classList.remove('tour-hl'); hl = null; $('#tour').hidden = true; step = -1; }
  $('#tour-next').addEventListener('click', () => (step === STEPS.length - 1 ? endTour() : go(step + 1)));
  $('#tour-back').addEventListener('click', () => step > 0 && go(step - 1));
  $('#tour-x').addEventListener('click', endTour);
  tb.addEventListener('click', () => go(0));

  let start = '';
  try { start = location.hash.slice(1); } catch (err) {}
  current = SCREENS.includes(start) ? start : 'dashboard';
  show(current);
  if (!start) setTimeout(() => go(0), 600);
})();
