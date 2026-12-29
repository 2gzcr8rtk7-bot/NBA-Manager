# Paddock – istruzioni per Claude

- Rispondi sempre in italiano, in modo semplice, senza termini tecnici.
- **Prima di pubblicare qualsiasi modifica** manda un rendering (come appare su iPhone) e aspetta che l'utente scriva **"pubblica"**.
- **Mai dati inventati**: solo quello che si legge nelle foto o che scrive l'utente. Le news usano solo fatti ricavati dai risultati, senza dichiarazioni finte.
- **Pubblicazione**: aumenta `CACHE` in `sw.js` e i `?v=` in `index.html` e nella lista `BASE`. Immagini cambiate = nome nuovo.
- Dynasty-league non va mai modificato.
- Niente loghi ufficiali F1/squadre: grafica propria ispirata alle schermate TV (nero, rosso, Titillium).

## Cos'è
App dal 27/12/2026 al posto di Front Office NBA (salvata nel ramo `archivio-nba`). Due fratelli, `Panno27` (P1) e `AlbaF193` (P2), giocano a F1 25 (stagione 2026) su PS5 contro il computer. Le auto definitive le dirà l'utente (Impostazioni → Auto). Nome "Paddock" provvisorio. Icona nostra v4 (semaforo + pista, senza scritta, 29/12): il 29/12 l'utente ha mandato un logo con il marchio ufficiale F1, non usato.

## File (nessuna costruzione: si modificano direttamente)
- `dati.js` piloti, squadre, circuiti, punti.
- `leggi.js` lettura foto sul telefono (Tesseract in `lettura/`): la foto intera serve per il titolo e per trovare dove stanno le righe; poi ogni riga viene ritagliata, raddrizzata, ingrandita e letta da sola più volte (vince il valore letto uguale due volte, altrimenti campo giallo). Una riga illeggibile resta vuota nella revisione con la sua posizione: mai saltarla in silenzio. Provata su risultati gara e griglia; schermata qualifiche mai vista.
- `app.js` dati (`localStorage` `f1_dati`), calcoli (`calc`), schermate (`VI`), revisione, condivisione (link `#g=`, codice, file).
- `news.js` articoli automatici. `stile.css` grafica. `sw.js` uso senza rete.
- Menu (28/12): solo barra in basso con 5 voci dirette, ogni destinazione in un solo posto: Classifiche (Piloti, Costruttori, Statistiche, Confronto) · Gare (calendario+risultati+carica foto) · Home · News · Altro. La Home parla del campionato, non della sfida tra fratelli.
- Scuderie: stemma nostro (colore + sigla, `bad`), non i loghi ufficiali; l'utente può mettere una propria immagine per squadra (`f1_loghi`, solo sul telefono).
- Classifica azzerata il 28/12 (dati versione 2, copia in `f1_dati_prima`); da lì in poi i dati degli utenti non si toccano.
- Punti: gara 25-18-15-12-10-8-6-4-2-1, sprint 8…1, nessun punto per il giro veloce.
- Sigla di AlbaF193 (P2): sempre `DAN` (scelta dall'utente il 28/12), fissa in `cod()`.
- Pagina ferma (29/12): scorre solo `#main` (`scorri()`), mai la finestra; la barra in basso è fissa e si crea una volta sola. Non usare `scrollTo`/`scrollY` della finestra.
