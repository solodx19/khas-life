// LEVEL 5: GYM & HOSPITAL — 60 Empty-Bar Deadlifts → Devil Nurse Escape (ft. Omar!)
window.KHA = window.KHA || {};

window.KHA.Level5Hospital = (() => {
  const NURSE_QUOTES = [
    'STAY FOREVER, KHA! 😈',
    'SIGN THE 99-YR FORM!',
    'MORE BED REST!! 💉',
    'NO DISCHARGE ALLOWED!',
    'YOUR BILL IS $999K!'
  ];

  const OMAR_QUOTES = [
    'OMAR: BRO REALLY DEADLIFTED JUST THE BAR 60x?! 😂',
    'OMAR: GRAB THE KEYCARD, WE OUT!! 🔑',
    'OMAR: BACK UP DEVIL NURSES, HE LEAVING! 🔥'
  ];

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;

    // Phase: SQUAT -> AMBULANCE -> HOSPITAL
    let phase = 'SQUAT';
    let score = 0;

    // --- STAGE 1: 60 EMPTY BAR DEADLIFTS ---
    let reps = 0;
    const targetReps = 60;
    let pullPhase = 0; // 0 = standing holding bar, 1 = pulling off floor!
    let barWobble = 0;
    let backShake = 0;
    let repCooldown = 0;
    let gymTime = 0;
    let ambulanceTimer = 0;

    const btnLift = { x: W / 2 - 150, y: 432, w: 300, h: 62 };

    // --- STAGE 2: HOSPITAL ESCAPE WITH OMAR ---
    const player = {
      x: 130,
      y: 340,
      facing: 1,
      walkPhase: 0,
      hp: 4 + (perks.l5ExtraHp || 0),
      maxHp: 4 + (perks.l5ExtraHp || 0),
      invuln: 0,
      rejectCd: 0,
      rejectWave: 0
    };

    const exitDoor = { x: 830, y: 82, w: 105, h: 92 };
    const beds = [
      { x: 255, y: 185, w: 96, h: 50, label: 'BED 101' },
      { x: 525, y: 175, w: 96, h: 50, label: 'ICU BED' },
      { x: 355, y: 375, w: 105, h: 50, label: 'IV CART' },
      { x: 645, y: 365, w: 96, h: 50, label: 'NURSE DESK' }
    ];

    const nurses = [];
    let nurseSpawnCd = 1.0;

    // Omar & Friends Visit Mechanic (collect 3 friend assists to unlock Emergency Exit!)
    let assists = 0;
    const assistsGoal = 3;
    let omar = null;
    let omarSpawnCd = 2.0;

    function rectCircleCollide(cx, cy, r, rx, ry, rw, rh) {
      const nx = Math.max(rx, Math.min(cx, rx + rw));
      const ny = Math.max(ry, Math.min(cy, ry + rh));
      return Math.hypot(cx - nx, cy - ny) < r;
    }

    function doDeadliftRep() {
      if (reps >= targetReps) return;
      reps++;
      score += 20;
      pullPhase = 1;
      barWobble = (Math.random() - 0.5) * 0.22;
      backShake = Math.min(11, reps / 5.5);
      engine.sfx.jump();
      engine.spawnParticles(W / 2, 375, reps > 42 ? '#f87171' : '#38bdf8', 5, 110);

      if (reps === 10) engine.spawnPopup(W / 2, 165, 'LIGHTWEIGHT! (45 LB DEADLIFT) 💪', '#4ade80');
      else if (reps === 25) engine.spawnPopup(W / 2, 165, 'STILL ZERO PLATES ON THE BAR 😂', '#fbbf24');
      else if (reps === 40) engine.spawnPopup(W / 2, 165, 'LOWER BACK CREAKING AT 45 LBS! 💦', '#fb923c');
      else if (reps === 50) {
        engine.addShake(6);
        engine.spawnPopup(W / 2, 165, 'SPINE FORM CHECK: CRITICAL!! ⚠️', '#f87171');
      } else if (reps === 58) {
        engine.addShake(8);
        engine.spawnPopup(W / 2, 165, '2 MORE REPS! CALL 911 ON STANDBY!', '#ef4444');
      } else if (reps >= targetReps) {
        score += 360;
        engine.sfx.win();
        engine.addShake(14);
        engine.spawnParticles(W / 2, 260, '#fde047', 26, 230);
        engine.spawnPopup(W / 2, 155, '60/60 DONE!! ...MY LOWER BACK SNAPPED!! 💥🚑', '#ef4444');
        phase = 'AMBULANCE';
        ambulanceTimer = 2.5;
      }
    }

    function updateSquat(dt) {
      gymTime += dt;
      if (repCooldown > 0) repCooldown -= dt;
      pullPhase = Math.max(0, pullPhase - dt * 5.4);
      barWobble *= 0.88;

      const pressed =
        engine.wasPressed('Space') ||
        engine.wasPressed('ArrowDown') ||
        engine.wasPressed('ArrowUp') ||
        engine.wasPressed('KeyS') ||
        engine.wasPressed('KeyW');

      const clickedLift = engine.mouse.clicked && (
        (engine.mouse.x >= btnLift.x && engine.mouse.x <= btnLift.x + btnLift.w &&
         engine.mouse.y >= btnLift.y && engine.mouse.y <= btnLift.y + btnLift.h) ||
        engine.mouse.y > 120
      );

      if ((pressed || clickedLift) && repCooldown <= 0) {
        doDeadliftRep();
        repCooldown = perks.l5GymChalk ? 0.035 : 0.06;
      }
    }

    function updateAmbulance(dt) {
      ambulanceTimer -= dt;
      if (Math.random() < 0.08) engine.sfx.alert();
      if (ambulanceTimer <= 0) {
        phase = 'HOSPITAL';
        engine.setButtonLabels({ a: '✋ REJECT', b: '✋ REJECT', joy: 'ER ESCAPE' });
        // Spawn initial 2 devil nurses
        spawnNurse();
        spawnNurse();
        engine.spawnPopup(W / 2, 150, '😈 REJECT DEVIL NURSES & MEET OMAR TO ESCAPE!', '#fde047');
      }
    }

    function spawnNurse() {
      const edge = Math.floor(Math.random() * 3);
      const sx = edge === 0 ? W - 45 : (edge === 1 ? 45 : 480);
      const sy = edge === 0 ? 220 + Math.random() * 240 : (edge === 1 ? 150 : H - 40);
      nurses.push({
        x: sx,
        y: sy,
        vx: 0,
        vy: 0,
        hp: 2,
        stun: 0,
        speed: (88 + Math.random() * 32) * (perks.l5OmarSpeed ? 0.9 : 1),
        quote: NURSE_QUOTES[Math.floor(Math.random() * NURSE_QUOTES.length)],
        quoteTimer: 1.5 + Math.random() * 2
      });
    }

    function spawnOmar() {
      const spots = [
        { x: 145, y: 155, name: 'OMAR' },
        { x: 760, y: 465, name: 'OMAR & THE BOYS' },
        { x: 470, y: 285, name: 'OMAR (GETAWAY)' }
      ];
      const spot = spots[assists % spots.length];
      omar = {
        x: spot.x,
        y: spot.y,
        name: spot.name,
        pulse: 0
      };
      engine.sfx.pickup();
      engine.spawnPopup(spot.x, spot.y - 50, `${spot.name} PULLED UP! RUN TO HIM!`, '#38bdf8');
    }

    function triggerRejectBlast() {
      player.rejectCd = 0.45;
      player.rejectWave = 1.0;
      engine.sfx.dap();
      engine.addShake(6);
      engine.spawnParticles(player.x, player.y - 10, '#38bdf8', 16, 200);
      engine.spawnPopup(player.x, player.y - 55, '"AMA DISCHARGE! NO THANKS!" ✋', '#5eead4');

      const range = perks.l5OmarSpeed ? 148 : 126;
      for (let i = nurses.length - 1; i >= 0; i--) {
        const n = nurses[i];
        const d = Math.hypot(n.x - player.x, n.y - player.y);
        if (d < range) {
          const ang = Math.atan2(n.y - player.y, n.x - player.x);
          n.vx = Math.cos(ang) * 340;
          n.vy = Math.sin(ang) * 340;
          n.stun = 0.65;
          n.hp -= 1;
          engine.spawnParticles(n.x, n.y, '#ef4444', 10, 150);
          if (n.hp <= 0) {
            score += 110;
            engine.spawnPopup(n.x, n.y - 32, 'NURSE REJECTED! +110 😈✕', '#4ade80');
            nurses.splice(i, 1);
          }
        }
      }
    }

    function updateHospital(dt) {
      if (player.invuln > 0) player.invuln -= dt;
      if (player.rejectCd > 0) player.rejectCd -= dt;
      if (player.rejectWave > 0) player.rejectWave = Math.max(0, player.rejectWave - dt * 3.8);

      // Movement
      let dx = 0, dy = 0;
      if (engine.isDown('KeyW') || engine.isDown('ArrowUp')) dy -= 1;
      if (engine.isDown('KeyS') || engine.isDown('ArrowDown')) dy += 1;
      if (engine.isDown('KeyA') || engine.isDown('ArrowLeft')) dx -= 1;
      if (engine.isDown('KeyD') || engine.isDown('ArrowRight')) dx += 1;

      const spd = perks.l5OmarSpeed ? 225 : 198;
      if (dx || dy) {
        const l = Math.hypot(dx, dy);
        dx /= l; dy /= l;
        if (dx !== 0) player.facing = dx > 0 ? 1 : -1;
        player.walkPhase += dt * 11;

        const nx = Math.max(28, Math.min(W - 28, player.x + dx * spd * dt));
        const ny = Math.max(76, Math.min(H - 28, player.y + dy * spd * dt));
        let hitX = false, hitY = false;
        for (const b of beds) {
          if (rectCircleCollide(nx, player.y, 17, b.x, b.y, b.w, b.h)) hitX = true;
          if (rectCircleCollide(player.x, ny, 17, b.x, b.y, b.w, b.h)) hitY = true;
        }
        if (!hitX) player.x = nx;
        if (!hitY) player.y = ny;
      }

      // Reject Devil Nurses wave!
      if ((engine.wasPressed('Space') || engine.wasPressed('KeyF') || engine.wasPressed('Enter')) && player.rejectCd <= 0) {
        triggerRejectBlast();
      }

      // Spawn Devil Nurses
      nurseSpawnCd -= dt;
      if (nurseSpawnCd <= 0 && nurses.length < 5) {
        spawnNurse();
        nurseSpawnCd = 2.6;
      }

      // Update Devil Nurses
      for (let i = nurses.length - 1; i >= 0; i--) {
        const n = nurses[i];
        n.quoteTimer -= dt;
        if (n.quoteTimer <= 0) {
          n.quote = NURSE_QUOTES[Math.floor(Math.random() * NURSE_QUOTES.length)];
          n.quoteTimer = 3.2;
        }
        if (n.stun > 0) {
          n.stun -= dt;
          n.x = Math.max(24, Math.min(W - 24, n.x + n.vx * dt));
          n.y = Math.max(72, Math.min(H - 24, n.y + n.vy * dt));
          n.vx *= 0.88;
          n.vy *= 0.88;
          continue;
        }
        const d = Math.hypot(player.x - n.x, player.y - n.y) || 1;
        n.x += ((player.x - n.x) / d) * n.speed * dt;
        n.y += ((player.y - n.y) / d) * n.speed * dt;

        if (d < 34 && player.invuln <= 0) {
          player.hp--;
          player.invuln = 1.4;
          engine.sfx.hurt();
          engine.addShake(10);
          engine.spawnPopup(player.x, player.y - 55, 'DEVIL NURSE GRAB! 😈💉', '#ef4444');
          // Knock nurse back slightly
          n.vx = -(player.x - n.x) / d * 220;
          n.vy = -(player.y - n.y) / d * 220;
          n.stun = 0.5;
          if (player.hp <= 0) {
            engine.failLevel('The Devil Nurses strapped Kha to Bed 101 forever after his 60 empty-bar deadlifts!');
            return;
          }
        }
      }

      // Omar & Friends Visitor Spawner
      if (assists < assistsGoal && !omar) {
        omarSpawnCd -= dt;
        if (omarSpawnCd <= 0) spawnOmar();
      }
      if (omar) {
        omar.pulse += dt * 6;
        if (Math.hypot(player.x - omar.x, player.y - omar.y) < 46) {
          assists++;
          score += 260;
          engine.sfx.dap();
          engine.addShake(8);
          engine.spawnParticles(omar.x, omar.y, '#38bdf8', 22, 220);
          engine.spawnPopup(omar.x, omar.y - 52, OMAR_QUOTES[(assists - 1) % OMAR_QUOTES.length], '#fde047');
          // Omar blasts nearby devil nurses away!
          nurses.forEach((n) => {
            const ang = Math.atan2(n.y - omar.y, n.x - omar.x);
            n.vx = Math.cos(ang) * 380;
            n.vy = Math.sin(ang) * 380;
            n.stun = 0.9;
          });
          omar = null;
          omarSpawnCd = 2.6;
          if (assists >= assistsGoal) {
            engine.sfx.win();
            engine.spawnPopup(exitDoor.x + 40, exitDoor.y + 40, '🚪 EXIT UNLOCKED! RUN!', '#4ade80');
          }
        }
      }

      // Check Emergency Exit!
      if (
        assists >= assistsGoal &&
        player.x >= exitDoor.x && player.x <= exitDoor.x + exitDoor.w &&
        player.y >= exitDoor.y && player.y <= exitDoor.y + exitDoor.h
      ) {
        engine.completeLevel(
          score + player.hp * 150 + 350,
          'Kha pulled 60 deadlifts on the empty 45-lb bar, blew out his back, rejected the Devil Nurses, and escaped the hospital with Omar & the boys!'
        );
      }
    }

    function update(dt) {
      if (phase === 'SQUAT') updateSquat(dt);
      else if (phase === 'AMBULANCE') updateAmbulance(dt);
      else updateHospital(dt);
    }

    function drawGym(ctx) {
      // Gym interior
      ctx.fillStyle = '#18181b';
      ctx.fillRect(0, 0, W, H);
      // Giant gym mirror
      ctx.fillStyle = '#27272a';
      ctx.strokeStyle = '#52525b';
      ctx.lineWidth = 6;
      ctx.fillRect(110, 74, 740, 290);
      ctx.strokeRect(110, 74, 740, 290);

      // Gym rubber floor
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, 364, W, H - 364);

      // Unused heavy plates sitting neatly on the side rack (comedy detail!)
      ctx.fillStyle = '#3f3f46';
      ctx.fillRect(145, 255, 76, 110);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(183, 285, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3b82f6';
      ctx.beginPath(); ctx.arc(183, 332, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e4e4e7';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('UNTOUCHED', 183, 248);
      ctx.fillText('45lb PLATES', 183, 236);

      // Deadlift Platform
      ctx.fillStyle = '#52525b';
      ctx.fillRect(355, 115, 16, 255);
      ctx.fillRect(589, 115, 16, 255);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(355, 110, 250, 12);
      ctx.fillStyle = '#fff';
      ctx.font = '900 13px sans-serif';
      ctx.fillText('EMPTY-BAR DEADLIFT PLATFORM • 45 LBS TOTAL', W / 2, 100);

      // Giant Rep Counter on the Mirror
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '900 66px sans-serif';
      ctx.fillStyle = reps >= 48 ? '#f87171' : 'rgba(254, 240, 138, 0.92)';
      ctx.fillText(`${reps} / ${targetReps}`, W / 2, 188);
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('60 DEADLIFTS • WEIGHT LOADED: 0 LBS (LITERALLY JUST THE BAR)', W / 2, 212);
      ctx.restore();

      // Kha deadlifting ONLY the empty chrome bar from the floor to waist lockout!
      const isLockout = pullPhase > 0.35;
      const jitterX = (Math.random() - 0.5) * backShake * (isLockout ? 1.5 : 0.4);
      const kx = W / 2 + jitterX;
      const ky = 398;

      window.KHA.Assets.drawKha(ctx, kx, ky, {
        outfit: 'arlington',
        face: 'buzz',
        scale: 1.55,
        ducking: !isLockout
      });

      // Naked Chrome Olympic Barbell pulled from floor up to waist lockout (NO PLATES AT ALL!)
      const barY = isLockout ? ky - 30 : ky - 4;
      ctx.save();
      ctx.translate(kx, barY);
      ctx.rotate(barWobble);
      // Bar shaft
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      ctx.fillRect(-130, -5, 260, 10);
      ctx.strokeRect(-130, -5, 260, 10);
      // Empty shiny sleeves on both ends
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-165, -8, 38, 16);
      ctx.strokeRect(-165, -8, 38, 16);
      ctx.fillRect(127, -8, 38, 16);
      ctx.strokeRect(127, -8, 38, 16);
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('EMPTY', -146, -13);
      ctx.fillText('EMPTY', 146, -13);
      ctx.restore();

      // Big Tap/Click DEADLIFT Button
      ctx.save();
      ctx.fillStyle = isLockout ? '#ea580c' : '#f59e0b';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(btnLift.x, btnLift.y, btnLift.w, btnLift.h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.font = '900 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🏋️ MASH [SPACE / A] DEADLIFT!', W / 2, btnLift.y + 38);
      ctx.restore();

      // Ambulance Siren Flash Overlay if phase === AMBULANCE!
      if (phase === 'AMBULANCE') {
        const red = Math.floor(Date.now() / 130) % 2 === 0;
        ctx.fillStyle = red ? 'rgba(239, 68, 68, 0.35)' : 'rgba(59, 130, 246, 0.35)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.roundRect(W / 2 - 290, H / 2 - 70, 580, 140, 18);
        ctx.fill();
        ctx.textAlign = 'center';
        ctx.fillStyle = '#f87171';
        ctx.font = '900 28px sans-serif';
        ctx.fillText('🚑 WEE-WOO! HOSPITAL BOUND!', W / 2, H / 2 - 14);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('60 empty-bar deadlifts folded Kha’s back. Entering ER...', W / 2, H / 2 + 26);
      }

      engine.drawHudBar(20, 16, 330, 24, reps / targetReps, '#f59e0b', `STAGE 1/2 • EMPTY BAR DEADLIFTS: ${reps}/${targetReps}`);
    }

    function drawDevilNurse(ctx, n) {
      ctx.save();
      ctx.translate(n.x, n.y);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.beginPath(); ctx.ellipse(0, 14, 18, 6, 0, 0, Math.PI * 2); ctx.fill();

      // Devil tail
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 4);
      ctx.quadraticCurveTo(-26, 12, -22, -6);
      ctx.stroke();

      // White nurse uniform body
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-13, -10, 26, 24, 6); ctx.fill(); ctx.stroke();
      // Red cross on chest
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-3, -4, 6, 12);
      ctx.fillRect(-6, -1, 12, 6);

      // Crimson Devil Head + Horns + Nurse Hat
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.arc(0, -22, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Devil horns
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath(); ctx.moveTo(-10, -30); ctx.lineTo(-16, -42); ctx.lineTo(-3, -33); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(10, -30); ctx.lineTo(16, -42); ctx.lineTo(3, -33); ctx.closePath(); ctx.fill();
      // Nurse cap
      ctx.fillStyle = '#fff';
      ctx.fillRect(-8, -37, 16, 8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -36, 4, 6);
      // Glowing evil eyes
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-6, -24, 4, 3);
      ctx.fillRect(2, -24, 4, 3);

      // Speech taunt
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fecaca';
      ctx.fillText(n.quote, 0, -47);
      ctx.restore();
    }

    function drawOmar(ctx, o) {
      ctx.save();
      ctx.translate(o.x, o.y);
      // Glowing visitor beacon
      const r = 34 + Math.sin(o.pulse) * 6;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
      ctx.beginPath(); ctx.arc(0, -8, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      window.KHA.Assets.drawWingman(ctx, 0, 14, {
        scale: 0.9,
        walkPhase: o.pulse,
        label: o.name
      });
      ctx.restore();
    }

    function drawHospital(ctx) {
      // Sterile hospital tile floor
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 48) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 48) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      // Hospital top wall header
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, W, 62);

      // Emergency Exit Doors (Top Right)
      const unlocked = assists >= assistsGoal;
      ctx.save();
      ctx.fillStyle = unlocked ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.18)';
      ctx.strokeStyle = unlocked ? '#16a34a' : '#dc2626';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(exitDoor.x, exitDoor.y, exitDoor.w, exitDoor.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = unlocked ? '#14532d' : '#991b1b';
      ctx.font = '900 13px sans-serif';
      ctx.fillText(unlocked ? '🚪 EXIT OPEN!' : '🔒 LOCKED EXIT', exitDoor.x + exitDoor.w / 2, exitDoor.y + 42);
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText(unlocked ? 'ESCAPE NOW!' : `MEET OMAR (${assists}/${assistsGoal})`, exitDoor.x + exitDoor.w / 2, exitDoor.y + 62);
      ctx.restore();

      // Hospital Beds / Obstacles
      beds.forEach((b) => {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 8);
        ctx.fill();
        ctx.stroke();
        // Blue hospital blanket
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(b.x + 28, b.y + 6, b.w - 34, b.h - 12);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 4);
      });

      // Reject shockwave ring
      if (player.rejectWave > 0) {
        ctx.save();
        ctx.strokeStyle = `rgba(20, 184, 166, ${player.rejectWave})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(player.x, player.y, 35 + (1 - player.rejectWave) * 105, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Omar visitor
      if (omar) drawOmar(ctx, omar);

      // Devil Nurses
      nurses.forEach((n) => drawDevilNurse(ctx, n));

      // Kha in Hospital Gown + IV Pole!
      ctx.save();
      // Rolling IV pole next to Kha
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(player.x - 24 * player.facing, player.y + 12);
      ctx.lineTo(player.x - 24 * player.facing, player.y - 36);
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(player.x - 29 * player.facing, player.y - 34, 10, 14);
      ctx.restore();

      window.KHA.Assets.drawKha(ctx, player.x, player.y + 16, {
        outfit: 'hospital',
        face: 'buzz',
        scale: 0.78,
        facing: player.facing,
        walkPhase: player.walkPhase,
        hurt: player.invuln > 0,
        label: 'KHA (ER GOWN)'
      });

      // Top HUD
      engine.drawHudBar(20, 16, 260, 24, assists / assistsGoal, '#38bdf8', `OMAR ESCAPE ASSISTS: ${assists}/${assistsGoal}`);
      engine.drawHudBar(298, 16, 200, 24, player.hp / player.maxHp, '#ef4444', `SANITY: ${'❤️'.repeat(Math.max(0, player.hp))}`);

      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.beginPath();
      ctx.roundRect(516, 14, 424, 28, 8);
      ctx.fill();
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(
        unlocked
          ? `EXIT UNLOCKED! BOLT TO TOP-RIGHT DOOR! | ${Math.floor(score)}`
          : `[SPACE] REJECT DEVIL NURSES • RUN TO OMAR! | ${Math.floor(score)}`,
        728, 32
      );
      ctx.restore();
    }

    function draw(ctx) {
      if (phase === 'SQUAT' || phase === 'AMBULANCE') drawGym(ctx);
      else drawHospital(ctx);
    }

    return { update, draw };
  }

  return { create };
})();
