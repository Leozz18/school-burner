/* =========================================================================
 * Exam Annominator — loaders.js
 * Trasforma un file (PDF / DOCX / immagine) in un "livello":
 *   - pagine renderizzate su canvas (sfondo/mappa)
 *   - parole-piattaforma con coordinate nel mondo
 *   - keyword per i nomi dei nemici
 * Tutto avviene in memoria: nessun upload, privacy totale.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});
  const C = EA.CONST;
  const { clamp, rand } = EA;

  // Configura il worker di pdf.js (se presente)
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  function makeWord(str, x, y, w, h) {
    const ww = Math.max(w, 10);
    const hh = clamp(h, 8, 60);
    return {
      str,
      x,
      y,
      w: ww,
      h: hh,
      alive: true,
      burn: 0,
      mass: Math.max(2, str.replace(/\s/g, '').length),
      solid: hh >= 20 || ww >= 150, // titoli e blocchi grandi = piattaforme calpestabili
    };
  }

  // Mantiene al massimo N parole per pagina, preferendo le più "grandi"
  function sampleWords(words) {
    if (words.length <= C.MAX_WORDS_PER_PAGE) return words;
    return words
      .slice()
      .sort((a, b) => b.w * b.h - a.w * a.h)
      .slice(0, C.MAX_WORDS_PER_PAGE);
  }

  // Estrae keyword "interessanti" per battezzare i nemici
  function extractKeywords(strings, limit = 24) {
    const freq = new Map();
    for (const s of strings) {
      for (const raw of s.split(/[^\p{L}\p{N}]+/u)) {
        const t = raw.trim();
        const low = t.toLowerCase();
        if (t.length < 4 || t.length > 18) continue;
        if (EA.STOPWORDS.has(low)) continue;
        if (/^\d+$/.test(t)) continue;
        const score = (freq.get(t) || 0) + 1 + (t[0] === t[0].toUpperCase() ? 0.5 : 0);
        freq.set(t, score);
      }
    }
    const sorted = [...freq.entries()].sort((a, b) => b[1] - a[1]).map((e) => e[0]);
    const out = sorted.slice(0, limit);
    if (out.length < 6) out.push(...EA.DEFAULT_SUBJECTS);
    return [...new Set(out)];
  }

  function finalizeLevel(fileName, pages, words) {
    const sampled = [];
    // sampleWords è già applicato per-pagina dai loader; qui consolidiamo
    words.forEach((w) => sampled.push(w));
    const solids = sampled.filter((w) => w.solid);
    const width = pages.length ? pages[pages.length - 1].x + pages[pages.length - 1].w : C.VIEW_W;
    const totalMass = sampled.reduce((s, w) => s + w.mass, 0) || 1;
    return {
      fileName,
      pages,
      words: sampled,
      solids,
      keywords: extractKeywords(sampled.map((w) => w.str)),
      width: Math.max(width, C.VIEW_W),
      height: C.PAGE_H,
      floorY: C.PAGE_H,
      totalMass,
      remainingMass: totalMass,
    };
  }

  /* ----------------------------- PDF ----------------------------- */
  async function loadPdf(arrayBuffer, fileName) {
    if (!window.pdfjsLib) throw new Error('pdf.js non disponibile');
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    const n = Math.min(pdf.numPages, C.MAX_PAGES);
    const pages = [];
    const words = [];
    let offsetX = 0;

    for (let i = 1; i <= n; i++) {
      const page = await pdf.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = C.PAGE_H / base.height;
      const vp = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(vp.width);
      canvas.height = Math.ceil(vp.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f5f1e6';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;

      const tc = await page.getTextContent();
      const pageWords = [];
      for (const item of tc.items) {
        const str = (item.str || '').trim();
        if (!str) continue;
        const t = pdfjsLib.Util.transform(vp.transform, item.transform);
        const fh = Math.hypot(t[2], t[3]) || 12;
        if (fh < 6) continue;
        const w = Math.max(item.width * scale, str.length * fh * 0.42);
        const x = offsetX + t[4];
        const y = t[5] - fh;
        pageWords.push(makeWord(str, x, clamp(y, 0, C.PAGE_H - 8), w, fh));
      }

      pages.push({ canvas, x: offsetX, y: 0, w: canvas.width, h: canvas.height });
      sampleWords(pageWords).forEach((w) => words.push(w));
      offsetX += canvas.width;
    }
    return finalizeLevel(fileName, pages, words);
  }

  /* ------------------- TESTO -> PAGINE (DOCX/TXT) ------------------- */
  function renderTextPages(text, fileName) {
    const PW = C.PAGE_W_SYNTH;
    const PH = C.PAGE_H;
    const margin = 70;
    const lineH = 30;
    const fontSize = 19;
    const maxLines = Math.floor((PH - margin * 2) / lineH);

    const tokens = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
    const pages = [];
    const words = [];
    let offsetX = 0;

    const measurer = document.createElement('canvas').getContext('2d');
    measurer.font = `${fontSize}px Georgia, serif`;

    let idx = 0;
    while (idx < tokens.length && pages.length < C.MAX_PAGES) {
      const canvas = document.createElement('canvas');
      canvas.width = PW;
      canvas.height = PH;
      const ctx = canvas.getContext('2d');
      // carta
      ctx.fillStyle = '#f5f1e6';
      ctx.fillRect(0, 0, PW, PH);
      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      for (let ly = margin; ly < PH - margin; ly += lineH) {
        ctx.beginPath();
        ctx.moveTo(margin, ly + lineH - 6);
        ctx.lineTo(PW - margin, ly + lineH - 6);
        ctx.stroke();
      }
      ctx.fillStyle = '#1a1a1a';
      ctx.font = `${fontSize}px Georgia, serif`;
      ctx.textBaseline = 'top';

      let line = 0;
      let x = margin;
      const pageWords = [];
      while (idx < tokens.length && line < maxLines) {
        const tok = tokens[idx];
        const tw = measurer.measureText(tok + ' ').width;
        if (x + tw > PW - margin) {
          line++;
          x = margin;
          if (line >= maxLines) break;
        }
        const y = margin + line * lineH;
        ctx.fillText(tok, x, y);
        pageWords.push(makeWord(tok, offsetX + x, y, measurer.measureText(tok).width, fontSize));
        x += tw;
        idx++;
      }

      pages.push({ canvas, x: offsetX, y: 0, w: PW, h: PH });
      sampleWords(pageWords).forEach((w) => words.push(w));
      offsetX += PW;
    }

    if (!pages.length) {
      // fallback: pagina vuota con messaggio
      const canvas = document.createElement('canvas');
      canvas.width = PW;
      canvas.height = PH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#f5f1e6';
      ctx.fillRect(0, 0, PW, PH);
      pages.push({ canvas, x: 0, y: 0, w: PW, h: PH });
    }
    return finalizeLevel(fileName, pages, words);
  }

  async function loadDocx(arrayBuffer, fileName) {
    if (!window.mammoth) throw new Error('mammoth non disponibile');
    const res = await mammoth.extractRawText({ arrayBuffer });
    const text = (res.value || '').trim() || 'Documento senza testo estraibile';
    return renderTextPages(text, fileName);
  }

  /* ----------------------------- IMMAGINE ----------------------------- */
  function loadImage(file, fileName) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const scale = C.PAGE_H / img.height;
        const w = Math.max(C.VIEW_W, Math.round(img.width * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = C.PAGE_H;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0b0b14';
        ctx.fillRect(0, 0, w, C.PAGE_H);
        const dw = img.width * scale;
        ctx.drawImage(img, (w - dw) / 2, 0, dw, C.PAGE_H);
        URL.revokeObjectURL(url);

        // Genera blocchi-piattaforma "appunti" con materie di default
        const words = [];
        const subjects = EA.DEFAULT_SUBJECTS.slice();
        for (let i = 0; i < 18; i++) {
          const s = subjects[i % subjects.length];
          const bw = 70 + s.length * 9;
          const bx = rand(40, w - bw - 40);
          const by = rand(60, C.PAGE_H - 160);
          const word = makeWord(s, bx, by, bw, 34);
          word.solid = true;
          word.sticky = true; // disegnato come post-it dal Game
          words.push(word);
        }
        const pages = [{ canvas, x: 0, y: 0, w, h: C.PAGE_H }];
        resolve(finalizeLevel(fileName, pages, words));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Immagine non valida'));
      };
      img.src = url;
    });
  }

  /* ----------------------------- DISPATCHER ----------------------------- */
  EA.loadFile = async function (file) {
    const name = file.name || 'file';
    const ext = name.split('.').pop().toLowerCase();
    const type = file.type || '';

    if (ext === 'pdf' || type === 'application/pdf') {
      return loadPdf(await file.arrayBuffer(), name);
    }
    if (ext === 'docx' || type.includes('word')) {
      return loadDocx(await file.arrayBuffer(), name);
    }
    if (type.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'].includes(ext)) {
      return loadImage(file, name);
    }
    // fallback: prova a leggerlo come testo
    const txt = await file.text();
    return renderTextPages(txt || 'File non supportato', name);
  };
})();
