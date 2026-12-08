// LEVEL 4: BALI CO-OP — 2 Mans Warmup → Monkey Brawl → Jungle ATV Run
window.KHA = window.KHA || {};

window.KHA.Level4 = (() => {
  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;
    const isTwoPlayer = perks.l4CoopMode === '2p';

    // Phase 1: 2_MANS | Phase 2: MONKEYS | Phase 3: ATV
    let phase = '2_MANS';
    let score = 0;
    let teamHp = 6;
    let maxTeamHp = 6;

    // Players
    const p1 = { x: 350, y: 390, facing: 1, walk: 0, punch: 0, cd: 0, hurt: 0, vy: 0, z: 0 };
    const p2 = { x: 520, y: 390, facing: -1, walk: 0, punch: 0, cd: 0, hurt: 0, vy: 0, z: 0 };

    // Stage 1: 2-Mans Hype Sync
    const prompts = [
      'SYNC SHADES & POSE! 😎',
      'CLINK ROOFTOP DRINKS! 🍹',
      'LOCK IN THE 2-MANS! 🤝',
      'DOUBLE PEACE SIGN! ✌️'
    ];
    let mansRound = 0;
    let mansTimer = 2.6;
    let p1Hit = false;
    let p2Hit = false;
    let hypeBonus = 0;

    // Stage 2: Monkey Brawl
    let monkeysLeftToSpawn = 10;
    let monkeysDefeated = 0;
    const totalMonkeys = 10;
    const monkeys = [];
    let monkeySpawnCd = 0.7;

    // Stage 3: Jungle ATV Run
    let atvDist = 0;
    const atvGoal = 1750;
    let atvScroll = 0;
    let atvSpawnCd = 0.8;
    const atvObstacles = [];
    const atvPickups = [];

    function triggerDapShockwave() {
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      engine.sfx.dap();
      engine.addShake(11);
      engine.spawnParticles(mx, my - 35, '#fbbf24', 24, 240);
      engine.spawnPopup(mx, my - 80, '🤝 2-MANS DOUBLE DAP!!', '#fde047');
      monkeys.forEach((m) => {
        if (Math.hypot(m.x - mx, m.y - my) < 190) {
          m.hp -= 2;
          m.vx = (m.x >= mx ? 1 : -1) * 260;
          m.stun = 0.45;
        }
      });
    }

    function update2Mans(dt) {
      mansTimer -= dt;
      const p1Press = engine.wasPressed('Space') || engine.wasPressed('KeyF');
      const p2Press = isTwoPlayer
        ? (engine.wasPressed('Enter') || engine.wasPressed('ShiftRight') || engine.wasPressed('Slash'))
        : false;

      if (p1Press && !p1Hit) {
        p1Hit = true;
        p1.punch = 0.25;
        engine.sfx.click();
        engine.spawnPopup(p1.x, p1.y - 95, 'P1 READY! 🔥', '#fbbf24');
        if (!isTwoPlayer) {
          p2Hit = true;
          p2.punch = 0.25;
        }
      }
      if (p2Press && !p2Hit) {
        p2Hit = true;
        p2.punch = 0.25;
        engine.sfx.click();
        engine.spawnPopup(p2.x, p2.y - 95, 'P2 READY! 🔥', '#38bdf8');
      }

      if (p1Hit && p2Hit) {
        hypeBonus++;
        score += 150;
        engine.sfx.dap();
        engine.spawnParticles(435, 320, '#fbbf24', 18, 200);
        engine.spawnPopup(435, 250, '2-MANS LOCKED IN! +150', '#4ade80');
        nextMansRound();
      } else if (mansTimer <= 0) {
        engine.spawnPopup(435, 250, 'AWKWARD SILENCE 😅', '#f87171');
        nextMansRound();
      }
    }

    function nextMansRound() {
      mansRound++;
      p1Hit = false;
      p2Hit = false;
      mansTimer = 2.6;
      if (mansRound >= prompts.length) {
        teamHp = Math.min(8, 6 + Math.floor(hypeBonus / 2));
        maxTeamHp = teamHp;
        phase = 'MONKEYS';
        engine.setButtonLabels({ a: '👊 PUNCH', b: '🤝 DAP', joy: 'BRAWL MOVE' });
        p1.x = 300; p1.y = 390; p1.facing = 1;
        p2.x = 560; p2.y = 390; p2.facing = -1;
        engine.sfx.monkey();
        engine.spawnPopup(W / 2, 180, '🐒 MONKEYS STOLE THE SHADES! FIGHT!', '#fbbf24');
      }
    }

    function updateMonkeys(dt) {
      // P1 Movement (WASD)
      let dx1 = 0, dy1 = 0;
      if (engine.isDown('KeyW')) dy1 -= 1;
      if (engine.isDown('KeyS')) dy1 += 1;
      if (engine.isDown('KeyA')) dx1 -= 1;
      if (engine.isDown('KeyD')) dx1 += 1;
      if (!isTwoPlayer) {
        if (engine.isDown('ArrowUp')) dy1 -= 1;
        if (engine.isDown('ArrowDown')) dy1 += 1;
        if (engine.isDown('ArrowLeft')) dx1 -= 1;
        if (engine.isDown('ArrowRight')) dx1 += 1;
      }
      if (dx1 || dy1) {
        const l = Math.hypot(dx1, dy1);
        p1.x = Math.max(45, Math.min(W - 45, p1.x + (dx1 / l) * 235 * dt));
        p1.y = Math.max(255, Math.min(505, p1.y + (dy1 / l) * 180 * dt));
        if (dx1 !== 0) p1.facing = dx1 > 0 ? 1 : -1;
        p1.walk += dt * 11;
      }

      // P2 Movement (Arrows in 2P, smart AI Wingman in Solo!)
      let dx2 = 0, dy2 = 0;
      let p2WantAttack = false;
      if (isTwoPlayer) {
        if (engine.isDown('ArrowUp')) dy2 -= 1;
        if (engine.isDown('ArrowDown')) dy2 += 1;
        if (engine.isDown('ArrowLeft')) dx2 -= 1;
        if (engine.isDown('ArrowRight')) dx2 += 1;
        p2WantAttack = engine.wasPressed('Enter') || engine.wasPressed('ShiftRight') || engine.wasPressed('Slash');
      } else {
        // AI Wingman chases nearest monkey
        let nearest = null, bestD = 9999;
        monkeys.forEach((m) => {
          const d = Math.hypot(m.x - p2.x, m.y - p2.y);
          if (d < bestD) { bestD = d; nearest = m; }
        });
        if (nearest) {
          const tx = nearest.x + (p2.x < nearest.x ? -42 : 42);
          dx2 = tx - p2.x;
          dy2 = nearest.y - p2.y;
          if (Math.hypot(dx2, dy2) < 18) { dx2 = 0; dy2 = 0; }
          if (bestD < 64 && p2.cd <= 0) p2WantAttack = true;
        }
      }
      if (dx2 || dy2) {
        const l = Math.hypot(dx2, dy2);
        p2.x = Math.max(45, Math.min(W - 45, p2.x + (dx2 / l) * 220 * dt));
        p2.y = Math.max(255, Math.min(505, p2.y + (dy2 / l) * 170 * dt));
        if (dx2 !== 0) p2.facing = dx2 > 0 ? 1 : -1;
        p2.walk += dt * 10;
      }

      // Attacks
      const p1WantAttack = engine.wasPressed('Space') || engine.wasPressed('KeyF');
      if (p1.cd > 0) p1.cd -= dt;
      if (p2.cd > 0) p2.cd -= dt;
      if (p1.punch > 0) p1.punch -= dt;
      if (p2.punch > 0) p2.punch -= dt;
      if (p1.hurt > 0) p1.hurt -= dt;
      if (p2.hurt > 0) p2.hurt -= dt;

      function doPunch(attacker) {
        attacker.punch = 0.18;
        attacker.cd = 0.28;
        engine.sfx.punch();
        // Check Co-op Double Dap if partners are close!
        if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < 75 && (p1.punch > 0 && p2.punch > 0 || !isTwoPlayer && Math.random() < 0.35)) {
          triggerDapShockwave();
          return;
        }
        monkeys.forEach((m) => {
          const hitX = attacker.x + attacker.facing * 36;
          if (Math.hypot(m.x - hitX, m.y - attacker.y) < 58) {
            m.hp -= 1;
            m.vx = attacker.facing * 220;
            m.stun = 0.3;
            engine.spawnParticles(m.x, m.y - 25, '#fbbf24', 7, 130);
            engine.spawnPopup(m.x, m.y - 50, 'SMACK! 💥', '#fde047');
          }
        });
      }

      if (p1WantAttack && p1.cd <= 0) doPunch(p1);
      if (p2WantAttack && p2.cd <= 0) doPunch(p2);

      // Spawn monkeys
      monkeySpawnCd -= dt;
      if (monkeySpawnCd <= 0 && monkeysLeftToSpawn > 0 && monkeys.length < 4) {
        monkeysLeftToSpawn--;
        const fromLeft = Math.random() < 0.5;
        monkeys.push({
          x: fromLeft ? -30 : W + 30,
          y: 280 + Math.random() * 200,
          hp: 2,
          vx: 0,
          stun: 0,
          speed: 95 + Math.random() * 35,
          atkCd: 0.8
        });
        monkeySpawnCd = 1.1;
      }

      // Update monkeys
      for (let i = monkeys.length - 1; i >= 0; i--) {
        const m = monkeys[i];
        if (m.hp <= 0) {
          monkeysDefeated++;
          score += 120;
          engine.sfx.monkey();
          engine.spawnParticles(m.x, m.y - 20, '#f59e0b', 14, 170);
          engine.spawnPopup(m.x, m.y - 45, 'KO! +120 🐒', '#4ade80');
          monkeys.splice(i, 1);
          continue;
        }
        if (m.stun > 0) {
          m.stun -= dt;
          m.x += m.vx * dt;
          m.vx *= 0.88;
          continue;
        }
        if (m.atkCd > 0) m.atkCd -= dt;
        // Target closer player
        const d1 = Math.hypot(p1.x - m.x, p1.y - m.y);
        const d2 = Math.hypot(p2.x - m.x, p2.y - m.y);
        const tgt = d1 <= d2 ? p1 : p2;
        const dist = Math.min(d1, d2);
        if (dist > 34) {
          m.x += ((tgt.x - m.x) / dist) * m.speed * dt;
          m.y += ((tgt.y - m.y) / dist) * m.speed * dt;
        } else if (m.atkCd <= 0 && tgt.hurt <= 0) {
          m.atkCd = 1.25;
          tgt.hurt = 1.0;
          teamHp--;
          engine.sfx.hurt();
          engine.addShake(8);
          engine.spawnPopup(tgt.x, tgt.y - 75, 'MONKEY SWIPE! 🐒', '#f87171');
          if (teamHp <= 0) {
            engine.failLevel('The Uluwatu Temple Monkeys stole Kha’s shades AND his phone!');
            return;
          }
        }
      }

      // All monkeys defeated -> ATV JUNGLE RUN!
      if (monkeysDefeated >= totalMonkeys) {
        phase = 'ATV';
        engine.setButtonLabels({ a: '🏍️ JUMP', b: 'P2 JUMP', joy: '▲ ▼ STEER' });
        p1.x = 195; p1.y = 335; p1.z = 0; p1.vy = 0; p1.facing = 1;
        p2.x = 155; p2.y = 445; p2.z = 0; p2.vy = 0; p2.facing = 1;
        teamHp = Math.min(maxTeamHp, teamHp + 2);
        engine.sfx.win();
        engine.spawnPopup(W / 2, 180, '🏍️ HOP ON THE ATVS! JUNGLE RUN!', '#4ade80');
      }
    }

    function updateAtv(dt) {
      const spd = 330;
      atvDist += spd * dt * 0.34;
      atvScroll += spd * dt;
      score += dt * 18;

      if (p1.hurt > 0) p1.hurt -= dt;
      if (p2.hurt > 0) p2.hurt -= dt;

      // P1 ATV steering + jump
      if (engine.isDown('KeyW') || (!isTwoPlayer && engine.isDown('ArrowUp'))) p1.y = Math.max(255, p1.y - 220 * dt);
      if (engine.isDown('KeyS') || (!isTwoPlayer && engine.isDown('ArrowDown'))) p1.y = Math.min(495, p1.y + 220 * dt);
      if ((engine.wasPressed('Space') || engine.wasPressed('KeyF')) && p1.z <= 0) {
        p1.vy = 470;
        engine.sfx.jump();
      }

      // P2 ATV steering + jump (or AI auto-dodge!)
      if (isTwoPlayer) {
        if (engine.isDown('ArrowUp')) p2.y = Math.max(255, p2.y - 220 * dt);
        if (engine.isDown('ArrowDown')) p2.y = Math.min(495, p2.y + 220 * dt);
        if ((engine.wasPressed('Enter') || engine.wasPressed('ShiftRight')) && p2.z <= 0) {
          p2.vy = 470;
          engine.sfx.jump();
        }
      } else {
        // AI dodges oncoming obstacle
        const threat = atvObstacles.find((o) => o.x > p2.x - 10 && o.x < p2.x + 170 && Math.abs(o.y - p2.y) < 38);
        if (threat && p2.z <= 0) {
          p2.vy = 470;
        } else {
          const targetY = p1.y > 375 ? 310 : 445;
          p2.y += Math.sign(targetY - p2.y) * Math.min(Math.abs(targetY - p2.y), 140 * dt);
        }
      }

      // Vertical jump arc for ATVs
      [p1, p2].forEach((p) => {
        p.z += p.vy * dt;
        p.vy -= 1400 * dt;
        if (p.z < 0) { p.z = 0; p.vy = 0; }
      });

      // Spawn jungle logs / boulders / coconuts
      atvSpawnCd -= dt;
      if (atvSpawnCd <= 0 && atvDist < atvGoal - 150) {
        atvObstacles.push({
          x: W + 60,
          y: 270 + Math.random() * 215,
          type: Math.random() < 0.55 ? 'log' : 'rock'
        });
        if (Math.random() < 0.7) {
          atvPickups.push({ x: W + 160, y: 270 + Math.random() * 215 });
        }
        atvSpawnCd = 0.72 + Math.random() * 0.4;
      }

      // Collisions
      for (let i = atvObstacles.length - 1; i >= 0; i--) {
        const o = atvObstacles[i];
        o.x -= spd * dt;
        if (o.x < -60) { atvObstacles.splice(i, 1); continue; }
        [p1, p2].forEach((p) => {
          if (p.z < 26 && p.hurt <= 0 && Math.abs(p.x - o.x) < 36 && Math.abs(p.y - o.y) < 26) {
            p.hurt = 1.2;
            teamHp--;
            engine.sfx.hurt();
            engine.addShake(9);
            engine.spawnPopup(p.x, p.y - 60, 'MUD WIPEOUT! 💥', '#f87171');
            atvObstacles.splice(i, 1);
            if (teamHp <= 0) {
              engine.failLevel('Flipped the Bali ATV into a rice terrace!');
            }
          }
        });
      }

      for (let i = atvPickups.length - 1; i >= 0; i--) {
        const c = atvPickups[i];
        c.x -= spd * dt;
        if (c.x < -40) { atvPickups.splice(i, 1); continue; }
        if (
          (Math.abs(p1.x - c.x) < 38 && Math.abs(p1.y - c.y) < 32) ||
          (Math.abs(p2.x - c.x) < 38 && Math.abs(p2.y - c.y) < 32)
        ) {
          score += 80;
          engine.sfx.pickup();
          engine.spawnPopup(c.x, c.y - 30, 'COCONUT +80 🥥', '#4ade80');
          atvPickups.splice(i, 1);
        }
      }

      if (atvDist >= atvGoal) {
        engine.completeLevel(
          score + teamHp * 140,
          'Legendary Bali trip! 2-Mans conquered, 10 Uluwatu monkeys humbled, and ATVs ripped straight to the flight to MONGOLIA!'
        );
      }
    }

    function update(dt) {
      if (phase === '2_MANS') update2Mans(dt);
      else if (phase === 'MONKEYS') updateMonkeys(dt);
      else updateAtv(dt);
    }

    function drawAtvVehicle(ctx, x, y, z, color, isKha, hurt) {
      ctx.save();
      ctx.translate(x, y);
      // Shadow on trail
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 36, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(0, -z);
      // ATV Chassis
      ctx.fillStyle = color;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-34, -24, 68, 22, 7);
      ctx.fill();
      ctx.stroke();
      // Handlebars
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(16, -24); ctx.lineTo(24, -38);
      ctx.stroke();
      // Big knobby ATV wheels
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-20, -2, 13, 0, Math.PI * 2);
      ctx.arc(22, -2, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-20, -2, 5, 0, Math.PI * 2);
      ctx.arc(22, -2, 5, 0, Math.PI * 2);
      ctx.fill();

      if (isKha) {
        window.KHA.Assets.drawKha(ctx, -4, -14, { outfit: 'bali', face: 'bali', scale: 0.85, ridingAtv: true, hurt, label: 'P1 KHA' });
      } else {
        window.KHA.Assets.drawWingman(ctx, -4, -14, { scale: 0.85, ridingAtv: true, hurt, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' });
      }
      ctx.restore();
    }

    function draw(ctx) {
      // Bali Tropical Sky
      const sky = ctx.createLinearGradient(0, 0, 0, 240);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Lush Palm Trees & Rice Terraces Backdrop
      ctx.fillStyle = '#15803d';
      ctx.fillRect(0, 175, W, 75);
      for (let i = 0; i < 8; i++) {
        const px = ((i * 150 - atvScroll * 0.4) % (W + 150) + (W + 150)) % (W + 150) - 60;
        ctx.fillStyle = '#78350f';
        ctx.fillRect(px, 85, 14, 115);
        ctx.fillStyle = '#16a34a';
        for (let a = 0; a < 5; a++) {
          ctx.beginPath();
          ctx.ellipse(px + 7 + Math.cos(a * 1.2) * 28, 86 + Math.sin(a * 1.2) * 14, 30, 9, a * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Ground: Courtyard stone for Stages 1-2, Jungle mud trail for Stage 3
      if (phase === 'ATV') {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(0, 235, W, H - 235);
        ctx.fillStyle = '#92400e';
        for (let i = 0; i < 12; i++) {
          const rx = ((i * 100 - atvScroll) % (W + 100) + (W + 100)) % (W + 100) - 100;
          ctx.fillRect(rx, 360, 52, 8);
        }
      } else {
        ctx.fillStyle = '#d6d3d1';
        ctx.fillRect(0, 235, W, H - 235);
        // Iconic "RESTAURANT / ROOFTOP BAR" Bali Pillar from Kha's Photo 3!
        ctx.fillStyle = '#f5f5f4';
        ctx.strokeStyle = '#78716c';
        ctx.lineWidth = 3;
        ctx.fillRect(36, 155, 110, 125);
        ctx.strokeRect(36, 155, 110, 125);
        ctx.fillStyle = '#1c1917';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('RESTAURANT ↑', 91, 195);
        ctx.fillText('ROOFTOP BAR ↑', 91, 215);
        ctx.fillText('2-MANS ZONE ↑', 91, 235);
      }

      if (phase === '2_MANS') {
        // Big Rhythm Prompt Banner
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(W / 2 - 260, 74, 520, 110, 16);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5eead4';
        ctx.font = '900 13px sans-serif';
        ctx.fillText(`STAGE 1/3 • BALI 2-MANS WARMUP (${mansRound + 1}/4)`, W / 2, 100);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 26px sans-serif';
        ctx.fillText(prompts[mansRound] || '', W / 2, 138);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(
          isTwoPlayer ? 'P1 PRESS [SPACE]  +  P2 PRESS [ENTER] TOGETHER!' : 'PRESS [SPACE] TO SYNC WITH YOUR WINGMAN!',
          W / 2, 166
        );
        ctx.restore();

        window.KHA.Assets.drawKha(ctx, p1.x, p1.y, { outfit: 'bali', face: 'bali', scale: 1.25, facing: 1, punching: p1.punch > 0, label: 'P1 KHA' });
        window.KHA.Assets.drawWingman(ctx, p2.x, p2.y, { scale: 1.25, facing: -1, punching: p2.punch > 0, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' });
      } else if (phase === 'MONKEYS') {
        // Draw depth-sorted entities
        const actors = [
          { y: p1.y, draw: () => window.KHA.Assets.drawKha(ctx, p1.x, p1.y, { outfit: 'bali', face: 'bali', facing: p1.facing, walkPhase: p1.walk, punching: p1.punch > 0, hurt: p1.hurt > 0, label: 'P1 KHA' }) },
          { y: p2.y, draw: () => window.KHA.Assets.drawWingman(ctx, p2.x, p2.y, { facing: p2.facing, walkPhase: p2.walk, punching: p2.punch > 0, hurt: p2.hurt > 0, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' }) },
          ...monkeys.map((m) => ({
            y: m.y,
            draw: () => {
              ctx.save();
              ctx.translate(m.x, m.y);
              ctx.fillStyle = 'rgba(0,0,0,0.25)';
              ctx.beginPath(); ctx.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
              // Chaotic Bali Macaque Monkey
              ctx.fillStyle = '#78350f';
              ctx.strokeStyle = '#111';
              ctx.lineWidth = 2.5;
              // Tail
              ctx.beginPath(); ctx.moveTo(-12, -14); ctx.quadraticCurveTo(-28, -32, -16, -42); ctx.stroke();
              // Body & head
              ctx.beginPath(); ctx.ellipse(0, -16, 15, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.beginPath(); ctx.arc(0, -34, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              // Face
              ctx.fillStyle = '#fcd34d';
              ctx.beginPath(); ctx.ellipse(0, -32, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
              // Angry eyes
              ctx.fillStyle = '#111';
              ctx.fillRect(-5, -35, 3, 3);
              ctx.fillRect(2, -35, 3, 3);
              // HP dots
              ctx.fillStyle = '#ef4444';
              for (let h = 0; h < m.hp; h++) ctx.fillRect(-8 + h * 10, -55, 7, 5);
              ctx.restore();
            }
          }))
        ];
        actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
      } else {
        // Stage 3: ATV Jungle Run!
        atvPickups.forEach((c) => {
          ctx.save();
          ctx.translate(c.x, c.y);
          ctx.fillStyle = '#4ade80';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(0, -12, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(2, -28, 4, 14);
          ctx.restore();
        });

        atvObstacles.forEach((o) => {
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.fillStyle = o.type === 'log' ? '#451a03' : '#64748b';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2.5;
          if (o.type === 'log') {
            ctx.beginPath(); ctx.roundRect(-24, -18, 48, 20, 8); ctx.fill(); ctx.stroke();
          } else {
            ctx.beginPath(); ctx.arc(0, -12, 18, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
          }
          ctx.restore();
        });

        const riders = [
          { y: p1.y, draw: () => drawAtvVehicle(ctx, p1.x, p1.y, p1.z, '#ef4444', true, p1.hurt > 0) },
          { y: p2.y, draw: () => drawAtvVehicle(ctx, p2.x, p2.y, p2.z, '#0ea5e9', false, p2.hurt > 0) }
        ];
        riders.sort((a, b) => a.y - b.y).forEach((r) => r.draw());
      }

      // Top HUD
      const phaseLabel =
        phase === '2_MANS' ? 'STAGE 1/3: 2-MANS WARMUP' :
        phase === 'MONKEYS' ? `STAGE 2/3: MONKEYS KO ${monkeysDefeated}/${totalMonkeys}` :
        `STAGE 3/3: ATV RUN ${Math.min(100, Math.floor((atvDist / atvGoal) * 100))}%`;
      const ratio =
        phase === '2_MANS' ? (mansRound / 4) :
        phase === 'MONKEYS' ? (monkeysDefeated / totalMonkeys) :
        (atvDist / atvGoal);

      engine.drawHudBar(20, 14, 290, 24, ratio, '#14b8a6', phaseLabel);
      engine.drawHudBar(328, 14, 210, 24, teamHp / maxTeamHp, '#ef4444', `TEAM HP: ${'❤️'.repeat(Math.max(0, teamHp))}`);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath();
      ctx.roundRect(556, 12, 384, 28, 8);
      ctx.fill();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(
        isTwoPlayer
          ? `2P CO-OP • P1: WASD+SPACE | P2: ARROWS+ENTER | ${Math.floor(score)}`
          : `SOLO + AI WINGMAN • WASD+SPACE | ${Math.floor(score)}`,
        748, 30
      );
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
