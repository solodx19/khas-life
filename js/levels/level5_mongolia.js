// LEVEL 5: MONGOLIA — The Promised Steppe (Open Steppe Horseback Finale)
window.KHA = window.KHA || {};

window.KHA.Level5 = (() => {
  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;

    const gerCorral = { x: 805, y: 270, r: 78 };

    const player = {
      x: 130,
      y: 375,
      facing: 1,
      walkPhase: 0,
      stamina: 100,
      boostTimer: 0,
      hp: 4,
      invuln: 0
    };

    const baseSpeed = (perks.l6FastHorse || perks.l5FastHorse) ? 235 : 195;
    const yakAura = (perks.l6YakAura || perks.l5YakAura) ? 135 : 100;

    // 4 Roaming Mongolian Yaks to herd into the Grand Ger Corral!
    const yaks = [
      { x: 280, y: 245, vx: 0, vy: 0, home: false, bob: 0 },
      { x: 420, y: 455, vx: 0, vy: 0, home: false, bob: 1.2 },
      { x: 560, y: 255, vx: 0, vy: 0, home: false, bob: 2.4 },
      { x: 240, y: 475, vx: 0, vy: 0, home: false, bob: 3.6 }
    ];

    // Rolling Steppe Tumble-Boulders / Wind Gusts
    const hazards = [];
    let hazardCd = 2.0;

    // Buuz Dumplings & Warm Airag Bowls
    const treats = [];
    let treatCd = 2.5;

    let score = 0;
    let time = 0;
    let eagleX = -60;
    let gallopSfxCd = 0;

    function update(dt) {
      time += dt;
      eagleX = (eagleX + 75 * dt) % (W + 180);
      if (player.invuln > 0) player.invuln -= dt;
      if (gallopSfxCd > 0) gallopSfxCd -= dt;

      // Horseback movement (8 directions across the Mongolian steppe!)
      let dx = 0, dy = 0;
      if (engine.isDown('KeyW') || engine.isDown('ArrowUp')) dy -= 1;
      if (engine.isDown('KeyS') || engine.isDown('ArrowDown')) dy += 1;
      if (engine.isDown('KeyA') || engine.isDown('ArrowLeft')) dx -= 1;
      if (engine.isDown('KeyD') || engine.isDown('ArrowRight')) dx += 1;

      const boosting = engine.isDown('Space') && player.stamina > 5;
      if (boosting && (dx || dy)) {
        player.stamina = Math.max(0, player.stamina - 34 * dt);
        if (Math.random() < 0.35) engine.spawnParticles(player.x - player.facing * 20, player.y + 8, '#fde68a', 2, 70);
      } else {
        player.stamina = Math.min(100, player.stamina + (perks.l5FastHorse ? 26 : 19) * dt);
      }

      const spd = baseSpeed * (boosting ? 1.55 : 1);
      if (dx || dy) {
        const l = Math.hypot(dx, dy);
        player.x = Math.max(42, Math.min(W - 42, player.x + (dx / l) * spd * dt));
        player.y = Math.max(190, Math.min(H - 36, player.y + (dy / l) * spd * dt));
        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
        player.walkPhase += dt * (boosting ? 18 : 11);
        if (gallopSfxCd <= 0) {
          engine.sfx.gallop();
          gallopSfxCd = boosting ? 0.24 : 0.38;
        }
      }

      // Herd Yaks toward the Grand Ger Corral!
      let yaksHome = 0;
      yaks.forEach((y) => {
        y.bob += dt * 5;
        if (y.home) {
          yaksHome++;
          return;
        }
        const dPlayer = Math.hypot(y.x - player.x, y.y - player.y);
        if (dPlayer < yakAura && dPlayer > 1) {
          // Gentle herding nudge away from Kha + subtly biased toward the Ger!
          const pushX = (y.x - player.x) / dPlayer;
          const pushY = (y.y - player.y) / dPlayer;
          const toGerX = (gerCorral.x - y.x);
          const toGerY = (gerCorral.y - y.y);
          const dGer = Math.hypot(toGerX, toGerY) || 1;
          y.vx += (pushX * 155 + (toGerX / dGer) * 115) * dt * 3;
          y.vy += (pushY * 155 + (toGerY / dGer) * 115) * dt * 3;
        }
        y.x = Math.max(50, Math.min(W - 50, y.x + y.vx * dt));
        y.y = Math.max(195, Math.min(H - 42, y.y + y.vy * dt));
        y.vx *= 0.92;
        y.vy *= 0.92;

        if (Math.hypot(y.x - gerCorral.x, y.y - gerCorral.y) < gerCorral.r) {
          y.home = true;
          yaksHome++;
          score += 250;
          engine.sfx.pickup();
          engine.spawnParticles(y.x, y.y, '#4ade80', 16, 160);
          engine.spawnPopup(y.x, y.y - 30, 'YAK HERDED! +250 🐃', '#4ade80');
        }
      });

      // Spawn Steppe Wind-Boulders
      hazardCd -= dt;
      if (hazardCd <= 0) {
        hazards.push({
          x: W + 30,
          y: 210 + Math.random() * 290,
          vx: -(160 + Math.random() * 90),
          r: 18,
          rot: 0
        });
        hazardCd = 1.65 + Math.random() * 0.9;
      }

      for (let i = hazards.length - 1; i >= 0; i--) {
        const h = hazards[i];
        h.x += h.vx * dt;
        h.rot -= dt * 6;
        if (h.x < -50) { hazards.splice(i, 1); continue; }
        if (player.invuln <= 0 && Math.hypot(player.x - h.x, player.y - h.y) < 34) {
          player.hp--;
          player.invuln = 1.3;
          engine.sfx.hurt();
          engine.addShake(9);
          engine.spawnPopup(player.x, player.y - 60, 'STEPPE GUST! 💨', '#f87171');
          hazards.splice(i, 1);
          if (player.hp <= 0) {
            engine.failLevel('Got knocked off the stallion by a rogue Gobi sandstorm gust!');
            return;
          }
        }
      }

      // Spawn Mongolian Buuz Dumplings & Airag
      treatCd -= dt;
      if (treatCd <= 0 && treats.length < 3) {
        treats.push({
          x: 140 + Math.random() * 540,
          y: 225 + Math.random() * 265,
          kind: Math.random() < 0.5 ? 'buuz' : 'airag'
        });
        treatCd = 3.2;
      }

      for (let i = treats.length - 1; i >= 0; i--) {
        const t = treats[i];
        if (Math.hypot(player.x - t.x, player.y - t.y) < 40) {
          score += 120;
          player.stamina = 100;
          engine.sfx.pickup();
          engine.spawnPopup(t.x, t.y - 25, t.kind === 'buuz' ? 'BUUZ +120 🥟' : 'AIRAG +120 🥛', '#fde047');
          treats.splice(i, 1);
        }
      }

      // All 4 yaks home -> Ride into the Grand Ger!
      if (yaksHome === yaks.length && Math.hypot(player.x - gerCorral.x, player.y - gerCorral.y) < gerCorral.r) {
        engine.completeLevel(
          score + player.hp * 200 + 500,
          'Kha herded the yaks, conquered the Mongolian steppe on horseback, and arrived home at the Grand Ger!'
        );
      }
    }

    function drawHorseAndKha(ctx) {
      ctx.save();
      ctx.translate(player.x, player.y);
      const gallopBob = Math.abs(Math.sin(player.walkPhase)) * -5;
      const f = player.facing;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(0, 8, 36, 10, 0, 0, Math.PI * 2); ctx.fill();

      ctx.translate(0, gallopBob);

      // Mongolian Stallion
      ctx.save();
      if (f < 0) ctx.scale(-1, 1);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      // Legs animated
      const leg = Math.sin(player.walkPhase) * 11;
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#451a03';
      ctx.beginPath();
      ctx.moveTo(-16, -6); ctx.lineTo(-18 - leg, 10);
      ctx.moveTo(-8, -6);  ctx.lineTo(-8 + leg, 10);
      ctx.moveTo(12, -6);  ctx.lineTo(14 + leg, 10);
      ctx.moveTo(20, -6);  ctx.lineTo(22 - leg, 10);
      ctx.stroke();
      // Horse body
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, -14, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Flowing tail
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.quadraticCurveTo(-40, -12 + Math.sin(time * 8) * 5, -38, 2);
      ctx.stroke();
      // Neck & Head
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(16, -20);
      ctx.lineTo(30, -40);
      ctx.lineTo(42, -32);
      ctx.lineTo(28, -12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Mane
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(16, -34, 8, 16);
      ctx.restore();

      // Kha riding tall in Mongolian traditional embroidered shirt + peace face!
      window.KHA.Assets.drawKha(ctx, 0, -12, {
        outfit: 'mongolia',
        face: 'peace',
        scale: 0.88,
        facing: f,
        ridingHorse: true,
        hurt: player.invuln > 0
      });

      ctx.restore();
    }

    function draw(ctx) {
      // Golden-hour Mongolian sky
      const sky = ctx.createLinearGradient(0, 0, 0, 195);
      sky.addColorStop(0, '#1d4ed8');
      sky.addColorStop(0.6, '#60a5fa');
      sky.addColorStop(1, '#fde68a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 195);

      // Snow-capped Altai Mountains
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(0, 195);
      ctx.lineTo(120, 90);
      ctx.lineTo(250, 165);
      ctx.lineTo(410, 75);
      ctx.lineTo(570, 160);
      ctx.lineTo(740, 82);
      ctx.lineTo(960, 175);
      ctx.lineTo(960, 195);
      ctx.closePath();
      ctx.fill();
      // Snow peaks
      ctx.fillStyle = '#f8fafc';
      [[120, 90], [410, 75], [740, 82]].forEach(([mx, my]) => {
        ctx.beginPath();
        ctx.moveTo(mx, my);
        ctx.lineTo(mx - 26, my + 24);
        ctx.lineTo(mx + 26, my + 24);
        ctx.closePath();
        ctx.fill();
      });

      // Soaring Golden Eagle
      ctx.save();
      ctx.translate(eagleX - 40, 62 + Math.sin(time * 2.5) * 8);
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 3;
      const flap = Math.sin(time * 7) * 6;
      ctx.beginPath();
      ctx.moveTo(-16, flap); ctx.quadraticCurveTo(-8, -8, 0, 0);
      ctx.quadraticCurveTo(8, -8, 16, flap);
      ctx.stroke();
      ctx.restore();

      // Vast Mongolian Steppe Plains
      const grass = ctx.createLinearGradient(0, 185, 0, H);
      grass.addColorStop(0, '#65a30d');
      grass.addColorStop(0.5, '#15803d');
      grass.addColorStop(1, '#14532d');
      ctx.fillStyle = grass;
      ctx.fillRect(0, 185, W, H - 185);

      // Wind-swept grass tufts
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 34; i++) {
        const gx = (i * 97) % W;
        const gy = 210 + ((i * 53) % 300);
        const sway = Math.sin(time * 3 + i) * 5;
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx + sway, gy - 10);
        ctx.stroke();
      }

      // Grand Ger (Yurt) & Glowing Corral!
      const allHome = yaks.every((y) => y.home);
      ctx.save();
      ctx.translate(gerCorral.x, gerCorral.y);
      ctx.beginPath();
      ctx.arc(0, 0, gerCorral.r, 0, Math.PI * 2);
      ctx.fillStyle = allHome ? 'rgba(250, 204, 21, 0.28)' : 'rgba(255, 255, 255, 0.12)';
      ctx.fill();
      ctx.strokeStyle = allHome ? '#fde047' : '#cbd5e1';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);

      // White Mongolian Ger
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 3;
      ctx.fillRect(-46, -24, 92, 38);
      ctx.strokeRect(-46, -24, 92, 38);
      ctx.beginPath();
      ctx.moveTo(-52, -24);
      ctx.lineTo(0, -54);
      ctx.lineTo(52, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Decorative red ger door & blue band
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-46, -24, 92, 6);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, -10, 20, 24);
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(allHome ? '★ RIDE HOME HERE! ★' : 'GRAND GER CORRAL', 0, 32);
      ctx.restore();

      // Treats (Buuz / Airag)
      treats.forEach((t) => {
        ctx.save();
        ctx.translate(t.x, t.y + Math.sin(time * 5 + t.x) * 4);
        ctx.fillStyle = '#fef3c7';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#111';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.kind === 'buuz' ? 'BUUZ' : 'AIRAG', 0, 3);
        ctx.restore();
      });

      // Yaks
      yaks.forEach((y) => {
        ctx.save();
        ctx.translate(y.x, y.y + Math.sin(y.bob) * 2);
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.ellipse(0, 6, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
        // Shaggy dark brown Mongolian Yak
        ctx.fillStyle = y.home ? '#166534' : '#292524';
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.ellipse(0, -10, 20, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(16, -14, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Curved horns
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(14, -22); ctx.lineTo(10, -30);
        ctx.moveTo(20, -22); ctx.lineTo(25, -30);
        ctx.stroke();
        if (y.home) {
          ctx.fillStyle = '#4ade80';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✓', 0, -28);
        }
        ctx.restore();
      });

      // Steppe Wind-Boulders
      hazards.forEach((h) => {
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.fillStyle = '#a8a29e';
        ctx.strokeStyle = '#292524';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, h.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#e7e5e4';
        ctx.beginPath();
        ctx.moveTo(-8, -5); ctx.lineTo(7, 6);
        ctx.stroke();
        ctx.restore();
      });

      // Kha on Stallion!
      drawHorseAndKha(ctx);

      // Top HUD
      const homeCount = yaks.filter((y) => y.home).length;
      engine.drawHudBar(20, 14, 240, 24, homeCount / yaks.length, '#22c55e', `YAKS HERDED: ${homeCount} / ${yaks.length}`);
      engine.drawHudBar(278, 14, 210, 24, player.stamina / 100, '#f59e0b', 'GALLOP BOOST [SPACE]');

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(506, 12, 434, 28, 8);
      ctx.fill();
      ctx.font = 'bold 12.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = allHome ? '#fde047' : '#e2e8f0';
      ctx.fillText(
        allHome
          ? `ALL YAKS HOME! RIDE TO THE GRAND GER! | ${Math.floor(score)}`
          : `HERD YAKS TO THE GER | ${'❤️'.repeat(Math.max(0, player.hp))} | ${Math.floor(score)}`,
        723, 30
      );
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
