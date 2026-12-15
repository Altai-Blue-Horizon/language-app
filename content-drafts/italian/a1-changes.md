# Italian A1: what must change

14 Dec 2026. `packs/it-a1.json` (20 units, 100 lessons, 1,012 new words and phrases, 1,572 sentences) measured against the learning rules of
14 Dec 2026 and the CEFR A1 can-dos. Nothing in A1 was changed. The numbers come from `tools/measure.mjs`; with `--words` it names every word:

`node content-drafts/italian/tools/measure.mjs packs/it-a1.json --words`

## In short

A1 covers its can-dos well and every sentence passes the app's checks. What it lacks is practice material for the new exercise ladder:
more than half of its words can't be asked in a gap yet, almost none has four choices, and about a quarter appear in only one sentence.

## 1. Practice material (blocks the new ladder)

| Unit | New words and phrases | Words with no gap of their own | Gap, but never 4 choices | Only one sentence | No sentence of 3 to 9 words |
| --- | --- | --- | --- | --- | --- |
| ciao | 53 | 2 | 26 | 8 | 3 |
| lavoro | 53 | 26 | 23 | 6 | 0 |
| al-bar | 54 | 27 | 21 | 6 | 0 |
| al-ristorante | 51 | 35 | 11 | 9 | 0 |
| che-ore-sono | 51 | 30 | 16 | 12 | 0 |
| famiglia | 49 | 29 | 15 | 14 | 0 |
| persone | 50 | 16 | 29 | 13 | 0 |
| vestiti | 51 | 27 | 19 | 8 | 1 |
| in-citta | 52 | 27 | 13 | 6 | 0 |
| casa | 50 | 37 | 11 | 10 | 0 |
| giornata | 48 | 19 | 18 | 5 | 0 |
| tempo-libero | 50 | 32 | 14 | 13 | 0 |
| tempo | 52 | 41 | 4 | 24 | 0 |
| viaggio | 49 | 23 | 19 | 14 | 0 |
| scuola | 50 | 32 | 12 | 16 | 0 |
| servizi | 50 | 30 | 10 | 21 | 0 |
| la-spesa | 51 | 7 | 40 | 22 | 1 |
| dati | 50 | 19 | 23 | 24 | 1 |
| weekend | 50 | 9 | 32 | 14 | 0 |
| messaggi | 48 | 12 | 25 | 17 | 0 |
| **all** | **1012** | **480** | **381** | **262** | **6** |

| What | Found | Change |
| --- | --- | --- |
| A gap for each word (first writing answer that counts) | 480 of 865 words are never the gap of a sentence: nearly all nouns, because gaps were put on articles and verbs | Move the gap onto the new word in sentences that exist already; write a sentence only where none fits |
| Four choices | 381 more words have a gap, but never with four choices the learner has met; only 4 words do | Add choices up to four. `tools/choices.mjs` makes them by rule for nouns, adjectives and verbs |
| Enough sentences | 262 items stand in only one sentence (66 of them phrases) | One more sentence each, best in a later lesson or unit, so it also recycles |
| Whole sentences to write and say | 6 items have no sentence of 3 to 9 words (*prego, benissimo, male, desidera?, pasticceria, ipsilon*) | One short sentence each |
| Phrases | 147 phrases can't be a gap: their words carry no dictionary form, and the app asks gaps only on words | A format gap, see `progress.md`; no content change |
| Pictures | 2 words have a picture; 435 are nouns with an article, most of them things you can draw | Picture ideas, unit by unit (below) |

Units to take first, most gaps missing: *tempo* (41 of 52), *casa* (37), *al-ristorante* (35), *scuola* (32), *tempo-libero* (32).

The two gap columns count words only (865); the others count words and phrases (1,012).

## 2. Content points

| Where | Point | Change |
| --- | --- | --- |
| *tempo*, lesson Gli animali | The animals are taught, the word *animale* isn't | A2 unit 1 teaches it; if A1 takes it later, remove it there |
| *scuola* | *ascoltate, aprite…* teach the instruction for a group; the instruction to one friend comes as *ripeti, scrivi, apri, chiudi, rispondi, gira* and in phrases (*scusa, fammi sapere*), never explained as a pattern | Enough for A1; A2 unit 4 explains it |
| *dal medico* (servizi) | One lesson on the body; no *mi sento*, no *da quanto tempo* | Enough for A1; A2 unit 3 goes on |
| lessons | No lesson names its grammar point (`concept` is empty in all 100) | Already on the list in `docs/status.md`; A2 fills it, so A1 should follow in the same way |
| *gap* with two choices | 302 sentences give two choices only; the app then adds a random known word, which can turn out right | Solved with the four choices above |
| task *tempo-passeggiata* | By the app's own rule its model answer fails the part "say your favourite season": *l'estate* isn't read as *estate* | List *l'estate, l'autunno, l'inverno* too, or let the app drop the article (`progress.md`, Format gaps). Look at every A1 task the same way |
| *in-piazza* | Rafael wants this story rewritten (`docs/status.md`) | Still open |

`docs/decisions.md` mentions verb forms without a dictionary form (*ho, hai, vado, faccio* at the start of a sentence). Checked: they stand
inside taught phrases (*fare colazione*, *avere paura*, *andare a letto*), where the phrase is the item. The answer counts for the phrase, never for the
verb. That is a rule of the app, not a slip in the pack.

## 3. CEFR A1 can-dos

Companion Volume (2020), in our words; page numbers in `research.md`.

| A1 can-do | Where A1 teaches it | Covered |
| --- | --- | --- |
| Greet, say goodbye, introduce oneself, ask how someone is | ciao | yes |
| Say where one lives, what one does, whom one knows; ask others | ciao, lavoro, famiglia, persone | yes |
| Understand and use numbers, prices, times, dates | al-bar, che-ore-sono, dati | yes |
| Ask for things and give things; order food and drink | al-bar, al-ristorante, la-spesa, vestiti | yes; giving something rests on *ecco, prego* |
| Follow short simple directions | in-citta | yes |
| Recognise signs, opening times, simple notices | che-ore-sono, viaggio, servizi | partly: no *vietato, entrata, uscita, spingere, tirare*. A2 units 8 and 9 teach *uscita* and *vietato*, nothing teaches the others |
| Describe people, objects, home in simple phrases | persone, vestiti, casa | yes, except shape (*rotondo* comes in A2 unit 2) |
| Say likes and dislikes | al-ristorante, tempo-libero | yes |
| Fill in a form with personal details | dati | yes |
| Write a short postcard or message | messaggi | yes |
| Leave a note saying where one has gone and when one will be back | messaggi | partly: the words are there, no task asks for it |
| Order something simple online | — | no: moved to A2 unit 7, with *ordinare, consegna, carrello* |
| Say where it hurts | servizi (dal-medico) | yes |
| Ask someone to repeat, say one hasn't understood | scuola | yes |
| Join a very simple shared task (*I do this, you do that*) | tempo-libero, scuola | partly: invitations yes, sharing out tasks no; A2 unit 4 has *Io lavo e tu asciughi* |
| Show that one understands someone's problem | servizi (*non ti preoccupare*) | partly: one phrase, no task |
| Introduce someone from a few prepared words | persone | partly: the words are there, no task asks for it |
| Use the simplest polite forms | ciao, al-bar, in-citta, servizi | yes; *Lei* from the first unit on |

Nothing missing here blocks A1. Two small additions are worth making when the gaps are done: a note as the unit task of *messaggi* (*Sono al mercato, torno alle
sei*), and *entrata, spingere* and *tirare* in *in-citta*.

## 4. Picture ideas

Words that can be drawn plainly, by unit. One simple object on a plain ground is enough unless noted.

- **lavoro:** insegnante, medico, cameriere, barista, autista, commesso, cuoco, infermiere (each with one tool of the trade), ufficio, scuola, negozio, ospedale, albergo, casa
- **al-bar, al-ristorante:** caffè, cappuccino, tè, acqua, succo, cioccolata, latte, cornetto, panino, torta, gelato, scontrino, zucchero, tavolo, menù, pizza, pasta, carne, pesce, verdura, insalata, formaggio, piatto, patata, uovo, pomodoro, riso, zuppa, conto, pane, olio, sale, bicchiere, bottiglia, pollo, gnocchi, spaghetti, lasagne, frutta
- **che-ore-sono:** orologio, mezzogiorno (sun high), mezzanotte (moon and clock), museo, supermercato, biblioteca, mattina, sera, notte
- **famiglia, persone:** famiglia, padre, madre, fratello, sorella, bambino, nonno, nonna, festa, cane, gatto, foto, capelli, occhi, occhiali, alto and basso, lungo and corto (in pairs)
- **vestiti:** giacca, maglietta, camicia, pantaloni, gonna, vestito, scarpe, maglione, cappello, the nine colours of this unit as patches, and *nero, azzurro, verde* from *persone*, borsa, zaino, calzini, cappotto, sciarpa
- **in-citta, viaggio:** piazza, strada, chiesa, ponte, stazione, fermata, autobus, tram, metropolitana, treno, barca, vaporetto, bicicletta, macchina, biglietto, mappa, binario, valigia, passaporto, aereo, aeroporto, nave, torre, monumento
- **casa:** appartamento, soggiorno, camera, bagno, cucina, balcone, giardino, finestra, letto, divano, sedia, armadio, lampada, porta, frigorifero, forno, lavatrice, doccia, specchio, chiave, quadro, scrivania; *su, sotto, dentro, fuori, davanti, dietro* with one cat and one box
- **giornata, tempo-libero:** svegliarsi, lavarsi, vestirsi, dormire, cucinare (one figure, one action), calcio, piscina, palestra, tennis, musica, chitarra, pianoforte, concerto, televisione, computer, libro, giornale, fumetto, cinema
- **tempo:** sole, pioggia, neve, vento, the four seasons with one tree, ombrello, montagna, lago, fiume, mare, bosco, albero, fiore, pianta, all ten animals
- **scuola, servizi:** classe, quaderno, penna, matita, libro, lavagna, francobollo, lettera, pacco, busta, bancomat, moneta, banconota, telefono, batteria, portafoglio, testa, mano, piede, gamba, pancia, medicina
- **la-spesa:** all fruit and vegetables, prosciutto, burro, biscotto, cioccolato, marmellata, miele, farina, lista, the shops by their window
- **weekend, messaggi:** spiaggia, isola, tenda, costume, sabbia, cielo, cartolina
