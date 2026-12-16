// Dependency closure: which top-level declarations of index.html are needed by bdream.js.
// usage: node closure.mjs <index.html> <bdream.js> [exclude-list-file]
import fs from 'node:fs';
import * as acorn from 'acorn';
import * as escope from 'eslint-scope';

const [, , htmlPath, bdPath, exclPath] = process.argv;
const html = fs.readFileSync(htmlPath, 'utf8');
const excl = new Set(exclPath ? fs.readFileSync(exclPath, 'utf8').split(/\s+/).filter(Boolean) : []);

// inline scripts
const scripts = [];
const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
let m;
while ((m = re.exec(html))) {
  if (/\bsrc=/.test(m[1])) { scripts.push({ src: (m[1].match(/src="([^"]+)"/) || [])[1] }); continue; }
  if (/type="(?!text\/javascript|module)/.test(m[1])) continue;
  scripts.push({ code: m[2], at: m.index });
}

function freeIds(ast) {
  const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script' });
  return sm;
}

// collect top-level decls: name -> {si, start, end, refs:Set}
const decls = new Map();
const stmts = []; // all top-level statements
scripts.forEach((s, si) => {
  if (!s.code) return;
  let ast;
  try { ast = acorn.parse(s.code, { ecmaVersion: 'latest', sourceType: 'script', ranges: true }); }
  catch (e) { console.error('parse fail script', si, e.message); return; }
  const sm = escope.analyze(ast, { ecmaVersion: 2022, sourceType: 'script', childVisitorKeys: undefined });
  // for each top-level statement, find referenced global names inside it
  for (const st of ast.body) {
    const names = [];
    if (st.type === 'FunctionDeclaration' || st.type === 'ClassDeclaration') names.push(st.id.name);
    else if (st.type === 'VariableDeclaration') for (const d of st.declarations) collectPat(d.id, names);
    const refs = new Set();
    stmts.push({ si, st, names, refs, code: s.code.slice(st.start, st.end) });
  }
  // resolve references: any reference whose resolved var is in global scope or unresolved
  const g = sm.globalScope;
  const all = [];
  (function walk(scope) { for (const r of scope.references) all.push(r); scope.childScopes.forEach(walk); })(g);
  const list = stmts.filter(x => x.si === si);
  for (const r of all) {
    const v = r.resolved;
    if (v && v.scope !== g) continue;
    const pos = r.identifier.start;
    // find statement containing pos (binary search-ish)
    const st = list.find(x => x.st.start <= pos && pos < x.st.end);
    if (st) st.refs.add(r.identifier.name);
  }
});
function collectPat(p, out) {
  if (!p) return;
  if (p.type === 'Identifier') out.push(p.name);
  else if (p.type === 'ObjectPattern') p.properties.forEach(q => collectPat(q.value || q.argument, out));
  else if (p.type === 'ArrayPattern') p.elements.forEach(q => collectPat(q, out));
  else if (p.type === 'RestElement') collectPat(p.argument, out);
  else if (p.type === 'AssignmentPattern') collectPat(p.left, out);
}
for (const s of stmts) for (const n of s.names) { if (!decls.has(n)) decls.set(n, []); decls.get(n).push(s); }

// seeds: free ids of bdream.js
const bd = fs.readFileSync(bdPath, 'utf8');
const bast = acorn.parse(bd, { ecmaVersion: 'latest', sourceType: 'script', ranges: true });
const bsm = escope.analyze(bast, { ecmaVersion: 2022, sourceType: 'script' });
const seeds = new Set(bsm.globalScope.through.map(r => r.identifier.name));
// pezzi che il gioco chiama come window.X (non visibili come nomi liberi)
for (const n of fs.readFileSync(new URL('./seeds_extra.txt', import.meta.url), 'utf8').split(/\s+/).filter(Boolean)) seeds.add(n);

const need = new Set(), queue = [...seeds].filter(n => !excl.has(n));
const missing = new Set();
const chosen = new Set();
while (queue.length) {
  const n = queue.pop();
  if (need.has(n) || excl.has(n)) continue;
  need.add(n);
  const ds = decls.get(n);
  if (!ds) { missing.add(n); continue; }
  for (const st of ds) { if (chosen.has(st)) continue; chosen.add(st); for (const r of st.refs) if (!need.has(r)) queue.push(r); }
}
// Also: statements that assign to needed names (e.g. X.foo = ..., window.X = ...)
const assigns = stmts.filter(s => !s.names.length && s.st.type === 'ExpressionStatement').filter(s => {
  const c = s.code.slice(0, 60);
  const mm = c.match(/^(?:window\.)?([A-Za-z_$][\w$]*)\s*(?:\.|\[|=[^=])/);
  return mm && need.has(mm[1]) && decls.has(mm[1]);
});
const out = { chosenCount: chosen.size, bytes: [...chosen].reduce((a, s) => a + s.code.length, 0), assigns: assigns.map(s => s.code.slice(0, 120)), missing: [...missing].sort() };
fs.writeFileSync(new URL('./closure.json', import.meta.url), JSON.stringify({ need: [...need].sort(), ...out, list: [...chosen].sort((a, b) => a.si - b.si || a.st.start - b.st.start).map(s => [s.si, s.names.join(','), s.code.length]) }, null, 1));
// write extracted code in order
const ordered = [...chosen].sort((a, b) => a.si - b.si || a.st.start - b.st.start);
fs.writeFileSync(new URL('./extracted.js', import.meta.url), ordered.map(s => s.code).join('\n'));
console.log(JSON.stringify(out, null, 1).slice(0, 4000));
