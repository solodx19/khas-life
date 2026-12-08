// LEVEL 3: AMAZON OFFICE — Piss Break Stealth (Top-Down Vision-Cone Stealth)
window.KHA = window.KHA || {};

window.KHA.Level3 = (() => {
  // Office cubicle & wall obstacles
  const WALLS = [
    { x: 185, y: 120, w: 125, h: 48, label: 'AWS POD' },
    { x: 185, y: 265, w: 125, h: 48, label: 'PRIME DESKS' },
    { x: 405, y: 165, w: 135, h: 52, label: 'DAY 1 CONF' },
    { x: 405, y: 345, w: 135, h: 52, label: 'SCRUM WALL' },
    { x: 630, y: 115, w: 110, h: 48, label: 'BANANA STAND' },
    { x: 630, y: 275, w: 115, h: 52, label: 'L7 CUBES' }
  ];

  const DESK_ZONE = { x: 26, y: 405, w: 120, h: 105 };
  const BATHROOM_ZONE = { x: 805, y: 58, w: 130, h: 108 };

  function rectCircleCollide(cx, cy, r, rx, ry, rw, rh) {
    const nx = Math.max(rx, Math.min(cx, rx + rw));
    const ny = Math.max(ry, Math.min(cy, ry + rh));
    return Math.hypot(cx - nx, cy - ny) < r;
  }

  // Ray vs AABB check so cubicles block employee line-of-sight!
  function segmentIntersectsRect(x1, y1, x2, y2, r) {
    const steps = 14;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return true;
    }
    return false;
  }

  function hasLineOfSight(x1, y1, x2, y2) {
    for (const w of WALLS) {
      if (segmentIntersectsRect(x1, y1, x2, y2, w)) return false;
    }
    return true;
  }

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;

    const player = {
      x: 86,
      y: 476,
      r: 17,
      facing: 1,
      walkPhase: 0,
      crouching: false,
      excuses: 3,
      invuln: 0
    };

    let bladder = 58; // Starts urgent!
    let tripsDone = 0;
    const tripsGoal = 2;
    let phase = 'GO_PEE'; // GO_PEE | RETURN_DESK
    let peeProgress = 0;
    let score = 0;
    let stealthTime = 0;

    // Patrolling Amazon Employees
    const employees = [
      { name: 'L7 Manager', quote: 'Got a quick sec?', x: 250, y: 215, waypoints: [{ x: 165, y: 215 }, { x: 360, y: 215 }], wp: 1, speed: 78, angle: 0, fov: 0.62, range: 150, alert: 0 },
      { name: 'Bar Raiser', quote: 'Leadership Principle?!', x: 360, y: 440, waypoints: [{ x: 350, y: 465 }, { x: 585, y: 465 }, { x: 585, y: 270 }, { x: 350, y: 270 }], wp: 1, speed: 88, angle: 0, fov: 0.58, range: 145, alert: 0 },
      { name: 'Scrum Master', quote: 'Standup time!', x: 585, y: 100, waypoints: [{ x: 355, y: 95 }, { x: 585, y: 95 }], wp: 0, speed: 82, angle: Math.PI, fov: 0.62, range: 155, alert: 0 },
      { name: 'RTO Enforcer', quote: 'Badge scan check!', x: 785, y: 390, waypoints: [{ x: 785, y: 210 }, { x: 785, y: 470 }], wp: 0, speed: 95, angle: -Math.PI / 2, fov: 0.60, range: 155, alert: 0 }
    ];

    function inZone(x, y, z) {
      return x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    }

    function update(dt) {
      stealthTime += dt;
      if (player.invuln > 0) player.invuln -= dt;

      // Player movement
      let dx = 0, dy = 0;
      if (engine.isDown('KeyW') || engine.isDown('ArrowUp')) dy -= 1;
      if (engine.isDown('KeyS') || engine.isDown('ArrowDown')) dy += 1;
      if (engine.isDown('KeyA') || engine.isDown('ArrowLeft')) dx -= 1;
      if (engine.isDown('KeyD') || engine.isDown('ArrowRight')) dx += 1;
      player.crouching = engine.isDown('ShiftLeft') || engine.isDown('ShiftRight');

      const spd = player.crouching ? 115 : 195;
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len; dy /= len;
        if (dx < 0) player.facing = -1;
        if (dx > 0) player.facing = 1;
        player.walkPhase += dt * (player.crouching ? 6 : 11);

        const nx = Math.max(24, Math.min(W - 24, player.x + dx * spd * dt));
        const ny = Math.max(66, Math.min(H - 24, player.y + dy * spd * dt));
        let hitX = false, hitY = false;
        for (const w of WALLS) {
          if (rectCircleCollide(nx, player.y, player.r, w.x, w.y, w.w, w.h)) hitX = true;
          if (rectCircleCollide(player.x, ny, player.r, w.x, w.y, w.w, w.h)) hitY = true;
        }
        if (!hitX) player.x = nx;
        if (!hitY) player.y = ny;
      }

      // Bladder meter logic
      const inBathroom = inZone(player.x, player.y, BATHROOM_ZONE);
      const atDesk = inZone(player.x, player.y, DESK_ZONE);
      engine.setButtonAlert('a', phase === 'GO_PEE' && inBathroom);

      if (phase === 'GO_PEE') {
        const fillRate = perks.l3IronBladder ? 2.1 : 2.75;
        if (!inBathroom) {
          bladder = Math.min(100, bladder + fillRate * dt);
        }
        if (bladder >= 100) {
          engine.failLevel('Bladder hit 100% right next to the Amazon Banana Stand! Unrecoverable aura loss.');
          return;
        }
        if (inBathroom && engine.isDown('Space')) {
          peeProgress += dt * 48;
          bladder = Math.max(0, bladder - dt * 45);
          if (Math.random() < 0.3) engine.spawnParticles(player.x, player.y - 10, '#38bdf8', 2, 70);
          if (peeProgress >= 100) {
            peeProgress = 0;
            bladder = 0;
            phase = 'RETURN_DESK';
            score += 250;
            engine.sfx.relief();
            engine.spawnPopup(player.x, player.y - 45, 'SWEET RELIEF! SNEAK BACK TO DESK!', '#4ade80');
          }
        }
      } else if (phase === 'RETURN_DESK') {
        bladder = Math.min(100, bladder + 1.1 * dt);
        if (atDesk) {
          tripsDone++;
          score += 300;
          engine.sfx.approve();
          engine.spawnPopup(player.x + 20, player.y - 45, `BREAK ${tripsDone}/${tripsGoal} COMPLETE!`, '#fbbf24');
          if (tripsDone >= tripsGoal) {
            engine.completeLevel(
              score + player.excuses * 150,
              `Kha pulled off ${tripsGoal} ghost-level Amazon piss breaks without getting trapped in a single "quick sync". Time to quit for Bali!`
            );
            return;
          }
          phase = 'GO_PEE';
          bladder = 62;
        }
      }

      // Update patrolling employees & vision cones
      const spotRate = (perks.l3StealthBonus ? 1.55 : 2.0) * (player.crouching ? 0.72 : 1);
      for (const e of employees) {
        const target = e.waypoints[e.wp];
        const ex = target.x - e.x;
        const ey = target.y - e.y;
        const d = Math.hypot(ex, ey);
        if (d < 6) {
          e.wp = (e.wp + 1) % e.waypoints.length;
        } else {
          const vx = (ex / d) * e.speed;
          const vy = (ey / d) * e.speed;
          e.x += vx * dt;
          e.y += vy * dt;
          const desired = Math.atan2(vy, vx);
          // Smooth angle turn
          let diff = desired - e.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          e.angle += diff * Math.min(1, dt * 6);
        }

        // Check if Kha is spotted (safe inside bathroom stall!)
        if (!inBathroom && player.invuln <= 0) {
          const distP = Math.hypot(player.x - e.x, player.y - e.y);
          const angP = Math.atan2(player.y - e.y, player.x - e.x);
          let adiff = Math.abs(angP - e.angle);
          if (adiff > Math.PI) adiff = Math.PI * 2 - adiff;

          const effectiveRange = player.crouching ? e.range * 0.8 : e.range;
          if (distP < effectiveRange && adiff < e.fov * 0.5 && hasLineOfSight(e.x, e.y, player.x, player.y)) {
            if (e.alert === 0) engine.sfx.alert();
            e.alert = Math.min(1, e.alert + dt * spotRate);
            if (e.alert >= 1) {
              e.alert = 0;
              player.excuses--;
              player.invuln = 2.2;
              engine.sfx.hurt();
              engine.addShake(10);
              engine.spawnPopup(player.x, player.y - 50, `"SORRY, SEV-2 CALL!" (${player.excuses} left)`, '#f87171');
              if (player.excuses <= 0) {
                engine.failLevel(`${e.name} trapped Kha with "${e.quote}" for a 3-hour meeting!`);
                return;
              }
            }
          } else {
            e.alert = Math.max(0, e.alert - dt * 1.4);
          }
        } else {
          e.alert = Math.max(0, e.alert - dt * 2);
        }
      }
    }

    function draw(ctx) {
      // Corporate carpet floor
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 40) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 40) {
        ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
      }

      // Giant faded "DAY 1" Amazon floor emblem
      ctx.save();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.07)';
      ctx.font = '900 92px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DAY 1', W / 2, H / 2 + 28);
      ctx.restore();

      // Kha's Desk Zone (Bottom Left)
      ctx.save();
      ctx.fillStyle = phase === 'RETURN_DESK' ? 'rgba(34, 197, 94, 0.25)' : 'rgba(56, 189, 248, 0.14)';
      ctx.strokeStyle = phase === 'RETURN_DESK' ? '#4ade80' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(DESK_ZONE.x, DESK_ZONE.y, DESK_ZONE.w, DESK_ZONE.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText("KHA'S DESK 💻", DESK_ZONE.x + DESK_ZONE.w / 2, DESK_ZONE.y + 22);
      if (phase === 'RETURN_DESK') {
        ctx.fillStyle = '#4ade80';
        ctx.fillText('← SNEAK BACK HERE!', DESK_ZONE.x + DESK_ZONE.w / 2, DESK_ZONE.y + 92);
      }
      ctx.restore();

      // Sacred Restroom Zone (Top Right)
      ctx.save();
      ctx.fillStyle = phase === 'GO_PEE' ? 'rgba(56, 189, 248, 0.28)' : 'rgba(148, 163, 184, 0.12)';
      ctx.strokeStyle = phase === 'GO_PEE' ? '#38bdf8' : '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(BATHROOM_ZONE.x, BATHROOM_ZONE.y, BATHROOM_ZONE.w, BATHROOM_ZONE.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🚻 RESTROOM', BATHROOM_ZONE.x + BATHROOM_ZONE.w / 2, BATHROOM_ZONE.y + 26);
      if (phase === 'GO_PEE') {
        ctx.fillStyle = '#bae6fd';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('HOLD [SPACE] INSIDE', BATHROOM_ZONE.x + BATHROOM_ZONE.w / 2, BATHROOM_ZONE.y + 96);
      }
      if (peeProgress > 0) {
        engine.drawHudBar(BATHROOM_ZONE.x + 12, BATHROOM_ZONE.y + 42, BATHROOM_ZONE.w - 24, 18, peeProgress / 100, '#38bdf8', 'RELIEF...');
      }
      ctx.restore();

      // Vision Cones (drawn under walls/characters)
      employees.forEach((e) => {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, e.range, e.angle - e.fov / 2, e.angle + e.fov / 2);
        ctx.closePath();
        ctx.fillStyle = e.alert > 0 ? 'rgba(239, 68, 68, 0.36)' : 'rgba(250, 204, 21, 0.22)';
        ctx.fill();
        ctx.strokeStyle = e.alert > 0 ? '#ef4444' : 'rgba(250, 204, 21, 0.5)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      // Office Cubicle Walls
      WALLS.forEach((w) => {
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(w.x, w.y, w.w, w.h, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(w.label, w.x + w.w / 2, w.y + w.h / 2 + 4);
      });

      // Patrolling Amazon Employees
      employees.forEach((e) => {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.fillStyle = '#475569';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Little orange Amazon smile vest accent
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 2, 9, 0.2, Math.PI - 0.2);
        ctx.stroke();
        // Name tag & speech bubble if alerted
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#e2e8f0';
        ctx.fillText(e.name, 0, -24);
        if (e.alert > 0.05) {
          ctx.fillStyle = '#ef4444';
          ctx.font = '900 13px sans-serif';
          ctx.fillText(`! "${e.quote}"`, 0, -38);
        }
        ctx.restore();
      });

      // Kha (Amazon hoodie + buzzcut)
      window.KHA.Assets.drawKha(ctx, player.x, player.y + 18, {
        outfit: 'amazon',
        face: 'buzz',
        scale: 0.72,
        facing: player.facing,
        walkPhase: player.walkPhase,
        crouching: player.crouching,
        hurt: player.invuln > 0
      });

      // Top HUD Bar
      engine.drawHudBar(20, 14, 240, 24, bladder / 100, bladder > 75 ? '#ef4444' : '#eab308', `BLADDER URGENCY: ${Math.floor(bladder)}%`);
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(278, 12, 340, 28, 8);
      ctx.fill();
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = phase === 'GO_PEE' ? '#38bdf8' : '#4ade80';
      ctx.fillText(
        phase === 'GO_PEE' ? 'MISSION: SNEAK TO RESTROOM (HOLD SPACE)' : 'MISSION: SNEAK BACK TO YOUR DESK!',
        448, 31
      );

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(636, 12, 304, 28, 8);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`BREAKS: ${tripsDone}/${tripsGoal}   |   EXCUSES: ${'🛡️'.repeat(Math.max(0, player.excuses))}`, 788, 31);
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
