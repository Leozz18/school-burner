/* =========================================================================
 * Exam Annominator — entities.js
 * Player (platformer con collisioni), Enemy (spettri delle materie),
 * Projectile (razzo). Le "parole" del documento sono semplici oggetti dati
 * gestiti dal Game, non classi.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});
  const C = EA.CONST;
  const { clamp, aabb, rand } = EA;

  /* ----------------------------- PLAYER ----------------------------- */
  class Player {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.w = C.PLAYER_W;
      this.h = C.PLAYER_H;
      this.vx = 0;
      this.vy = 0;
      this.onGround = false;
      this.facing = 1;
      this.hp = C.PLAYER_MAX_HP;
      this.invuln = 0; // frame di invulnerabilità dopo un colpo
      this.weapon = 0;
      this.walkPhase = 0;
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(game) {
      const input = game.input;
      const left = input.keys['a'] || input.keys['arrowleft'];
      const right = input.keys['d'] || input.keys['arrowright'];
      const jump = input.keys['w'] || input.keys['arrowup'] || input.keys[' '];

      this.vx = 0;
      if (left) { this.vx = -C.MOVE_SPEED; this.facing = -1; }
      if (right) { this.vx = C.MOVE_SPEED; this.facing = 1; }
      if (this.vx) this.walkPhase += 0.25;

      if (jump && this.onGround) {
        this.vy = C.JUMP_VELOCITY;
        this.onGround = false;
        EA.audio.jump();
      }

      this.vy += C.GRAVITY;
      this.vy = clamp(this.vy, -20, 20);

      // Movimento + collisioni asse per asse contro le parole "solide"
      this.x += this.vx;
      this._collideAxis(game, 'x');
      this.y += this.vy;
      this.onGround = false;
      this._collideAxis(game, 'y');

      // Pavimento del livello (base delle pagine)
      const floor = game.level.floorY - this.h;
      if (this.y >= floor) {
        this.y = floor;
        this.vy = 0;
        this.onGround = true;
      }

      // Limiti orizzontali del mondo
      this.x = clamp(this.x, 0, game.level.width - this.w);

      // Caduta nel vuoto (sotto il livello) → danno + respawn
      if (this.y > game.level.height + 200) {
        this.damage(game, 1);
        this.x = 80;
        this.y = game.level.floorY - this.h - 4;
        this.vy = 0;
      }

      if (this.invuln > 0) this.invuln--;
    }

    _collideAxis(game, axis) {
      for (const word of game.level.solids) {
        if (!word.alive) continue;
        if (!aabb(this, word)) continue;
        if (axis === 'x') {
          if (this.vx > 0) this.x = word.x - this.w;
          else if (this.vx < 0) this.x = word.x + word.w;
          this.vx = 0;
        } else {
          if (this.vy > 0) {
            this.y = word.y - this.h;
            this.onGround = true;
          } else if (this.vy < 0) {
            this.y = word.y + word.h;
          }
          this.vy = 0;
        }
      }
    }

    damage(game, amount) {
      if (this.invuln > 0) return;
      this.hp -= amount;
      this.invuln = 70;
      EA.audio.hit();
      game.shake = 10;
      if (this.hp <= 0) game.gameOver();
    }

    draw(ctx, cam) {
      const x = this.x - cam.x;
      const y = this.y - cam.y;
      if (this.invuln > 0 && (this.invuln >> 2) & 1) return; // lampeggio

      ctx.save();
      ctx.translate(x + this.w / 2, y + this.h / 2);
      ctx.scale(this.facing, 1);

      const legSwing = Math.sin(this.walkPhase) * (this.onGround && this.vx ? 6 : 0);

      // gambe
      ctx.fillStyle = '#1b2a4a';
      ctx.fillRect(-10, 8, 7, 16 + legSwing);
      ctx.fillRect(3, 8, 7, 16 - legSwing);
      // corpo (tunica da guerriero della maturità)
      ctx.fillStyle = '#2e7d5b';
      ctx.fillRect(-12, -10, 24, 22);
      // cintura
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(-12, 8, 24, 4);
      // testa
      ctx.fillStyle = '#f4c79a';
      ctx.fillRect(-9, -26, 18, 16);
      // tocco da laurea
      ctx.fillStyle = '#0b0b14';
      ctx.fillRect(-13, -30, 26, 5);
      ctx.fillRect(-4, -34, 8, 5);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(0, -33, 9, 2); // nappina
      // occhi
      ctx.fillStyle = '#0b0b14';
      ctx.fillRect(2, -22, 3, 3);
      ctx.restore();

      // Indicatore di mira (braccio/arma verso il mouse)
      const ang = Math.atan2(game_aim_dy, game_aim_dx);
      void ang; // l'arma viene disegnata dal modulo weapons
    }
  }

  // Variabili condivise per la mira (popolate dal Game ad ogni frame)
  let game_aim_dx = 1;
  let game_aim_dy = 0;
  Player.setAim = (dx, dy) => {
    game_aim_dx = dx;
    game_aim_dy = dy;
  };

  /* ----------------------------- ENEMY ------------------------------ */
  class Enemy {
    constructor(x, y, name) {
      this.x = x;
      this.y = y;
      this.w = 46;
      this.h = 46;
      this.name = name;
      this.hp = 3;
      this.maxHp = 3;
      this.alive = true;
      this.phase = rand(0, 6.28);
      this.baseY = y;
      this.hue = (Math.random() * 360) | 0;
      this.hitFlash = 0;
    }

    get cx() { return this.x + this.w / 2; }
    get cy() { return this.y + this.h / 2; }

    update(game) {
      const p = game.player;
      this.phase += 0.04;
      // fluttua + insegue lentamente il giocatore
      this.x += clamp(p.cx - this.cx, -1.1, 1.1);
      this.y = this.baseY + Math.sin(this.phase) * 26;
      this.baseY += clamp(p.cy - this.cy, -0.5, 0.5);
      this.baseY = clamp(this.baseY, 20, game.level.floorY - 80);
      if (this.hitFlash > 0) this.hitFlash--;

      // contatto col giocatore
      if (aabb(this, p)) p.damage(game, 1);
    }

    damage(game, amount) {
      this.hp -= amount;
      this.hitFlash = 6;
      if (this.hp <= 0) {
        this.alive = false;
        game.onEnemyKilled(this);
      }
    }

    draw(ctx, cam) {
      const x = this.x - cam.x;
      const y = this.y - cam.y;
      const c = this.hitFlash > 0 ? '#ffffff' : `hsl(${this.hue},70%,55%)`;

      // corpo fantasma
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + this.w / 2, y + this.h / 2 - 4, this.w / 2, Math.PI, 0);
      ctx.lineTo(x + this.w, y + this.h);
      for (let i = 0; i < 4; i++) {
        ctx.lineTo(x + this.w - (i + 0.5) * (this.w / 4), y + this.h - 6);
        ctx.lineTo(x + this.w - (i + 1) * (this.w / 4), y + this.h);
      }
      ctx.closePath();
      ctx.fill();
      // occhi
      ctx.fillStyle = '#0b0b14';
      ctx.fillRect(x + 12, y + 16, 6, 8);
      ctx.fillRect(x + 28, y + 16, 6, 8);

      // targhetta col nome della materia
      ctx.font = 'bold 11px Rajdhani, sans-serif';
      ctx.textAlign = 'center';
      const label = this.name.length > 14 ? this.name.slice(0, 13) + '…' : this.name;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(x + this.w / 2 - tw / 2, y - 18, tw, 14);
      ctx.fillStyle = '#ffd23f';
      ctx.fillText(label, x + this.w / 2, y - 7);

      // barra vita
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(x + 6, y + this.h + 2, this.w - 12, 3);
      ctx.fillStyle = '#ff2e63';
      ctx.fillRect(x + 6, y + this.h + 2, (this.w - 12) * (this.hp / this.maxHp), 3);
    }
  }

  /* --------------------------- PROJECTILE --------------------------- */
  class Projectile {
    constructor(x, y, vx, vy) {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.w = 14;
      this.h = 8;
      this.alive = true;
      this.life = 0;
      this.trailTick = 0;
    }

    update(game) {
      this.life++;
      this.x += this.vx;
      this.y += this.vy;
      this.vy += C.GRAVITY * 0.12; // il razzo plana leggermente

      // scia di fuoco
      if ((this.trailTick = (this.trailTick + 1) % 2) === 0)
        game.particles.fire(this.x, this.y, 1);

      // collisione con qualsiasi parola del documento, nemici, pavimento o fine vita
      let hit = this.y >= game.level.floorY || this.life > 200;
      if (!hit) {
        for (const w of game.level.words) {
          if (w.alive && aabb(this, w)) { hit = true; break; }
        }
      }
      if (!hit) {
        for (const e of game.enemies) {
          if (e.alive && aabb(this, e)) { hit = true; break; }
        }
      }
      if (this.x < 0 || this.x > game.level.width) hit = true;

      if (hit) {
        this.alive = false;
        game.explode(this.x, this.y, 110);
      }
    }

    draw(ctx, cam) {
      const x = this.x - cam.x;
      const y = this.y - cam.y;
      const ang = Math.atan2(this.vy, this.vx);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillStyle = '#cfd8dc';
      ctx.fillRect(-8, -4, 14, 8);
      ctx.fillStyle = '#ff2e63';
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.lineTo(12, 0);
      ctx.lineTo(6, 4);
      ctx.fill();
      ctx.restore();
    }
  }

  EA.Player = Player;
  EA.Enemy = Enemy;
  EA.Projectile = Projectile;
})();
