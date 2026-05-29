/* =========================================================================
 * Exam Annominator — utils.js
 * Costanti globali e funzioni di supporto. Tutto vive sotto window.EA.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});

  EA.CONST = {
    VIEW_W: 1280,
    VIEW_H: 720,
    PAGE_H: 720, // ogni pagina del documento è alta quanto la viewport
    PAGE_W_SYNTH: 1040, // larghezza pagina sintetizzata (DOCX/testo)
    MAX_PAGES: 8, // limite pagine per performance
    MAX_WORDS_PER_PAGE: 90, // limite "parole-piattaforma" per pagina
    GRAVITY: 0.7,
    MOVE_SPEED: 4.6,
    JUMP_VELOCITY: -15.5,
    PLAYER_W: 34,
    PLAYER_H: 52,
    MAX_ENEMIES: 14,
    PLAYER_MAX_HP: 3,
    WIN_THRESHOLD: 0.012, // si vince quando resta < 1.2% di "massa" del file
  };

  // Materie di default usate per immagini o file senza testo estraibile
  EA.DEFAULT_SUBJECTS = [
    'Matematica', 'Fisica', 'Latino', 'Storia', 'Filosofia', 'Inglese',
    'Chimica', 'Scienze', 'Arte', 'Geografia', 'Educazione Fisica',
    'Informatica', 'Verifica', 'Compito', 'Interrogazione', 'Maturità',
  ];

  // Stopwords italiane/inglesi: scartate quando si scelgono i nomi dei nemici
  EA.STOPWORDS = new Set(
    ('il lo la i gli le un uno una di a da in con su per tra fra del della dei degli ' +
      'delle al allo alla ai agli alle dal dalla nel nella sul sulla che chi cui non ' +
      'come dove quando perche e ed o od ma se anche pure piu meno questo quello sono ' +
      'era erano essere avere ha hanno si ci vi ne the of and to in for on with at by ' +
      'is are was were be been this that it as from or an a').split(' '),
  );

  EA.clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  EA.rand = (lo, hi) => lo + Math.random() * (hi - lo);
  EA.randInt = (lo, hi) => Math.floor(EA.rand(lo, hi + 1));
  EA.pick = (arr) => arr[(Math.random() * arr.length) | 0];
  EA.lerp = (a, b, t) => a + (b - a) * t;

  // Collisione AABB tra due rettangoli {x,y,w,h}
  EA.aabb = (a, b) =>
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  // Distanza al quadrato tra due punti
  EA.dist2 = (x1, y1, x2, y2) => {
    const dx = x2 - x1,
      dy = y2 - y1;
    return dx * dx + dy * dy;
  };

  // Un punto è dentro un cono? origine (ox,oy), direzione angolo dir, semiampiezza, raggio
  EA.inCone = (px, py, ox, oy, dir, halfAngle, range) => {
    const dx = px - ox,
      dy = py - oy;
    const d = Math.hypot(dx, dy);
    if (d > range || d < 1) return d <= range;
    const ang = Math.atan2(dy, dx);
    let diff = Math.abs(ang - dir);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    return diff <= halfAngle;
  };
})();
