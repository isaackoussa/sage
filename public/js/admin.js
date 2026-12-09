{
const $ = s => document.querySelector(s);
let token = "";
const td = (text, label, cls) => { const c = document.createElement("td"); c.textContent = text; c.dataset.l = label; if (cls) c.className = cls; return c; };
const dt = v => v ? new Date(v).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" }) : "—";

async function call(body) {
  const r = await fetch("/api/admin", {
    method: "POST", credentials: "omit",
    headers: { "content-type": "application/json", authorization: "Bearer " + token },
    body: JSON.stringify(body)
  });
  let data = {};
  try { data = await r.json(); } catch (e) {}
  if (!r.ok) throw new Error(r.status === 429 ? "Trop de requêtes, patientez une minute." : data.erreur || "Erreur " + r.status);
  return data;
}

function render(list) {
  const tb = $("#list"); tb.replaceChildren();
  for (const a of list) {
    const tr = document.createElement("tr");
    tr.append(td(a.nom, "Nom"), td(a.plan, "Formule"), td(a.statut === "actif" && !a.actif ? "expiré" : a.statut, "Statut"),
      td(dt(a.expireLe), "Expire le"), td(`${a.appareils} / ${a.maxAppareils}`, "Appareils", "n"),
      td(`${a.ajouts30j} / ${a.maxAjouts30j}${a.suspect ? " ⚠ partage probable" : ""}`, "Nouveaux appareils (30 j)", a.suspect ? "n warn" : "n"), td(dt(a.dernierAcces), "Dernier accès"));
    const act = document.createElement("td"); act.dataset.l = "Actions";
    for (const [lab, action, extra] of [["+30 j", "prolonger", { jours: 30 }], ["+1 an", "prolonger", { jours: 365 }], ["Déconnecter tout et remettre à zéro", "reinitialiser"], ["Révoquer", "revoquer"]]) {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = lab; b.style.cssText = "min-height:36px;padding:4px 10px;margin:2px;font-size:14px";
      b.onclick = async () => {
        if (action === "revoquer" && b.dataset.c !== "1") { b.dataset.c = "1"; b.textContent = "Confirmer la révocation"; return; }
        try { await call({ action, id: a.id, ...(extra || {}) }); await refresh(); } catch (e) { $("#listmsg").textContent = e.message; }
      };
      act.append(b);
    }
    tr.append(act); tb.append(tr);
  }
  $("#listmsg").textContent = list.length ? `${list.length} accès` : "Aucun accès pour l'instant.";
}
async function refresh() {
  $("#listmsg").textContent = "Chargement…";
  try { render((await call({ action: "lister" })).acces); } catch (e) { $("#listmsg").textContent = e.message; }
}

$("#login").onsubmit = async e => {
  e.preventDefault();
  token = $("#tok").value.trim(); $("#tok").value = "";
  $("#loginmsg").textContent = "Vérification…";
  try { render((await call({ action: "lister" })).acces); $("#login").hidden = true; $("#panel").hidden = false; }
  catch (err) { token = ""; $("#loginmsg").textContent = err.message; }
};
$("#refresh").onclick = refresh;
$("#create").onsubmit = async e => {
  e.preventDefault();
  const box = $("#newcode"); box.textContent = "Création…";
  try {
    const r = await call({ action: "creer", nom: $("#nom").value, jours: +$("#jours").value, maxAppareils: +$("#max").value, plan: $("#plan").value });
    box.replaceChildren();
    const p = document.createElement("div"); p.className = "tip";
    const b = document.createElement("b"); b.textContent = "Code à transmettre à l'apprenant (affiché une seule fois) :";
    const c = document.createElement("code"); c.textContent = r.code; c.style.cssText = "font-size:20px;display:block;margin:8px 0";
    const cp = document.createElement("button"); cp.type = "button"; cp.textContent = "Copier";
    cp.onclick = async () => { try { await navigator.clipboard.writeText(r.code); cp.textContent = "Copié"; } catch (err) { cp.textContent = "Copie impossible : sélectionnez le code"; } };
    p.append(b, c, cp); box.append(p);
    $("#create").reset(); refresh();
  } catch (err) { box.textContent = err.message; }
};
$("#leak").onsubmit = async e => {
  e.preventDefault();
  const out = $("#leakres"); out.textContent = "Analyse…";
  try {
    const r = await call({ action: "identifier", texte: $("#leaktxt").value });
    out.replaceChildren();
    if (!r.marques) { out.textContent = "Aucune marque trouvée : le texte a été retapé, nettoyé, ou provient de la partie gratuite."; return; }
    for (const a of r.acces) {
      const p = document.createElement("p"); p.className = "tip";
      p.textContent = `Accès ${a.id} : ${a.nom}${a.statut ? ` (${a.statut}, créé le ${dt(a.creeLe)})` : ""}`;
      out.append(p);
    }
  } catch (err) { out.textContent = err.message; }
};
$("#logbtn").onclick = async () => {
  const ul = $("#log"); ul.replaceChildren();
  try {
    const r = await call({ action: "journal" });
    $("#refus").textContent = r.refus.length ? "Connexions refusées : " + r.refus.map(x => `${x.jour} : ${x.n}`).join(" · ") : "Aucune connexion refusée.";
    for (const e of r.journal) {
      const li = document.createElement("li");
      li.textContent = `${dt(e.le)} : ${e.action}${e.nom ? " · " + e.nom : ""}${e.id ? " (" + e.id + ")" : ""}${e.jours ? " · " + e.jours + " j" : ""}${e.ids ? " · marques " + e.ids.join(", ") : ""} · réseau ${e.reseau}`;
      ul.append(li);
    }
    if (!r.journal.length) ul.append(Object.assign(document.createElement("li"), { textContent: "Journal vide." }));
  } catch (err) { $("#refus").textContent = err.message; }
};
}
