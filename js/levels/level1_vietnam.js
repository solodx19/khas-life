// LEVEL 1: VIETNAM — Saigon Street Dash (Side-Scrolling Runner / Platformer)
window.KHA = window.KHA || {};

window.KHA.Level1 = (() => {
  const GROUND_Y = 448;

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;
    const speedMult = perks.l1Speed || 1;
    const jumpMult = perks.l1Jump || 1;

    const player = {
      x: 165,
      y: GROUND_Y,
      vy: 0,
      jumpsLeft: 2,
      ducking: false,
      hp: 3 + (perks.l1ExtraHp || 0),
      maxHp: 3 + (perks.l1ExtraHp || 0),
      invuln: 0,
      walkPhase: 0,
      shield: 0
    };

    const goalDist = 2800; // ~28-32s thrilling dash
    let dist = 0;
    let score = 0;
    let baseSpeed = 305 * speedMult;
    let spawnTimer = 1.1;
    let pickupTimer = 1.6;
    let scroll = 0;
    let phoCount = 0;

    const obstacles = [];
    const pickups = [];
    const buildings = [];
    for (let i = 0; i < 12; i++) {
      buildings.push({
        x: i * 115,
        w: 96 + (i % 3) * 16,
        h: 135 + ((i * 53) % 100),
        color: ['#3b2f4a', '#4a2e3b', '#2e3f4a', '#4c382c'][i % 4],
        sign: ['PHỞ 24', 'BÁNH MÌ', 'CÀ PHÊ', 'BÚN BÒ', 'SAIGON', 'TRÀ ĐÁ'][i % 6],
        signColor: ['#f59e0b', '#ef4444', '#22c55e', '#38bdf8'][i % 4]
      });
    }

    function spawnObstacle() {
      const r = Math.random();
      if (r < 0.48) {
        // Honking Saigon Scooter
        obstacles.push({
          type: 'scooter',
          x: W + 60,
          y: GROUND_Y,
          w: 66,
          h: 44,
          speed: baseSpeed * 1.28,
          honked: false
        });
      } else if (r < 0.78) {
        // Street Pho Cart
        obstacles.push({
          type: 'cart',
          x: W + 60,
          y: GROUND_Y,
          w: 58,
          h: 56,
          speed: baseSpeed
        });
      } else {
        // Overhead Bamboo Sign / Low Powerline — DUCK or DOUBLE JUMP!
        obstacles.push({
          type: 'overhead',
          x: W + 60,
          y: GROUND_Y - 58,
          w: 76,
          h: 34,
          speed: baseSpeed * 1.05
        });
      }
    }

    function spawnPickup() {
      const isPho = Math.random() < 0.65;
      pickups.push({
        type: isPho ? 'pho' : 'banhmi',
        x: W + 50,
        y: Math.random() < 0.5 ? GROUND_Y - 34 : GROUND_Y - 120,
        r: 18
      });
    }

    function update(dt) {
      const curSpeed = baseSpeed + (dist / goalDist) * 115;
      dist += curSpeed * dt * 0.31;
      scroll += curSpeed * dt;
      score += dt * 15;

      // Horizontal nudging
      if (engine.isDown('ArrowRight') || engine.isDown('KeyD')) player.x = Math.min(340, player.x + 210 * dt);
      if (engine.isDown('ArrowLeft') || engine.isDown('KeyA')) player.x = Math.max(90, player.x - 210 * dt);

      // Ducking
      player.ducking = (engine.isDown('ArrowDown') || engine.isDown('KeyS')) && player.y >= GROUND_Y - 2;

      // Jump & Double Jump
      if (engine.wasPressed('Space') || engine.wasPressed('ArrowUp') || engine.wasPressed('KeyW')) {
        if (player.jumpsLeft > 0) {
          player.vy = (player.jumpsLeft === 2 ? -580 : -510) * jumpMult;
          if (player.jumpsLeft === 2) engine.sfx.jump();
          else {
            engine.sfx.doubleJump();
            engine.spawnParticles(player.x, player.y, '#fef08a', 8, 120);
          }
          player.jumpsLeft--;
          player.ducking = false;
        }
      }

      // Gravity
      player.vy += 1550 * dt;
      player.y += player.vy * dt;
      if (player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.jumpsLeft = 2;
      }

      player.walkPhase += dt * (curSpeed / 24);
      if (player.invuln > 0) player.invuln -= dt;
      if (player.shield > 0) player.shield -= dt;

      // Spawners
      spawnTimer -= dt;
      if (spawnTimer <= 0 && dist < goalDist - 180) {
        spawnObstacle();
        spawnTimer = Math.max(0.85, 1.55 - (dist / goalDist) * 0.55) + Math.random() * 0.35;
      }

      pickupTimer -= dt;
      if (pickupTimer <= 0 && dist < goalDist - 120) {
        spawnPickup();
        pickupTimer = 1.45 + Math.random() * 0.7;
      }

      // Player hitbox
      const pTop = player.y - (player.ducking ? 46 : 82);
      const pBot = player.y - 4;
      const pLeft = player.x - 16;
      const pRight = player.x + 16;

      // Update obstacles
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= (o.speed + (dist / goalDist) * 70) * dt;
        if (o.type === 'scooter' && !o.honked && o.x < W - 80) {
          o.honked = true;
          engine.sfx.honk();
        }
        if (o.x < -120) {
          obstacles.splice(i, 1);
          continue;
        }
        // Collision
        const oLeft = o.x - o.w / 2 + 6;
        const oRight = o.x + o.w / 2 - 6;
        const oTop = o.y - o.h + 6;
        const oBot = o.y - 4;
        if (pRight > oLeft && pLeft < oRight && pBot > oTop && pTop < oBot) {
          if (player.invuln <= 0) {
            if (player.shield > 0) {
              player.shield = 0;
              player.invuln = 0.8;
              engine.spawnPopup(player.x, player.y - 90, 'PHỞ SHIELD SAVED!', '#22c55e');
              engine.spawnParticles(o.x, o.y - 20, '#22c55e', 14, 170);
              obstacles.splice(i, 1);
            } else {
              player.hp--;
              player.invuln = 1.25;
              engine.sfx.hurt();
              engine.addShake(10);
              engine.spawnParticles(player.x, player.y - 40, '#ef4444', 16, 180);
              engine.spawnPopup(player.x, player.y - 95, o.type === 'scooter' ? 'BEEP BEEP! 💥' : 'OUCH!', '#f87171');
              obstacles.splice(i, 1);
              if (player.hp <= 0) {
                engine.failLevel('Got clipped by a Saigon Honda Wave on the way to the airport!');
                return;
              }
            }
          }
        }
      }

      // Update pickups
      for (let i = pickups.length - 1; i >= 0; i--) {
        const p = pickups[i];
        p.x -= curSpeed * dt;
        if (p.x < -60) {
          pickups.splice(i, 1);
          continue;
        }
        const dx = player.x - p.x;
        const dy = (player.y - 42) - p.y;
        if (Math.hypot(dx, dy) < 42) {
          engine.sfx.pickup();
          if (p.type === 'pho') {
            phoCount++;
            score += 100;
            player.shield = Math.min(6, player.shield + 3.5);
            engine.spawnPopup(p.x, p.y - 16, 'PHỞ +100 🍜', '#fbbf24');
          } else {
            score += 75;
            engine.spawnPopup(p.x, p.y - 16, 'BÁNH MÌ +75 🥖', '#fde047');
          }
          engine.spawnParticles(p.x, p.y, '#fbbf24', 10, 140);
          pickups.splice(i, 1);
        }
      }

      // Reach airport!
      if (dist >= goalDist) {
        engine.completeLevel(
          score + player.hp * 150,
          `Kha dodged Saigon rush hour, crushed ${phoCount} bowls of Phở, and made the flight to Arlington, VA!`
        );
      }
    }

    function draw(ctx) {
      // Saigon sunset twilight sky
      const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      sky.addColorStop(0, '#1e1b4b');
      sky.addColorStop(0.55, '#9a3412');
      sky.addColorStop(1, '#f59e0b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun
      ctx.fillStyle = 'rgba(254, 215, 170, 0.85)';
      ctx.beginPath();
      ctx.arc(760, 165, 58, 0, Math.PI * 2);
      ctx.fill();

      // Parallax shophouses
      buildings.forEach((b) => {
        const bx = ((b.x - scroll * 0.35) % 1380 + 1380) % 1380 - 150;
        ctx.fillStyle = b.color;
        ctx.fillRect(bx, GROUND_Y - b.h, b.w, b.h);
        // Warm lit windows
        ctx.fillStyle = 'rgba(253, 224, 71, 0.45)';
        for (let wy = GROUND_Y - b.h + 16; wy < GROUND_Y - 45; wy += 24) {
          ctx.fillRect(bx + 12, wy, 18, 12);
          ctx.fillRect(bx + b.w - 30, wy, 18, 12);
        }
        // Neon shop sign
        ctx.fillStyle = b.signColor;
        ctx.fillRect(bx + 8, GROUND_Y - 42, b.w - 16, 20);
        ctx.fillStyle = '#111';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.sign, bx + b.w / 2, GROUND_Y - 28);
      });

      // Red & gold Vietnamese lanterns strung across the top
      ctx.strokeStyle = 'rgba(20, 10, 10, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 74);
      ctx.quadraticCurveTo(W / 2, 108, W, 74);
      ctx.stroke();
      for (let i = 0; i < 9; i++) {
        const lx = ((i * 125 - scroll * 0.5) % (W + 120) + (W + 120)) % (W + 120) - 60;
        const ly = 82 + Math.sin((lx / W) * Math.PI) * 20;
        ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#f59e0b';
        ctx.beginPath();
        ctx.ellipse(lx, ly + 10, 11, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(lx - 5, ly - 5, 10, 3);
        ctx.fillRect(lx - 4, ly + 23, 8, 3);
      }

      // Asphalt street
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, GROUND_Y, W, 6);
      // Dashed lane stripes
      ctx.fillStyle = '#fbbf24';
      for (let i = 0; i < 14; i++) {
        const sx = ((i * 90 - scroll) % (W + 90) + (W + 90)) % (W + 90) - 90;
        ctx.fillRect(sx, GROUND_Y + 42, 46, 6);
      }

      // Airport Gate appearing near the end!
      if (dist > goalDist - 350) {
        const gx = W - (dist - (goalDist - 350)) * 2.4;
        ctx.fillStyle = '#e2e8f0';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.fillRect(gx, GROUND_Y - 170, 170, 170);
        ctx.strokeRect(gx, GROUND_Y - 170, 170, 170);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(gx + 10, GROUND_Y - 160, 150, 34);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('✈ TAN SON NHAT', gx + 85, GROUND_Y - 138);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(gx + 35, GROUND_Y - 110, 100, 110);
      }

      // Pickups
      pickups.forEach((p) => {
        const bob = Math.sin(Date.now() / 160 + p.x) * 5;
        ctx.save();
        ctx.translate(p.x, p.y + bob);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        if (p.type === 'pho') {
          // Steaming Pho Bowl
          ctx.fillStyle = '#f8fafc';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 2, 15, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#d97706';
          ctx.fillRect(-13, -1, 26, 4);
          ctx.strokeStyle = '#fff';
          ctx.beginPath();
          ctx.moveTo(-5, -5); ctx.lineTo(-7, -14);
          ctx.moveTo(4, -5); ctx.lineTo(6, -14);
          ctx.stroke();
        } else {
          // Banh Mi
          ctx.fillStyle = '#d97706';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 8, -0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(-10, -2, 20, 3);
        }
        ctx.restore();
      });

      // Obstacles
      obstacles.forEach((o) => {
        ctx.save();
        ctx.translate(o.x, o.y);
        if (o.type === 'scooter') {
          // Saigon Honda Scooter
          ctx.fillStyle = '#ef4444';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-28, -30, 52, 18, 6);
          ctx.fill();
          ctx.stroke();
          // Handlebars + headlight
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(-26, -24, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
          ctx.beginPath();
          ctx.moveTo(-30, -24);
          ctx.lineTo(-85, -42);
          ctx.lineTo(-85, -4);
          ctx.closePath();
          ctx.fill();
          // Rider silhouette with helmet
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(4, -42, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(4, -44, 10, Math.PI, 0);
          ctx.fill();
          // Wheels
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(-18, -8, 10, 0, Math.PI * 2);
          ctx.arc(18, -8, 10, 0, Math.PI * 2);
          ctx.fill();
        } else if (o.type === 'cart') {
          // Street food cart
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = '#111';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-26, -46, 52, 36);
          ctx.strokeRect(-26, -46, 52, 36);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-30, -56, 60, 12);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('PHỞ', 0, -25);
          ctx.fillStyle = '#111';
          ctx.beginPath();
          ctx.arc(-16, -8, 8, 0, Math.PI * 2);
          ctx.arc(16, -8, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Overhead Hanging Sign (DUCK!)
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-26, -34); ctx.lineTo(-26, -240);
          ctx.moveTo(26, -34); ctx.lineTo(26, -240);
          ctx.stroke();
          ctx.fillStyle = '#eab308';
          ctx.fillRect(-38, -34, 76, 32);
          ctx.strokeRect(-38, -34, 76, 32);
          ctx.fillStyle = '#111';
          ctx.font = '900 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('LOW WIRE!', 0, -14);
        }
        ctx.restore();
      });

      // Kha cutout sprite!
      if (player.shield > 0) {
        ctx.save();
        ctx.strokeStyle = '#22c55e';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.arc(player.x, player.y - 44, 48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      window.KHA.Assets.drawKha(ctx, player.x, player.y, {
        outfit: 'vietnam',
        face: 'peace',
        walkPhase: player.walkPhase,
        jumping: player.y < GROUND_Y - 2,
        ducking: player.ducking,
        hurt: player.invuln > 0
      });

      // Top HUD
      engine.drawHudBar(20, 16, 260, 22, dist / goalDist, '#f59e0b', `AIRPORT PROGRESS ${Math.min(100, Math.floor((dist / goalDist) * 100))}%`);
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(W - 220, 16, 200, 32, 8);
      ctx.fill();
      ctx.font = 'bold 15px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'right';
      const hearts = '❤️'.repeat(Math.max(0, player.hp));
      ctx.fillText(`${hearts}  ${Math.floor(score)}`, W - 32, 37);
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
