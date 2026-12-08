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
    'BOSS: KHA U UP?? PUSH 50 MORE VOTES!!',
    'BOSS: WHY IS YOUR SLACK DOT YELLOW?!',
    'BOSS: REMEMBER THIS IS "GREAT EXPERIENCE" 💀',
    'BOSS: ARLINGTON RENT DUE TOMORROW, KEEP CLICKING!'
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
          `Kha survived Arlington Halal Vote slave labor with ${approvedCount} verified entries and escaped to an Amazon job offer!`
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

      // Buzzcut Helly Hansen Kha grinding at the bottom-right of the desk!
      window.KHA.Assets.drawKha(ctx, 815, 515 - khaBounce * 10, {
        outfit: 'arlington',
        face: 'buzz',
        scale: 1.35,
        facing: -1,
        walkPhase: Date.now() / 120
      });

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
