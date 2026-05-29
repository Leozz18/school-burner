# School Burner

**Celebra la fine della scuola superiore distruggendo i tuoi file di studio — in totale privacy.**

Questo repository raccoglie due esperienze web **100% lato client**: nessun file viene mai caricato su un server. PDF, DOCX e immagini restano solo sul tuo dispositivo mentre li “liberi” con fuoco, martello, laser o esplosioni.

---

## Cosa trovi qui

| Progetto | Tipo | Descrizione |
|----------|------|-------------|
| [**SchoolBurner**](#schoolburner) | SPA interattiva | Drag & drop di un file → scegli un’arma → animazioni cinematiche di distruzione → popup celebrativo |
| [**Exam Annominator**](#exam-annominator) | Videogioco 2D arcade | Il documento diventa il livello: piattaforme di testo, spettri delle materie, 4 armi, barra “Integrità File” fino alla vittoria |

Entrambi condividono lo stesso obiettivo emotivo: **chiudere un capitolo scolastico in modo catartico e divertente**, senza compromettere la privacy.

---

## Privacy

- Nessun backend, nessun analytics sui file
- Lettura in memoria tramite API del browser (`File`, `ArrayBuffer`, canvas)
- Ideale da aprire in locale o da hostare come sito statico (GitHub Pages, Netlify, ecc.)

---

## SchoolBurner

SPA dark mode in **React 19 + TypeScript + Vite + Tailwind CSS 4**. Perfetta per una sessione rapida: carichi un incubo scolastico e lo annienti con un’arma a scelta.

### Armi

| Tasto / UI | Arma | Effetto |
|------------|------|---------|
| Falò | Fiamme | Il file brucia fino alle ceneri |
| Lanciafiamme | Getto continuo | Carbonizza il documento |
| Martello | Click ripetuti | Crepe e frammenti con gravità |
| Tritadocumenti | Animazione | Striscioline che cadono |

### Avvio

```bash
npm install
npm run dev
```

Apri l’URL di Vite (di solito `http://localhost:5173`).

### Build

```bash
npm run build
npm run preview
```

### Suoni

Effetti sintetizzati con la **Web Audio API**. Per MP3 personalizzati: `public/sounds/` (vedi `public/sounds/README.md`).

---

## Exam Annominator

Videogioco **HTML5 Canvas + JavaScript puro**, menu in **Tailwind** (CDN). Il PDF multipagina diventa un mondo a scorrimento orizzontale; il testo estratto forma piattaforme e muri; le parole chiave diventano nemici fluttuanti (“Integrali”, “Leopardi”, “Guerra Fredda”…).

### Controlli

| Input | Azione |
|-------|--------|
| `WASD` / frecce | Muovi e salta |
| Mouse | Mira |
| Click (tenuto) | Attacca |
| `1`–`4` | Martello · Lanciafiamme · Razzo · Laser |

### Obiettivo

Portare **Integrità File** da 100% a 0%. A fine livello: **MATURITÀ CONQUISTATA!** con coriandoli. Tre colpi dagli spettri → **BOCCIATO!**

### Avvio

Servi la cartella via HTTP (consigliato per il worker di pdf.js):

```bash
cd exam-annominator
npx serve .
```

Oppure `python -m http.server` dalla stessa cartella.

Documentazione dettagliata: [`exam-annominator/README.md`](exam-annominator/README.md).

### Stack tecnico del gioco

- **pdf.js** — render pagine + estrazione testo per piattaforme
- **mammoth** — testo da DOCX
- Particelle custom (fuoco, cenere, esplosioni, frammenti di lettere)
- Buchi reali nel foglio con `destination-out` sui canvas delle pagine

---

## Struttura del repository

```
school-burner/
├── src/                    # SchoolBurner (React)
├── public/
├── exam-annominator/       # Exam Annominator (Canvas)
│   ├── index.html
│   └── js/
├── package.json
└── README.md               # ← sei qui
```

---

## Requisiti

- **SchoolBurner**: Node.js 18+ (consigliato 20+)
- **Exam Annominator**: browser moderno + connessione internet solo per i CDN (Tailwind, pdf.js, mammoth) al primo caricamento

---

## Licenza

Progetto didattico / personale. Sentiti libero di forkare, migliorare o usarlo per la tua maturità.

---

## Autore

[Leozz18](https://github.com/Leozz18)

*Buona distruzione dei compiti. 🔥📚*
