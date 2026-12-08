// LEVEL 4: BALI CO-OP — 2 Mans Warmup → Monkey Brawl → BOSS: GARGANTUAN → Jungle ATV Run
window.KHA = window.KHA || {};

window.KHA.Level4 = (() => {
  const BOSS_QUOTES = [
    'GARGANTUAN: READY FOR THIS 2-MANS BOYS?! 💪',
    'GARGANTUAN: TIME TO GET BENCH-PRESSED!!',
    'GARGANTUAN: DO NOT RUN FROM THESE GAINS!!',
    'GARGANTUAN: I CRUSH ATVS FOR BREAKFAST!!'
  ];

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;
    const isTwoPlayer = perks.l4CoopMode === '2p';

    // Phase 1: 2_MANS | Phase 2: MONKEYS | Phase 3: BOSS (GARGANTUAN!) | Phase 4: ATV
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
      'LOCK IN THE 2-MANS! 🤝'
    ];
    let mansRound = 0;
    let mansTimer = 2.6;
    let p1Hit = false;
    let p2Hit = false;
    let hypeBonus = 0;

    // Stage 2: Monkey Brawl
    let monkeysLeftToSpawn = 8;
    let monkeysDefeated = 0;
    const totalMonkeys = 8;
    const monkeys = [];
    let monkeySpawnCd = 0.7;

    // Stage 3: BOSS FIGHT — GARGANTUAN (Big Muscular Lady!)
    const boss = {
      x: W + 70,
      y: 380,
      hp: 12,
      maxHp: 12,
      facing: -1,
      walk: 0,
      vx: 0,
      stun: 0,
      slamCd: 2.0,
      slamWindup: 0,
      slamWave: 0,
      quote: BOSS_QUOTES[0],
      quoteCd: 2.8,
      hurtFlash: 0
    };

    // Stage 4: Jungle ATV Run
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
      if (phase === 'MONKEYS') {
        monkeys.forEach((m) => {
          if (Math.hypot(m.x - mx, m.y - my) < 190) {
            m.hp -= 2;
            m.vx = (m.x >= mx ? 1 : -1) * 260;
            m.stun = 0.45;
          }
        });
      } else if (phase === 'BOSS') {
        if (Math.hypot(boss.x - mx, boss.y - my) < 210) {
          boss.hp -= 3;
          boss.hurtFlash = 0.28;
          boss.vx = (boss.x >= mx ? 1 : -1) * 240;
          boss.stun = 0.45;
          engine.spawnParticles(boss.x, boss.y - 50, '#fde047', 18, 220);
          engine.spawnPopup(boss.x, boss.y - 115, 'MEGA DAP CRIT! -3 HP 💥', '#4ade80');
        }
      }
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

    function moveBrawlPlayers(dt, aiTarget) {
      // P1 Movement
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
        p1.x = Math.max(45, Math.min(W - 45, p1.x + (dx1 / l) * 238 * dt));
        p1.y = Math.max(255, Math.min(505, p1.y + (dy1 / l) * 182 * dt));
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
      } else if (aiTarget) {
        const d = Math.hypot(aiTarget.x - p2.x, aiTarget.y - p2.y);
        const standoff = phase === 'BOSS' && boss.slamWindup > 0 ? 145 : 54;
        if (phase === 'BOSS' && boss.slamWindup > 0 && d < 140) {
          // Smart AI steps back during Gargantuan's red slam windup!
          dx2 = p2.x - aiTarget.x;
          dy2 = p2.y - aiTarget.y;
        } else {
          const tx = aiTarget.x + (p2.x < aiTarget.x ? -standoff : standoff);
          dx2 = tx - p2.x;
          dy2 = aiTarget.y - p2.y;
          if (Math.hypot(dx2, dy2) < 18) { dx2 = 0; dy2 = 0; }
          if (d < standoff + 22 && p2.cd <= 0) p2WantAttack = true;
        }
      }
      if (dx2 || dy2) {
        const l = Math.hypot(dx2, dy2);
        p2.x = Math.max(45, Math.min(W - 45, p2.x + (dx2 / l) * 222 * dt));
        p2.y = Math.max(255, Math.min(505, p2.y + (dy2 / l) * 172 * dt));
        if (dx2 !== 0) p2.facing = dx2 > 0 ? 1 : -1;
        p2.walk += dt * 10;
      }

      if (p1.cd > 0) p1.cd -= dt;
      if (p2.cd > 0) p2.cd -= dt;
      if (p1.punch > 0) p1.punch -= dt;
      if (p2.punch > 0) p2.punch -= dt;
      if (p1.hurt > 0) p1.hurt -= dt;
      if (p2.hurt > 0) p2.hurt -= dt;

      return {
        p1Attack: (engine.wasPressed('Space') || engine.wasPressed('KeyF')) && p1.cd <= 0,
        p2Attack: p2WantAttack && p2.cd <= 0
      };
    }

    function updateMonkeys(dt) {
      let nearest = null, bestD = 9999;
      monkeys.forEach((m) => {
        const d = Math.hypot(m.x - p2.x, m.y - p2.y);
        if (d < bestD) { bestD = d; nearest = m; }
      });

      const { p1Attack, p2Attack } = moveBrawlPlayers(dt, nearest);

      function doPunch(attacker) {
        attacker.punch = 0.18;
        attacker.cd = 0.28;
        engine.sfx.punch();
        if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < 75 && ((p1.punch > 0 && p2.punch > 0) || (!isTwoPlayer && Math.random() < 0.35))) {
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

      if (p1Attack) doPunch(p1);
      if (p2Attack) doPunch(p2);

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
        monkeySpawnCd = 1.05;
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

      // All monkeys defeated -> BOSS FIGHT: GARGANTUAN!!
      if (monkeysDefeated >= totalMonkeys) {
        phase = 'BOSS';
        boss.x = W - 95;
        boss.y = 385;
        boss.hp = boss.maxHp;
        teamHp = Math.min(maxTeamHp, teamHp + 2);
        engine.setButtonLabels({ a: '👊 HIT BOSS', b: '🤝 DAP!', joy: 'DODGE SLAM' });
        engine.sfx.alert();
        engine.addShake(14);
        engine.spawnPopup(W / 2, 170, '⚠️ BOSS APPROACHES: GARGANTUAN!! 💪', '#f43f5e');
      }
    }

    function updateBoss(dt) {
      const { p1Attack, p2Attack } = moveBrawlPlayers(dt, boss);

      function punchBoss(attacker) {
        attacker.punch = 0.18;
        attacker.cd = 0.28;
        engine.sfx.punch();
        if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < 82 && ((p1.punch > 0 && p2.punch > 0) || (!isTwoPlayer && Math.random() < 0.35))) {
          triggerDapShockwave();
          return;
        }
        const hitX = attacker.x + attacker.facing * 42;
        if (Math.hypot(boss.x - hitX, boss.y - attacker.y) < 76) {
          boss.hp -= 1;
          boss.hurtFlash = 0.22;
          boss.vx = attacker.facing * 120;
          engine.spawnParticles(boss.x, boss.y - 55, '#fbbf24', 10, 160);
          engine.spawnPopup(boss.x, boss.y - 110, 'HIT! -1 💪', '#fde047');
        }
      }

      if (p1Attack) punchBoss(p1);
      if (p2Attack) punchBoss(p2);

      // Boss AI
      if (boss.hurtFlash > 0) boss.hurtFlash -= dt;
      if (boss.slamWave > 0) boss.slamWave = Math.max(0, boss.slamWave - dt * 3.2);
      boss.quoteCd -= dt;
      if (boss.quoteCd <= 0) {
        boss.quote = BOSS_QUOTES[Math.floor(Math.random() * BOSS_QUOTES.length)];
        boss.quoteCd = 3.2;
      }

      if (boss.hp <= 0) {
        score += 550;
        phase = 'ATV';
        engine.setButtonLabels({ a: '🏍️ JUMP', b: 'P2 JUMP', joy: '▲ ▼ STEER' });
        p1.x = 195; p1.y = 335; p1.z = 0; p1.vy = 0; p1.facing = 1;
        p2.x = 155; p2.y = 445; p2.z = 0; p2.vy = 0; p2.facing = 1;
        teamHp = Math.min(maxTeamHp, teamHp + 2);
        engine.sfx.win();
        engine.addShake(15);
        engine.spawnParticles(boss.x, boss.y - 50, '#fde047', 30, 260);
        engine.spawnPopup(W / 2, 175, 'GARGANTUAN KO’D! +550 → HOP ON THE ATVS! 🏍️', '#4ade80');
        return;
      }

      if (boss.stun > 0) {
        boss.stun -= dt;
        boss.x = Math.max(65, Math.min(W - 65, boss.x + boss.vx * dt));
        boss.vx *= 0.85;
        return;
      }

      // Telegraph & Execute Ground Slam!
      if (boss.slamWindup > 0) {
        boss.slamWindup -= dt;
        if (boss.slamWindup <= 0) {
          boss.slamWave = 1.0;
          boss.slamCd = 2.6;
          engine.sfx.dap();
          engine.addShake(13);
          engine.spawnParticles(boss.x, boss.y, '#ef4444', 22, 220);
          engine.spawnPopup(boss.x, boss.y - 115, 'GARGANTUAN SLAM!! 💥', '#f87171');
          [p1, p2].forEach((p) => {
            if (p.hurt <= 0 && Math.hypot(p.x - boss.x, p.y - boss.y) < 122) {
              p.hurt = 1.3;
              teamHp--;
              engine.sfx.hurt();
              engine.spawnPopup(p.x, p.y - 75, 'SQUISHED BY GAINS! 💀', '#ef4444');
              if (teamHp <= 0) {
                engine.failLevel('Gargantuan bench-pressed Kha and his wingman into the Bali sand!');
              }
            }
          });
        }
        return;
      }

      // Chase closer player
      const d1 = Math.hypot(p1.x - boss.x, p1.y - boss.y);
      const d2 = Math.hypot(p2.x - boss.x, p2.y - boss.y);
      const tgt = d1 <= d2 ? p1 : p2;
      const dist = Math.min(d1, d2) || 1;
      boss.facing = tgt.x >= boss.x ? 1 : -1;
      boss.slamCd -= dt;

      if (dist > 62) {
        boss.x = Math.max(65, Math.min(W - 65, boss.x + ((tgt.x - boss.x) / dist) * 102 * dt + boss.vx * dt));
        boss.y = Math.max(265, Math.min(500, boss.y + ((tgt.y - boss.y) / dist) * 84 * dt));
        boss.vx *= 0.85;
        boss.walk += dt * 8;
      }

      if (boss.slamCd <= 0 && dist < 135) {
        boss.slamWindup = 0.72;
        engine.sfx.alert();
        engine.spawnPopup(boss.x, boss.y - 115, '⚠️ INCOMING SLAM! STEP BACK!', '#fde047');
      }
    }

    function updateAtv(dt) {
      const spd = 330;
      atvDist += spd * dt * 0.34;
      atvScroll += spd * dt;
      score += dt * 18;

      if (p1.hurt > 0) p1.hurt -= dt;
      if (p2.hurt > 0) p2.hurt -= dt;

      if (engine.isDown('KeyW') || (!isTwoPlayer && engine.isDown('ArrowUp'))) p1.y = Math.max(255, p1.y - 220 * dt);
      if (engine.isDown('KeyS') || (!isTwoPlayer && engine.isDown('ArrowDown'))) p1.y = Math.min(495, p1.y + 220 * dt);
      if ((engine.wasPressed('Space') || engine.wasPressed('KeyF')) && p1.z <= 0) {
        p1.vy = 470;
        engine.sfx.jump();
      }

      if (isTwoPlayer) {
        if (engine.isDown('ArrowUp')) p2.y = Math.max(255, p2.y - 220 * dt);
        if (engine.isDown('ArrowDown')) p2.y = Math.min(495, p2.y + 220 * dt);
        if ((engine.wasPressed('Enter') || engine.wasPressed('ShiftRight')) && p2.z <= 0) {
          p2.vy = 470;
          engine.sfx.jump();
        }
      } else {
        const threat = atvObstacles.find((o) => o.x > p2.x - 10 && o.x < p2.x + 170 && Math.abs(o.y - p2.y) < 38);
        if (threat && p2.z <= 0) p2.vy = 470;
        else {
          const targetY = p1.y > 375 ? 310 : 445;
          p2.y += Math.sign(targetY - p2.y) * Math.min(Math.abs(targetY - p2.y), 140 * dt);
        }
      }

      [p1, p2].forEach((p) => {
        p.z += p.vy * dt;
        p.vy -= 1400 * dt;
        if (p.z < 0) { p.z = 0; p.vy = 0; }
      });

      atvSpawnCd -= dt;
      if (atvSpawnCd <= 0 && atvDist < atvGoal - 150) {
        atvObstacles.push({
          x: W + 60,
          y: 270 + Math.random() * 215,
          type: Math.random() < 0.55 ? 'log' : 'rock'
        });
        if (Math.random() < 0.7) atvPickups.push({ x: W + 160, y: 270 + Math.random() * 215 });
        atvSpawnCd = 0.72 + Math.random() * 0.4;
      }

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
          'Legendary Bali trip! 2-Mans conquered, monkeys humbled, GARGANTUAN defeated, and ATVs ripped straight to the airport!'
        );
      }
    }

    function update(dt) {
      if (phase === '2_MANS') update2Mans(dt);
      else if (phase === 'MONKEYS') updateMonkeys(dt);
      else if (phase === 'BOSS') updateBoss(dt);
      else updateAtv(dt);
    }

    // Draws BOSS: GARGANTUAN (Towering Muscular Beach Boss Lady!)
    function drawGargantuan(ctx) {
      ctx.save();
      ctx.translate(boss.x, boss.y);

      // Red Slam Telegraph Circle on the ground!
      if (boss.slamWindup > 0) {
        const p = 1 - boss.slamWindup / 0.72;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -10, 40 + p * 82, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      if (boss.slamWave > 0) {
        ctx.strokeStyle = `rgba(250, 204, 21, ${boss.slamWave})`;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, -10, 45 + (1 - boss.slamWave) * 115, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath(); ctx.ellipse(0, 8, 42, 12, 0, 0, Math.PI * 2); ctx.fill();

      const bob = boss.slamWindup > 0 ? -12 : Math.abs(Math.sin(boss.walk)) * -6;
      ctx.translate(0, bob);
      if (boss.hurtFlash > 0 && Math.floor(Date.now() / 40) % 2 === 0) ctx.globalAlpha = 0.55;

      // Muscular Legs
      const leg = Math.sin(boss.walk) * 10;
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d99b6c';
      ctx.beginPath();
      ctx.moveTo(-14, -30); ctx.lineTo(-16 - leg, 2);
      ctx.moveTo(14, -30);  ctx.lineTo(16 + leg, 2);
      ctx.stroke();
      // Athletic shorts
      ctx.fillStyle = '#be185d';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-26, -42, 52, 20, 6); ctx.fill(); ctx.stroke();

      // Massive V-Taper Muscular Torso + Beach Tank Top
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.moveTo(-36, -90);
      ctx.lineTo(36, -90);
      ctx.lineTo(25, -40);
      ctx.lineTo(-25, -40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Tank top bold stripe
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-24, -70, 48, 8);

      // HUGE Flexing Comic Biceps!
      ctx.fillStyle = '#d99b6c';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      const flexY = boss.slamWindup > 0 ? -104 : -78;
      // Left bicep & forearm
      ctx.beginPath(); ctx.ellipse(-42, flexY, 16, 13, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(-54, flexY - 12, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Right bicep & forearm
      ctx.beginPath(); ctx.ellipse(42, flexY, 16, 13, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(54, flexY - 12, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Head + High Ponytail + Headband + Fierce Expression!
      ctx.save();
      ctx.translate(0, -110);
      // High ponytail flowing behind
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath(); ctx.ellipse(-18 * boss.facing, -12, 16, 10, -0.4 * boss.facing, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Face
      ctx.fillStyle = '#e5a97c';
      ctx.beginPath(); ctx.ellipse(0, 0, 20, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Hair top + neon headband
      ctx.fillStyle = '#7c2d12';
      ctx.beginPath(); ctx.arc(0, -6, 20, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-19, -12, 38, 6);
      // Fierce brows, eyes & lipstick grin
      ctx.fillStyle = '#111';
      ctx.fillRect(-9, -2, 5, 4);
      ctx.fillRect(4, -2, 5, 4);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-12, -6); ctx.lineTo(-3, -3);
      ctx.moveTo(12, -6); ctx.lineTo(3, -3);
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.ellipse(0, 10, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Floating Boss Nameplate & Quote
      ctx.fillStyle = '#be185d';
      ctx.beginPath(); ctx.roundRect(-58, -156, 116, 20, 6); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💪 GARGANTUAN', 0, -142);

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px sans-serif';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.strokeText(boss.quote, 0, -165);
      ctx.fillText(boss.quote, 0, -165);
      ctx.restore();
    }

    function drawAtvVehicle(ctx, x, y, z, color, isKha, hurt) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(0,0,0,0.32)';
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.translate(0, -z);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(-34, -24, 68, 22, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(16, -24); ctx.lineTo(24, -38); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(-20, -2, 13, 0, Math.PI * 2); ctx.arc(22, -2, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath(); ctx.arc(-20, -2, 5, 0, Math.PI * 2); ctx.arc(22, -2, 5, 0, Math.PI * 2); ctx.fill();
      if (isKha) window.KHA.Assets.drawKha(ctx, -4, -14, { outfit: 'bali', face: 'bali', scale: 0.85, ridingAtv: true, hurt, label: 'P1 KHA' });
      else window.KHA.Assets.drawWingman(ctx, -4, -14, { scale: 0.85, ridingAtv: true, hurt, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' });
      ctx.restore();
    }

    function draw(ctx) {
      const sky = ctx.createLinearGradient(0, 0, 0, 240);
      sky.addColorStop(0, '#0284c7');
      sky.addColorStop(1, '#38bdf8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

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
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(W / 2 - 260, 74, 520, 110, 16); ctx.fill(); ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#5eead4';
        ctx.font = '900 13px sans-serif';
        ctx.fillText(`STAGE 1/4 • BALI 2-MANS WARMUP (${mansRound + 1}/${prompts.length})`, W / 2, 100);
        ctx.fillStyle = '#fef08a';
        ctx.font = '900 26px sans-serif';
        ctx.fillText(prompts[mansRound] || '', W / 2, 138);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText(
          isTwoPlayer ? 'P1 PRESS [SPACE]  +  P2 PRESS [ENTER] TOGETHER!' : 'PRESS [SPACE / A] TO SYNC WITH YOUR WINGMAN!',
          W / 2, 166
        );
        ctx.restore();

        window.KHA.Assets.drawKha(ctx, p1.x, p1.y, { outfit: 'bali', face: 'bali', scale: 1.25, facing: 1, punching: p1.punch > 0, label: 'P1 KHA' });
        window.KHA.Assets.drawWingman(ctx, p2.x, p2.y, { scale: 1.25, facing: -1, punching: p2.punch > 0, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' });
      } else if (phase === 'MONKEYS' || phase === 'BOSS') {
        const actors = [
          { y: p1.y, draw: () => window.KHA.Assets.drawKha(ctx, p1.x, p1.y, { outfit: 'bali', face: 'bali', facing: p1.facing, walkPhase: p1.walk, punching: p1.punch > 0, hurt: p1.hurt > 0, label: 'P1 KHA' }) },
          { y: p2.y, draw: () => window.KHA.Assets.drawWingman(ctx, p2.x, p2.y, { facing: p2.facing, walkPhase: p2.walk, punching: p2.punch > 0, hurt: p2.hurt > 0, label: isTwoPlayer ? 'P2 BRO' : 'AI BRO' }) }
        ];
        if (phase === 'MONKEYS') {
          monkeys.forEach((m) => actors.push({
            y: m.y,
            draw: () => {
              ctx.save();
              ctx.translate(m.x, m.y);
              ctx.fillStyle = 'rgba(0,0,0,0.25)';
              ctx.beginPath(); ctx.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#78350f';
              ctx.strokeStyle = '#111';
              ctx.lineWidth = 2.5;
              ctx.beginPath(); ctx.moveTo(-12, -14); ctx.quadraticCurveTo(-28, -32, -16, -42); ctx.stroke();
              ctx.beginPath(); ctx.ellipse(0, -16, 15, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.beginPath(); ctx.arc(0, -34, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
              ctx.fillStyle = '#fcd34d';
              ctx.beginPath(); ctx.ellipse(0, -32, 9, 8, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#111';
              ctx.fillRect(-5, -35, 3, 3);
              ctx.fillRect(2, -35, 3, 3);
              ctx.fillStyle = '#ef4444';
              for (let h = 0; h < m.hp; h++) ctx.fillRect(-8 + h * 10, -55, 7, 5);
              ctx.restore();
            }
          }));
        } else {
          actors.push({ y: boss.y, draw: () => drawGargantuan(ctx) });
        }
        actors.sort((a, b) => a.y - b.y).forEach((a) => a.draw());
      } else {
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
        phase === '2_MANS' ? 'STAGE 1/4: 2-MANS WARMUP' :
        phase === 'MONKEYS' ? `STAGE 2/4: MONKEYS KO ${monkeysDefeated}/${totalMonkeys}` :
        phase === 'BOSS' ? `STAGE 3/4: BOSS GARGANTUAN ${Math.max(0, boss.hp)}/${boss.maxHp}` :
        `STAGE 4/4: ATV RUN ${Math.min(100, Math.floor((atvDist / atvGoal) * 100))}%`;
      const ratio =
        phase === '2_MANS' ? (mansRound / prompts.length) :
        phase === 'MONKEYS' ? (monkeysDefeated / totalMonkeys) :
        phase === 'BOSS' ? (Math.max(0, boss.hp) / boss.maxHp) :
        (atvDist / atvGoal);
      const barColor = phase === 'BOSS' ? '#ec4899' : '#14b8a6';

      engine.drawHudBar(20, 14, 300, 24, ratio, barColor, phaseLabel);
      engine.drawHudBar(336, 14, 205, 24, teamHp / maxTeamHp, '#ef4444', `TEAM HP: ${'❤️'.repeat(Math.max(0, teamHp))}`);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(558, 12, 382, 28, 8); ctx.fill();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(
        isTwoPlayer
          ? `2P CO-OP • P1: WASD+SPACE | P2: ARROWS+ENTER | ${Math.floor(score)}`
          : `SOLO + AI WINGMAN • WASD+SPACE | ${Math.floor(score)}`,
        749, 30
      );
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
