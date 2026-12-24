// node build.mjs [Nom] : produit docs/. Le nom de l'app ne se règle qu'ici.
import {readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const NOM = process.argv[2] || 'Cap';
const src = new URL('./src/', import.meta.url), dist = new URL('./docs/', import.meta.url);
mkdirSync(dist, {recursive: true});
const h = createHash('sha256').update(NOM); for (const f of readdirSync(src).sort()) h.update(readFileSync(new URL(f, src)));
const VERSION = h.digest('hex').slice(0, 7);
for (const f of readdirSync(src)) {
  if (f.endsWith('.svg')) continue;
  if (f.endsWith('.png')) copyFileSync(new URL(f, src), new URL(f, dist));
  else writeFileSync(new URL(f, dist), readFileSync(new URL(f, src), 'utf8').replaceAll('__NOM__', NOM).replaceAll('__VERSION__', VERSION));
}
console.log(NOM, VERSION);
