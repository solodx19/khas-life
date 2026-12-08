// Core Game Engine: 6-Chapter State Machine, Randomized Perks, Leaderboard, Speedrun Timer & Touch Controls
window.KHA = window.KHA || {};

window.KHA.Engine = (() => {
  const W = 960;
  const H = 540;
  const TOTAL_LEVELS = 6;
  let canvas, ctx, overlay, statusHint, timerEl;

  const keys = {};
  const justPressed = {};
  let mouse = { x: 0, y: 0, clicked: false };

  function defaultPerks() {
    return {
      l1Speed: 1, l1Jump: 1, l1ExtraHp: 0,
      l2CaffeineBoost: false, l2SlackMercy: false,
      l3StealthBonus: false, l3IronBladder: false,
      l4CoopMode: 'ai',
      l5OmarSpeed: false, l5GymChalk: false, l5ExtraHp: 0,
      l6FastHorse: false, l6YakAura: false,
      hustle: 0, streetSmart: 0, rizz: 0, spirit: 0
    };
  }

  const state = {
    mode: 'TITLE', // TITLE | CUTSCENE | PLAYING | LEVEL_WIN | GAME_OVER | VICTORY | LEADERBOARD
    prevMode: 'TITLE',
    levelNum: 1,
    totalScore: 0,
    levelScore: 0,
    runSeconds: 0,
    perks: defaultPerks(),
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
      5: window.KHA.Level5Hospital,
      6: window.KHA.Level5
    }[num];
  }

  function clearLevelPerks(num) {
    if (num === 1) { state.perks.l1Speed = 1; state.perks.l1Jump = 1; state.perks.l1ExtraHp = 0; }
    if (num === 2) { state.perks.l2CaffeineBoost = false; state.perks.l2SlackMercy = false; }
    if (num === 3) { state.perks.l3StealthBonus = false; state.perks.l3IronBladder = false; }
    if (num === 5) { state.perks.l5OmarSpeed = false; state.perks.l5GymChalk = false; state.perks.l5ExtraHp = 0; }
    if (num === 6) { state.perks.l6FastHorse = false; state.perks.l6YakAura = false; }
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
    state.popups.push({ x, y, text, color, life: 1.05, vy: -45 });
  }

  function clearFx() {
    state.particles.length = 0;
    state.popups.length = 0;
    state.shake = 0;
  }

  function updatePills() {
    document.querySelectorAll('.pill').forEach((btn) => {
      const n = Number(btn.dataset.level);
      const isActive = n === state.levelNum && state.mode !== 'TITLE';
      btn.classList.toggle('active', isActive);
      if (isActive && btn.scrollIntoView) {
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  function updateTimerDisplay() {
    if (timerEl) {
      timerEl.textContent = `⏱ ${window.KHA.Leaderboard.formatTime(state.runSeconds)}`;
    }
  }

  function hideOverlay() {
    overlay.classList.add('hidden');
    overlay.innerHTML = '';
  }

  function showCutscene(levelNum) {
    state.mode = 'CUTSCENE';
    state.levelNum = levelNum;
    clearLevelPerks(levelNum);
    updatePills();
    window.KHA.Audio.stopBgm();

    const ch = window.KHA.Dialogue.chapters[levelNum];
    const choices = window.KHA.Dialogue.getChapterChoices(levelNum);
    statusHint.textContent = ch.hint;

    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait ${ch.portraitClass}" src="${ch.portrait}" alt="Kha" />
          <div>
            <div class="chapter-tag">${ch.tag} <span class="perk-reroll-tag">🎲 Fresh Perks Rolled</span></div>
            <h2>${ch.title}</h2>
            <p>${ch.text}</p>
          </div>
        </div>
        <div class="choices" id="choice-list">
          ${choices.map((c, idx) => `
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
        clearLevelPerks(levelNum);
        const choice = choices[Number(btn.dataset.idx)];
        Object.entries(choice.effect).forEach(([k, v]) => {
          if (typeof v === 'number' && ['hustle', 'streetSmart', 'rizz', 'spirit'].includes(k)) {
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
    configureTouchButtonsForLevel(levelNum);
    const bgmMap = { 1: 'vietnam', 2: 'arlington', 3: 'amazon', 4: 'bali', 5: 'hospital', 6: 'mongolia' };
    window.KHA.Audio.startBgm(bgmMap[levelNum]);
  }

  function completeLevel(score, summaryText) {
    if (state.mode !== 'PLAYING') return;
    window.KHA.Audio.stopBgm();
    window.KHA.Audio.sfx.win();
    state.levelScore = Math.round(score);
    state.totalScore += state.levelScore;
    state.completedLevels.add(state.levelNum);

    if (state.levelNum === TOTAL_LEVELS) {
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
          <div class="stat-box"><div class="stat-val">${state.completedLevels.size}/${TOTAL_LEVELS}</div><div class="stat-lbl">Chapters</div></div>
          <div class="stat-box"><div class="stat-val">${window.KHA.Leaderboard.formatTime(state.runSeconds)}</div><div class="stat-lbl">Run Time</div></div>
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
          <button class="cta-btn cta-secondary" id="btn-reroll-perk">🎲 Roll New Perks</button>
          <button class="cta-btn" id="btn-retry">Retry ${ch.tag.split('•')[1] || 'Level'} ↻</button>
        </div>
      </div>
    `;
    document.getElementById('btn-reroll-perk').onclick = () => showCutscene(state.levelNum);
    document.getElementById('btn-retry').onclick = () => startLevel(state.levelNum);
  }

  function showVictory(summaryText) {
    state.mode = 'VICTORY';
    const rank = window.KHA.Dialogue.getMongoliaTitle(state);
    const savedName = window.KHA.Leaderboard.getPlayerName();
    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait" src="assets/kha-peace.jpg" alt="Kha in Mongolia" />
          <div>
            <div class="chapter-tag" style="color:#5eead4;">MONGOLIA ACHIEVED 🇲🇳✌️</div>
            <h2>${rank}</h2>
            <p>${summaryText} Vietnam → Arlington → Amazon → Bali → 50 Empty-Bar Squats & ER Escape with Omar → Mongolia complete!</p>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-val">${state.totalScore}</div><div class="stat-lbl">Final Score</div></div>
          <div class="stat-box"><div class="stat-val">${window.KHA.Leaderboard.formatTime(state.runSeconds)}</div><div class="stat-lbl">Speedrun</div></div>
          <div class="stat-box"><div class="stat-val">${state.completedLevels.size}/${TOTAL_LEVELS}</div><div class="stat-lbl">Chapters</div></div>
          <div class="stat-box"><div class="stat-val">50/50</div><div class="stat-lbl">45lb Bar 🚑</div></div>
        </div>
        <div class="name-row">
          <input id="player-name-input" class="name-input" type="text" maxlength="18" placeholder="Enter your name for the Leaderboard..." value="${savedName.replace(/"/g, '&quot;')}" />
          <button class="cta-btn" id="btn-save-score">🏆 Save Score</button>
          <button class="cta-btn cta-secondary" id="btn-copy-score">📋 Copy for Group Chat</button>
        </div>
        <div id="share-feedback" style="margin-top:8px;font-size:12px;color:#5eead4;"></div>
        <div class="card-actions">
          <button class="cta-btn cta-secondary" id="btn-view-lb">🏆 View Board</button>
          <button class="cta-btn cta-secondary" id="btn-title">Title Screen</button>
          <button class="cta-btn" id="btn-play-again">Play Again (New Perks!) ↻</button>
        </div>
      </div>
    `;

    const nameInput = document.getElementById('player-name-input');
    const feedback = document.getElementById('share-feedback');
    let submitted = false;

    document.getElementById('btn-save-score').onclick = async () => {
      if (submitted) return;
      submitted = true;
      const nm = nameInput.value.trim() || 'Anonymous Bro';
      await window.KHA.Leaderboard.submitScore({
        name: nm,
        score: state.totalScore,
        timeSec: state.runSeconds,
        rank
      });
      window.KHA.Audio.sfx.approve();
      feedback.textContent = `✓ Saved "${nm}" (${state.totalScore} pts) to the Leaderboard!`;
    };

    document.getElementById('btn-copy-score').onclick = () => {
      const nm = nameInput.value.trim() || savedName || 'Anonymous Bro';
      const txt = window.KHA.Leaderboard.buildShareText({
        name: nm,
        score: state.totalScore,
        timeSec: state.runSeconds,
        rank,
        chaptersCleared: state.completedLevels.size
      });
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => {
          window.KHA.Audio.sfx.pickup();
          feedback.textContent = '✓ Score card copied! Paste it in the group chat 🔥';
        }).catch(() => {
          feedback.textContent = txt;
        });
      } else {
        feedback.textContent = txt;
      }
    };

    document.getElementById('btn-view-lb').onclick = () => showLeaderboard();
    document.getElementById('btn-title').onclick = () => showTitle();
    document.getElementById('btn-play-again').onclick = () => startNewStory();
  }

  async function showLeaderboard() {
    if (state.mode !== 'LEADERBOARD') state.prevMode = state.mode;
    state.mode = 'LEADERBOARD';
    const rows = await window.KHA.Leaderboard.fetchBoard();
    const isGlobal = window.KHA.Leaderboard.isGlobalEnabled();

    overlay.classList.remove('hidden');
    overlay.innerHTML = `
      <div class="card">
        <div class="card-header">
          <img class="portrait" src="assets/kha-peace.jpg" alt="Kha" style="width:74px;height:74px;" />
          <div>
            <div class="chapter-tag">HALL OF LEGENDS • ${isGlobal ? 'LIVE GLOBAL BOARD' : 'LOCAL + GROUP CHAT SHARE'}</div>
            <h2>🏆 Friends Leaderboard</h2>
            <p>Beat Mongolia with the highest score or fastest speedrun time — then copy your score card to flex in the group chat!</p>
          </div>
        </div>
        <table class="lb-table">
          <thead>
            <tr><th>#</th><th>Player</th><th>Score</th><th>Time</th><th>Title</th></tr>
          </thead>
          <tbody>
            ${rows.slice(0, 8).map((r, i) => `
              <tr>
                <td>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
                <td>${String(r.name || 'Bro').replace(/</g, '&lt;')}</td>
                <td><strong>${Number(r.score || 0).toLocaleString()}</strong></td>
                <td>${window.KHA.Leaderboard.formatTime(r.timeSec || 0)}</td>
                <td>${String(r.rank || 'NOMAD').replace(/</g, '&lt;')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="card-actions">
          <button class="cta-btn" id="btn-close-lb">Close</button>
        </div>
      </div>
    `;

    document.getElementById('btn-close-lb').onclick = () => {
      hideOverlay();
      state.mode = state.prevMode === 'PLAYING' ? 'PLAYING' : 'TITLE';
      if (state.mode === 'TITLE') showTitle();
    };
  }

  function startNewStory() {
    state.totalScore = 0;
    state.runSeconds = 0;
    state.completedLevels.clear();
    state.perks = defaultPerks();
    updateTimerDisplay();
    showCutscene(1);
  }

  function showTitle() {
    state.mode = 'TITLE';
    window.KHA.Audio.stopBgm();
    updatePills();
    hideOverlay();
    statusHint.textContent = 'Click "START JOURNEY" on screen or choose any of the 6 chapters above!';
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

    // Traditional Ger on the right
    ctx.save();
    ctx.translate(825, 392);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 3;
    ctx.fillRect(-50, -32, 100, 42);
    ctx.strokeRect(-50, -32, 100, 42);
    ctx.beginPath();
    ctx.moveTo(-56, -32); ctx.lineTo(0, -64); ctx.lineTo(56, -32); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-12, -16, 24, 26);
    ctx.restore();

    // Kha skins + Omar parading across the steppe!
    const bob1 = Math.sin(t * 5) * 4;
    window.KHA.Assets.drawKha(ctx, 160, 465 + bob1, { outfit: 'vietnam', face: 'peace', scale: 1.15, walkPhase: t * 7, label: 'VIETNAM' });
    window.KHA.Assets.drawKha(ctx, 300, 470 - bob1, { outfit: 'arlington', face: 'buzz', scale: 1.15, walkPhase: t * 7 + 1.2, label: 'ARLINGTON' });
    window.KHA.Assets.drawKha(ctx, 445, 465 + bob1, { outfit: 'bali', face: 'bali', scale: 1.15, walkPhase: t * 7 + 2.4, label: 'BALI 2-MANS' });
    window.KHA.Assets.drawKha(ctx, 590, 470 - bob1, { outfit: 'hospital', face: 'buzz', scale: 1.15, walkPhase: t * 7 + 3.0, label: '45LB BAR ER' });
    window.KHA.Assets.drawWingman(ctx, 715, 465 + bob1, { scale: 1.1, walkPhase: t * 7 + 3.8, label: 'OMAR / P2' });

    // Title Banner
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = '900 56px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText("KHA'S LIFE", W / 2, 106);
    ctx.fillStyle = '#fef08a';
    ctx.fillText("KHA'S LIFE", W / 2, 106);

    ctx.font = '800 18px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeText('VIETNAM → ARLINGTON → AMAZON → BALI → 50 SQUATS ER → MONGOLIA', W / 2, 144);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('VIETNAM → ARLINGTON → AMAZON → BALI → 50 SQUATS ER → MONGOLIA', W / 2, 144);

    // Big clickable Start Button on Canvas
    const bx = W / 2 - 145;
    const by = 180;
    const bw = 290;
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

    ctx.font = '600 13.5px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.fillText('Fresh randomized perks every run • Speedrun timer + Friends Leaderboard!', W / 2, 268);
    ctx.restore();

    if ((mouse.clicked && hover) || justPressed['Space'] || justPressed['Enter']) {
      window.KHA.Audio.sfx.approve();
      startNewStory();
    }
  }

  function updateAndDrawFx(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
      else {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      }
    }
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const p = state.popups[i];
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.popups.splice(i, 1);
      else {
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
      state.runSeconds += dt;
      updateTimerDisplay();
      activeLevel.update(dt);
      activeLevel.draw(ctx);
      updateAndDrawFx(dt);
    } else if (activeLevel) {
      activeLevel.draw(ctx);
    } else {
      drawTitleScreen(dt);
    }
    ctx.restore();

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

  function configureTouchButtonsForLevel(levelNum) {
    const pBtn = document.getElementById('tbtn-primary');
    const s1 = document.getElementById('tbtn-sec-1');
    const s2 = document.getElementById('tbtn-sec-2');
    const joyHint = document.getElementById('joy-hint');
    if (!pBtn || !s1 || !s2) return;

    const presets = {
      1: {
        p: { label: '⬆️ JUMP (x2)', key: 'Space' },
        s1: { label: '⬇️ DUCK', key: 'ArrowDown', show: true, bg: '' },
        s2: { label: '', key: 'KeyE', show: false, bg: '' },
        joy: 'MOVE LEFT / RIGHT'
      },
      2: {
        p: { label: '💬 BOSS / ☕ COFFEE', key: 'Space' },
        s1: { label: '✕ REJECT', key: 'ArrowLeft', show: true, bg: '#b91c1c' },
        s2: { label: '✓ HALAL', key: 'ArrowRight', show: true, bg: '#15803d' },
        joy: 'OR TAP ON SCREEN'
      },
      3: {
        p: { label: '🚻 PEE (HOLD)', key: 'Space' },
        s1: { label: '🤫 SNEAK', key: 'ShiftLeft', show: true, bg: '#0f766e' },
        s2: { label: '', key: 'KeyE', show: false, bg: '' },
        joy: 'SNEAK 360°'
      },
      4: {
        p: { label: '👊 HIT / 🏍️ JUMP', key: 'Space' },
        s1: { label: '🤝 DAP / P2', key: 'Enter', show: true, bg: '#0369a1' },
        s2: { label: '', key: 'KeyE', show: false, bg: '' },
        joy: 'MOVE / STEER ATV'
      },
      5: {
        p: { label: '🏋️ SQUAT / ✋ REJECT', key: 'Space' },
        s1: { label: '', key: 'ArrowDown', show: false, bg: '' },
        s2: { label: '', key: 'KeyE', show: false, bg: '' },
        joy: 'ER ESCAPE MOVE'
      },
      6: {
        p: { label: '🐎 GALLOP BOOST', key: 'Space' },
        s1: { label: '', key: 'ArrowDown', show: false, bg: '' },
        s2: { label: '', key: 'KeyE', show: false, bg: '' },
        joy: 'RIDE STEPPE 360°'
      }
    };

    const cfg = presets[levelNum] || presets[1];
    pBtn.textContent = cfg.p.label;
    pBtn.dataset.key = cfg.p.key;

    s1.textContent = cfg.s1.label;
    s1.dataset.key = cfg.s1.key;
    s1.classList.toggle('hidden-btn', !cfg.s1.show);
    s1.style.background = cfg.s1.bg || '';

    s2.textContent = cfg.s2.label;
    s2.dataset.key = cfg.s2.key;
    s2.classList.toggle('hidden-btn', !cfg.s2.show);
    s2.style.background = cfg.s2.bg || '';

    if (joyHint) joyHint.textContent = cfg.joy;
  }

  function setupTouchControls() {
    const pad = document.getElementById('touch-pad');
    const toggleBtn = document.getElementById('btn-touch-toggle');
    const joyBase = document.getElementById('joystick-base');
    const joyKnob = document.getElementById('joystick-knob');
    if (!pad || !toggleBtn) return;

    // Auto-show touch pad on phones/tablets or narrow viewports
    const isPhoneLike =
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
      window.innerWidth <= 768;
    if (isPhoneLike) {
      pad.classList.remove('hidden');
    }

    toggleBtn.onclick = () => {
      pad.classList.toggle('hidden');
    };

    // Multi-touch Virtual Analog Joystick -> maps cleanly to WASD
    if (joyBase && joyKnob) {
      let activeJoyPointer = null;
      const maxR = 38;
      const deadzone = 12;

      function setJoyDir(dx, dy) {
        const up = dy < -deadzone;
        const down = dy > deadzone;
        const left = dx < -deadzone;
        const right = dx > deadzone;
        if (up && !keys['KeyW']) justPressed['KeyW'] = true;
        if (down && !keys['KeyS']) justPressed['KeyS'] = true;
        if (left && !keys['KeyA']) justPressed['KeyA'] = true;
        if (right && !keys['KeyD']) justPressed['KeyD'] = true;
        keys['KeyW'] = up;
        keys['KeyS'] = down;
        keys['KeyA'] = left;
        keys['KeyD'] = right;
      }

      function updateJoyFromEvent(e) {
        const rect = joyBase.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        let dx = e.clientX - cx;
        let dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxR) {
          dx = (dx / dist) * maxR;
          dy = (dy / dist) * maxR;
        }
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        setJoyDir(dx, dy);
      }

      function resetJoy() {
        activeJoyPointer = null;
        joyKnob.style.transform = 'translate(0px, 0px)';
        joyKnob.classList.remove('active');
        keys['KeyW'] = false;
        keys['KeyS'] = false;
        keys['KeyA'] = false;
        keys['KeyD'] = false;
      }

      joyBase.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        window.KHA.Audio.ensureCtx();
        activeJoyPointer = e.pointerId;
        if (joyBase.setPointerCapture) {
          try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
        }
        joyKnob.classList.add('active');
        updateJoyFromEvent(e);
      });

      joyBase.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activeJoyPointer) return;
        e.preventDefault();
        updateJoyFromEvent(e);
      });

      joyBase.addEventListener('pointerup', (e) => {
        if (e.pointerId !== activeJoyPointer) return;
        e.preventDefault();
        resetJoy();
      });

      joyBase.addEventListener('pointercancel', (e) => {
        if (e.pointerId !== activeJoyPointer) return;
        resetJoy();
      });
    }

    // Multi-touch Action Buttons (reads dynamic data-key per level!)
    pad.querySelectorAll('.tbtn').forEach((btn) => {
      let activeKey = null;
      const press = (e) => {
        e.preventDefault();
        window.KHA.Audio.ensureCtx();
        const code = btn.dataset.key;
        if (!code) return;
        activeKey = code;
        if (btn.setPointerCapture) {
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        }
        if (!keys[code]) justPressed[code] = true;
        keys[code] = true;
        btn.classList.add('pressed');
      };
      const release = (e) => {
        e.preventDefault();
        if (activeKey) {
          keys[activeKey] = false;
          activeKey = null;
        }
        btn.classList.remove('pressed');
      };
      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
    });

    configureTouchButtonsForLevel(1);
  }

  function init() {
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    overlay = document.getElementById('overlay');
    statusHint = document.getElementById('status-hint');
    timerEl = document.getElementById('run-timer');

    window.addEventListener('keydown', (e) => {
      // Allow typing in the leaderboard name input cleanly!
      if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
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

    canvas.addEventListener('pointerdown', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * W;
      mouse.y = ((e.clientY - rect.top) / rect.height) * H;
      mouse.clicked = true;
      window.KHA.Audio.ensureCtx();
    });

    document.getElementById('btn-story').onclick = () => startNewStory();
    document.getElementById('btn-leaderboard').onclick = () => showLeaderboard();

    document.querySelectorAll('.pill').forEach((btn) => {
      btn.onclick = () => {
        const lvl = Number(btn.dataset.level);
        showCutscene(lvl);
      };
    });

    const muteBtn = document.getElementById('btn-mute');
    muteBtn.onclick = () => {
      const m = window.KHA.Audio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
    };

    setupTouchControls();

    window.KHA.Assets.loadAll(() => {
      showTitle();
      requestAnimationFrame(loop);
    });
  }

  return { init, showCutscene, startLevel, showTitle, showLeaderboard };
})();
