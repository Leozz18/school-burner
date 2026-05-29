/* =========================================================================
 * Exam Annominator — particles.js
 * Sistema di particelle: fuoco, cenere, esplosioni, frammenti di lettere,
 * scintille laser e coriandoli di vittoria. Tutto disegnato su canvas.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});
  const { rand, pick } = EA;

  class ParticleSystem {
    constructor(max = 1600) {
      this.list = [];
      this.max = max;
    }

    clear() {
      this.list.length = 0;
    }

    _push(p) {
      if (this.list.length < this.max) this.list.push(p);
    }

    // Fiammata (fuoco che sale e si dissolve)
    fire(x, y, n = 4) {
      for (let i = 0; i < n; i++) {
        this._push({
          type: 'fire',
          x: x + rand(-8, 8),
          y: y + rand(-8, 8),
          vx: rand(-1.2, 1.2),
          vy: rand(-3.2, -1),
          life: 0,
          max: rand(22, 42),
          size: rand(4, 11),
          rot: 0,
          spin: 0,
        });
      }
    }

    // Cenere che vola verso l'alto
    ash(x, y, n = 6) {
      for (let i = 0; i < n; i++) {
        this._push({
          type: 'ash',
          x: x + rand(-12, 12),
          y: y + rand(-6, 6),
          vx: rand(-0.8, 0.8),
          vy: rand(-2.4, -0.6),
          life: 0,
          max: rand(50, 100),
          size: rand(1.5, 3.5),
          rot: 0,
          spin: 0,
        });
      }
    }

    // Frammenti di lettere con gravità (effetto martello)
    letters(x, y, str, n = 8) {
      const chars = (str || '#').replace(/\s/g, '').split('');
      const count = Math.min(n, Math.max(3, chars.length));
      for (let i = 0; i < count; i++) {
        this._push({
          type: 'letter',
          char: chars[i % chars.length] || '#',
          x: x + rand(-10, 10),
          y: y + rand(-8, 8),
          vx: rand(-4, 4),
          vy: rand(-7, -2),
          life: 0,
          max: rand(60, 100),
          size: rand(12, 22),
          rot: rand(0, 6.28),
          spin: rand(-0.3, 0.3),
          gravity: 0.4,
          color: pick(['#1a1a1a', '#2b2b2b', '#0d0d0d']),
        });
      }
    }

    // Detriti generici (esplosione/laser): pezzetti di carta
    debris(x, y, n = 14, color) {
      for (let i = 0; i < n; i++) {
        const a = rand(0, 6.28);
        const sp = rand(2, 9);
        this._push({
          type: 'debris',
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 2,
          life: 0,
          max: rand(40, 80),
          size: rand(3, 8),
          rot: rand(0, 6.28),
          spin: rand(-0.4, 0.4),
          gravity: 0.35,
          color: color || pick(['#f5f1e6', '#d8d2c0', '#bdb6a0']),
        });
      }
    }

    // Esplosione: onda di fuoco + scintille
    explosion(x, y, radius = 90) {
      const n = 36;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + rand(-0.2, 0.2);
        const sp = rand(3, 10);
        this._push({
          type: 'spark',
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0,
          max: rand(20, 40),
          size: rand(3, 7),
          rot: 0,
          spin: 0,
          color: pick(['#ffd23f', '#ff8c00', '#ff2e63', '#fff4cc']),
        });
      }
      // Anello d'urto
      this._push({ type: 'shock', x, y, life: 0, max: 18, size: 4, vx: 0, vy: 0, rot: 0, spin: 0, radius });
      this.fire(x, y, 16);
    }

    // Scintilla laser
    laserSpark(x, y) {
      for (let i = 0; i < 3; i++) {
        this._push({
          type: 'spark',
          x,
          y,
          vx: rand(-3, 3),
          vy: rand(-3, 3),
          life: 0,
          max: rand(10, 22),
          size: rand(2, 4),
          rot: 0,
          spin: 0,
          color: pick(['#00f6ff', '#aef9ff', '#ffffff']),
        });
      }
    }

    // Pioggia di coriandoli (vittoria) — coordinate schermo, non mondo
    confetti(w, h, n = 160) {
      for (let i = 0; i < n; i++) {
        this._push({
          type: 'confetti',
          screen: true,
          x: rand(0, w),
          y: rand(-h, 0),
          vx: rand(-1.5, 1.5),
          vy: rand(2, 6),
          life: 0,
          max: rand(120, 260),
          size: rand(5, 11),
          rot: rand(0, 6.28),
          spin: rand(-0.3, 0.3),
          gravity: 0.05,
          color: pick(['#ff2e63', '#ffd23f', '#00f6ff', '#7cff6b', '#c77dff']),
        });
      }
    }

    update() {
      const l = this.list;
      for (let i = l.length - 1; i >= 0; i--) {
        const p = l[i];
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        if (p.gravity) p.vy += p.gravity;
        p.rot += p.spin || 0;
        if (p.type === 'fire' || p.type === 'ash') p.vx *= 0.96;
        if (p.type === 'spark' || p.type === 'debris') p.vx *= 0.97;
        if (p.life >= p.max) l.splice(i, 1);
      }
    }

    // cam: {x,y} per convertire mondo->schermo. Le particelle "screen" ignorano la camera.
    draw(ctx, cam) {
      for (const p of this.list) {
        const sx = p.screen ? p.x : p.x - cam.x;
        const sy = p.screen ? p.y : p.y - cam.y;
        const t = p.life / p.max;
        const alpha = 1 - t;

        switch (p.type) {
          case 'fire': {
            const r = p.size * (1 + t);
            const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r);
            g.addColorStop(0, `rgba(255,244,200,${alpha})`);
            g.addColorStop(0.4, `rgba(255,140,0,${alpha * 0.9})`);
            g.addColorStop(1, 'rgba(255,46,99,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sx, sy, r, 0, 6.28);
            ctx.fill();
            break;
          }
          case 'ash':
            ctx.fillStyle = `rgba(${120 + (p.size * 10) | 0},${110},${110},${alpha * 0.8})`;
            ctx.beginPath();
            ctx.arc(sx, sy, p.size, 0, 6.28);
            ctx.fill();
            break;
          case 'spark':
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(sx, sy, p.size, 0, 6.28);
            ctx.fill();
            ctx.globalAlpha = 1;
            break;
          case 'shock': {
            ctx.strokeStyle = `rgba(255,210,63,${alpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(sx, sy, p.radius * t, 0, 6.28);
            ctx.stroke();
            break;
          }
          case 'letter': {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.rot);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.font = `bold ${p.size}px Georgia, serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.char, 0, 0);
            ctx.restore();
            ctx.globalAlpha = 1;
            break;
          }
          case 'debris':
          case 'confetti': {
            ctx.save();
            ctx.translate(sx, sy);
            ctx.rotate(p.rot);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
            ctx.restore();
            ctx.globalAlpha = 1;
            break;
          }
        }
      }
    }
  }

  EA.ParticleSystem = ParticleSystem;
})();
