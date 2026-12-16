// Modifiche di Front Office al motore Bleepers: [descrizione, testo originale (stringa o RegExp), testo nuovo]
// Le stringhe si sostituiscono dappertutto; se una non si trova la costruzione lo segnala.
export const PATCHES = [
  // scritte (wordmark) delle squadre bot della lega originale: nella Copia NBA si usano i loghi NBA
  ['via le scritte delle squadre bot', /const WM=\{"ROB":[^\n]*\n/, 'const WM={};\n'],

  // memoria del telefono separata da Dynasty League (stesso indirizzo github.io: senza questo i salvataggi si mescolerebbero)
  ['memoria: salvataggi', '"dl_bdr_', '"fo_bdr_'],
  ['memoria: ricarica', '"bd_reload"', '"fo_reload"'],
  ['memoria: filtri', '"bd_svf_"', '"fo_svf_"'],
  ['memoria: ai', '"bd_ai"', '"fo_ai"'],
  ['memoria: trade', '"bdtrk_"', '"fotrk_"'],

  // solo la modalità Copia NBA: la scheda «Nuova partita» va dritta alla scelta della franchigia NBA
  ['solo Copia NBA nella nuova partita', '  const tot=(C.io?1:0)+C.sel.length;\n  const tipo=`<h4 class="drplh" style="margin-top:0">Come si parte',
    '  const tot=(C.io?1:0)+C.sel.length;\n  C.tipo="nba";return nbaForm(C);\n  const tipo=`<h4 class="drplh" style="margin-top:0">Come si parte'],
  // niente leghe condivise con codice (servivano gli strumenti della lega Dynasty)
  ['via «Entra in una lega con altre persone»', 'function uffEntraCard(){', 'function uffEntraCard(){return"";'],
  ['testo dei salvataggi', 'Ogni salvataggio è una dinastia a sé, salvata su questo telefono: scegli quante squadre (da 8 a 16) e quale guidare, fai il draft a crediti contro i GM bot e la lega va avanti da sola con le partite NBA vere, anno dopo anno.',
    'Ogni salvataggio è una dinastia a sé, salvata su questo telefono: scegli la tua franchigia NBA, le altre 29 le guidano i GM bot, e la lega va avanti da sola con le partite NBA vere, anno dopo anno.'],

  // menu: niente Dynasty TV (per ora), «Dreamers» diventa «Lega»
  ['menu senza Dynasty TV', '["dr","Dreamers"],["tv","Dynasty TV"],', '["dr","Lega"],'],
  ['intestazione della lega', '<span class="drlogo">BLEEPERS</span><small>Dreamers contro i GM bot', '<span class="drlogo">FRONT OFFICE</span><small>Copia NBA contro i GM bot'],
  ['nota in fondo', 'Partite e PDK veri della NBA (Dynasty TV, ${H(TV.upd||"")}). Turni, punteggi, mercato, aste e trade speciali come nel Dreamers originale; gli altri GM sono bot.',
    'Partite, tabellini e PDK veri della NBA da ESPN (aggiornati il ${H(TV.upd||"")}). Le altre 29 franchigie sono guidate dai GM bot.'],
  ['aiuto chat: sezioni', 'In alto hai le sezioni: Dreamers (turno, calendario, classifica, playoff), Dynasty TV, Statistiche', 'In alto hai le sezioni: Lega (turno, calendario, classifica, playoff), Statistiche'],
  ['aiuto chat: percorsi', /in Dreamers › /g, 'in Lega › '],

  // logo in alto: quello di Front Office
  ['logo in alto', 'img/98cb6dfa2b36.webp', 'icone/icon-192-v1.png'],
  // via la freccia rossa «esci» (in Front Office si resta sempre nel gioco: i salvataggi sono nel menu)
  ['via il tasto esci', /<button class="bdtb bk" data-cd="exit" aria-label="Torna a Dreamers">[\s\S]*?<\/button>/, ''],
  // via gli strumenti dell'app originale (College, Efficienza Cup, Trend, Comparatore) che Front Office non ha
  ['via gli strumenti esterni nelle Statistiche', 'function statTools(){return`', 'function statTools(){return"";return`'],

  // parole rimaste sullo schermo
  ['valore Dreamers', /valore Dreamers/g, 'valore base'],
  ['valori Dreamers', /([Vv])alori Dreamers/g, '$1alori base'],
  ['calcolatore Dreamers', /calcolatore Dreamers/g, 'calcolatore dei valori'],
  ['Regolamento Dreamers', /Regolamento Dreamers: /g, 'Regolamento: '],
  ['Dreamers originale', /del Dreamers originale/g, 'del gioco'],
  ['Dynasty TV', /Dynasty TV/g, 'Partite NBA'],
  ['Dynasty · Bleepers', 'Dynasty · Bleepers', 'Front Office'],
  ['nome del gioco', /Bleepers/g, 'Front Office'],
  ['nome del gioco maiuscolo', /BLEEPERS/g, 'FRONT OFFICE'],
];
