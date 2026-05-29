# Exam Annominator

Videogioco 2D arcade/cyberpunk: carica un file di studio (**PDF, DOCX o immagine**) e trasformalo in un **livello da distruggere** per celebrare la fine della scuola. Il documento diventa la mappa: testo e titoli sono piattaforme/muri, le parole chiave diventano gli "spettri delle materie" da abbattere.

> **Privacy totale**: tutto avviene nel browser. Nessun file viene mai inviato a un server.

## Come si gioca

Apri `index.html` in un browser moderno (serve connessione per i CDN di Tailwind, pdf.js e mammoth).

Per evitare problemi di CORS sui worker, è consigliato servirlo via HTTP:

```bash
cd exam-annominator
npx serve .          # poi apri l'URL indicato (es. http://localhost:3000)
# in alternativa: python -m http.server
```

Trascina un file nella zona di upload (o clicca per sceglierlo) e inizia a distruggere.

## Controlli

| Comando | Azione |
|---------|--------|
| `W` `A` `S` `D` / frecce | Muovi e salta |
| Mouse | Mira |
| Click sinistro (tieni premuto) | Attacca / spara |
| `1` | 🔨 Martello da guerra (mischia, spezza le lettere) |
| `2` | 🔥 Lanciafiamme (cono, le parole carbonizzano in cenere) |
| `3` | 🚀 Lanciarazzi (proiettile + esplosione ad area) |
| `4` | ⚡ Tritadocumenti laser (raggio verticale che affetta il foglio) |

## Obiettivo

Riduci l'**Integrità File** (in alto a destra) dal 100% allo 0% distruggendo testo e sfondo. A 0% il livello esplode in coriandoli e parte la schermata **MATURITÀ CONQUISTATA!**, da cui puoi caricare il file successivo. Attento agli spettri: tre contatti e sei **BOCCIATO**.

## Struttura del codice

```
exam-annominator/
├─ index.html          # cabinato, HUD, schermate (Tailwind)
└─ js/
   ├─ utils.js         # costanti, helper, collisioni AABB/cono
   ├─ audio.js         # SFX arcade sintetizzati (Web Audio API)
   ├─ particles.js     # fuoco, cenere, esplosioni, frammenti, coriandoli
   ├─ entities.js      # Player (platformer), Enemy, Projectile
   ├─ weapons.js       # logica delle 4 armi
   ├─ loaders.js       # PDF (pdf.js) / DOCX (mammoth) / immagine -> livello
   ├─ game.js          # game loop, camera, collisioni, distruzione, HUD, vittoria
   └─ main.js          # bootstrap, scaling responsive, upload, pulsanti
```

## Note tecniche

- **Rendering**: HTML5 Canvas in JavaScript puro (nessun framework di gioco).
- **PDF**: ogni pagina è renderizzata su canvas come sfondo; le pagine sono affiancate orizzontalmente formando un livello a scorrimento. Il testo estratto (`getTextContent`) genera le parole-piattaforma.
- **DOCX**: il testo (estratto con `mammoth`) viene impaginato su pagine sintetiche.
- **Immagini**: l'immagine è lo sfondo; vengono generati blocchi-appunti con le materie.
- **Distruzione dello sfondo**: i "buchi" nel foglio sono ottenuti con `globalCompositeOperation = 'destination-out'` sui canvas delle pagine.
- **Audio**: SFX generati a runtime. Per usare campioni reali, sostituisci i metodi `play*` in `audio.js` con `new Audio('...mp3')`.
