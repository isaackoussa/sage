import assert from "node:assert/strict";
// Les délais anti-force brute (0,4 à 1,5 s) sont raccourcis pendant les tests pour que la suite reste rapide.
const _st = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => _st(f, Math.min(ms ?? 0, 5), ...a);
process.env.SESSION_SECRET = "s".repeat(40);
process.env.CODE_PEPPER = "p".repeat(40);
const TOK = "Zq8#vK2m!Lp4@Rt7$Wx1%Yb3^Nc6&Hd9*Fg0(Js5)";
process.env.ADMIN_TOKEN = TOK;
const fn = async n => (await import(`../netlify/functions/${n}.mjs`)).default;
const [unlockFn, session, contenu, progress, logout, adminFn] = await Promise.all(["unlock", "session", "contenu", "progress", "logout", "admin"].map(fn));
// Contexte Netlify simulé : une IP par défaut (un test peut en passer une autre, ou {} pour « aucune IP »).
const unlock = (r, c = { ip: "198.51.100.77" }) => unlockFn(r, c);
const admin = (r, c = { ip: "198.51.100.78" }) => adminFn(r, c);
const O = "https://academie-sage-100.netlify.app";
const req = (path, { method = "GET", body, cookie, origin = O, auth, ct = "application/json" } = {}) => new Request(O + path, {
  method, body: body === undefined ? undefined : JSON.stringify(body),
  headers: { ...(body !== undefined ? { "content-type": ct } : {}), ...(origin ? { origin } : {}), ...(cookie ? { cookie } : {}), ...(auth ? { authorization: auth } : {}) }
});
const cookieOf = r => (r.headers.get("set-cookie") || "").split(";")[0];
let n = 0; const ok = (name, cond) => { assert.ok(cond, name); n++; console.log("✓", name); };

// Administration
ok("admin sans jeton refusé", (await admin(req("/api/admin", { method: "POST", body: { action: "lister" } }))).status === 401);
ok("admin mauvais jeton refusé", (await admin(req("/api/admin", { method: "POST", body: { action: "lister" }, auth: "Bearer " + "b".repeat(40) }))).status === 401);
const A = "Bearer " + TOK;
const cr = await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Awa <script>", jours: 30, maxAppareils: 1 }, auth: A }));
const { code, acces } = await cr.json();
ok("création de code", cr.status === 201 && /^SAGE(-[A-HJ-NP-Z2-9]{4}){4}$/.test(code));
ok("nom nettoyé", acces.nom === "Awa script");
ok("code jamais stocké en clair", ![...globalThis.__BLOBS__.values()].some(v => v.includes(code.slice(5))) && ![...globalThis.__BLOBS__.keys()].some(k => k.includes(code.slice(5))));

// Contenu protégé
ok("contenu sans session refusé", (await contenu(req("/api/contenu"))).status === 401);
ok("cookie forgé refusé", (await contenu(req("/api/contenu", { cookie: "__Host-sage_sid=eyJrIjoiYWJvLzAwIn0.AAAA" }))).status === 401);

// Déblocage
ok("mauvais code refusé", (await unlock(req("/api/unlock", { method: "POST", body: { code: "SAGE-AAAA-AAAA-AAAA-AAAA" } }))).status === 401);
ok("autre origine refusée (CSRF)", (await unlock(req("/api/unlock", { method: "POST", body: { code }, origin: "https://pirate.example" }))).status === 403);
ok("sans origine refusé", (await unlock(req("/api/unlock", { method: "POST", body: { code }, origin: null }))).status === 403);
ok("formulaire non JSON refusé", (await unlock(req("/api/unlock", { method: "POST", body: { code }, ct: "text/plain" }))).status === 401);
const u = await unlock(req("/api/unlock", { method: "POST", body: { code: code.toLowerCase().replace(/-/g, " ") } }));
const sc = u.headers.get("set-cookie");
ok("bon code accepté (casse et séparateurs tolérés)", u.status === 200);
ok("cookie __Host-, HttpOnly, Secure, SameSite=Strict", /^__Host-sage_sid=/.test(sc) && /HttpOnly/.test(sc) && /Secure/.test(sc) && /SameSite=Strict/.test(sc) && /Path=\//.test(sc));
const ck = cookieOf(u);
ok("limite d'appareils respectée", (await unlock(req("/api/unlock", { method: "POST", body: { code } }))).status === 409);

const c = await contenu(req("/api/contenu", { cookie: ck }));
const full = await c.json();
ok("contenu complet servi avec session", c.status === 200 && full.modules[5].lecons[0].html.length > 100 && c.headers.get("cache-control").includes("no-store"));
const s = await (await session(req("/api/session", { cookie: ck }))).json();
ok("session active", s.actif === true && s.appareils === 1);

// Point 3 : filigrane invisible par abonné
{
  const { lire } = await import("../netlify/lib/filigrane.mjs");
  const texte = full.modules[5].lecons[0].html + full.quiz[3].e;
  ok("filigrane : contenu marqué de l'identifiant de l'abonné", lire(texte).length === 1 && lire(texte)[0] === acces.id);
  ok("filigrane : invisible (texte identique une fois les marques retirées)", full.modules[5].lecons[0].html.replace(/[\u2060\u200B\u200C\u200D\u2062]/g, "") === (await import("../netlify/lib/contenu.mjs")).default.modules[5].lecons[0].html);
  const idf = await (await admin(req("/api/admin", { method: "POST", body: { action: "identifier", texte: "Extrait trouvé en ligne : " + full.modules[2].lecons[1].lead }, auth: A }))).json();
  ok("filigrane : l'administration retrouve l'abonné d'origine", idf.acces.length === 1 && idf.acces[0].nom === "Awa script");
}

// Jeton altéré
const [p, sig] = ck.split("=")[1].split(".");
const payload = JSON.parse(Buffer.from(p, "base64url").toString()); payload.exp += 9e9;
const forged = "__Host-sage_sid=" + Buffer.from(JSON.stringify(payload)).toString("base64url") + "." + sig;
ok("jeton modifié refusé", (await contenu(req("/api/contenu", { cookie: forged }))).status === 401);

// Progression
ok("progression invalide refusée", (await progress(req("/api/progress", { method: "PUT", body: { done: ["x"] }, cookie: ck }))).status === 400);
ok("progression autre origine refusée", (await progress(req("/api/progress", { method: "PUT", body: { done: {} }, cookie: ck, origin: "https://pirate.example" }))).status === 403);
ok("progression enregistrée", (await progress(req("/api/progress", { method: "PUT", body: { done: { gamme: true, "<img>": true }, best: { exam: 140, m1: 80 } }, cookie: ck }))).status === 200);
const pr = await (await progress(req("/api/progress", { cookie: ck }))).json();
ok("progression filtrée (clés et valeurs bornées)", pr.done.gamme === true && !("<img>" in pr.done) && !("exam" in pr.best) && pr.best.m1 === 80);

// Révocation immédiate
const id = acces.id;
ok("révocation", (await admin(req("/api/admin", { method: "POST", body: { action: "revoquer", id }, auth: A }))).status === 200);
ok("session révoquée refusée aussitôt", (await contenu(req("/api/contenu", { cookie: ck }))).status === 401);
ok("code révoqué refusé", (await unlock(req("/api/unlock", { method: "POST", body: { code } }))).status === 401);

// Réactivation, puis déconnexion
await admin(req("/api/admin", { method: "POST", body: { action: "prolonger", id, jours: 10 }, auth: A }));
ok("code révoqué reste révoqué après prolongation", (await unlock(req("/api/unlock", { method: "POST", body: { code } }))).status === 401);
const cr2 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Koffi", jours: 5, maxAppareils: 1 }, auth: A }))).json();
const ck2 = cookieOf(await unlock(req("/api/unlock", { method: "POST", body: { code: cr2.code } })));
await logout(req("/api/logout", { method: "POST", body: {}, cookie: ck2 }));
ok("après déconnexion, le jeton ne vaut plus rien", (await contenu(req("/api/contenu", { cookie: ck2 }))).status === 401);
ok("après déconnexion, la place est libérée", (await unlock(req("/api/unlock", { method: "POST", body: { code: cr2.code } }))).status === 200);

// Point 1 : écritures concurrentes, une révocation n'est jamais écrasée
{
  const c3 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Race", jours: 30, maxAppareils: 3 }, auth: A }))).json();
  const ck3 = cookieOf(await unlock(req("/api/unlock", { method: "POST", body: { code: c3.code } })));
  const k3 = [...globalThis.__BLOBS__.keys()].find(k => k.startsWith("abo/" + c3.acces.id));
  const r3 = JSON.parse(globalThis.__BLOBS__.get(k3)); r3.appareils[0].vu = new Date(Date.now() - 3 * 864e5).toISOString();
  globalThis.__BLOBS__.set(k3, JSON.stringify(r3)); // visite datée de 3 jours : la session va réécrire "vu"
  const revoque = () => admin(req("/api/admin", { method: "POST", body: { action: "revoquer", id: c3.acces.id }, auth: A }));
  globalThis.__AVANT_ECRITURE__ = revoque; // la révocation arrive entre la lecture et l'écriture de la session
  const s3 = await (await session(req("/api/session", { cookie: ck3 }))).json();
  ok("visite concurrente d'une révocation : refusée", s3.actif === false);
  ok("visite concurrente : la révocation n'est pas écrasée", JSON.parse(globalThis.__BLOBS__.get(k3)).statut === "revoque");

  const c4 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Race2", jours: 30, maxAppareils: 3 }, auth: A }))).json();
  globalThis.__AVANT_ECRITURE__ = () => admin(req("/api/admin", { method: "POST", body: { action: "revoquer", id: c4.acces.id }, auth: A }));
  ok("déverrouillage concurrent d'une révocation : refusé", (await unlock(req("/api/unlock", { method: "POST", body: { code: c4.code } }))).status === 401);
  const k4 = [...globalThis.__BLOBS__.keys()].find(k => k.startsWith("abo/" + c4.acces.id));
  ok("déverrouillage concurrent : fiche toujours révoquée et sans appareil", (r => r.statut === "revoque" && r.appareils.length === 0)(JSON.parse(globalThis.__BLOBS__.get(k4))));
}

// Point 2 : rotation d'appareils (partage d'un code par déconnexions successives)
{
  const c5 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Partage", jours: 30, maxAppareils: 1 }, auth: A }))).json();
  const statuts = [];
  for (let i = 0; i < 4; i++) {
    const r = await unlock(req("/api/unlock", { method: "POST", body: { code: c5.code } }));
    statuts.push(r.status);
    if (r.status === 200) await logout(req("/api/logout", { method: "POST", body: {}, cookie: cookieOf(r) }));
  }
  ok("rotation : 3 nouveaux appareils par mois au plus (max 1 + 2)", statuts.join() === "200,200,200,409");
  const l5 = (await (await admin(req("/api/admin", { method: "POST", body: { action: "lister" }, auth: A }))).json()).acces.find(a => a.id === c5.acces.id);
  ok("rotation : signalée à l'administrateur", l5.suspect === true && l5.ajouts30j === 3);
  await admin(req("/api/admin", { method: "POST", body: { action: "reinitialiser", id: c5.acces.id }, auth: A }));
  ok("rotation : la remise à zéro par l'administrateur débloque", (await unlock(req("/api/unlock", { method: "POST", body: { code: c5.code } }))).status === 200);
}

// Anti-force brute par IP
const ctx = { ip: "203.0.113.9" };
let st429 = 0;
for (let i = 0; i < 22; i++) st429 = (await unlock(req("/api/unlock", { method: "POST", body: { code: "SAGE-ZZZZ-ZZZZ-ZZZZ-ZZZZ" } }), ctx)).status;
ok("IP bloquée après 20 échecs", st429 === 429);
{
  const c6 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Voisin", jours: 30 }, auth: A }))).json();
  ok("Point 4 : un abonné sur une IP bloquée peut quand même entrer avec un code valide", (await unlock(req("/api/unlock", { method: "POST", body: { code: c6.code } }), ctx)).status === 200);
}
ok("autre IP non bloquée", (await unlock(req("/api/unlock", { method: "POST", body: { code: "SAGE-ZZZZ-ZZZZ-ZZZZ-ZZZZ" } }), { ip: "198.51.100.1" })).status === 401);
ok("IP jamais stockée en clair", ![...globalThis.__BLOBS__.keys(), ...globalThis.__BLOBS__.values()].some(v => v.includes("203.0.113.9")));

// Point 5 : regroupement IPv6 /64 et purge des compteurs
{
  const { groupeIp, purgerCompteurs } = await import("../netlify/lib/securite.mjs");
  ok("IPv6 regroupée par /64", groupeIp("2001:db8:1:2::abcd") === groupeIp("2001:0db8:0001:0002:ffff:1:2:3") && groupeIp("2001:db8:1:2::1") === "2001:db8:1:2::/64");
  ok("IPv4 et IPv4 mappée identiques", groupeIp("::ffff:203.0.113.9") === "203.0.113.9" && groupeIp("n'importe quoi") === "inconnue");
  const v6 = i => ({ ip: `2001:db8:aa:bb:${i.toString(16)}::1` });
  let last = 0;
  for (let i = 0; i < 21; i++) last = (await unlock(req("/api/unlock", { method: "POST", body: { code: "SAGE-ZZZZ-ZZZZ-ZZZZ-ZZZZ" } }), v6(i))).status;
  ok("changer d'adresse dans le même /64 ne contourne pas le blocage", last === 429);
  const avant = [...globalThis.__BLOBS__.keys()].filter(k => k.startsWith("rl/")).length;
  const kOld = [...globalThis.__BLOBS__.keys()].find(k => k.startsWith("rl/"));
  globalThis.__BLOBS__.set(kOld, JSON.stringify({ t: [Date.now() - 864e5] }));
  const pr = await purgerCompteurs();
  ok("purge : seuls les compteurs expirés sont supprimés", pr.supprimes === 1 && [...globalThis.__BLOBS__.keys()].filter(k => k.startsWith("rl/")).length === avant - 1);
}

// Point 6 : administration renforcée
{
  const { jetonAdminRobuste } = await import("../netlify/lib/securite.mjs");
  ok("jeton faible refusé (répétitif ou trop court)", !jetonAdminRobuste("a".repeat(60)) && !jetonAdminRobuste("Court1!") && jetonAdminRobuste(TOK));
  const att = { ip: "192.0.2.66" }, faux = "Bearer " + "b".repeat(40);
  const st6 = [];
  for (let i = 0; i < 6; i++) st6.push((await admin(req("/api/admin", { method: "POST", body: { action: "lister" }, auth: faux }), att)).status);
  ok("admin : réseau bloqué après 5 jetons faux", st6.join() === "401,401,401,401,401,429");
  ok("admin : l'administrateur sur un autre réseau n'est pas gêné", (await admin(req("/api/admin", { method: "POST", body: { action: "lister" }, auth: A }), { ip: "198.51.100.20" })).status === 200);
  const jr = await (await admin(req("/api/admin", { method: "POST", body: { action: "journal" }, auth: A }), { ip: "198.51.100.20" })).json(), j = jr.journal;
  ok("journal : actions enregistrées, refus comptés par jour", j.some(e => e.action === "revoquer") && j.some(e => e.action === "creer" && e.nom === "Koffi") && jr.refus[0].n >= 7 && [...globalThis.__BLOBS__.keys()].filter(k => k.startsWith("refus/")).length === 1);
  ok("journal : ni code ni IP en clair", !JSON.stringify(j).includes(cr2.code.slice(5)) && !JSON.stringify(j).includes("192.0.2.66"));
}

// Point 7 : rotation de CODE_PEPPER sans perdre les abonnés
{
  const c7 = await (await admin(req("/api/admin", { method: "POST", body: { action: "creer", nom: "Rotation", jours: 30, maxAppareils: 2 }, auth: A }), { ip: "198.51.100.20" })).json();
  const ck7 = cookieOf(await unlock(req("/api/unlock", { method: "POST", body: { code: c7.code } })));
  await progress(req("/api/progress", { method: "PUT", body: { done: { lecon7: true } }, cookie: ck7 }));
  const marqueAvant = (await (await contenu(req("/api/contenu", { cookie: ck7 }))).json()).glossaire[0][1];
  process.env.CODE_PEPPER_ANCIEN = process.env.CODE_PEPPER; process.env.CODE_PEPPER = "q".repeat(40);
  const u7 = await unlock(req("/api/unlock", { method: "POST", body: { code: c7.code } }));
  ok("rotation du poivre : l'ancien code reste valable", u7.status === 200);
  const pr7 = await (await progress(req("/api/progress", { cookie: cookieOf(u7) }))).json();
  ok("rotation du poivre : progression conservée", pr7.done.lecon7 === true);
  ok("rotation du poivre : ancienne fiche supprimée", ![...globalThis.__BLOBS__.keys()].some(k => k.startsWith("abo/" + c7.acces.id)));
  const idf7 = await (await admin(req("/api/admin", { method: "POST", body: { action: "identifier", texte: marqueAvant }, auth: A }), { ip: "198.51.100.20" })).json();
  ok("rotation du poivre : une fuite d'avant la rotation reste traçable", idf7.acces[0].nom === "Rotation");
  process.env.CODE_PEPPER = process.env.CODE_PEPPER_ANCIEN; delete process.env.CODE_PEPPER_ANCIEN;
}

// Point 11 : adresse IP absente
{
  const { ipClient } = await import("../netlify/lib/securite.mjs");
  ok("IP lue dans l'en-tête Netlify si le contexte n'en fournit pas", ipClient(new Request(O, { headers: { "x-nf-client-connection-ip": "203.0.113.50" } }), {}) === "203.0.113.50" && ipClient(new Request(O), {}) === null);
  const avant = [...globalThis.__BLOBS__.keys()].filter(k => k.startsWith("rl/")).length;
  let st11 = 0;
  for (let i = 0; i < 22; i++) st11 = (await unlock(req("/api/unlock", { method: "POST", body: { code: "SAGE-ZZZZ-ZZZZ-ZZZZ-ZZZZ" } }), {})).status;
  ok("sans IP : pas de compteur commun, personne n'est bloqué", st11 === 401 && [...globalThis.__BLOBS__.keys()].filter(k => k.startsWith("rl/")).length === avant);
}

// Échec fermé sans secrets
process.env.SESSION_SECRET = "court";
ok("sans secret valide, service fermé", (await contenu(req("/api/contenu", { cookie: ck2 }))).status === 503 && (await unlock(req("/api/unlock", { method: "POST", body: { code: cr2.code } }))).status === 503);
console.log(`\n${n} vérifications réussies.`);
