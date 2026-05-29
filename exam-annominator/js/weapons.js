/* =========================================================================
 * Exam Annominator — weapons.js
 * Logica dei 4 strumenti di distruzione. Ogni arma agisce sulle "parole"
 * del documento (game.level.words) e sui nemici, delegando gli effetti
 * visivi/sonori a particles/audio e i "buchi" nello sfondo al Game.
 * ========================================================================= */
(function () {
  const EA = (window.EA = window.EA || {});
  const { aabb, inCone, dist2 } = EA;

  // Metadati (l'HUD è già in HTML, qui servono solo per logica/cooldown)
  const WEAPONS = [
    { id: 'hammer', cooldown: 22, auto: false },
    { id: 'flame', cooldown: 0, auto: true },
    { id: 'rocket', cooldown: 34, auto: false },
    { id: 'laser', cooldown: 0, auto: true },
  ];

  function rectFromCenter(cx, cy, w, h) {
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  function update(game) {
    const p = game.player;
    if (game.weaponCd > 0) game.weaponCd--;
    if (!game.input.mouseDown) return;

    const w = WEAPONS[p.weapon];
    const aim = game.aim;

    switch (w.id) {
      /* ---------------- 1 · MARTELLO DA GUERRA ---------------- */
      case 'hammer': {
        if (game.weaponCd > 0) break;
        game.weaponCd = w.cooldown;
        game.melee.timer = 10; // animazione swing
        EA.audio.hammer();
        game.shake = Math.max(game.shake, 4);

        const hx = p.cx + aim.dx * 34;
        const hy = p.cy + aim.dy * 34;
        const box = rectFromCenter(hx, hy, 70, 70);

        for (const word of game.level.words) {
          if (word.alive && aabb(box, word)) game.destroyWord(word, 'hammer');
        }
        for (const e of game.enemies) {
          if (e.alive && aabb(box, e)) e.damage(game, 2);
        }
        break;
      }

      /* ---------------- 2 · LANCIAFIAMME ---------------- */
      case 'flame': {
        const dir = Math.atan2(aim.dy, aim.dx);
        const range = 220;
        const half = 0.42;
        EA.audio.fire();

        // getto di particelle
        for (let i = 0; i < 5; i++) {
          const d = Math.random() * range;
          const spread = (Math.random() - 0.5) * half * 2;
          const a = dir + spread;
          game.particles.fire(p.cx + Math.cos(a) * d, p.cy + Math.sin(a) * d, 1);
        }

        for (const word of game.level.words) {
          if (!word.alive) continue;
          if (inCone(word.x + word.w / 2, word.y + word.h / 2, p.cx, p.cy, dir, half, range)) {
            word.burn = (word.burn || 0) + 0.12;
            if (word.burn >= 1) game.destroyWord(word, 'fire');
          }
        }
        for (const e of game.enemies) {
          if (e.alive && inCone(e.cx, e.cy, p.cx, p.cy, dir, half, range)) {
            e.damage(game, 0.08);
          }
        }
        break;
      }

      /* ---------------- 3 · LANCIARAZZI ---------------- */
      case 'rocket': {
        if (game.weaponCd > 0) break;
        game.weaponCd = w.cooldown;
        EA.audio.shoot();
        const speed = 13;
        game.projectiles.push(
          new EA.Projectile(p.cx, p.cy, aim.dx * speed, aim.dy * speed),
        );
        break;
      }

      /* ---------------- 4 · TRITADOCUMENTI LASER ---------------- */
      case 'laser': {
        EA.audio.laser();
        // Raggio verticale alla x del mouse (taglia il foglio dall'alto in basso)
        const bx = game.aim.wx;
        game.laser.active = true;
        game.laser.x = bx;
        game.laser.timer = 4;

        const column = { x: bx - 8, y: 0, w: 16, h: game.level.height };
        for (const word of game.level.words) {
          if (word.alive && aabb(column, word)) game.destroyWord(word, 'laser');
        }
        for (const e of game.enemies) {
          if (e.alive && aabb(column, e)) e.damage(game, 0.25);
        }
        // incide lo sfondo + scintille lungo la colonna
        game.sliceColumn(bx);
        for (let i = 0; i < 2; i++)
          game.particles.laserSpark(bx, Math.random() * game.level.height);
        break;
      }
    }
    void dist2;
  }

  EA.WEAPONS = WEAPONS;
  EA.weaponUpdate = update;
})();
