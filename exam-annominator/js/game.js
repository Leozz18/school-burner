/* =========================================================================
 * Exam Annominator — game.js
 * Motore: game loop, input, camera, collisioni, rendering, HUD, distruzione
 * dello sfondo (buchi nel foglio), condizioni di vittoria/sconfitta.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});
  const C = EA.CONST;
  const { clamp, rand, dist2 } = EA;

  const WEAPON_EMOJI = ['🔨', '🔥', '🚀', '⚡'];
  const WEAPON_COLOR = ['#cfd8dc', '#ff8c00', '#ff2e63', '#00f6ff'];

  class Game {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = new EA.ParticleSystem();
      this.state = 'menu';

      this.input = { keys: {}, mouseDown: false, mouse: { x: C.VIEW_W / 2, y: C.VIEW_H / 2 } };
      this.aim = { dx: 1, dy: 0, wx: 0, wy: 0 };
      this.cam = { x: 0, y: 0 };
      this.shake = 0;

      this.melee = { timer: 0 };
      this.laser = { active: false, x: 0, timer: 0 };
      this.weaponCd = 0;

      this._cacheDom();
      this._bindInput();
      this._loop = this._loop.bind(this);
      requestAnimationFrame(this._loop);
    }

    _cacheDom() {
      this.dom = {
        hud: document.getElementById('hud'),
        integrityVal: document.getElementById('integrity-val'),
        integrityBar: document.getElementById('integrity-bar'),
        fileLabel: document.getElementById('file-label'),
        hearts: document.getElementById('hearts'),
        score: document.getElementById('score'),
        kills: document.getElementById('kills'),
        slots: [...document.querySelectorAll('.weapon-slot')],
        winScreen: document.getElementById('win-screen'),
        loseScreen: document.getElementById('lose-screen'),
        startScreen: document.getElementById('start-screen'),
        winMsg: document.getElementById('win-msg'),
        winScore: document.getElementById('win-score'),
        winKills: document.getElementById('win-kills'),
      };
    }

    _bindInput() {
      window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        this.input.keys[k] = true;
        if (k >= '1' && k <= '4') this.setWeapon(+k - 1);
        if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      });
      window.addEventListener('keyup', (e) => {
        this.input.keys[e.key.toLowerCase()] = false;
      });

      const setMouse = (e) => {
        const r = this.canvas.getBoundingClientRect();
        this.input.mouse.x = ((e.clientX - r.left) / r.width) * this.canvas.width;
        this.input.mouse.y = ((e.clientY - r.top) / r.height) * this.canvas.height;
      };
      this.canvas.addEventListener('mousemove', setMouse);
      this.canvas.addEventListener('mousedown', (e) => {
        setMouse(e);
        this.input.mouseDown = true;
        EA.audio.resume();
      });
      window.addEventListener('mouseup', () => (this.input.mouseDown = false));
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    setWeapon(i) {
      if (i < 0 || i > 3) return;
      if (this.player) this.player.weapon = i;
      this._activeWeapon = i;
      this.dom.slots.forEach((s, idx) => s.classList.toggle('active', idx === i));
    }

    /* ----------------------- AVVIO LIVELLO ----------------------- */
    start(level) {
      this.level = level;
      level.pages.forEach((p) => (p.ctx = p.canvas.getContext('2d')));
      this.player = new EA.Player(80, level.floorY - C.PLAYER_H - 4);
      this.enemies = [];
      this.projectiles = [];
      this.particles.clear();
      this.score = 0;
      this.kills = 0;
      this.shake = 0;
      this._spawnEnemies();
      this.setWeapon(0);

      this.dom.fileLabel.textContent = level.fileName;
      this.dom.hud.classList.remove('hidden');
      this.dom.startScreen.classList.add('hidden');
      this.dom.winScreen.classList.add('hidden');
      this.dom.winScreen.classList.remove('flex');
      this.dom.loseScreen.classList.add('hidden');
      this.dom.loseScreen.classList.remove('flex');
      this.state = 'play';
    }

    _spawnEnemies() {
      const kw = this.level.keywords.length ? this.level.keywords : EA.DEFAULT_SUBJECTS;
      const count = clamp(kw.length, 6, C.MAX_ENEMIES);
      for (let i = 0; i < count; i++) {
        const x = rand(C.VIEW_W * 0.6, this.level.width - 80);
        const y = rand(40, this.level.floorY - 160);
        this.enemies.push(new EA.Enemy(x, y, kw[i % kw.length]));
      }
    }

    /* ----------------------- DISTRUZIONE ----------------------- */
    punchHole(x, y, w, h) {
      for (const page of this.level.pages) {
        if (x + w < page.x || x > page.x + page.w) continue;
        const lx = x - page.x;
        page.ctx.save();
        page.ctx.globalCompositeOperation = 'destination-out';
        page.ctx.beginPath();
        page.ctx.ellipse(lx + w / 2, y + h / 2, w / 2 + 3, h / 2 + 3, 0, 0, 6.28);
        page.ctx.fill();
        page.ctx.restore();
      }
    }

    punchCircle(x, y, r) {
      for (const page of this.level.pages) {
        if (x + r < page.x || x - r > page.x + page.w) continue;
        const lx = x - page.x;
        page.ctx.save();
        page.ctx.globalCompositeOperation = 'destination-out';
        page.ctx.beginPath();
        page.ctx.arc(lx, y, r, 0, 6.28);
        page.ctx.fill();
        page.ctx.restore();
      }
    }

    sliceColumn(bx) {
      this.punchHole(bx - 5, 0, 10, this.level.height);
    }

    destroyWord(word, cause) {
      if (!word.alive) return;
      word.alive = false;
      this.level.remainingMass -= word.mass;
      this.punchHole(word.x - 4, word.y - 4, word.w + 8, word.h + 8);
      const cx = word.x + word.w / 2;
      const cy = word.y + word.h / 2;
      if (cause === 'hammer') this.particles.letters(cx, cy, word.str);
      else if (cause === 'fire') this.particles.ash(cx, cy, 8);
      else if (cause === 'laser') this.particles.debris(cx, cy, 6);
      else this.particles.debris(cx, cy, 10);
      this.score += Math.ceil(word.mass);
      this._checkWin();
    }

    explode(x, y, r) {
      EA.audio.explosion();
      this.shake = 16;
      this.particles.explosion(x, y, r);
      this.punchCircle(x, y, r);
      const r2 = r * r;
      for (const w of this.level.words) {
        if (w.alive && dist2(x, y, w.x + w.w / 2, w.y + w.h / 2) < r2) this.destroyWord(w, 'explosion');
      }
      for (const e of this.enemies) {
        if (e.alive && dist2(x, y, e.cx, e.cy) < r2) e.damage(this, 3);
      }
    }

    onEnemyKilled() {
      this.kills++;
      this.score += 50;
      EA.audio.hit();
    }

    _checkWin() {
      if (this.state !== 'play') return;
      if (this.level.remainingMass / this.level.totalMass <= C.WIN_THRESHOLD) this.win();
    }

    win() {
      this.state = 'win';
      this.input.mouseDown = false;
      EA.audio.victory();
      this.particles.confetti(C.VIEW_W, C.VIEW_H, 200);
      this.dom.winMsg.textContent = `"${this.level.fileName}" è stato ridotto in pixel!`;
      this.dom.winScore.textContent = this.score;
      this.dom.winKills.textContent = this.kills;
      this.dom.hud.classList.add('hidden');
      this.dom.winScreen.classList.remove('hidden');
      this.dom.winScreen.classList.add('flex');
    }

    gameOver() {
      if (this.state !== 'play') return;
      this.state = 'lose';
      this.input.mouseDown = false;
      this.dom.hud.classList.add('hidden');
      this.dom.loseScreen.classList.remove('hidden');
      this.dom.loseScreen.classList.add('flex');
    }

    /* ----------------------- UPDATE ----------------------- */
    _update() {
      if (this.state === 'play') {
        // mira
        const p = this.player;
        this.aim.wx = this.input.mouse.x + this.cam.x;
        this.aim.wy = this.input.mouse.y + this.cam.y;
        let dx = this.aim.wx - p.cx;
        let dy = this.aim.wy - p.cy;
        const len = Math.hypot(dx, dy) || 1;
        this.aim.dx = dx / len;
        this.aim.dy = dy / len;

        p.update(this);
        EA.weaponUpdate(this);
        for (const e of this.enemies) if (e.alive) e.update(this);
        for (const pr of this.projectiles) if (pr.alive) pr.update(this);
        this.projectiles = this.projectiles.filter((pr) => pr.alive);
        this.enemies = this.enemies.filter((e) => e.alive || e.hitFlash > 0);

        if (this.melee.timer > 0) this.melee.timer--;
        if (this.laser.timer > 0) this.laser.timer--;
        else this.laser.active = false;

        // camera
        this.cam.x = clamp(p.cx - C.VIEW_W / 2, 0, Math.max(0, this.level.width - C.VIEW_W));
        this.cam.y = clamp(p.cy - C.VIEW_H / 2, 0, Math.max(0, this.level.height - C.VIEW_H));

        EA.Player.setAim(this.aim.dx, this.aim.dy);
        this._updateHud();
      }

      if (this.shake > 0) this.shake *= 0.85;
      this.particles.update();
    }

    _updateHud() {
      const pct = clamp((this.level.remainingMass / this.level.totalMass) * 100, 0, 100);
      this.dom.integrityVal.textContent = Math.ceil(pct) + '%';
      this.dom.integrityBar.style.width = pct + '%';
      this.dom.score.textContent = this.score;
      this.dom.kills.textContent = this.kills;
      const hp = clamp(Math.round(this.player.hp), 0, C.PLAYER_MAX_HP);
      this.dom.hearts.textContent = '❤️'.repeat(hp) + '🖤'.repeat(C.PLAYER_MAX_HP - hp);
    }

    /* ----------------------- RENDER ----------------------- */
    _render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, C.VIEW_W, C.VIEW_H);
      ctx.fillStyle = '#0b0b14';
      ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);

      if (!this.level) return;

      const sx = this.shake > 0.5 ? rand(-this.shake, this.shake) : 0;
      const sy = this.shake > 0.5 ? rand(-this.shake, this.shake) : 0;
      const cam = { x: this.cam.x - sx, y: this.cam.y - sy };

      // sfondo pagine (solo quelle visibili)
      for (const page of this.level.pages) {
        if (page.x + page.w < cam.x || page.x > cam.x + C.VIEW_W) continue;
        ctx.drawImage(page.canvas, page.x - cam.x, page.y - cam.y);
      }

      // parole che bruciano (overlay colore) + post-it delle immagini
      for (const w of this.level.words) {
        if (!w.alive) continue;
        if (w.sticky) {
          const x = w.x - cam.x,
            y = w.y - cam.y;
          ctx.fillStyle = '#ffe066';
          ctx.fillRect(x, y, w.w, w.h);
          ctx.fillStyle = '#1a1a1a';
          ctx.font = 'bold 15px Rajdhani, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(w.str, x + w.w / 2, y + w.h / 2);
        }
        if (w.burn > 0) {
          const x = w.x - cam.x,
            y = w.y - cam.y;
          ctx.fillStyle = w.burn < 0.5 ? 'rgba(255,46,99,0.55)' : 'rgba(20,20,20,0.7)';
          ctx.fillRect(x, y, w.w, w.h);
        }
      }

      for (const e of this.enemies) if (e.alive) e.draw(ctx, cam);
      for (const pr of this.projectiles) pr.draw(ctx, cam);

      if (this.player) {
        this.player.draw(ctx, cam);
        this._drawWeapon(ctx, cam);
      }

      // raggio laser
      if (this.laser.active && this.state === 'play') {
        const bx = this.laser.x - cam.x;
        ctx.save();
        ctx.globalAlpha = 0.85;
        const grad = ctx.createLinearGradient(bx - 6, 0, bx + 6, 0);
        grad.addColorStop(0, 'rgba(0,246,255,0)');
        grad.addColorStop(0.5, '#aef9ff');
        grad.addColorStop(1, 'rgba(0,246,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(bx - 6, 0, 12, C.VIEW_H);
        ctx.restore();
      }

      this.particles.draw(ctx, cam);
    }

    _drawWeapon(ctx, cam) {
      const p = this.player;
      const hx = p.cx - cam.x + this.aim.dx * 16;
      const hy = p.cy - cam.y + this.aim.dy * 10 - 2;
      const i = p.weapon;

      // arco dello swing del martello
      if (i === 0 && this.melee.timer > 0) {
        ctx.strokeStyle = 'rgba(255,210,63,0.8)';
        ctx.lineWidth = 5;
        const a0 = Math.atan2(this.aim.dy, this.aim.dx);
        ctx.beginPath();
        ctx.arc(p.cx - cam.x, p.cy - cam.y, 40, a0 - 0.8, a0 + 0.8);
        ctx.stroke();
      }

      ctx.save();
      ctx.shadowColor = WEAPON_COLOR[i];
      ctx.shadowBlur = 10;
      ctx.font = '22px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(WEAPON_EMOJI[i], hx, hy);
      ctx.restore();
    }

    _loop() {
      this._update();
      this._render();
      requestAnimationFrame(this._loop);
    }
  }

  EA.Game = Game;
})();
