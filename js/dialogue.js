// 6-Chapter Cutscenes & Randomized Perk Pools (different perks rolled every run!)
window.KHA = window.KHA || {};

window.KHA.Dialogue = (() => {
  const lastRolled = {};

  function rollChoices(levelNum, pool, count = 2) {
    const prev = lastRolled[levelNum] || [];
    const fresh = pool.filter((c) => !prev.includes(c.title));
    const source = fresh.length >= count ? fresh : [...pool];
    const shuffled = [...source].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, count);
    lastRolled[levelNum] = picked.map((c) => c.title);
    return picked;
  }

  const chapters = {
    1: {
      tag: 'CHAPTER 1 • VIETNAM',
      title: 'The Saigon Departure',
      narrativeHeadline: 'CHAPTER 01 — SAIGON, VIETNAM',
      narrativeBody: 'KHA’S LEGENDARY JOURNEY BEGINS ON THE CHAOTIC STREETS OF VIETNAM. DODGE HONKING MOTORBIKES, GRAB STEAMING PHỞ, AND REACH THE AIRPORT BEFORE YOUR FLIGHT TO AMERICA LEAVES WITHOUT YOU!',
      portrait: 'assets/kha-peace.jpg',
      portraitClass: '',
      text: 'Before Mongolia, before the corporate grind, Kha starts on the chaotic streets of Vietnam. Motorbikes everywhere, sizzling phở carts, and one mission: make it to Tan Son Nhat Airport with your US Visa intact.',
      pool: [
        {
          title: 'Extra Chili Oil in the Phở',
          desc: 'Start spicy. Sweat through the humidity.',
          perk: '+12% Run Speed & Higher Jump',
          effect: { l1Speed: 1.12, l1Jump: 1.09, spirit: 1 },
          reaction: 'Kha: "Bro my mouth is on fire but I can clear a Honda Wave in one leap."'
        },
        {
          title: 'Double-Check the Passport',
          desc: 'Play it safe before dodging Saigon traffic.',
          perk: '+1 Extra Heart Shield in Level 1',
          effect: { l1ExtraHp: 1, hustle: 1 },
          reaction: 'Kha: "✌️ Peace sign up, passport zipped. Let’s run it."'
        },
        {
          title: 'Street Cà Phê Sữa Đá',
          desc: 'Condensed milk rocket fuel.',
          perk: '+16% Jump Boost + Faster Double-Jump',
          effect: { l1Jump: 1.15, l1Speed: 1.06, rizz: 1 },
          reaction: 'Kha: "My ankles have springs now. Saigon traffic ain’t touching me."'
        },
        {
          title: 'Borrow Uncle’s Lucky Sandals',
          desc: 'Unmatched grip on wet Saigon asphalt.',
          perk: '+2 Extra Hearts (Tank Mode!)',
          effect: { l1ExtraHp: 2, streetSmart: 1 },
          reaction: 'Kha: "These sandals survived 30 monsoons. I’m basically invincible."'
        }
      ],
      hint: 'LEVEL 1: Space/W/↑ Jump (Double-Jump!) • S/↓ Duck • Collect Phở shields!'
    },
    2: {
      tag: 'CHAPTER 2 • ARLINGTON, VA',
      title: 'Arlington Apt: Halal Vote Slave Labor',
      narrativeHeadline: 'CHAPTER 02 — ARLINGTON APARTMENT (2:00 AM)',
      narrativeBody: 'KHA MADE IT TO AMERICA — STRAIGHT INTO A CRAMPED ARLINGTON APARTMENT! HIS BOSSES BASEER & YAHYA ARE CRACKING WHIPS BEHIND HIS CHAIR FOR HALALVOTE SLAVE LABOR. VERIFY THE SPOTS, REPLY TO SLACK, AND CHUG COFFEE TO SURVIVE!',
      portrait: 'assets/kha-buzz.jpg',
      portraitClass: '',
      text: 'Welcome to a cramped Arlington apartment. Buzzcut locked in. Baseer and Yahya are literally cracking whips behind your chair to grind HalalVote entries at 2 AM while blowing up your Slack!',
      pool: [
        {
          title: 'Quad-Shot Iced Coffee',
          desc: 'Heart rate 180 BPM, zero blinking.',
          perk: '35% Slower Caffeine Drain',
          effect: { l2CaffeineBoost: true, hustle: 2 },
          reaction: 'Kha: "I can hear colors now. Bring on the Halal Vote spreadsheets."'
        },
        {
          title: 'Auto-Reply Macro for Boss Pings',
          desc: '"Sounds good boss!" locked and loaded.',
          perk: '+3s Extra Window on Boss Slack Pings',
          effect: { l2SlackMercy: true, streetSmart: 2 },
          reaction: 'Kha: "Work smarter, not harder. Still slave labor though 💀"'
        },
        {
          title: 'Dual-Monitor Speed Script',
          desc: 'Hotkeys memorized at 2:45 AM.',
          perk: 'Both Slower Caffeine Drain & Extra Slack Mercy!',
          effect: { l2CaffeineBoost: true, l2SlackMercy: true, hustle: 2 },
          reaction: 'Kha: "If I finish 15 tickets before 3 AM I might actually see sunlight."'
        },
        {
          title: 'Arlington Shawarma Midnight Fuel',
          desc: 'Garlic sauce gives mental clarity.',
          perk: 'Slower Caffeine Drain + Bonus Grind IQ',
          effect: { l2CaffeineBoost: true, rizz: 1, hustle: 2 },
          reaction: 'Kha: "Extra toum unlocked my third eye for spotting fake halal spots."'
        }
      ],
      hint: 'LEVEL 2: D/→ APPROVE HALAL ✅ • A/← REJECT SUS ❌ • Space Reply Boss • E Drink Coffee (or Tap/Click!)'
    },
    3: {
      tag: 'CHAPTER 3 • AMAZON HQ',
      title: 'The Forbidden Piss Break',
      narrativeHeadline: 'CHAPTER 03 — AMAZON CORPORATE HQ',
      narrativeBody: 'KHA ESCAPED BASEER & YAHYA AND LANDED A JOB AT AMAZON! ONE PROBLEM: EVERY MANAGER WANTS A "QUICK SYNC" AND KHA’S BLADDER IS AT CRITICAL CAPACITY. SNEAK PAST EMPLOYEES TO TAKE PISS BREAKS AND GET BACK TO YOUR DESK UNSEEN!',
      portrait: 'assets/kha-buzz.jpg',
      portraitClass: '',
      text: 'Kha leveled up to the Amazon office. Free bananas, "Day 1" posters, and managers waiting to ambush you with "Got a quick sec?" Your bladder is critically full — sneak to the restroom and back to your desk unseen!',
      pool: [
        {
          title: 'AirPods In & Stressed Walk',
          desc: 'Classic corporate camouflage.',
          perk: 'Managers spot you 22% slower',
          effect: { l3StealthBonus: true, streetSmart: 2 },
          reaction: 'Kha: "Walk fast holding a laptop and nobody dares ask you to circle back."'
        },
        {
          title: 'Skip the Free Cold Brew',
          desc: 'Painful sacrifice, iron bladder.',
          perk: 'Bladder fills 24% slower',
          effect: { l3IronBladder: true, spirit: 1 },
          reaction: 'Kha: "Iron bladder activated. Target locked: Men’s Room, 4th Floor."'
        },
        {
          title: 'Fake "Sev-2 Outage" Excuse Deck',
          desc: 'Blame AWS us-east-1 and sprint away.',
          perk: 'Managers spot slower + Bladder fills slower!',
          effect: { l3StealthBonus: true, l3IronBladder: true, hustle: 1, streetSmart: 2 },
          reaction: 'Kha: "Just whisper ‘Sev-2’ and every L7 manager vanishes."'
        },
        {
          title: 'Hide Behind the Banana Stand',
          desc: 'Become one with Day 1 culture.',
          perk: 'Slower Detection + Extra Street Smarts',
          effect: { l3StealthBonus: true, streetSmart: 3 },
          reaction: 'Kha: "Free bananas are a trap to keep us hydrated and trapped."'
        }
      ],
      hint: 'LEVEL 3: WASD/Arrows Move • Shift Sneak • Hold Space in Restroom to Pee!'
    },
    4: {
      tag: 'CHAPTER 4 • BALI, INDONESIA',
      title: '2 Mans, Monkeys & Jungle ATVs (CO-OP!)',
      narrativeHeadline: 'CHAPTER 04 — BALI, INDONESIA',
      narrativeBody: 'KHA QUIT THE CUBICLE AND FLEW TO BALI WITH HIS WINGMAN! LOCK IN THE 2-MANS AT THE ROOFTOP BAR, FIGHT THIEVING MONKEYS, DEFEAT THE BIG MUSCULAR BOSS GARGANTUAN, AND RIP ATVS THROUGH THE JUNGLE!',
      portrait: 'assets/kha-bali.jpg',
      portraitClass: 'bali-crop',
      text: 'Quit the cubicle, hopped a flight to Bali! Team up with your wingman for a legendary 2-Mans warmup, fight thieving monkeys, take down the towering muscular boss GARGANTUAN, and rip ATVs through the jungle!',
      fixedModeChoices: true,
      bonusPool: [
        { name: 'Bintang Aura', perk: '+1 Bonus Team HP', effect: { rizz: 2 } },
        { name: 'Rooftop VIP Booth', perk: '+Double Dap Rizz Boost', effect: { rizz: 3 } },
        { name: 'Polarized Shades Lock', perk: 'Extra Monkey Swagger', effect: { rizz: 2, spirit: 1 } }
      ],
      pool: [
        {
          title: '2-Player Local Co-Op (Same Keyboard)',
          desc: 'P1: WASD + Space/F  |  P2: Arrows + Enter',
          perk: 'True 2-Mans Co-Op + Double Dap Shockwave!',
          effect: { l4CoopMode: '2p', rizz: 3 },
          reaction: 'Kha: "Grab a wingman on the arrow keys — Bali is NOT ready for this 2-mans."'
        },
        {
          title: 'Solo + AI Wingman ("The Boy") 📱',
          desc: 'Best for Phone or Solo — your AI bro backs you up!',
          perk: 'AI Bro fights monkeys & rides ATV alongside you',
          effect: { l4CoopMode: 'ai', rizz: 2 },
          reaction: 'Kha: "AI Wingman locked in. Protect the sunglasses at all costs!"'
        }
      ],
      hint: 'LEVEL 4: P1 WASD + Space/F • P2 Arrows + Enter • Stand close + Attack for DOUBLE DAP!'
    },
    5: {
      tag: 'CHAPTER 5 • THE GYM → ER HOSPITAL',
      title: '60 Empty-Bar Deadlifts & Devil Nurse Escape',
      narrativeHeadline: 'CHAPTER 05 — THE GYM → ER HOSPITAL',
      narrativeBody: 'BACK FROM BALI, KHA HITS THE GYM TO PULL 60 DEADLIFTS USING JUST THE EMPTY 45-LB BAR! EVEN AFTER FINISHING ALL 60 REPS, HE ENDS UP IN THE ER — REJECT THE DEVIL NURSES TRYING TO KEEP HIM FOREVER AND ESCAPE WITH OMAR!',
      portrait: 'assets/kha-buzz.jpg',
      portraitClass: '',
      text: 'Fresh back from Bali, Kha hits the gym to pull 60 DEADLIFTS of JUST THE EMPTY 45-LB BAR. Even after finishing all 60 reps, his lower back folds and he wakes up in the ER — where Devil Nurses want to keep him forever! Reject them and link up with Omar & the boys to break out!',
      pool: [
        {
          title: 'Text Omar "BRING CHICK-FIL-A & BOLT CUTTERS"',
          desc: 'Omar pulls up faster than the ambulance did.',
          perk: '+Faster Hospital Run Speed & Wider Reject Blast',
          effect: { l5OmarSpeed: true, rizz: 2, streetSmart: 1 },
          reaction: 'Omar: "Bro you really went to the ER deadlifting an empty bar 60 times?? I’m 2 mins out 😂"'
        },
        {
          title: 'Clap Half a Pound of Gym Chalk',
          desc: 'Zero plates on the bar, maximum theatrics.',
          perk: 'Faster Deadlift Pulling + +1 Extra Sanity Heart',
          effect: { l5GymChalk: true, l5ExtraHp: 1, hustle: 2 },
          reaction: 'Kha: "45 pounds is still weight bro!! Watch this 60-rep deadlift set!!"'
        },
        {
          title: 'Pre-Sign the "Against Medical Advice" Form',
          desc: 'Devil Nurses hate this one weird trick.',
          perk: '+2 Extra Sanity Hearts in Hospital',
          effect: { l5ExtraHp: 2, streetSmart: 2 },
          reaction: 'Kha: "I don’t care how much free Jell-O they offer, I’m NOT staying forever!"'
        },
        {
          title: 'Put On a Weightlifting Belt for an Empty Bar',
          desc: 'Peak gym bro energy.',
          perk: 'Fast Deadlift Rhythm + Omar Speed Boost',
          effect: { l5GymChalk: true, l5OmarSpeed: true, spirit: 2 },
          reaction: 'Kha: "Lower back safety first. Now watch me pull 60 reps on this naked barbell."'
        }
      ],
      hint: 'LEVEL 5: Mash SPACE / A for 60 Empty-Bar Deadlifts → WASD + SPACE to Reject Devil Nurses & reach Omar!'
    },
    6: {
      tag: 'CHAPTER 6 • MONGOLIA (FINALE)',
      title: 'The Promised Steppe',
      narrativeHeadline: 'FINAL CHAPTER — MONGOLIA',
      narrativeBody: 'AFTER VIETNAM TRAFFIC, BASEER & YAHYA’S WHIPS, AMAZON PISS BREAKS, GARGANTUAN IN BALI, AND ESCAPING DEVIL NURSES WITH OMAR... KHA FINALLY MAKES IT TO MONGOLIA! RIDE THE OPEN STEPPE, HERD THE YAKS, AND REACH THE GRAND GER!',
      portrait: 'assets/kha-peace.jpg',
      portraitClass: '',
      text: 'After Vietnam traffic, Baseer & Yahya’s HalalVote whips, Amazon stealth piss breaks, beating Gargantuan in Bali, and escaping Devil Nurses with Omar after 60 empty-bar deadlifts... Kha finally makes it to Mongolia.',
      pool: [
        {
          title: 'Ride the Thunder Stallion',
          desc: 'Maximum gallop speed across the steppe.',
          perk: '+20% Horse Speed & Faster Gallop Recharge',
          effect: { l6FastHorse: true, spirit: 3 },
          reaction: 'Kha: "Genghis Khan energy unlocked. To the Grand Ger!"'
        },
        {
          title: 'Drink Warm Airag First',
          desc: 'Embrace full Mongolian hospitality.',
          perk: 'Wider Yak-Herding Aura & Extra Peace',
          effect: { l6YakAura: true, rizz: 2, spirit: 2 },
          reaction: 'Kha: "Fermented mare’s milk hits different after escaping Devil Nurses ✌️"'
        },
        {
          title: 'Call the Golden Eagle Scout',
          desc: 'Pure nomad aura across the Altai mountains.',
          perk: 'Fast Stallion + Wide Yak Aura (Legendary Roll!)',
          effect: { l6FastHorse: true, l6YakAura: true, spirit: 4 },
          reaction: 'Kha: "My knees are healed. My soul is free. Mongolia is home 🇲🇳"'
        },
        {
          title: 'Pack Extra Steaming Buuz',
          desc: 'Dumplings fuel the final gallop.',
          perk: 'Wider Yak Aura + +2 Nomad Spirit',
          effect: { l6YakAura: true, spirit: 3, hustle: 1 },
          reaction: 'Kha: "No Slack pings, no Devil Nurses, just yaks and dumplings."'
        }
      ],
      hint: 'LEVEL 6: WASD/Arrows Ride • Space Gallop Boost • Herd 4 Yaks to the Ger & ride home!'
    }
  };

  function getChapterChoices(levelNum) {
    const ch = chapters[levelNum];
    if (ch.fixedModeChoices) {
      const bonus = ch.bonusPool[Math.floor(Math.random() * ch.bonusPool.length)];
      return ch.pool.map((c) => ({
        ...c,
        perk: `${c.perk} + Roll: ${bonus.name} (${bonus.perk})`,
        effect: { ...c.effect, ...bonus.effect }
      }));
    }
    return rollChoices(levelNum, ch.pool, 2);
  }

  function getMongoliaTitle(state) {
    const score = state.totalScore;
    if (score >= 5200) return 'SUPREME KHAN OF THE 45-LB BAR';
    if (state.perks.rizz >= 4) return 'KHAN OF THE BALI 2-MANS';
    if (state.perks.streetSmart >= 4) return 'GHOST OF AMAZON & ER ESCAPEE';
    if (state.perks.hustle >= 3) return 'GRANDMASTER OF HALAL VOTE';
    return 'THE PEACEFUL MONGOLIAN NOMAD';
  }

  return { chapters, getChapterChoices, getMongoliaTitle };
})();
