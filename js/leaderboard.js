// Leaderboard + Speedrun Timer + Group-Chat Share Card
// Optional: drop in free Supabase URL + Anon Key below for live cross-device friend syncing!
window.KHA = window.KHA || {};

window.KHA.Leaderboard = (() => {
  const STORAGE_KEY = 'khas_life_leaderboard_v2';
  const NAME_KEY = 'khas_life_player_name';

  // Optional Free Global Sync (Supabase REST): leave blank to use localStorage + Share Card
  const SUPABASE_URL = '';
  const SUPABASE_ANON_KEY = '';

  const SEED_SCORES = [
    { name: 'Kha (45lb Bar)', score: 3450, timeSec: 215, rank: 'THE PEACEFUL MONGOLIAN NOMAD', date: 'LEGEND' },
    { name: 'Omar (Getaway)', score: 3120, timeSec: 198, rank: 'KHAN OF THE 2-MANS', date: 'RIVAL' },
    { name: 'Amazon L7', score: 2400, timeSec: 260, rank: 'GHOST OF AMAZON HQ2', date: 'RIVAL' }
  ];

  function getPlayerName() {
    return localStorage.getItem(NAME_KEY) || '';
  }

  function setPlayerName(name) {
    const clean = (name || '').trim().slice(0, 18);
    if (clean) localStorage.setItem(NAME_KEY, clean);
    return clean;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [...SEED_SCORES];
  }

  function saveLocal(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (_) {}
  }

  async function fetchBoard() {
    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/scores?select=*&order=score.desc&limit=15`, {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length) return rows;
        }
      } catch (_) {}
    }
    return loadLocal().sort((a, b) => b.score - a.score);
  }

  async function submitScore({ name, score, timeSec, rank }) {
    const cleanName = setPlayerName(name) || 'Anonymous Bro';
    const entry = {
      name: cleanName,
      score: Math.round(score),
      timeSec: Math.round(timeSec || 0),
      rank: rank || 'NOMAD',
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    };

    const list = loadLocal();
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    saveLocal(list);

    if (SUPABASE_URL && SUPABASE_ANON_KEY) {
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/scores`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify(entry)
        });
      } catch (_) {}
    }
    return entry;
  }

  function buildShareText({ name, score, timeSec, rank, chaptersCleared }) {
    return [
      `🇲🇳 KHA'S LIFE: ROAD TO MONGOLIA`,
      `👤 Player: ${name || 'Anonymous Bro'}`,
      `🏆 Score: ${Math.round(score).toLocaleString()}  |  ⏱️ ${formatTime(timeSec)}`,
      `🏋️ Empty Bar Deadlifts: 60/60 (45 lbs 🚑)  |  📚 ${chaptersCleared}/6 Chapters`,
      `🎖️ Rank: ${rank}`,
      `👉 Beat my score: https://solodx19.github.io/khas-life/`
    ].join('\n');
  }

  return {
    getPlayerName,
    setPlayerName,
    formatTime,
    fetchBoard,
    submitScore,
    buildShareText,
    isGlobalEnabled: () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)
  };
})();
