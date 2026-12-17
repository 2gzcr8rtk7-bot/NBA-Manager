# Front Office – istruzioni per Claude

- Rispondi sempre in italiano, in modo semplice, senza termini tecnici.
- **Prima di pubblicare qualsiasi cosa** manda sempre un rendering (screenshot di come appare su iPhone) e aspetta che l'utente scriva **"pubblica"**.
- **Mai dati inventati**: solo dati veri NBA da ESPN (scaricati da `tools/espn_dati.mjs`).
- **Immagini e file grafici**: quando cambiano, cambia nome o versione (es. `icone/icon-192-v2.png`, `stile.css?v=2`) così il telefono non tiene quelli vecchi.
- **Pubblicazione**: aumenta sempre `CACHE` in `sw.js` (e i `?v=` in `index.html` e nella lista `BASE` di `sw.js` per i file cambiati).
- Menu: barra in basso (`tools/costruzione/barra.js`) a pillola con 5 tasti: Lega (ventaglio: Turni, Calendario, Classifica, Playoff) · Office TV (`officetv.js`) · **Home al centro, più grande** · Gestione (ventaglio: Mercato, Centro Dati = Statistiche, Centro medico, Roster, Lottery) · Altro (ventaglio: Chat, Sala trofei, Salvataggi). Il vecchio menu in alto è nascosto.
- All'apertura l'app va sempre alla Home dell'ultimo salvataggio (`foAvvio` in `home.js`); i Salvataggi solo dal menu Altro.
- Stile unico (`nero.css`): sfondo nero, schede #16181d, un solo font (Barlow) dritto, azzurro #5aa9f8 per il tasto scelto, riga gialla sotto le schede attive.
- Home: schede in alto = nome della franchigia (Home della franchigia, `hFranchigia` in `home.js`: partita del turno con proiezioni e % vittoria, classifica, prossimo turno, prossima partita NBA, probabilità playoff, infermeria, migliore del turno, chi gioca stanotte, ultime notizie della squadra) · Classifica · Turno · Stat. notte · News (`hNews`: Top, Flop, Mercato, Scambi, Infortuni). Niente cambio scheda scorrendo il dito.
- Carattere: Impostazioni → «Carattere delle scritte» (Barlow, Oswald, Roboto Condensed, Saira Condensed; gratuiti, in `font/`, variabile `--fo-font`, scelta in `fo_font`). Il carattere ufficiale NBA non è libero: non usarlo.
- Temi di colore: Altro → **Impostazioni** (`foImp` in `barra.js`): Nero NBA, Viola Dreamers, Arancione Dunkest, Parquet, Smeraldo, Rosso arena. I colori sono variabili `--fo-…` in cima a `nero.css` (`html[data-tema=…]`); la scelta resta nel telefono (`fo_tema`) e si applica subito in `index.html`.
- Primo avvio (nessuna lega sul telefono): schermata di benvenuto `foBenvenuto` (home.js) → «Inizia una nuova lega» → scelta franchigia e impostazioni; barra in basso nascosta finché la lega non c'è. All'apertura c'è il caricamento con logo e palla che rotola (`#fosplash` in `index.html`, ~1,7 s). Il punteggio del capitano è sempre viola (`.dugold`).
- Scheda giocatore come in Dreamers (`foScheda` in `home.js`, al posto di `vPlayer`): PDK medi con posizione in lega, efficienza, ogni 36', medie (anche ultime N), grafico, partita per partita per stagione e mese, pagella. Stagioni passate dall'archivio ESPN partita per partita `dati/archivio-2526.json` e `dati/archivio-2425.json` (`tools/espn_archivio.mjs`, una volta sola); pagella (stelle, prezzo, draft) letta da Dreamers in `VALORI_DR.pg` da `tools/valori_dreamers.mjs`.
- Pagina fluida: `render()` in `stubs.js` aggiorna solo le parti cambiate (`foMorph`), così i loghi non lampeggiano.
- Velocità: i calcoli pesanti (Mercato `quoteT`, forza squadre `sqPotenza`) si salvano nel telefono (`fo_ttc`, `fo_bpot`) e si preparano in anticipo quando il telefono è libero.
- Il progetto **Dynasty-league** (2gzcr8rtk7-bot/Dynasty-league) **non va mai modificato**: si usa solo in lettura per copiare quello che serve.

## Cos'è
App di fantabasket separata da tutto il resto: solo il gioco tipo Bleepers, modalità **Copia NBA** (30 franchigie NBA vere, ognuna con i suoi giocatori; l'utente ne guida una, le altre 29 i GM bot). Pubblicata su GitHub Pages di questo progetto, installabile sulla schermata Home.

## File
- `index.html` – pagina dell'app (intestazione Front Office, carica dati, core e gioco).
- `dati/valori.js` (valori Dreamers, vedi sotto), `dati/stagione.js` (TV: calendario, risultati, tabellini con PDK), `dati/giocatori.js` (FA, NASCITA, NBA_ANNO, rose ESPN, INFORTUNI, REPORT_INFO), `dati/scorse.json` (medie 2025/26 e 2024/25): **generati**, non modificare a mano.
- `core.js`, `gioco.js`, `stile.css`: **generati** da `tools/costruzione/build.mjs` (non modificare a mano: si cambiano i pezzi in `tools/costruzione/` e si rigenera).
- `sw.js` (cache `front-office-vN`), `manifest.webmanifest`, `icone/` (logo provvisorio "FO": il logo vero è da fare), `loghi/nba/` (loghi delle 30 squadre), `font/` (Barlow, inclusi).

## Valori dei giocatori (come in Dreamers)
`dati/valori.js` (VALORI_DR: valore Dreamers, ruolo G/A/C, valore di inizio stagione per la freccia ▲/▼, cambi dell'ultima domenica, pesi Cyber) lo scrive `tools/valori_dreamers.mjs`: apre in sola lettura una copia di Dynasty-league in un browser senza schermo, entra in Bleepers e legge i valori come li calcola l'app originale. Lo lancia GitHub due volte al giorno (`.github/workflows/valori-dreamers.yml`). Nel gioco: `foValDR`/`foRuoloDR`/`foBaseDR` in `stubs.js` e le modifiche «valori/ruoli come in Dreamers» in `patches.mjs`. Gli stipendi (salary cap) sono stati accantonati dall'utente.

## Dati ESPN (automatici, non usano Claude)
`.github/workflows/dati-espn.yml` lancia ogni giorno `node tools/espn_dati.mjs` (dalle 07:30 alle 11:00 italiane ogni 15 minuti, poi ogni 2 ore fino a sera). Scrive i file solo se sono cambiati partite, rose o infortuni. Se ESPN non risponde o i controlli non tornano (partite non finite, somma punti ≠ punteggio, rose incomplete) non scrive niente e riprova dopo.
Prova a mano: `node tools/espn_dati.mjs --prova`. Stagioni passate: `node tools/espn_scorse.mjs` (una volta sola).
PDK = formula Dunkest (come l'app originale): punti + rimb. dif. + 1,25×rimb. off. + 1,5×(assist+recuperi+stoppate) − 1,5×perse − tiri sbagliati − liberi sbagliati + 1 se titolare; bonus triple 3-4 = +3/+4, 5+ = +5; doppia doppia +5, tripla +10, quadrupla +50; +5% se la squadra vince.

## Come si rigenera il gioco
1. Copia in sola lettura di Dynasty-league accanto a questa cartella.
2. `npm i` poi `node tools/costruzione/build.mjs <cartella Dynasty-league>`.
   - `stubs.js`: base che sostituisce le parti dell'app originale che qui non ci sono (Dreamers, Dynasty TV, valori Dreamers).
   - `extracted.js`: pezzi presi dall'app originale (scelti da `closure.mjs`, con l'elenco delle esclusioni in `excl.txt`).
   - `patches.mjs`: tutte le modifiche di Front Office al motore Bleepers (nomi, solo Copia NBA, memoria del telefono `fo_…` separata da Dynasty League, ecc.).
   - `purged.css`: solo gli stili usati dalla Copia NBA (raccolti con `purge.py` girando le schermate dell'originale); `extra.css`: ritocchi di Front Office.
3. Screenshot su iPhone, poi aspetta "pubblica".

## Regole del gioco
Si parte dalle regole di Bleepers (Copia NBA). Le regole diverse le scriverà l'utente.
