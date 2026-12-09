/* Fonction planifiée (chaque jour) : supprime les compteurs anti-force brute expirés, pour que le stockage
   ne grossisse pas indéfiniment. Une fonction planifiée n'a pas d'URL publique. */
import { purgerCompteurs } from "../lib/securite.mjs";

export default async () => {
  const r = await purgerCompteurs();
  console.log(`purge : ${r.supprimes} compteur(s) supprimé(s) sur ${r.examines}`);
};

export const config = { schedule: "@daily" };
