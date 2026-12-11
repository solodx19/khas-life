// LEVEL 2: ARLINGTON APARTMENT — HalalVote Slave Labor (Simplified: Vote + Caffeine + B & Y Whipping!)
window.KHA = window.KHA || {};

window.KHA.Level2 = (() => {
  const TICKETS = [
    { name: 'Halal Guys Ballston', item: 'Certified Zabiha Chicken & Rice', note: 'HFSAA Certificate #4821', halal: true },
    { name: 'Bob’s Arlington BBQ', item: 'Hickory Smoked Pork Ribs', note: 'Slow-cooked in bourbon glaze', halal: false },
    { name: 'Raouche Shawarma VA', item: '100% Hand-Slaughtered Beef', note: 'Verified Zabiha Supplier', halal: true },
    { name: 'Clarendon Taproom', item: 'Beer-Battered Fish & Bacon', note: 'Draft IPA batter + bacon bits', halal: false },
    { name: 'Kabul Palace Grill', item: 'Halal Lamb Chapli Kabob', note: 'Certified Halal Butcher', halal: true },
    { name: 'Sake Bomb Ramen', item: 'Tonkotsu Pork Belly Broth', note: '18-hour pork bone broth', halal: false },
    { name: 'Bawadi Mediterranean', item: 'Zabiha Chicken Tawook', note: 'Owner verified Halal 100%', halal: true },
    { name: 'Midnight VA Diner', item: 'Double Bacon Cheeseburger', note: 'Crispy pork bacon strips', halal: false },
    { name: 'District Biryani Co.', item: 'Halal Goat Dum Biryani', note: 'Certified Zabiha Meat', halal: true },
    { name: 'Sketchy Alley Truck', item: '"Trust Me Bro" Mystery Meat', note: 'Zero certificate, smells like ham', halal: false },
    { name: 'Pentagon Falafel', item: 'Crispy Chickpea Falafel Wrap', note: '100% Vegan & Alcohol-Free', halal: true },
    { name: 'Bourbon Steakhouse', item: 'Red Wine Braised Pork Chop', note: 'Contains pork & wine reduction', halal: false },
    { name: 'Makkah Fried Chicken', item: 'Spicy Zabiha Tenders', note: 'Certified Halal Poultry', halal: true },
    { name: 'Rosslyn Pizza Joint', item: 'Classic Pepperoni Supreme', note: 'Standard pork pepperoni', halal: false },
    { name: 'Arlington Kabob House', item: 'Saffron Zabiha Koobideh', note: 'Verified Halal Supply Chain', halal: true },
    { name: 'Crystal City Pub', item: 'Rum-Glazed Ham Sliders', note: 'Happy hour special', halal: false }
  ];

  const WHIP_COMMENTS = [
    { who: 'B', text: 'FASTER KHA! HALALVOTE NEEDS 500 MORE!' },
    { who: 'Y', text: 'WHY ARE YOU BLINKING?! KEEP CLICKING!' },
    { who: 'B', text: 'NO BREAKS! WE LAUNCH AT 3 AM!' },
    { who: 'Y', text: 'ARLINGTON RENT DUE — WORK HARDER! 💀' },
    { who: 'B', text: 'IS THAT CHICKEN ZABIHA OR NOT?!' },
    { who: 'Y', text: 'SLAVE LABOR BUILDS CHARACTER KHA!' },
    { who: 'B', text: 'THIS IS "UNPAID EQUITY EXPERIENCE" 💀' },
    { who: 'Y', text: 'STOP CHUGGING COFFEE AND CLICK!!' }
  ];

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;
    const quota = 14;
    let approvedCount = 0;
    let mistakes = 0;
    const maxMistakes = 4;
    const startTime = perks.l2ExtraTime ? 75 : 60;
    let timeLeft = startTime;
    let caffeine = 100;
    let score = 0;
    let streak = 0;
    let khaBounce = 0;
    let cardAnim = 0;
    let flashColor = null;
    let flashTimer = 0;

    let queueIdx = 0;
    const deck = [...TICKETS].sort(() => Math.random() - 0.5);
    let currentTicket = deck[0];

    // B & Y live whipping + roasting state!
    let whipTimer = 2.0;
    let activeWhip = { who: 'B', anim: 0, text: 'FASTER KHA! VERIFY THESE SPOTS!', textTimer: 2.5 };

    // Clean, spacious button hitboxes (mouse & touch tap!)
    const btnReject = { x: 256, y: 332, w: 192, h: 54 };
    const btnApprove = { x: 472, y: 332, w: 192, h: 54 };
    const btnCoffee = { x: 56, y: 344, w: 132, h: 124 };

    function inRect(mx, my, r) {
      return mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;
    }

    function nextCard() {
      queueIdx++;
      currentTicket = deck[queueIdx % deck.length];
      if (queueIdx % deck.length === 0) deck.sort(() => Math.random() - 0.5);
      cardAnim = 1;
    }

    function handleDecision(votedHalal) {
      khaBounce = 1;
      if (votedHalal === currentTicket.halal) {
        approvedCount++;
        streak++;
        const pts = (perks.l2ScoreBoost ? 105 : 80) + streak * 15;
        score += pts;
        flashColor = '#22c55e';
        flashTimer = 0.22;
        engine.sfx.approve();
        engine.spawnPopup(460, 222, `VERIFIED! +${pts} (${streak}x)`, '#4ade80');
        engine.spawnParticles(460, 268, '#4ade80', 10, 140);
      } else {
        mistakes++;
        streak = 0;
        flashColor = '#ef4444';
        flashTimer = 0.35;
        engine.sfx.reject();
        engine.addShake(9);
        engine.spawnPopup(460, 222, currentTicket.halal ? 'BRO THAT WAS HALAL! ❌' : 'HARAM SLIPPED THROUGH! 💀', '#f87171');
        if (mistakes >= maxMistakes) {
          engine.failLevel('Too many HalalVote errors! B & Y locked Kha in the Arlington apartment for another 12-hour shift.');
          return;
        }
      }
      if (approvedCount >= quota) {
        engine.setButtonAlert('a', false);
        engine.setButtonAlert('b', false);
        engine.completeLevel(
          score + Math.floor(timeLeft * 12),
          `Kha survived B & Y's HalalVote whipping session with ${approvedCount} verified entries and escaped to an Amazon job offer!`
        );
        return;
      }
      nextCard();
    }

    function chugCoffee() {
      caffeine = Math.min(100, caffeine + 38);
      khaBounce = 1.2;
      engine.sfx.pickup();
      engine.spawnPopup(122, 332, 'CÀ PHÊ BOOST ☕', '#fbbf24');
      engine.spawnParticles(122, 382, '#fbbf24', 8, 110);
    }

    function update(dt) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        engine.failLevel('3:00 AM deadline hit before the HalalVote quota was done!');
        return;
      }

      const drain = perks.l2CaffeineBoost ? 5.0 : 7.4;
      caffeine -= drain * dt;
      if (caffeine <= 0) {
        engine.failLevel('Kha ran out of caffeine and passed out face-down on the keyboard!');
        return;
      }

      if (khaBounce > 0) khaBounce = Math.max(0, khaBounce - dt * 4);
      if (cardAnim > 0) cardAnim = Math.max(0, cardAnim - dt * 5);
      if (flashTimer > 0) flashTimer -= dt;

      // B & Y whipping + roasting cycle!
      if (activeWhip.anim > 0) activeWhip.anim = Math.max(0, activeWhip.anim - dt * 3.4);
      if (activeWhip.textTimer > 0) activeWhip.textTimer -= dt;
      whipTimer -= dt;
      if (whipTimer <= 0) {
        const line = WHIP_COMMENTS[Math.floor(Math.random() * WHIP_COMMENTS.length)];
        activeWhip = { who: line.who, anim: 1, text: line.text, textTimer: 2.9 };
        whipTimer = 3.0 + Math.random() * 1.8;
        khaBounce = 0.85;
        engine.sfx.punch();
        engine.spawnPopup(804, 410, '*CRACK!* 💥', '#f87171');
      }

      // Pulse Game Boy coffee buttons when Awake drops below 40%!
      const lowCaf = caffeine < 40;
      engine.setButtonAlert('a', lowCaf);
      engine.setButtonAlert('b', lowCaf);

      // Simplified Controls: ◀/A = Reject, ▶/D = Halal, E/Space/▲/W = Chug Coffee!
      if (engine.wasPressed('ArrowLeft') || engine.wasPressed('KeyA')) handleDecision(false);
      if (engine.wasPressed('ArrowRight') || engine.wasPressed('KeyD')) handleDecision(true);
      if (engine.wasPressed('KeyE') || engine.wasPressed('Space') || engine.wasPressed('ArrowUp') || engine.wasPressed('KeyW')) {
        chugCoffee();
      }

      // Direct screen tap / mouse click
      if (engine.mouse.clicked) {
        const { x, y } = engine.mouse;
        if (inRect(x, y, btnReject)) handleDecision(false);
        else if (inRect(x, y, btnApprove)) handleDecision(true);
        else if (inRect(x, y, btnCoffee)) chugCoffee();
      }
    }

    function drawBoss(ctx, x, y, name, shirtColor, isWhipping) {
      ctx.save();
      ctx.translate(x, y);
      const bob = Math.sin(Date.now() / 180 + x) * 3;
      ctx.translate(0, bob);

      // Torso
      ctx.fillStyle = shirtColor;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-16, -42, 32, 34, 8);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#d49a73';
      ctx.beginPath();
      ctx.ellipse(0, -58, 15, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Hair & beard
      ctx.fillStyle = '#18181b';
      ctx.beginPath(); ctx.arc(0, -64, 15, Math.PI, 0); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -50, 12, 0.15, Math.PI - 0.15); ctx.fill();
      // Angry boss brows + eyes
      ctx.fillStyle = '#111';
      ctx.fillRect(-7, -61, 4, 3);
      ctx.fillRect(3, -61, 4, 3);
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-9, -65); ctx.lineTo(-2, -62);
      ctx.moveTo(9, -65); ctx.lineTo(2, -62);
      ctx.stroke();

      // Animated leather whip cracking toward Kha!
      const whipDir = x < 804 ? 1 : -1;
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (isWhipping) {
        ctx.moveTo(12 * whipDir, -30);
        ctx.quadraticCurveTo(38 * whipDir, -72, 64 * whipDir, -14);
      } else {
        ctx.moveTo(12 * whipDir, -26);
        ctx.quadraticCurveTo(24 * whipDir, -12, 20 * whipDir, 6);
      }
      ctx.stroke();
      if (isWhipping) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(64 * whipDir, -14, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Boss Name Tag
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-24, -94, 48, 16, 5);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(name, 0, -82);
      ctx.restore();
    }

    function draw(ctx) {
      // Arlington apartment dim night room
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, W, H);

      // Apartment Window overlooking Arlington / Potomac skyline at 2 AM
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.fillRect(34, 64, 186, 175);
      ctx.strokeRect(34, 64, 186, 175);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(46, 152, 34, 84);
      ctx.fillRect(88, 126, 44, 110);
      ctx.fillRect(140, 144, 36, 92);
      ctx.fillRect(182, 164, 32, 72);
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(52 + (i * 23) % 150, 138 + ((i * 19) % 75), 5, 5);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARLINGTON, VA • 2:47 AM', 127, 84);

      // Desk surface
      ctx.fillStyle = '#3f2e21';
      ctx.fillRect(0, 412, W, H - 412);
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(0, 412, W, 10);

      // Main Center Monitor (HALALVOTE VERIFICATION QUEUE)
      ctx.fillStyle = '#0b1120';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(236, 76, 448, 328, 14);
      ctx.fill();
      ctx.stroke();

      // Monitor top bar
      ctx.fillStyle = '#065f46';
      ctx.fillRect(239, 79, 442, 36);
      ctx.fillStyle = '#ecfdf5';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HALALVOTE™ — VERIFICATION QUEUE', 256, 102);

      // Ticket Card inside Monitor
      ctx.save();
      const slide = cardAnim * 24;
      ctx.translate(0, slide);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = flashTimer > 0 ? flashColor : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(262, 132, 396, 182, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`SUBMISSION #${1042 + queueIdx}`, 460, 158);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 23px sans-serif';
      ctx.fillText(currentTicket.name, 460, 196);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(currentTicket.item, 460, 232);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px sans-serif';
      ctx.fillText(`Notes: ${currentTicket.note}`, 460, 268);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('IS THIS LEGIT HALAL OR SUS?', 460, 298);
      ctx.restore();

      // Reject & Approve Buttons on Monitor
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(btnReject.x, btnReject.y, btnReject.w, btnReject.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✕ REJECT [← / A]', btnReject.x + btnReject.w / 2, btnReject.y + 33);

      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.roundRect(btnApprove.x, btnApprove.y, btnApprove.w, btnApprove.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('✓ HALAL [→ / D]', btnApprove.x + btnApprove.w / 2, btnApprove.y + 33);

      // Left side: Vietnamese Iced Coffee Cup (Press E / Space / A / B or Tap!)
      ctx.save();
      const urgentCaf = caffeine < 40;
      ctx.fillStyle = urgentCaf ? 'rgba(239,68,68,0.28)' : 'rgba(251,191,36,0.14)';
      ctx.strokeStyle = urgentCaf ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = urgentCaf ? 3.5 : 2.5;
      ctx.beginPath();
      ctx.roundRect(btnCoffee.x, btnCoffee.y, btnCoffee.w, btnCoffee.h, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d97706';
      ctx.fillRect(96, 372, 52, 56);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(96, 372, 52, 16);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(118, 352, 6, 26);
      ctx.fillStyle = urgentCaf ? '#fef08a' : '#fff';
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(urgentCaf ? 'DRINK NOW! ☕' : '☕ COFFEE [E]', 122, 454);
      ctx.restore();

      // Right Side: Live B & Y Boss Commentary Panel (cleanly replaces old Slack monitor!)
      ctx.save();
      ctx.fillStyle = '#1e1b2e';
      ctx.strokeStyle = activeWhip.anim > 0.2 ? '#ef4444' : '#475569';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(698, 128, 242, 108, 12);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f87171';
      ctx.font = '900 11px sans-serif';
      ctx.fillText(`🔥 BOSS ${activeWhip.who || 'B'} SAYS:`, 819, 152);
      ctx.fillStyle = '#fef9c3';
      ctx.font = 'bold 12px sans-serif';
      const msg = activeWhip.text || 'KEEP CLICKING KHA!';
      ctx.fillText(msg.slice(0, 26), 819, 180);
      ctx.fillText(msg.slice(26), 819, 200);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px sans-serif';
      ctx.fillText('VOTE ◀ / ▶ • STAY AWAKE ☕', 819, 224);
      ctx.restore();

      // B & Y hovering on either side of Kha with whips!
      drawBoss(ctx, 722, 492, 'B', '#1e3a8a', activeWhip.who === 'B' && activeWhip.anim > 0.2);
      drawBoss(ctx, 892, 496, 'Y', '#7f1d1d', activeWhip.who === 'Y' && activeWhip.anim > 0.2);

      // Buzzcut Helly Hansen Kha trapped between B & Y grinding HalalVote!
      window.KHA.Assets.drawKha(ctx, 804, 515 - khaBounce * 10, {
        outfit: 'arlington',
        face: 'buzz',
        scale: 1.28,
        facing: -1,
        walkPhase: Date.now() / 110
      });

      // Top HUD
      engine.drawHudBar(20, 16, 240, 24, approvedCount / quota, '#22c55e', `HALAL QUOTA: ${approvedCount} / ${quota}`);
      engine.drawHudBar(278, 16, 220, 24, caffeine / 100, caffeine < 40 ? '#ef4444' : '#f59e0b', `AWAKE: ${Math.ceil(caffeine)}%`);
      engine.drawHudBar(516, 16, 190, 24, timeLeft / startTime, '#38bdf8', `3AM DEADLINE: ${Math.ceil(timeLeft)}s`);

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.beginPath();
      ctx.roundRect(722, 14, 220, 28, 8);
      ctx.fill();
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = mistakes >= 3 ? '#f87171' : '#e2e8f0';
      ctx.fillText(`STRIKES: ${'❌'.repeat(mistakes)}${'⬜'.repeat(maxMistakes - mistakes)}  |  ${score}`, 832, 33);
      ctx.restore();
    }

    return { update, draw };
  }

  return { create };
})();
