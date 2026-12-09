// Remplace @netlify/blobs par un stockage en mémoire pendant les tests.
import { register } from "node:module";
register(new URL("./loader.mjs", import.meta.url));
