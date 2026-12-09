/* Filigrane invisible : chaque abonné reçoit un contenu marqué de son identifiant (12 caractères hexadécimaux,
   le même que dans l'administration), codé en caractères de largeur nulle et répété dans tous les textes.
   Un texte copié et republié (site, PDF, WhatsApp…) peut ainsi être rattaché à l'abonné qui l'a extrait.
   Limite : un copieur averti peut retirer ces caractères ; c'est une mesure de dissuasion et de traçage. */
const BORNE = "⁠";                                  // WORD JOINER : début et fin de marque
const SYMB = ["​", "‌", "‍", "⁢"];   // 2 bits par caractère invisible
const RE = /⁠([​‌‍⁢]{24})⁠/g;

export function marque(id) {
  if (!/^[0-9a-f]{12}$/.test(id)) throw new Error("identifiant de filigrane invalide");
  let s = "";
  for (const h of id) { const v = parseInt(h, 16); s += SYMB[v >> 2] + SYMB[v & 3]; }
  return BORNE + s + BORNE;
}
export function lire(texte) {
  const ids = new Set();
  for (const m of String(texte).matchAll(RE)) {
    let id = "";
    for (let i = 0; i < 24; i += 2) id += ((SYMB.indexOf(m[1][i]) << 2) | SYMB.indexOf(m[1][i + 1])).toString(16);
    ids.add(id);
  }
  return [...ids];
}

/* Insère la marque au milieu d'un texte brut (après le premier espace suivant la moitié). */
const dansTexte = (t, m) => {
  if (typeof t !== "string" || t.length < 8) return t;
  const i = t.indexOf(" ", t.length >> 1);
  return i < 0 ? t + m : t.slice(0, i) + m + t.slice(i);
};
/* Dans du HTML : juste avant chaque fermeture de paragraphe ou d'élément de liste (jamais dans une balise). */
const dansHtml = (h, m) => typeof h === "string" ? h.replace(/<\/(p|li)>/g, s => m + s) : h;

export function filigraner(SAGE, id) {
  const m = marque(id);
  const D = structuredClone(SAGE);
  for (const mod of D.modules) {
    mod.d = dansTexte(mod.d, m);
    for (const l of mod.lecons) {
      l.lead = dansTexte(l.lead, m); l.tip = dansTexte(l.tip, m); l.html = dansHtml(l.html, m);
      if (Array.isArray(l.keep)) l.keep = l.keep.map(k => dansTexte(k, m));
      if (l.chk) l.chk.e = dansTexte(l.chk.e, m);
    }
  }
  for (const x of D.exercices) x.e = dansTexte(x.e, m);
  for (const q of D.quiz) q.e = dansTexte(q.e, m);
  D.glossaire = D.glossaire.map(([t, d]) => [t, dansTexte(d, m)]);
  return D;
}
