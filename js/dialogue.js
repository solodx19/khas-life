// Cutscene & Life Choices System (grants real gameplay perks + shapes Mongolia Ending!)
window.KHA = window.KHA || {};

window.KHA.Dialogue = (() => {
  const chapters = {
    1: {
      tag: 'CHAPTER 1 • VIETNAM',
      title: 'The Saigon Departure',
      portrait: 'assets/kha-peace.jpg',
      portraitClass: '',
      text: 'Before Mongolia, before the corporate grind, Kha starts on the chaotic streets of Vietnam. Motorbikes everywhere, sizzling phở carts, and one mission: make it to the airport with your US Visa intact.',
      choices: [
        {
          title: 'Extra Chili Oil in the Phở',
          desc: 'Start spicy. Sweat through the humidity.',
          perk: '+15% Jump Height & Speed in Level 1',
          effect: { l1Speed: 1.12, l1Jump: 1.08, spirit: 1 },
          reaction: 'Kha: "Bro my mouth is on fire but I can literally clear a Honda Wave in one jump."'
        },
        {
          title: 'Double-Check the Passport',
          desc: 'Play it smart before dodging Saigon traffic.',
          perk: '+1 Extra Heart Shield in Level 1',
          effect: { l1ExtraHp: 1, hustle: 1 },
          reaction: 'Kha: "✌️ Peace sign up, passport zipped. Let’s run it."'
        }
      ],
      hint: 'LEVEL 1 CONTROLS: Space / W / Up to Jump (Double-Jump enabled!) • Down / S to Duck'
    },
    2: {
      tag: 'CHAPTER 2 • ARLINGTON, VA',
      title: 'Arlington Apt: Halal Vote Slave Labor',
      portrait: 'assets/kha-buzz.jpg',
      portraitClass: '',
      text: 'Welcome to a tiny Arlington apartment. Buzzcut locked in. Helly Hansen zipped up because the AC is broken. You’re chained to the laptop grinding Halal Vote entries at 2 AM while Slack pings blow up nonstop.',
      choices: [
        {
          title: 'Quad-Shot Vietnamese Iced Coffee',
          desc: 'Heart rate 180 BPM, zero blinking.',
          perk: 'Slower Caffeine Drain + Faster Quota Bonus',
          effect: { l2CaffeineBoost: true, hustle: 2 },
          reaction: 'Kha: "I can hear colors now. Bring on the Halal Vote spreadsheets."'
        },
        {
          title: 'Auto-Reply Macro for Boss Pings',
          desc: '"Sounds good boss!" locked and loaded.',
          perk: 'More Time on Slack Pings (+3s window)',
          effect: { l2SlackMercy: true, streetSmart: 2 },
          reaction: 'Kha: "Work smarter, not harder. Still slave labor though 💀"'
        }
      ],
      hint: 'LEVEL 2 CONTROLS: D / Right = APPROVE HALAL ✅ • A / Left = REJECT SUS ❌ • Space = Reply Boss • E = Drink Coffee'
    },
    3: {
      tag: 'CHAPTER 3 • AMAZON HQ',
      title: 'The Forbidden Piss Break',
      portrait: 'assets/kha-buzz.jpg',
      portraitClass: '',
      text: 'Kha leveled up to the Amazon office. Free bananas, "Day 1" posters, and 47 managers waiting to ambush you with "Got a quick sec?" Your bladder is critically full — sneak to the restroom and back to your desk unseen!',
      choices: [
        {
          title: 'Put On AirPods & Look Stressed',
          desc: 'Classic corporate camouflage.',
          perk: 'Managers spot you 20% slower',
          effect: { l3StealthBonus: true, streetSmart: 2 },
          reaction: 'Kha: "If I walk fast holding a laptop, nobody dares ask me to circle back."'
        },
        {
          title: 'Skip the Free Cold Brew',
          desc: 'Painful sacrifice, stronger bladder.',
          perk: 'Bladder fills 22% slower in Level 3',
          effect: { l3IronBladder: true, spirit: 1 },
          reaction: 'Kha: "Iron bladder activated. Target locked: Men’s Room, 4th Floor."'
        }
      ],
      hint: 'LEVEL 3 CONTROLS: WASD / Arrows to Move • Hold Shift to Sneak • Hold Space in Bathroom Stall to Pee!'
    },
    4: {
      tag: 'CHAPTER 4 • BALI, INDONESIA',
      title: '2 Mans, Monkeys & Jungle ATVs (CO-OP!)',
      portrait: 'assets/kha-bali.jpg',
      portraitClass: 'bali-crop',
      text: 'Quit the cubicle, hopped a flight to Bali! Sunglasses on, khaki shorts fresh, rooftop bar ahead. Team up with your wingman for a legendary 2-Mans warmup, throw hands with thieving temple monkeys, and rip ATVs through the jungle!',
      isCoopChoice: true,
      choices: [
        {
          title: '2-Player Local Co-Op (Same Keyboard)',
          desc: 'P1: WASD + Space/F  |  P2: Arrows + Enter',
          perk: 'True 2-Mans Co-Op + Double Dap Shockwave!',
          effect: { l4CoopMode: '2p', rizz: 3 },
          reaction: 'Kha: "Grab a wingman on the arrow keys — Bali is NOT ready for this 2-mans."'
        },
        {
          title: 'Solo + AI Wingman ("The Boy")',
          desc: 'Play solo while your AI wingman backs you up!',
          perk: 'AI Bro fights monkeys & rides ATV alongside you',
          effect: { l4CoopMode: 'ai', rizz: 2 },
          reaction: 'Kha: "AI Wingman locked in. Protect the sunglasses at all costs!"'
        }
      ],
      hint: 'LEVEL 4 CONTROLS: P1 WASD + Space/F • P2 Arrows + Enter • Stand near each other + Press Attack for DOUBLE DAP!'
    },
    5: {
      tag: 'CHAPTER 5 • MONGOLIA',
      title: 'The Promised Steppe',
      portrait: 'assets/kha-peace.jpg',
      portraitClass: '',
      text: 'After Vietnam traffic, Arlington Halal Vote slave labor, Amazon stealth piss breaks, and Bali monkey brawls... Kha finally arrives in Mongolia. Endless green plains, wild yaks, golden eagles, and pure nomad freedom.',
      choices: [
        {
          title: 'Ride the Thunder Stallion',
          desc: 'Maximum gallop speed across the steppe.',
          perk: '+20% Horse Speed & Faster Gallop Boost',
          effect: { l5FastHorse: true, spirit: 3 },
          reaction: 'Kha: "Genghis Khan energy unlocked. To the Grand Ger!"'
        },
        {
          title: 'Drink Warm Airag First',
          desc: 'Embrace full Mongolian hospitality.',
          perk: 'Wider Yak-Herding Aura & Extra Stamina',
          effect: { l5YakAura: true, rizz: 2, spirit: 2 },
          reaction: 'Kha: "Fermented mare’s milk hits different after Amazon. Peace at last ✌️"'
        }
      ],
      hint: 'LEVEL 5 CONTROLS: WASD / Arrows to Ride • Space to Gallop Boost • Herd 4 Yaks to the Ger & survive the Steppe Storm!'
    }
  };

  function getMongoliaTitle(state) {
    const score = state.totalScore;
    if (state.perks.rizz >= 3 && score >= 2500) return 'KHAN OF THE 2-MANS';
    if (state.perks.streetSmart >= 3) return 'GHOST OF AMAZON HQ2';
    if (state.perks.hustle >= 2) return 'GRANDMASTER OF HALAL VOTE';
    return 'THE PEACEFUL MONGOLIAN NOMAD';
  }

  return { chapters, getMongoliaTitle };
})();
