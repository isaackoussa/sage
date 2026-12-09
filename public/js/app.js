{
let D = window.SAGE;
const KEY = "academie-sage100-v1";
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nf = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const fmt = n => nf.format(n || 0);
const num = v => { const x = parseFloat(String(v || "").replace(/[\s  ]/g, "").replace(",", ".")); return isFinite(x) ? Math.round(x * 100) / 100 : 0; };
const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const SHORT_N = ["Bases", "Structure", "Saisie", "Traitem.", "États", "Clôture", "Gestion", "Paie", "Immos", "Expert"];
const SHORT = ["Prise en main", "Structure", "Saisie", "Traitements", "États", "Clôture", "Gestion co.", "Paie", "Immos, tréso", "Expert"];

/* ---------- Données dérivées ---------- */
const LESSONS = [];
function rebuild() { LESSONS.length = 0; D.modules.forEach((m, mi) => m.lecons.forEach(l => LESSONS.push(Object.assign(l, { mod: m, mi })))); }
rebuild();
const byId = id => LESSONS.find(l => l.id === id);
const exById = id => D.exercices.find(e => e.id === id);

/* ---------- Accès (vérifié côté serveur) ---------- */
const acc = { actif: false, info: null };
async function api(path, method = "GET", body) {
  const opt = { method, credentials: "same-origin", headers: { accept: "application/json" } };
  if (body !== undefined) { opt.headers["content-type"] = "application/json"; opt.body = JSON.stringify(body); }
  const r = await fetch(path, opt);
  let data = null;
  try { data = await r.json(); } catch (e) {}
  return { ok: r.ok, status: r.status, data: data || {} };
}
async function loadAccess() {
  try {
    const s = await api("/api/session");
    if (!s.ok || !s.data.actif) {
      acc.actif = false; acc.info = null;
      // Session expirée ou révoquée : la progression locale appartenait au compte (elle reste sur le serveur).
      if (s.ok && st.compte) wipeLocal();
      return;
    }
    const c = await api("/api/contenu");
    if (!c.ok || !c.data.modules) { acc.actif = false; return; }
    acc.actif = true; acc.info = s.data; st.compte = true;
    D = c.data; rebuild();
    const p = await api("/api/progress");
    if (p.ok) {
      const r = p.data;
      for (const k of ["done", "ex"]) st[k] = Object.assign({}, r[k] || {}, st[k]);
      for (const [k, v] of Object.entries(r.best || {})) st.best[k] = Math.max(st.best[k] || 0, v);
      st.last = st.last || r.last || null;
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
      syncNow();
    }
  } catch (e) { acc.actif = false; }
}
let syncT = null;
/* Ordinateur partagé (cybercafé, salle de cours) : rien de l'abonné ne reste dans le navigateur après la
   déconnexion, et sa progression ne peut pas se mélanger au compte de l'utilisateur suivant. */
function wipeLocal() {
  clearTimeout(syncT);
  st = { done: {}, ex: {}, best: {}, last: null };
  try { localStorage.removeItem(KEY); } catch (e) {}
}
function syncNow() { if (acc.actif) api("/api/progress", "PUT", st).catch(() => {}); }
function syncSoon() { if (!acc.actif) return; clearTimeout(syncT); syncT = setTimeout(syncNow, 1500); }
const LOCKED = x => !!(x && x.lock);
function unlockForm() {
  return `<form class="unlock" id="unlockf" autocomplete="off">
    <label for="code">Code d'accès</label>
    <div class="row"><input id="code" name="code" spellcheck="false" autocapitalize="characters" placeholder="SAGE-XXXX-XXXX-XXXX-XXXX" maxlength="40" required><button class="pri" type="submit">Débloquer</button></div>
    <p id="unlockmsg" role="status" class="mute"></p>
  </form>`;
}
function bindUnlock() {
  const f = $("#unlockf"); if (!f) return;
  f.onsubmit = async e => {
    e.preventDefault();
    const btn = f.querySelector("button"), msg = $("#unlockmsg");
    btn.disabled = true; msg.textContent = "Vérification…";
    let r;
    try { r = await api("/api/unlock", "POST", { code: $("#code").value }); }
    catch (err) { r = { ok: false, status: 0, data: {} }; }
    btn.disabled = false;
    if (!r.ok) {
      msg.textContent = r.status === 429 ? (r.data.erreur || "Trop d'essais. Patientez avant de réessayer.") : r.status === 0 ? "Serveur injoignable. Vérifiez votre connexion." : (r.data.erreur || "Code refusé.");
      return;
    }
    msg.textContent = "Accès débloqué.";
    await loadAccess(); renderLevel(); route();
  };
}

/* ---------- État persistant ---------- */
let st = { done: {}, ex: {}, best: {}, last: null };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} renderLevel(); syncSoon(); };
const load = () => { try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s) st = Object.assign(st, s); } catch (e) {} };

const modPct = m => Math.round(100 * m.lecons.filter(l => st.done[l.id]).length / m.lecons.length);
function score() {
  const l = LESSONS.filter(x => st.done[x.id]).length / LESSONS.length;
  const e = D.exercices.filter(x => st.ex[x.id]).length / D.exercices.length;
  const q = (st.best.exam || 0) / 100;
  return Math.round(100 * (l * .6 + e * .25 + q * .15));
}
const LEVELS = [["Débutant", 0, "Découvre l'interface"], ["Utilisateur", 25, "Saisit et contrôle seul"], ["Confirmé", 55, "Clôture et paramètre"], ["Expert", 85, "Diagnostique et forme"]];
const level = s => LEVELS.filter(x => s >= x[1]).pop();
function renderLevel() { const s = score(); $("#lvl").innerHTML = `Niveau <b>${level(s)[0]}</b> <span class="mute">${s} %</span>`; }

/* ---------- Routage ---------- */
const app = $("#app");
/* Largeurs des barres : posées via le CSSOM (data-w) car la CSP interdit les attributs style="" en ligne. */
const paintW = root => root.querySelectorAll("[data-w]").forEach(e => { e.style.width = Math.max(0, Math.min(100, +e.dataset.w || 0)) + "%"; });
new MutationObserver(() => paintW(app)).observe(app, { childList: true, subtree: true });
let view = "";
function route() {
  const h = (location.hash || "#parcours").slice(1);
  let v = h;
  if (h.startsWith("lecon-") && byId(h.slice(6))) { v = "parcours"; lesson(h.slice(6)); }
  else if (h === "saisie") sim();
  else if (h === "quiz") quiz();
  else if (h === "glossaire") glossary();
  else if (h === "progression") progress();
  else if (h === "acces") access();
  else { v = "parcours"; home(); }
  view = v;
  document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.v === v));
  window.scrollTo(0, 0);
}

/* ---------- Parcours ---------- */
function nextLesson() { return LESSONS.find(l => !st.done[l.id]) || LESSONS[LESSONS.length - 1]; }
function home() {
  const nx = nextLesson(), total = LESSONS.filter(l => st.done[l.id]).length;
  app.innerHTML = `
<section class="band"><div class="wrap">
  <div class="hero">
    <div><h1>Devenez expert Sage 100</h1>
    <p>Dix modules, du premier écran à la clôture d'exercice : chaque leçon donne le chemin exact dans les menus, les écritures types, une astuce de terrain et une question de contrôle. Entraînez-vous ensuite dans le simulateur de saisie et validez votre niveau à l'examen blanc.</p></div>
    <div class="resume">
      <h3>${total ? "Reprendre" : "Commencer"} : ${esc(nx.t)}</h3>
      <p class="mute">Module ${nx.mi + 1} · ${esc(nx.mod.t)} · ${total} leçon${total > 1 ? "s" : ""} terminée${total > 1 ? "s" : ""} sur ${LESSONS.length}</p>
      <div class="row"><a class="btn pri" href="#lecon-${nx.id}">Ouvrir la leçon</a><a class="btn" href="#saisie">Simulateur</a></div>
    </div>
  </div>
  <div class="route"><div class="fig" id="routefig"><svg id="routesvg" role="img" aria-label="Avancement par module"></svg></div></div>
  <div class="mods">${D.modules.map((m, i) => `
    <article class="mod">
      <span class="tag">Module ${i + 1} · ${m.niv}</span>
      <h3>${esc(m.t)}</h3>
      <p class="u1 mute">${esc(m.d)}</p>
      <div class="meter" aria-label="${modPct(m)} % terminé"><i data-w="${modPct(m)}"></i></div>
      <ul>${m.lecons.map(l => `<li><span class="dot${st.done[l.id] ? " f" : ""}"></span><a href="#lecon-${l.id}">${esc(l.t)}</a>${LOCKED(l) ? ' <span class="lk" title="Réservé aux abonnés">abonnés</span>' : ""}</li>`).join("")}</ul>
    </article>`).join("")}
  </div>
</div></section>`;
  drawRoute();
}
let routeObs = null;
function drawRoute() {
  const s = $("#routesvg"), box = $("#routefig");
  if (!s) return;
  const draw = () => {
    const W = s.clientWidth;
    if (W < 200) return;
    const cols = W < 560 ? 5 : 10, rows = 10 / cols, rowH = 120;
    box.style.minHeight = rows * rowH + "px";
    const H = rows * rowH, pad = cols === 5 ? 30 : 56, step = (W - 2 * pad) / (cols - 1), r = Math.min(20, step / 3.2);
    const cur = D.modules.findIndex(m => modPct(m) < 100);
    let out = "";
    for (let row = 0; row < rows; row++) {
      const y = row * rowH + 36;
      out += `<line x1="${pad}" y1="${y}" x2="${W - pad}" y2="${y}" stroke="var(--ink)" stroke-width="3"/>`;
    }
    D.modules.forEach((m, i) => {
      const row = Math.floor(i / cols), col = i % cols;
      const x = pad + col * step, y = row * rowH + 36, p = modPct(m) / 100;
      out += `<a href="#lecon-${m.lecons[0].id}" aria-label="${esc(m.t)}">
        <clipPath id="cp${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>
        ${i === cur ? `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="var(--accent)"/>` : ""}
        <circle cx="${x}" cy="${y}" r="${r}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2.5"/>
        <rect x="${x - r}" y="${y + r - 2 * r * p}" width="${2 * r}" height="${2 * r * p}" fill="var(--ink)" clip-path="url(#cp${i})"/>
        <text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="${p > .55 ? "var(--bg)" : "var(--ink)"}" class="u2">${i + 1}</text>
        <text x="${x}" y="${y + r + 24}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${esc((cols === 5 ? SHORT_N : SHORT)[i])}</text>
        <text x="${x}" y="${y + r + 42}" text-anchor="middle" font-size="13" fill="var(--mute)">${Math.round(p * 100)} %</text></a>`;
    });
    s.innerHTML = out;
  };
  if (routeObs) routeObs.disconnect();
  routeObs = new ResizeObserver(draw);
  routeObs.observe(s);
}

/* ---------- Leçon ---------- */
function lesson(id) {
  const l = byId(id), m = l.mod, idx = LESSONS.indexOf(l);
  const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
  st.last = id; save();
  if (LOCKED(l)) return lockedLesson(l, prev, next);
  const ex = l.ex && exById(l.ex);
  app.innerHTML = `
<section class="band"><div class="wrap lesson">
  <aside class="side" id="side">
    <a href="#parcours" class="mute">← Tous les modules</a>
    <h3 class="u3">Module ${l.mi + 1} · ${esc(m.t)}</h3>
    <button class="u4 toggle" id="sidebtn" aria-expanded="false">Leçons du module</button>
    <ol>${m.lecons.map(x => `<li><a href="#lecon-${x.id}" class="${x.id === id ? "on" : ""}"><span class="dot${st.done[x.id] ? " f" : ""}"></span>${esc(x.t)}</a></li>`).join("")}</ol>
  </aside>
  <article class="read">
    <span class="mute">${m.niv} · leçon ${m.lecons.indexOf(l) + 1} sur ${m.lecons.length}</span>
    <h1 class="u5">${esc(l.t)}</h1>
    <p class="lead">${esc(l.lead)}</p>
    <div class="path" aria-label="Chemin dans Sage">${l.path.map(p => `<span>${esc(p)}</span>`).join("")}</div>
    <div class="content">${l.html}</div>
    <div class="tip"><b>Astuce d'expert</b>${esc(l.tip)}</div>
    <div class="keep"><b>À retenir</b><ul>${l.keep.map(k => `<li>${esc(k)}</li>`).join("")}</ul></div>
    <div class="check" id="chk">
      <b>Question de contrôle</b>
      <p class="u6">${esc(l.chk.q)}</p>
      <div class="opts">${l.chk.o.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>
      <div id="chkfb"></div>
    </div>
    ${ex ? `<p><a class="btn" href="#saisie" id="goex">S'entraîner : ${esc(ex.t)} →</a></p>` : ""}
    <div class="nav2">
      ${prev ? `<a class="btn" href="#lecon-${prev.id}">← ${esc(prev.t)}</a>` : "<span></span>"}
      <button class="pri" id="donebtn">${st.done[id] ? "Leçon terminée ✓ · suivante" : "Terminer la leçon"}${next ? " →" : ""}</button>
    </div>
  </article>
</div></section>`;
  $("#sidebtn").onclick = e => { const o = $("#side").classList.toggle("open"); e.target.setAttribute("aria-expanded", o); };
  $("#chk").addEventListener("click", e => {
    const b = e.target.closest(".opt"); if (!b || $("#chk").dataset.ok) return;
    const i = +b.dataset.i, good = i === l.chk.a;
    b.classList.add(good ? "good" : "wrong");
    if (good) { $("#chk").dataset.ok = 1; document.querySelectorAll("#chk .opt").forEach(x => x.disabled = x !== b); }
    $("#chkfb").innerHTML = `<div class="fb ${good ? "good" : "wrong"}"><b>${good ? "Exact." : "Pas tout à fait, réessayez."}</b> ${good ? esc(l.chk.e) : ""}</div>`;
  });
  if (ex) $("#goex").onclick = () => { simState.id = ex.id; simReset(); };
  $("#donebtn").onclick = () => { st.done[id] = true; save(); location.hash = next ? "lecon-" + next.id : "progression"; };
}

function lockedLesson(l, prev, next) {
  app.innerHTML = `
<section class="band"><div class="wrap">
  <a href="#parcours" class="mute">← Tous les modules</a>
  <div class="lockbox">
    <span class="mute">Module ${l.mi + 1} · ${esc(l.mod.t)}</span>
    <h1 class="u5">${esc(l.t)}</h1>
    <p>Cette leçon est réservée aux abonnés. Le module 1 et trois exercices du simulateur sont gratuits ; un code d'accès débloque les ${LESSONS.length} leçons, les ${D.exercices.length} exercices et l'examen blanc complet.</p>
    ${unlockForm()}
    <p class="mute">Pas encore de code ? Le paiement en ligne arrive bientôt ; en attendant, demandez un code à l'administrateur.</p>
  </div>
  <div class="nav2">
    ${prev ? `<a class="btn" href="#lecon-${prev.id}">← ${esc(prev.t)}</a>` : "<span></span>"}
    ${next ? `<a class="btn" href="#lecon-${next.id}">${esc(next.t)} →</a>` : ""}
  </div>
</div></section>`;
  bindUnlock();
}

/* ---------- Simulateur ---------- */
const simState = { id: (D.exercices.find(e => !e.lock) || D.exercices[0]).id, rows: [], shown: false };
function blankRow(ex) { return { j: ex.date.slice(0, 2), c: "", t: "", l: ex.t, d: "", cr: "" }; }
function simReset() { const ex = exById(simState.id); simState.rows = LOCKED(ex) ? [] : ex.l.map(() => blankRow(ex)); simState.shown = false; simState.res = null; }
const strip0 = v => v.replace(/0+$/, "");
function acctLabel(v) {
  if (!v) return "";
  if (D.comptes[v]) return D.comptes[v];
  const s = strip0(v); let best = "", bl = 0;
  for (const k in D.comptes) { const ks = strip0(k); if ((s.startsWith(ks) || ks.startsWith(s)) && Math.min(ks.length, s.length) > bl && s.length >= 3) { best = D.comptes[k]; bl = Math.min(ks.length, s.length); } }
  return best ? best + " (approx.)" : "Compte hors plan simplifié";
}
function sim() {
  if (!exById(simState.id)) simState.id = D.exercices[0].id;
  if (!simState.rows.length) simReset();
  const ex = exById(simState.id);
  app.innerHTML = `
<section class="band"><div class="wrap">
  <div class="simhead">
    <div><h1>Simulateur de saisie</h1>
    <p>Saisissez l'écriture comme dans <b>Traitement › Saisie des journaux</b>. Les comptes se complètent à 6 chiffres à la sortie du champ, comme dans Sage. Pensez au compte tiers sur les lignes 401, 481 et 411.</p></div>
    <p class="mute">${D.exercices.filter(e => st.ex[e.id]).length} exercice(s) réussi(s) sur ${D.exercices.length}</p>
  </div>
  <div class="exlist" role="list">${D.exercices.map(e => `<button role="listitem" data-id="${e.id}" class="${e.id === ex.id ? "on " : ""}${st.ex[e.id] ? "done" : ""}">${esc(e.t)}${LOCKED(e) ? " · abonnés" : ""} </button>`).join("")}</div>
  ${LOCKED(ex) ? `<div class="lockbox"><h2>${esc(ex.t)}</h2><p>Cet exercice est réservé aux abonnés. Trois exercices sont gratuits ; un code d'accès débloque les ${D.exercices.length}.</p>${unlockForm()}</div>` : `
  <div class="brief">
    <div class="meta"><span>Journal ${ex.j}</span><span>Date ${ex.date}</span><span>Niveau ${ex.niv}</span></div>
    <p>${esc(ex.e)}</p>
  </div>
  <div class="win">
    <div class="winbar"><span>Saisie des journaux · ${ex.j} · ${ex.date.slice(3) === "12" ? "Décembre" : "Mars"}</span><span>Exercice en cours</span></div>
    <div class="menus" aria-hidden="true"><span>Fichier</span><span>Édition</span><span>Structure</span><span>Traitement</span><span>État</span><span>Fenêtre</span><span>?</span></div>
    <div class="scroll"><table class="grid" id="grid">
      <thead><tr><th class="u7">Jour</th><th class="u8">Compte général</th><th class="u9">Compte tiers</th><th>Libellé</th><th class="u9 n">Débit</th><th class="u9 n">Crédit</th><th class="u10"></th></tr></thead>
      <tbody id="rows"></tbody>
    </table></div>
    <div class="totals" id="totals"></div>
  </div>
  <div class="simbar">
    <button id="addrow">+ Ajouter une ligne</button>
    <button class="pri" id="validate">Valider l'écriture</button>
    <button id="hint">Indice</button>
    <button id="solution">Voir la solution</button>
    <button id="clear">Effacer</button>
  </div>
  <div id="simres"></div>
  <datalist id="dlc">${Object.entries(D.comptes).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</datalist>
  <datalist id="dlt">${Object.entries(D.tiers).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</datalist>`}
</div></section>`;
  $(".exlist").onclick = e => { const b = e.target.closest("button"); if (!b) return; simState.id = b.dataset.id; simReset(); sim(); };
  if (LOCKED(ex)) { bindUnlock(); return; }
  renderTotals(); if (simState.res) showRes(simState.res);
  $("#addrow").onclick = () => { simState.rows.push(blankRow(ex)); renderRows(); focusRow(simState.rows.length - 1); };
  $("#clear").onclick = () => { simReset(); sim(); };
  $("#validate").onclick = validate;
  $("#hint").onclick = () => showRes({ k: "hint", h: `<b>Indice.</b> Il faut ${ex.l.length} lignes, sur les comptes : ${ex.l.map(x => `<code>${x.c[0].padEnd(6, "0")}</code> ${esc(acctLabel(x.c[0].padEnd(6, "0")))}`).join(", ")}. À vous de trouver le sens et les montants.` });
  $("#solution").onclick = () => {
    simState.rows = ex.l.map(x => ({ j: ex.date.slice(0, 2), c: x.c[0].padEnd(6, "0"), t: x.t || "", l: ex.t, d: x.s === "D" ? fmt(x.m) : "", cr: x.s === "C" ? fmt(x.m) : "" }));
    simState.shown = true; renderRows(); renderTotals();
    showRes({ k: "hint", h: `<b>Solution.</b> ${esc(ex.x)} <span class="mute">Effacez et refaites-la de mémoire pour valider l'exercice.</span>` });
  };
  const tb = $("#rows");
  tb.addEventListener("input", e => {
    const i = +e.target.closest("tr").dataset.i, f = e.target.dataset.f;
    simState.rows[i][f] = e.target.value;
    if (f === "c") e.target.parentNode.querySelector(".lbl").textContent = acctLabel(e.target.value);
    if (f === "d" || f === "cr") renderTotals();
    e.target.closest("tr").classList.remove("good", "bad");
  });
  tb.addEventListener("focusout", e => {
    const t = e.target; if (!t.dataset || !t.dataset.f) return;
    const i = +t.closest("tr").dataset.i;
    if (t.dataset.f === "c" && /^\d{1,5}$/.test(t.value)) { t.value = t.value.padEnd(6, "0"); simState.rows[i].c = t.value; t.parentNode.querySelector(".lbl").textContent = acctLabel(t.value); }
    if (t.dataset.f === "t") { t.value = t.value.toUpperCase(); simState.rows[i].t = t.value; }
    if ((t.dataset.f === "d" || t.dataset.f === "cr") && t.value.trim()) { t.value = fmt(num(t.value)); simState.rows[i][t.dataset.f] = t.value; renderTotals(); }
  });
  tb.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const tr = e.target.closest("tr"), i = +tr.dataset.i;
    const ins = [...tr.querySelectorAll("input")], k = ins.indexOf(e.target);
    if (k < ins.length - 1) { ins[k + 1].focus(); return; }
    if (i === simState.rows.length - 1) { simState.rows.push(blankRow(ex)); renderRows(); }
    focusRow(i + 1);
  });
  tb.addEventListener("click", e => {
    const b = e.target.closest(".del"); if (!b) return;
    simState.rows.splice(+b.closest("tr").dataset.i, 1);
    if (!simState.rows.length) simState.rows.push(blankRow(ex));
    renderRows(); renderTotals();
  });
}
function focusRow(i) { const r = document.querySelector(`#rows tr[data-i="${i}"] input[data-f=c]`); if (r) r.focus(); }
function renderRows() {
  $("#rows").innerHTML = simState.rows.map((r, i) => `<tr data-i="${i}" class="${r.cls || ""}">
    <td><input data-f="j" value="${esc(r.j)}" aria-label="Jour ligne ${i + 1}" inputmode="numeric" maxlength="2"></td>
    <td><input data-f="c" value="${esc(r.c)}" list="dlc" aria-label="Compte général ligne ${i + 1}" inputmode="numeric" placeholder="ex. 601"><span class="lbl">${esc(acctLabel(r.c))}</span></td>
    <td><input data-f="t" value="${esc(r.t)}" list="dlt" aria-label="Compte tiers ligne ${i + 1}"></td>
    <td><input data-f="l" value="${esc(r.l)}" aria-label="Libellé ligne ${i + 1}"></td>
    <td class="amt"><input data-f="d" value="${esc(r.d)}" inputmode="decimal" aria-label="Débit ligne ${i + 1}"></td>
    <td class="amt"><input data-f="cr" value="${esc(r.cr)}" inputmode="decimal" aria-label="Crédit ligne ${i + 1}"></td>
    <td><button class="del" title="Supprimer la ligne" aria-label="Supprimer la ligne ${i + 1}">×</button></td></tr>`).join("");
}
function renderTotals() {
  const td = simState.rows.reduce((s, r) => s + num(r.d), 0), tc = simState.rows.reduce((s, r) => s + num(r.cr), 0);
  const diff = Math.round((td - tc) * 100) / 100, eq = diff === 0 && td > 0;
  $("#totals").innerHTML = `<div><small>Total débit</small><b>${fmt(td)}</b></div><div><small>Total crédit</small><b>${fmt(tc)}</b></div>
    <div class="${eq ? "eq" : diff ? "ko" : ""}"><small>${eq ? "Pièce équilibrée" : "Solde de la pièce"}</small><b>${fmt(Math.abs(diff))} ${diff > 0 ? "D" : diff < 0 ? "C" : ""}</b></div>`;
}
function showRes(r) { simState.res = r; $("#simres").innerHTML = `<div class="result ${r.k === "ok" ? "good" : r.k === "ko" ? "wrong" : r.k === "hint" ? "hint" : ""}">${r.h}</div>`; }
function validate() {
  const ex = exById(simState.id);
  const lines = simState.rows.map((r, i) => ({ i, c: r.c.trim(), t: r.t.trim().toUpperCase(), d: num(r.d), cr: num(r.cr) })).filter(x => x.c || x.d || x.cr);
  simState.rows.forEach(r => r.cls = "");
  if (!lines.length) return showRes({ k: "ko", h: "Aucune ligne saisie." });
  const msgs = [];
  lines.forEach(x => { if (x.d && x.cr) msgs.push(`Ligne ${x.i + 1} : une ligne porte soit un débit, soit un crédit, pas les deux.`); });
  const td = lines.reduce((s, x) => s + x.d, 0), tc = lines.reduce((s, x) => s + x.cr, 0);
  const bal = Math.abs(td - tc) < .005;
  if (!bal) msgs.push(`La pièce n'est pas équilibrée (écart de ${fmt(Math.abs(td - tc))}). Sage refuserait de l'enregistrer.`);
  const used = new Set(); let ok = 0;
  const warn = [];
  ex.l.forEach(exp => {
    const m = lines.find(x => !used.has(x.i) && exp.c.some(c => x.c.startsWith(c)) && (exp.s === "D" ? x.d === exp.m && !x.cr : x.cr === exp.m && !x.d));
    if (m) {
      used.add(m.i); ok++; simState.rows[m.i].cls = "good";
      if (exp.t && m.t !== exp.t) warn.push(`Ligne ${m.i + 1} : sur un compte collectif, renseignez le compte tiers <code>${exp.t}</code>, sinon la balance tiers ne correspondra pas au collectif.`);
    }
  });
  lines.filter(x => !used.has(x.i)).forEach(x => {
    simState.rows[x.i].cls = "bad";
    const sameAcct = ex.l.some(exp => exp.c.some(c => x.c.startsWith(c)));
    msgs.push(`Ligne ${x.i + 1} : ${sameAcct ? "le compte est attendu, mais vérifiez le sens (débit / crédit) ou le montant." : x.c ? `le compte <code>${esc(x.c)}</code> n'est pas celui attendu ici.` : "compte général manquant."}`);
  });
  renderRows();
  const success = ok === ex.l.length && used.size === lines.length && bal;
  if (success) {
    if (!simState.shown) { st.ex[ex.id] = true; save(); document.querySelector(`.exlist button[data-id="${ex.id}"]`).classList.add("done"); }
    const nx = D.exercices.find(e => !st.ex[e.id] && !LOCKED(e));
    showRes({ k: "ok", h: `<b>Écriture correcte${simState.shown ? " (après consultation de la solution, non comptée)" : ""}.</b> ${esc(ex.x)}${warn.length ? `<p>${warn.join("<br>")}</p>` : ""}${nx ? `<p><button class="pri" id="nextex">Exercice suivant : ${esc(nx.t)}</button></p>` : "<p>Tous les exercices sont réussis.</p>"}` });
    if (nx) $("#nextex").onclick = () => { simState.id = nx.id; simReset(); sim(); };
  } else {
    showRes({ k: "ko", h: `<b>${ok} ligne${ok > 1 ? "s" : ""} correcte${ok > 1 ? "s" : ""} sur ${ex.l.length} attendue${ex.l.length > 1 ? "s" : ""}.</b><p>${msgs.concat(warn).join("<br>") || "Il manque des lignes."}</p>` });
  }
}

/* ---------- Quiz ---------- */
const qz = { run: null };
function pool(mid) {
  const fromLessons = LESSONS.filter(l => l.chk && (!mid || l.mod.id === mid)).map(l => ({ q: l.chk.q, o: l.chk.o, a: l.chk.a, e: l.chk.e, m: l.mod.id }));
  return fromLessons.concat(D.quiz.filter(x => !mid || x.m === mid));
}
function startQuiz(key) {
  const mid = key === "exam" ? null : key;
  const qs = shuffle(pool(mid)).slice(0, key === "exam" ? 20 : 8).map(q => { const ord = shuffle(q.o.map((_, i) => i)); return Object.assign({}, q, { ord }); });
  qz.run = { key, qs, i: 0, good: 0, answered: false, wrong: [] };
  quiz();
}
function quiz() {
  const r = qz.run;
  if (!r) {
    app.innerHTML = `<section class="band"><div class="wrap">
      <h1>Quiz et examen blanc</h1>
      <p class="u11">Huit questions par module, ou vingt questions tirées de tout le programme pour l'examen blanc. Visez 80 % pour considérer un module maîtrisé.</p>
      <div class="picks">
        <button class="pick big" data-k="exam"><b>Examen blanc</b><span>${acc.actif ? "20 questions, tout le programme" : "Version gratuite : questions du module 1"}${st.best.exam != null ? ` · meilleur score ${st.best.exam} %` : ""}</span></button>
        ${D.modules.map((m, i) => pool(m.id).length ? `<button class="pick" data-k="${m.id}"><b>${i + 1}. ${esc(m.t)}</b><span>${pool(m.id).length} questions${st.best[m.id] != null ? ` · meilleur score ${st.best[m.id]} %` : ""}</span></button>` : `<a class="pick" href="#acces"><b>${i + 1}. ${esc(m.t)}</b><span>Réservé aux abonnés</span></a>`).join("")}
      </div></div></section>`;
    $(".picks").onclick = e => { const b = e.target.closest(".pick"); if (b) startQuiz(b.dataset.k); };
    return;
  }
  const title = r.key === "exam" ? "Examen blanc" : D.modules.find(m => m.id === r.key).t;
  if (r.i >= r.qs.length) {
    const pct = Math.round(100 * r.good / r.qs.length);
    st.best[r.key] = Math.max(st.best[r.key] || 0, pct); save();
    app.innerHTML = `<section class="band"><div class="wrap"><h1>${esc(title)} : résultat</h1>
      <div class="qcard"><div class="score">${pct} %</div>
      <p class="u12">${r.good} bonne${r.good > 1 ? "s" : ""} réponse${r.good > 1 ? "s" : ""} sur ${r.qs.length}. ${pct >= 80 ? "Module maîtrisé." : pct >= 50 ? "Bonne base : relisez les points ci-dessous." : "Reprenez les leçons concernées puis retentez."}</p>
      ${r.wrong.length ? `<div class="review"><b>À revoir</b><ul>${r.wrong.map(q => `<li><b>${esc(q.q)}</b><br>Réponse : ${esc(q.o[q.a])}. <span class="mute">${esc(q.e)}</span></li>`).join("")}</ul></div>` : ""}
      <div class="u13 row"><button class="pri" id="again">Recommencer</button><button id="back">Autres quiz</button></div></div></div></section>`;
    $("#again").onclick = () => startQuiz(r.key);
    $("#back").onclick = () => { qz.run = null; quiz(); };
    return;
  }
  const q = r.qs[r.i];
  app.innerHTML = `<section class="band"><div class="wrap"><h1>${esc(title)}</h1>
    <div class="qcard">
      <div class="qtop"><span>Question ${r.i + 1} sur ${r.qs.length}</span><span>${r.good} bonne${r.good > 1 ? "s" : ""} réponse${r.good > 1 ? "s" : ""}</span></div>
      <div class="qprog"><i data-w="${100 * r.i / r.qs.length}"></i></div>
      <p class="q">${esc(q.q)}</p>
      <div class="opts" id="qopts">${q.ord.map(i => `<button class="opt" data-i="${i}">${esc(q.o[i])}</button>`).join("")}</div>
      <div id="qfb"></div>
      <div class="u14 row"><button id="quit">Abandonner</button><button class="pri" id="qnext" disabled>Question suivante →</button></div>
    </div></div></section>`;
  $("#qopts").onclick = e => {
    const b = e.target.closest(".opt"); if (!b || r.answered) return;
    r.answered = true;
    const i = +b.dataset.i, good = i === q.a;
    if (good) r.good++; else r.wrong.push(q);
    document.querySelectorAll("#qopts .opt").forEach(x => { x.disabled = true; if (+x.dataset.i === q.a) x.classList.add("good"); });
    if (!good) b.classList.add("wrong");
    $("#qfb").innerHTML = `<div class="fb ${good ? "good" : "wrong"}"><b>${good ? "Exact." : "Non."}</b> ${esc(q.e)}</div>`;
    $("#qnext").disabled = false; $("#qnext").focus();
  };
  $("#qnext").onclick = () => { r.i++; r.answered = false; quiz(); };
  $("#quit").onclick = () => { qz.run = null; quiz(); };
}

/* ---------- Glossaire ---------- */
function glossary() {
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Glossaire Sage et comptable</h1>
    <p>${D.glossaire.length} termes que vous rencontrerez dans Sage 100 et en cabinet.</p>
    <div class="search"><label for="gq" class="mute">Rechercher un terme</label><input id="gq" type="search" placeholder="lettrage, FNP, CMUP…"></div>
    <dl class="gl" id="gl"></dl></div></section>`;
  const draw = f => {
    const n = f.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const list = D.glossaire.filter(([t, d]) => (t + " " + d).replace(/[\u200B-\u200D\u2060\u2062]/g, "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(n));
    $("#gl").innerHTML = list.length ? list.map(([t, d]) => `<dt>${esc(t)}</dt><dd>${esc(d)}</dd>`).join("") : `<p class="mute">Aucun terme ne correspond.</p>`;
  };
  draw("");
  $("#gq").oninput = e => draw(e.target.value);
}

/* ---------- Progression ---------- */
function progress() {
  const s = score(), lv = level(s);
  const nl = LESSONS.filter(l => st.done[l.id]).length, ne = D.exercices.filter(e => st.ex[e.id]).length;
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Votre progression</h1>
    <div class="stats">
      <div class="stat y"><span>Niveau</span><b>${lv[0]}</b><span>${s} % du parcours</span></div>
      <div class="stat"><span>Leçons terminées</span><b>${nl} / ${LESSONS.length}</b></div>
      <div class="stat"><span>Exercices de saisie réussis</span><b>${ne} / ${D.exercices.length}</b></div>
      <div class="stat"><span>Meilleur examen blanc</span><b>${st.best.exam != null ? st.best.exam + " %" : "—"}</b></div>
    </div>
    <h2>Les quatre niveaux</h2>
    <div class="ladder">${LEVELS.map(x => `<div class="${x === lv ? "on" : ""}">${x[0]}<small>dès ${x[1]} % · ${x[2]}</small></div>`).join("")}</div>
    <p class="mute">Score = leçons (60 %) + exercices de saisie (25 %) + meilleur examen blanc (15 %).</p>
    <h2 class="u15">Par module</h2>
    <div class="bars">${D.modules.map((m, i) => `<div class="bar"><span>${i + 1}. ${esc(m.t)}</span><div class="meter"><i data-w="${modPct(m)}"></i></div><span>${modPct(m)} %${st.best[m.id] != null ? "" : ""}</span></div>`).join("")}</div>
    <h2 class="u15">Quiz par module</h2>
    <div class="bars">${D.modules.map((m, i) => `<div class="bar"><span>${i + 1}. ${esc(m.t)}</span><div class="meter"><i data-w="${st.best[m.id] || 0}"></i></div><span>${st.best[m.id] != null ? st.best[m.id] + " %" : "—"}</span></div>`).join("")}</div>
    <div class="u15 row"><a class="btn pri" href="#lecon-${nextLesson().id}">Continuer le parcours</a><button id="reset">Réinitialiser ma progression</button></div>
    <p class="u16 mute">${acc.actif ? "La progression est enregistrée sur votre compte et suit votre code d'accès d'un appareil à l'autre." : "Sans code d'accès, la progression est enregistrée dans ce navigateur uniquement."}</p>
  </div></section>`;
  const rb = $("#reset");
  rb.onclick = () => {
    if (!rb.dataset.c) { rb.dataset.c = 1; rb.textContent = "Confirmer : tout effacer"; rb.classList.add("yel"); return; }
    st = { done: {}, ex: {}, best: {}, last: null }; save(); progress();
  };
}

/* ---------- Mon accès ---------- */
function access() {
  const i = acc.info;
  const dt = v => new Date(v).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  app.innerHTML = `<section class="band"><div class="wrap"><h1>Mon accès</h1>
    ${acc.actif && i ? `
      <div class="stats">
        <div class="stat y"><span>Statut</span><b>Actif</b><span>jusqu'au ${esc(dt(i.expireLe))}</span></div>
        <div class="stat"><span>Formule</span><b>${esc(i.plan)}</b></div>
        <div class="stat"><span>Appareils connectés</span><b>${esc(i.appareils)} / ${esc(i.maxAppareils)}</b></div>
      </div>
      <p class="u11">Tout le contenu est débloqué et votre progression est enregistrée sur le serveur. La déconnexion libère la place de cet appareil.</p>
      <div class="row"><a class="btn pri" href="#lecon-${nextLesson().id}">Continuer le parcours</a><button id="logout">Déconnecter cet appareil</button></div>
      <p id="logoutmsg" role="status" class="mute"></p>` : `
      <p class="u11">La version gratuite comprend le module 1, trois exercices du simulateur, le glossaire et un quiz. Un code d'accès débloque les dix modules, les douze exercices, l'examen blanc et l'enregistrement de votre progression sur le serveur.</p>
      <div class="lockbox">${unlockForm()}</div>
      <p class="mute">Le paiement en ligne arrive bientôt ; en attendant, demandez un code à l'administrateur. Un code fonctionne sur un nombre limité d'appareils.</p>`}
  </div></section>`;
  bindUnlock();
  const lo = $("#logout");
  if (lo) lo.onclick = async () => {
    lo.disabled = true;
    try { await api("/api/logout", "POST", {}); } catch (e) {}
    acc.actif = false; acc.info = null; wipeLocal(); D = window.SAGE; rebuild(); simState.rows = []; renderLevel(); access();
    $("#unlockmsg").textContent = "Cet appareil est déconnecté. Votre progression reste enregistrée sur votre compte ; elle a été effacée de ce navigateur.";
  };
}

/* ---------- Démarrage ---------- */
async function start(data) {
  load();
  if (data && data.done) st = Object.assign({ done: {}, ex: {}, best: {}, last: null }, data);
  window.claude?.hot?.snapshot?.(() => st);
  renderLevel();
  window.addEventListener("hashchange", route);
  route();
  if (location.protocol.startsWith("http")) { await loadAccess(); renderLevel(); route(); }
}
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data ?? {});
}
