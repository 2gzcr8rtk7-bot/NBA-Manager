// Costruisce Front Office (cartella del repository NBA-Manager) dai pezzi:
//   core.js  = base (stubs.js) + calendario turni + pezzi presi dall'app originale (extracted.js) + collegamento infortuni (tail.js)
//   gioco.js = motore Bleepers (bdream.js dell'app originale) con le modifiche di Front Office (patches.mjs)
//   stile.css = caratteri Barlow inclusi + solo gli stili usati dalla Copia NBA (purged.css)
import fs from 'node:fs';
import { minify } from 'terser';
import { PATCHES } from './patches.mjs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
// SRC = copia (solo lettura) del progetto Dynasty-league; uso: node tools/costruzione/build.mjs <cartella Dynasty-league>
const T = path.dirname(fileURLToPath(import.meta.url)), OUT = path.resolve(T, '../..'), SRC = process.argv[2] || path.resolve(OUT, '../dynasty-league');
const rd = p => fs.readFileSync(p, 'utf8');

const core = ['stubs.js', 'DR_TURNI.js', 'GZ_NBA.js', 'extracted.js', 'tail.js'].map(f => rd(`${T}/${f}`)).join('\n').split('"dl_drth"').join('"fo_drth"');
fs.writeFileSync(`${OUT}/core.js`, `/* FRONT OFFICE · core. Generato: non modificare a mano */\n` + (await minify(core, { compress: false, mangle: false, format: { comments: false } })).code);

let g = rd(`${SRC}/bdream.js`); const miss = [];
for (const [what, from, to] of PATCHES) {
  if (from instanceof RegExp) { if (!from.test(g)) miss.push(what); g = g.replace(from, to); }
  else { if (!g.includes(from)) miss.push(what); g = g.split(from).join(to); }
}
if (miss.length) { console.error('PATCH NON APPLICATE:\n  ' + miss.join('\n  ')); process.exitCode = 1; }
const mini = async c => (await minify(c, { compress: false, mangle: false, format: { comments: false } })).code;
fs.writeFileSync(`${OUT}/gioco.js`, `/* FRONT OFFICE · gioco (motore Bleepers, adattato). Generato: non modificare a mano */\n` + await mini(g));

const ff = [['Barlow', 400, 'normal', 'barlow-latin-400-normal'], ['Barlow', 500, 'normal', 'barlow-latin-500-normal'], ['Barlow', 600, 'normal', 'barlow-latin-600-normal'],
  ['Barlow', 700, 'normal', 'barlow-latin-700-normal'], ['Barlow', 800, 'normal', 'barlow-latin-800-normal'], ['Barlow Condensed', 600, 'normal', 'barlow-condensed-latin-600-normal'],
  ['Barlow Condensed', 700, 'normal', 'barlow-condensed-latin-700-normal'], ['Barlow Condensed', 800, 'normal', 'barlow-condensed-latin-800-normal'],
  ['Barlow Condensed', 700, 'italic', 'barlow-condensed-latin-700-italic'], ['Barlow Condensed', 800, 'italic', 'barlow-condensed-latin-800-italic']]
  .map(([f, w, s, n]) => `@font-face{font-family:"${f}";font-style:${s};font-weight:${w};font-display:swap;src:url(font/${n}.woff2) format("woff2")}`).join('\n');
let css = rd(`${T}/purged.css`).replace(/\/\* sheet \d+ [^*]*\*\/\n/g, '');
// il CSS del gioco lo inserisce già gioco.js (bdcss): lo togliamo dal file per non averlo due volte
fs.writeFileSync(`${OUT}/stile.css`, ff + '\n' + rd(`${T}/extra.css`) + '\n' + css);
console.log('core.js', fs.statSync(`${OUT}/core.js`).size, '· gioco.js', fs.statSync(`${OUT}/gioco.js`).size, '· stile.css', fs.statSync(`${OUT}/stile.css`).size);
