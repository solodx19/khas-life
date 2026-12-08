// Core Game Engine: State machine, Input, Particles, Floating Text, Overlay UI
window.KHA = window.KHA || {};

window.KHA.Engine = (() => {
  const W = 960;
  const H = 540;
  let canvas, ctx, overlay, statusHint;

  const keys = {};
  const justPressed = {};
  let mouse = { x: 0, y: 0, clicked: false };

  const state = {
    mode: 'TITLE', // TITLE | CUTSCENE | PLAYING | LEVEL_WIN | GAME_OVER | VICTORY
    storyMode: true,
    levelNum: 1,
    totalScore: 0,
    levelScore: 0,
    perks: {
      l1Speed: 1, l1Jump: 1, l1ExtraHp: 0,
      l2CaffeineBoost: false, l2SlackMercy: false,
      l3StealthBonus: false, l3IronBladder: false,
      l4CoopMode: 'ai',
      l5FastHorse: false, l5YakAura: false,
      hustle: 0, streetSmart: 0, rizz: 0, spirit: 0
    },
    completedLevels: new Set(),
    shake: 0,
    particles: [],
    popups: [],
    titleTime: 0
  };

  let activeLevel = null;
  let lastTs = 0;

  function getLevelModule(num) {
    return {
      1: window.KHA.Level1,
      2: window.KHA.Level2,
      3: window.KHA.Level3,
      4: window.KHA.Level4,
      5: window.KHA.Level5
    }[num];
  }

  function addShake(amount) {
    state.shake = Math.max(state.shake, amount);
  }

  function spawnParticles(x, y, color, count = 12, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: 3 + Math.random() * 5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  function spawnPopup(x, y, text, color = '#fbbf24') {
    state.popups.push({ x, y, text, color, life: 1.0, vy: -45 });
  }

  function clearFx() {
    state.particles.length = 0;
    state.popups.length = 0;
    state.shake = 0;
  }

  function updatePills() {
    document.querySelectorAll('.pill').forEach((btn) => {
      const n = Number(btn.dataset.level);
      btn.classList.toggle('active', n === state.levelNum && state.mode !== 'TITLE');
    });
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }

  function showCutscene(levelNum) {
    state.mode = 'CUTSCENE';
    state.levelNum = levelNum;
    updatePills();
    window.KHA.Audio.stopBgm();

    const ch = window.KHA.Dialogue.chapters[levelNum];
    statusHint.textContent = ch.hint;

    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait ${ch.portraitClass}" src="${ch.portrait}" alt="Kha" />
          <div>
            <div class="chapter-tag">${ch.tag}</div>
            <h2>${ch.title}</h2>
            <p>${ch.text}</p>
          </div>
        </div>
        <div class="choices" id="choice-list">
          ${ch.choices.map((c, idx) => `
            <button class="choice-btn" data-idx="${idx}">
              <div class="choice-title">${c.title}</div>
              <div class="choice-desc">${c.desc}</div>
              <div class="choice-perk">★ ${c.perk}</div>
            </button>
          `).join('')}
        </div>
        <div id="reaction-slot"></div>
        <div class="card-actions" id="cutscene-actions" style="display:none;">
          <button class="cta-btn" id="btn-launch-level">START LEVEL ${levelNum} →</button>
        </div>
      </div>
    `;

    overlay.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.KHA.Audio.sfx.click();
        const choice = ch.choices[Number(btn.dataset.idx)];
        Object.entries(choice.effect).forEach(([k, v]) => {
          if (typeof v === 'number' && (k === 'hustle' || k === 'streetSmart' || k === 'rizz' || k === 'spirit' || k === 'l1ExtraHp')) {
            state.perks[k] = (state.perks[k] || 0) + v;
          } else {
            state.perks[k] = v;
          }
        });
        overlay.querySelectorAll('.choice-btn').forEach((b) => {
          b.style.opacity = b === btn ? '1' : '0.45';
          b.style.borderColor = b === btn ? '#f59e0b' : '#3c476b';
        });
        document.getElementById('reaction-slot').innerHTML = `
          <div class="reaction-box">${choice.reaction}</div>
        `;
        const actions = document.getElementById('cutscene-actions');
        actions.style.display = 'flex';
        document.getElementById('btn-launch-level').onclick = () => {
          window.KHA.Audio.sfx.approve();
          startLevel(levelNum);
        };
      });
    });
  }

  function startLevel(levelNum) {
    hideOverlay();
    clearFx();
    state.mode = 'PLAYING';
    state.levelNum = levelNum;
    state.levelScore = 0;
    updatePills();

    const mod = getLevelModule(levelNum);
    activeLevel = mod.create(EngineAPI, state.perks);
    const ch = window.KHA.Dialogue.chapters[levelNum];
    statusHint.textContent = ch.hint;
    const bgmMap = { 1: 'vietnam', 2: 'arlington', 3: 'amazon', 4: 'bali', 5: 'mongolia' };
    window.KHA.Audio.startBgm(bgmMap[levelNum]);
  }

  function completeLevel(score, summaryText) {
    if (state.mode !== 'PLAYING') return;
    window.KHA.Audio.stopBgm();
    window.KHA.Audio.sfx.win();
    state.levelScore = Math.round(score);
    state.totalScore += state.levelScore;
    state.completedLevels.add(state.levelNum);

    if (state.levelNum === 5) {
      showVictory(summaryText);
      return;
    }

    state.mode = 'LEVEL_WIN';
    const nextNum = state.levelNum + 1;
    const ch = window.KHA.Dialogue.chapters[state.levelNum];
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait ${ch.portraitClass}" src="${ch.portrait}" alt="Kha" />
          <div>
            <div class="chapter-tag">CHAPTER ${state.levelNum} CLEARED!</div>
            <h2>Survived ${ch.tag.split('•')[1] || ''}!</h2>
            <p>${summaryText}</p>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-val">+${state.levelScore}</div><div class="stat-lbl">Level Score</div></div>
          <div class="stat-box"><div class="stat-val">${state.totalScore}</div><div class="stat-lbl">Total Score</div></div>
          <div class="stat-box"><div class="stat-val">${state.completedLevels.size}/5</div><div class="stat-lbl">Chapters</div></div>
          <div class="stat-box"><div class="stat-val">LVL ${nextNum}</div><div class="stat-lbl">Up Next</div></div>
        </div>
        <div class="card-actions">
          <button class="cta-btn cta-secondary" id="btn-replay">Replay Level</button>
          <button class="cta-btn" id="btn-next">Continue to Level ${nextNum} →</button>
        </div>
      </div>
    `;
    document.getElementById('btn-replay').onclick = () => startLevel(state.levelNum);
    document.getElementById('btn-next').onclick = () => showCutscene(nextNum);
  }

  function failLevel(reasonText) {
    if (state.mode !== 'PLAYING') return;
    window.KHA.Audio.stopBgm();
    window.KHA.Audio.sfx.lose();
    state.mode = 'GAME_OVER';
    const ch = window.KHA.Dialogue.chapters[state.levelNum];
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait" src="assets/kha-buzz.jpg" alt="Kha" />
          <div>
            <div class="chapter-tag" style="color:#f87171;">WIPEOUT ON LEVEL ${state.levelNum}</div>
            <h2>Kha Got Caught Lackin'</h2>
            <p>${reasonText}</p>
          </div>
        </div>
        <div class="card-actions">
          <button class="cta-btn cta-secondary" id="btn-change-perk">Change Choice</button>
          <button class="cta-btn" id="btn-retry">Retry ${ch.tag.split('•')[1] || 'Level'} ↻</button>
        </div>
      </div>
    `;
    document.getElementById('btn-change-perk').onclick = () => showCutscene(state.levelNum);
    document.getElementById('btn-retry').onclick = () => startLevel(state.levelNum);
  }

  function showVictory(summaryText) {
    state.mode = 'VICTORY';
    const rank = window.KHA.Dialogue.getMongoliaTitle(state);
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait" src="assets/kha-peace.jpg" alt="Kha in Mongolia" />
          <div>
            <div class="chapter-tag" style="color:#5eead4;">MONGOLIA ACHIEVED 🇲🇳✌️</div>
            <h2>${rank}</h2>
            <p>${summaryText} From Vietnam traffic to Arlington Halal Vote spreadsheets, Amazon piss-break stealth, and Bali monkey brawls — Kha has finally reached eternal peace on the Mongolian steppe.</p>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-val">${state.totalScore}</div><div class="stat-lbl">Final Score</div></div>
          <div class="stat-box"><div class="stat-val">${state.perks.hustle + state.perks.streetSmart}</div><div class="stat-lbl">Grind IQ</div></div>
          <div class="stat-box"><div class="stat-val">${state.perks.rizz}</div><div class="stat-lbl">Bali Rizz</div></div>
          <div class="stat-box"><div class="stat-val">${state.perks.spirit + 5}</div><div class="stat-lbl">Nomad Peace</div></div>
        </div>
        <div class="card-actions">
          <button class="cta-btn cta-secondary" id="btn-title">Title Screen</button>
          <button class="cta-btn" id="btn-play-again">Play Full Story Again ↻</button>
        </div>
      </div>
    `;
    document.getElementById('btn-title').onclick = () => showTitle();
    document.getElementById('btn-play-again').onclick = () => {
      state.totalScore = 0;
      state.completedLevels.clear();
      showCutscene(1);
    };
  }

  function showTitle() {
    state.mode = 'TITLE';
    window.KHA.Audio.stopBgm();
    updatePills();
    hideOverlay();
    statusHint.textContent = 'Click "START JOURNEY" on screen or choose any chapter above!';
  }

  function drawTitleScreen(dt) {
    state.titleTime += dt;
    const t = state.titleTime;

    // Sweeping Mongolia sunset sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.42, '#7c2d12');
    sky.addColorStop(0.68, '#f59e0b');
    sky.addColorStop(1, '#14532d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Big golden sun
    ctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.52, 95, 0, Math.PI * 2);
    ctx.fill();

    // Distant Altai mountains
    ctx.fillStyle = '#312e81';
    ctx.beginPath();
    ctx.moveTo(0, 340);
    ctx.lineTo(130, 220);
    ctx.lineTo(270, 310);
    ctx.lineTo(430, 195);
    ctx.lineTo(610, 305);
    ctx.lineTo(770, 210);
    ctx.lineTo(960, 325);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    // Rolling Mongolian green steppe
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, 370);
    ctx.quadraticCurveTo(260, 330, 520, 375);
    ctx.quadraticCurveTo(760, 410, 960, 360);
    ctx.lineTo(960, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    // Traditional Ger (yurt) on the right
    ctx.save();
    ctx.translate(800, 392);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.fillRect(-52, -32, 104, 42);
    ctx.strokeRect(-52, -32, 104, 42);
    ctx.beginPath();
    ctx.moveTo(-58, -32);
    ctx.lineTo(0, -64);
    ctx.lineTo(58, -32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12, -16, 24, 26);
    ctx.restore();

    // All 3 Kha skins parading across the steppe!
    const bob1 = Math.sin(t * 5) * 4;
    window.KHA.Assets.drawKha(ctx, 210, 465 + bob1, { outfit: 'vietnam', face: 'peace', scale: 1.2, walkPhase: t * 7, label: 'VIETNAM' });
    window.KHA.Assets.drawKha(ctx, 360, 470 - bob1, { outfit: 'arlington', face: 'buzz', scale: 1.2, walkPhase: t * 7 + 1.2, label: 'ARLINGTON' });
    window.KHA.Assets.drawKha(ctx, 515, 465 + bob1, { outfit: 'bali', face: 'bali', scale: 1.2, walkPhase: t * 7 + 2.4, label: 'BALI 2-MANS' });
    window.KHA.Assets.drawWingman(ctx, 645, 470 - bob1, { scale: 1.15, walkPhase: t * 7 + 3.1, label: 'CO-OP BRO' });

    // Title Banner
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 58px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText("KHA'S LIFE", W / 2, 112);
    ctx.fillStyle = '#fef08a';
    ctx.fillText("KHA'S LIFE", W / 2, 112);

    ctx.font = '800 22px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeText('VIETNAM → ARLINGTON → AMAZON → BALI → MONGOLIA', W / 2, 152);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('VIETNAM → ARLINGTON → AMAZON → BALI → MONGOLIA', W / 2, 152);

    // Big clickable Start Button on Canvas
    const bx = W / 2 - 140;
    const by = 186;
    const bw = 280;
    const bh = 58;
    const hover = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= by && mouse.y <= by + bh;
    const pulse = 1 + Math.sin(t * 4.5) * 0.025;
    ctx.save();
    ctx.translate(W / 2, by + bh / 2);
    ctx.scale(hover ? 1.06 : pulse, hover ? 1.06 : pulse);
    ctx.fillStyle = hover ? '#fbbf24' : '#f59e0b';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.font = '900 22px sans-serif';
    ctx.fillText('▶  START JOURNEY', 0, 8);
    ctx.restore();

    ctx.font = '600 14px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.fillText('Press SPACE or click START JOURNEY • Or jump to any level in the top bar', W / 2, 274);
    ctx.restore();

    if ((mouse.clicked && hover) || justPressed['Space'] || justPressed['Enter']) {
      window.KHA.Audio.sfx.approve();
      state.totalScore = 0;
      showCutscene(1);
    }
  }

  function updateAndDrawFx(dt) {
    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }
    }
    // Floating comic popups
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const p = state.popups[i];
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        state.popups.splice(i, 1);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.6);
        ctx.font = '900 18px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = p.color;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }
    }
  }

  function drawHudBar(x, y, w, h, ratio, color, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 7);
    ctx.fill();
    ctx.stroke();

    const clamped = Math.max(0, Math.min(1, ratio));
    if (clamped > 0) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, (w - 4) * clamped, h - 4, 5);
      ctx.fill();
    }
    if (label) {
      ctx.font = 'bold 12px sans-serif';
      ctx.fillStyle = '#fff';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 8, y + h - 5);
    }
    ctx.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;

    ctx.save();
    if (state.shake > 0) {
      const sx = (Math.random() - 0.5) * state.shake * 2;
      const sy = (Math.random() - 0.5) * state.shake * 2;
      ctx.translate(sx, sy);
      state.shake = Math.max(0, state.shake - dt * 32);
    }

    if (state.mode === 'TITLE') {
      drawTitleScreen(dt);
    } else if (state.mode === 'PLAYING' && activeLevel) {
      activeLevel.update(dt);
      activeLevel.draw(ctx);
      updateAndDrawFx(dt);
    } else if (activeLevel) {
      activeLevel.draw(ctx);
    } else {
      drawTitleScreen(dt);
    }
    ctx.restore();

    // Reset per-frame input flags
    for (const k in justPressed) delete justPressed[k];
    mouse.clicked = false;

    requestAnimationFrame(loop);
  }

  const EngineAPI = {
    W, H,
    keys,
    justPressed,
    mouse,
    isDown: (code) => !!keys[code],
    wasPressed: (code) => !!justPressed[code],
    addShake,
    spawnParticles,
    spawnPopup,
    drawHudBar,
    completeLevel,
    failLevel,
    sfx: window.KHA.Audio.sfx
  };

  function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    overlay = document.getElementById('overlay');
    statusHint = document.getElementById('status-hint');

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (!keys[e.code]) justPressed[e.code] = true;
      keys[e.code] = true;
      window.KHA.Audio.ensureCtx();
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
    });

    canvas.addEventListener('mousedown', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
      mouse.clicked = true;
      window.KHA.Audio.ensureCtx();
    });

    document.getElementById('btn-story').onclick = () => {
      state.totalScore = 0;
      showCutscene(1);
    };

    document.querySelectorAll('.pill').forEach((btn) => {
      btn.onclick = () => {
        const lvl = Number(btn.dataset.level);
        showCutscene(lvl);
      };
    });

    const muteBtn = document.getElementById('btn-mute');
    muteBtn.onclick = () => {
      const m = window.KHA.Audio.toggleMute();
      muteBtn.textContent = m ? 'SFX: OFF' : 'SFX: ON';
    };

    window.KHA.Assets.loadAll(() => {
      showTitle();
      requestAnimationFrame(loop);
    });
  }

  return { init, showCutscene, startLevel, showTitle };
})();
