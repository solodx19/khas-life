// LEVEL 2: ARLINGTON APARTMENT — "Halal Vote" Slave Labor (Desk Multitasking Chaos)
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

  const BOSS_PINGS = [
    'BASEER: KHA U UP?? PUSH 100 MORE HALALVOTE!!',
    'YAHYA: WHY IS YOUR SLACK DOT YELLOW KHA?!',
    'BASEER: THIS IS "UNPAID EQUITY EXPERIENCE" 💀',
    'YAHYA: STOP SLACKING AND VERIFY SHAWARMA!!',
    'BASEER: NO SLEEP TIL ARLINGTON IS 100% HALAL!'
  ];

  const WHIP_COMMENTS = [
    { who: 'BASEER', text: 'FASTER KHA! HALALVOTE NEEDS 500 MORE!' },
    { who: 'YAHYA', text: 'WHY ARE YOU BLINKING?! KEEP CLICKING!' },
    { who: 'BASEER', text: 'NO BREAKS! WE LAUNCH AT 3 AM!' },
    { who: 'YAHYA', text: 'ARLINGTON RENT DUE — WORK HARDER! 💀' },
    { who: 'BASEER', text: 'IS THAT CHICKEN ZABIHA OR NOT?!' },
    { who: 'YAHYA', text: 'SLAVE LABOR BUILDS CHARACTER KHA!' }
  ];

  function create(engine, perks) {
    const W = engine.W;
    const H = engine.H;
    const quota = 15;
    let approvedCount = 0;
    let mistakes = 0;
    const maxMistakes = 4;
    let timeLeft = 65;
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

    // Boss Slack Ping state
    let slackActive = false;
    let slackText = '';
    let slackTimer = 0;
    let slackMax = perks.l2SlackMercy ? 8.5 : 5.5;
    let nextSlackIn = 5.5;

    // Baseer & Yahya live whipping + roasting state!
    let whipTimer = 2.4;
    let activeWhip = { who: null, anim: 0, text: '', textTimer: 0 };

    // Button hitboxes for mouse users too
    const btnReject = { x: 265, y: 332, w: 185, h: 52 };
    const btnApprove = { x: 475, y: 332, w: 185, h: 52 };
    const btnCoffee = { x: 64, y: 350, w: 118, h: 118 };
    const btnSlack = { x: 678, y: 120, w: 256, h: 120 };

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
        const pts = 80 + streak * 15;
        score += pts;
        flashColor = '#22c55e';
        flashTimer = 0.22;
        engine.sfx.approve();
        engine.spawnPopup(465, 225, `VERIFIED! +${pts} (${streak}x)`, '#4ade80');
        engine.spawnParticles(465, 270, '#4ade80', 10, 140);
      } else {
        mistakes++;
        streak = 0;
        flashColor = '#ef4444';
        flashTimer = 0.35;
        engine.sfx.reject();
        engine.addShake(9);
        engine.spawnPopup(465, 225, currentTicket.halal ? 'BRO THAT WAS HALAL! ❌' : 'HARAM SLIPPED THROUGH! 💀', '#f87171');
        if (mistakes >= maxMistakes) {
          engine.failLevel('Too many Halal Vote database errors! The Arlington startup fired Kha at 3:14 AM.');
          return;
        }
      }
      if (approvedCount >= quota) {
        engine.completeLevel(
          score + Math.floor(timeLeft * 12),
          `Kha survived Baseer & Yahya's HalalVote whipping session with ${approvedCount} verified entries and escaped to an Amazon job offer!`
        );
        return;
      }
      nextCard();
    }

    function chugCoffee() {
      caffeine = Math.min(100, caffeine + 36);
      khaBounce = 1.2;
      engine.sfx.pickup();
      engine.spawnPopup(125, 340, 'CÀ PHÊ BOOST ☕', '#fbbf24');
      engine.spawnParticles(125, 385, '#fbbf24', 8, 110);
    }

    function replySlack() {
      if (!slackActive) return;
      slackActive = false;
      score += 120;
      nextSlackIn = 6.5 + Math.random() * 3.5;
      engine.sfx.approve();
      engine.spawnPopup(800, 165, '"ON IT BOSS 💀" +120', '#38bdf8');
    }

    function update(dt) {
      timeLeft -= dt;
      if (timeLeft <= 0) {
        engine.failLevel('3:00 AM deadline hit before the Halal Vote quota was done!');
        return;
      }

      const drain = perks.l2CaffeineBoost ? 5.2 : 7.6;
      caffeine -= drain * dt;
      if (caffeine <= 0) {
        engine.failLevel('Kha passed out face-down on the keyboard in his Arlington apartment!');
        return;
      }

      if (khaBounce > 0) khaBounce = Math.max(0, khaBounce - dt * 4);
      if (cardAnim > 0) cardAnim = Math.max(0, cardAnim - dt * 5);
      if (flashTimer > 0) flashTimer -= dt;

      // Baseer & Yahya whipping + roasting cycle!
      if (activeWhip.anim > 0) activeWhip.anim = Math.max(0, activeWhip.anim - dt * 3.4);
      if (activeWhip.textTimer > 0) activeWhip.textTimer -= dt;
      whipTimer -= dt;
      if (whipTimer <= 0) {
        const line = WHIP_COMMENTS[Math.floor(Math.random() * WHIP_COMMENTS.length)];
        activeWhip = { who: line.who, anim: 1, text: line.text, textTimer: 2.8 };
        whipTimer = 3.2 + Math.random() * 1.8;
        khaBounce = 0.85;
        engine.sfx.punch();
        engine.spawnPopup(790, 412, '*CRACK!* 💥', '#f87171');
      }

      // Slack ping timer
      if (!slackActive) {
        nextSlackIn -= dt;
        if (nextSlackIn <= 0) {
          slackActive = true;
          slackText = BOSS_PINGS[Math.floor(Math.random() * BOSS_PINGS.length)];
          slackTimer = slackMax;
          engine.sfx.slack();
        }
      } else {
        slackTimer -= dt;
        if (slackTimer <= 0) {
          slackActive = false;
          mistakes++;
          nextSlackIn = 6.5;
          engine.sfx.hurt();
          engine.addShake(8);
          engine.spawnPopup(800, 165, 'IGNORED BOSS! -1 STRIKE', '#f87171');
          if (mistakes >= maxMistakes) {
            engine.failLevel('Boss saw your Slack dot turn yellow and called an emergency 3 AM standup.');
            return;
          }
        }
      }

      // Live Game Boy button pulse alerts for Boss Slack (A) & Low Caffeine (B)!
      engine.setButtonAlert('a', slackActive);
      engine.setButtonAlert('b', caffeine < 40);

      // Keyboard & Game Boy input (◀/A Reject, ▶/D Halal, B/E/▲ Coffee, A/Space/▼ Slack!)
      if (engine.wasPressed('ArrowLeft') || engine.wasPressed('KeyA')) handleDecision(false);
      if (engine.wasPressed('ArrowRight') || engine.wasPressed('KeyD')) handleDecision(true);
      if (engine.wasPressed('KeyE') || engine.wasPressed('ArrowUp') || engine.wasPressed('KeyW')) chugCoffee();
      if (engine.wasPressed('Space') || engine.wasPressed('ArrowDown') || engine.wasPressed('KeyS')) {
        if (slackActive) replySlack();
      }

      // Mouse input
      if (engine.mouse.clicked) {
        const { x, y } = engine.mouse;
        if (inRect(x, y, btnReject)) handleDecision(false);
        else if (inRect(x, y, btnApprove)) handleDecision(true);
        else if (inRect(x, y, btnCoffee)) chugCoffee();
        else if (slackActive && inRect(x, y, btnSlack)) replySlack();
      }
    }

    function draw(ctx) {
      // Arlington apartment dim night room
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, W, H);

      // Apartment Window overlooking Arlington / Potomac skyline at 2 AM
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 6;
      ctx.fillRect(36, 62, 188, 175);
      ctx.strokeRect(36, 62, 188, 175);
      // Distant skyline lights
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(48, 150, 34, 84);
      ctx.fillRect(90, 124, 44, 110);
      ctx.fillRect(142, 142, 36, 92);
      ctx.fillRect(184, 162, 32, 72);
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 16; i++) {
        ctx.fillRect(54 + (i * 23) % 150, 136 + ((i * 19) % 75), 5, 5);
      }
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ARLINGTON, VA • 2:47 AM', 130, 82);

      // Desk surface
      ctx.fillStyle = '#3f2e21';
      ctx.fillRect(0, 412, W, H - 412);
      ctx.fillStyle = '#5c4033';
      ctx.fillRect(0, 412, W, 10);

      // Main Center Monitor (HALAL VOTE ADMIN PORTAL)
      ctx.fillStyle = '#0b1120';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(245, 76, 435, 326, 14);
      ctx.fill();
      ctx.stroke();

      // Monitor top bar
      ctx.fillStyle = '#065f46';
      ctx.fillRect(248, 79, 429, 36);
      ctx.fillStyle = '#ecfdf5';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('HALAL VOTE™ — UNPAID VERIFICATION QUEUE', 264, 102);

      // Ticket Card inside Monitor
      ctx.save();
      const slide = cardAnim * 24;
      ctx.translate(0, slide);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = flashTimer > 0 ? flashColor : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(272, 132, 381, 182, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText(`SUBMISSION #${1042 + queueIdx}`, 462, 158);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 23px sans-serif';
      ctx.fillText(currentTicket.name, 462, 196);

      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(currentTicket.item, 462, 232);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '14px sans-serif';
      ctx.fillText(`Notes: ${currentTicket.note}`, 462, 268);

      ctx.fillStyle = '#64748b';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('IS THIS LEGIT HALAL OR SUS?', 462, 298);
      ctx.restore();

      // Reject & Approve Buttons on Monitor
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(btnReject.x, btnReject.y, btnReject.w, btnReject.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = '900 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✕ REJECT [A / ←]', btnReject.x + btnReject.w / 2, btnReject.y + 32);

      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.roundRect(btnApprove.x, btnApprove.y, btnApprove.w, btnApprove.h, 10);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.fillText('✓ HALAL [D / →]', btnApprove.x + btnApprove.w / 2, btnApprove.y + 32);

      // Left side: Vietnamese Iced Coffee Cup (Press E or Click!)
      ctx.save();
      ctx.fillStyle = caffeine < 30 ? 'rgba(239,68,68,0.28)' : 'rgba(251,191,36,0.14)';
      ctx.strokeStyle = caffeine < 30 ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(btnCoffee.x, btnCoffee.y, btnCoffee.w, btnCoffee.h, 14);
      ctx.fill();
      ctx.stroke();
      // Cup drawing
      ctx.fillStyle = '#d97706';
      ctx.fillRect(96, 376, 52, 56);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(96, 376, 52, 16);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(118, 355, 6, 26);
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('☕ COFFEE [E / B]', 123, 454);
      ctx.restore();

      // Right Side: Boss Slack Monitor!
      ctx.save();
      ctx.fillStyle = slackActive ? '#450a0a' : '#0f172a';
      ctx.strokeStyle = slackActive ? '#ef4444' : '#334155';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(btnSlack.x, btnSlack.y, btnSlack.w, btnSlack.h, 12);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      if (slackActive) {
        ctx.fillStyle = '#fca5a5';
        ctx.font = '900 13px sans-serif';
        ctx.fillText('🔔 SLACK PING — REPLY NOW!', 806, 146);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText(slackText.slice(0, 30), 806, 174);
        ctx.fillText(slackText.slice(30), 806, 192);
        ctx.fillStyle = '#38bdf8';
        ctx.font = '900 13px sans-serif';
        ctx.fillText('PRESS [SPACE / A] OR TAP!', 806, 224);
        engine.drawHudBar(694, 248, 224, 14, slackTimer / slackMax, '#ef4444', '');
      } else {
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 13px sans-serif';
        ctx.fillText('SLACK: Quiet for now...', 806, 185);
      }
      ctx.restore();

      // Baseer & Yahya hovering behind Kha with whips & roasting him!
      function drawBoss(x, y, name, shirtColor, isWhipping) {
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
        ctx.beginPath();
        ctx.arc(0, -64, 15, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -50, 12, 0.15, Math.PI - 0.15);
        ctx.fill();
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

        // Whip arm & animated leather whip cracking toward Kha!
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        if (isWhipping) {
          ctx.moveTo(12, -30);
          ctx.quadraticCurveTo(38, -72, 68, -14);
        } else {
          ctx.moveTo(12, -26);
          ctx.quadraticCurveTo(26, -12, 22, 6);
        }
        ctx.stroke();
        if (isWhipping) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(68, -14, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Boss Name Tag
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.roundRect(-28, -94, 56, 16, 5);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(name, 0, -82);
        ctx.restore();
      }

      drawBoss(718, 492, 'BASEER', '#1e3a8a', activeWhip.who === 'BASEER' && activeWhip.anim > 0.2);
      drawBoss(894, 496, 'YAHYA', '#7f1d1d', activeWhip.who === 'YAHYA' && activeWhip.anim > 0.2);

      // Buzzcut Helly Hansen Kha trapped between Baseer & Yahya grinding HalalVote!
      window.KHA.Assets.drawKha(ctx, 804, 515 - khaBounce * 10, {
        outfit: 'arlington',
        face: 'buzz',
        scale: 1.28,
        facing: -1,
        walkPhase: Date.now() / 110
      });

      // Comic Speech Bubble from Baseer or Yahya roasting Kha!
      if (activeWhip.textTimer > 0 && activeWhip.text) {
        const bx = activeWhip.who === 'BASEER' ? 755 : 805;
        ctx.save();
        ctx.fillStyle = '#fef9c3';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(674, 282, 266, 46, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#dc2626';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${activeWhip.who} (WHIPPING KHA):`, 807, 298);
        ctx.fillStyle = '#111827';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(activeWhip.text.slice(0, 36), 807, 316);
        ctx.restore();
      }

      // Top HUD
      engine.drawHudBar(20, 16, 240, 24, approvedCount / quota, '#22c55e', `HALAL QUOTA: ${approvedCount} / ${quota}`);
      engine.drawHudBar(278, 16, 220, 24, caffeine / 100, caffeine < 30 ? '#ef4444' : '#f59e0b', `AWAKE: ${Math.ceil(caffeine)}%`);
      engine.drawHudBar(516, 16, 190, 24, timeLeft / 65, '#38bdf8', `3AM DEADLINE: ${Math.ceil(timeLeft)}s`);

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
