// Kha's real photo loader + South Park / Photo-Cutout Sticker Sprite Renderer
window.KHA = window.KHA || {};

window.KHA.Assets = (() => {
  const photos = {
    peace: { src: 'assets/kha-peace.jpg', img: null, headCanvas: null, crop: { cx: 0.515, cy: 0.375, rx: 0.215, ry: 0.215 } },
    buzz:  { src: 'assets/kha-buzz.jpg',  img: null, headCanvas: null, crop: { cx: 0.500, cy: 0.278, rx: 0.225, ry: 0.265 } },
    bali:  { src: 'assets/kha-bali.jpg',  img: null, headCanvas: null, crop: { cx: 0.503, cy: 0.130, rx: 0.098, ry: 0.072 } }
  };

  let loaded = false;

  function buildHeadSticker(entry) {
    const img = entry.img;
    if (!img || !img.naturalWidth) return null;
    const size = 160;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const sx = (entry.crop.cx - entry.crop.rx) * iw;
    const sy = (entry.crop.cy - entry.crop.ry) * ih;
    const sw = entry.crop.rx * 2 * iw;
    const sh = entry.crop.ry * 2 * ih;

    // Sticker outline (white comic border + crisp dark ink)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(size / 2, size / 2, size * 0.42, size * 0.46, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#111827';
    ctx.stroke();
    ctx.restore();

    // Clip head oval and draw Kha's real face
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(size / 2, size / 2, size * 0.38, size * 0.425, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, size * 0.08, size * 0.04, size * 0.84, size * 0.92);
    ctx.restore();

    return c;
  }

  function loadAll(onDone) {
    const keys = Object.keys(photos);
    let remaining = keys.length;
    keys.forEach((k) => {
      const img = new Image();
      img.onload = () => {
        photos[k].img = img;
        photos[k].headCanvas = buildHeadSticker(photos[k]);
        remaining--;
        if (remaining <= 0) {
          loaded = true;
          if (onDone) onDone();
        }
      };
      img.onerror = () => {
        remaining--;
        if (remaining <= 0) {
          loaded = true;
          if (onDone) onDone();
        }
      };
      img.src = photos[k].src;
    });
  }

  function drawHead(ctx, style, x, y, radius, tilt = 0, facing = 1) {
    const entry = photos[style] || photos.peace;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    if (facing < 0) ctx.scale(-1, 1);
    if (entry && entry.headCanvas) {
      const d = radius * 2.35;
      ctx.drawImage(entry.headCanvas, -d / 2, -d / 2, d, d);
    } else {
      // Fallback cartoon head if image still loading
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#f3c69f';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#111';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draws full cutout Kha (animated South-Park-meets-arcade body + real photo head)
  function drawKha(ctx, x, y, opts = {}) {
    const {
      outfit = 'vietnam', // vietnam | arlington | amazon | bali | mongolia
      face = null,
      scale = 1,
      facing = 1,
      walkPhase = 0,
      jumping = false,
      ducking = false,
      punching = false,
      hurt = false,
      crouching = false,
      ridingHorse = false,
      ridingAtv = false,
      label = null
    } = opts;

    const headKey = face || (
      outfit === 'bali' ? 'bali' :
      (outfit === 'arlington' || outfit === 'amazon') ? 'buzz' : 'peace'
    );

    const bob = jumping ? -3 : Math.abs(Math.sin(walkPhase)) * -4.5;
    const tilt = jumping ? 0.08 * facing : Math.sin(walkPhase) * 0.08;
    const legSwing = jumping ? 0.45 : Math.sin(walkPhase) * 0.65;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (hurt && Math.floor(Date.now() / 60) % 2 === 0) {
      ctx.globalAlpha = 0.5;
    }

    // Ground shadow
    if (!ridingHorse && !ridingAtv) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const crouchY = (ducking || crouching) ? 14 : 0;
    ctx.translate(0, bob + crouchY);

    // Legs (unless hidden inside vehicle)
    if (!ridingAtv) {
      const shortsColor = outfit === 'bali' ? '#e6c58b' : '#1f2937';
      const skinLegs = outfit === 'bali';
      ctx.save();
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      // Back leg
      ctx.strokeStyle = skinLegs ? '#d9a47a' : '#111827';
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.lineTo(-6 - legSwing * 14, 0);
      ctx.stroke();
      // Front leg
      ctx.strokeStyle = skinLegs ? '#e5b28a' : '#1f2937';
      ctx.beginPath();
      ctx.moveTo(6, -16);
      ctx.lineTo(6 + legSwing * 14, 0);
      ctx.stroke();
      // Shorts / pants top
      ctx.fillStyle = shortsColor;
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 13, 4);
      ctx.fill();
      ctx.stroke();
      // Sandals or sneakers
      ctx.fillStyle = outfit === 'bali' ? '#1c1917' : '#f8fafc';
      ctx.fillRect(-11 - legSwing * 14, -3, 12, 5);
      ctx.fillRect(1 + legSwing * 14, -3, 12, 5);
      ctx.restore();
    }

    // Torso (matches Kha's actual outfits from the 3 photos!)
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#111827';
    const torsoH = (ducking || crouching) ? 24 : 32;
    const torsoY = -20 - torsoH;

    if (outfit === 'vietnam' || outfit === 'mongolia') {
      // Black traditional shirt with colorful embroidered chest band (Photo 1!)
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(-16, torsoY, 32, torsoH, 8);
      ctx.fill();
      ctx.stroke();
      // Embroidered geometric strip
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-14, torsoY + 13, 28, 9);
      ctx.fillStyle = '#facc15';
      for (let i = -11; i <= 9; i += 6) {
        ctx.fillRect(i, torsoY + 15, 4, 5);
      }
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(-14, torsoY + 11, 28, 2);
      if (outfit === 'mongolia') {
        // Golden Mongol steppe sash
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-16, torsoY + torsoH - 6, 32, 5);
      }
    } else if (outfit === 'arlington') {
      // Helly Hansen dark grey + ice blue windbreaker (Photo 2!)
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(-17, torsoY, 34, torsoH, 8);
      ctx.fill();
      ctx.stroke();
      // Light blue sleeve panels & zip
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-16, torsoY + 14, 7, 14);
      ctx.fillRect(9, torsoY + 14, 7, 14);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, torsoY);
      ctx.lineTo(0, torsoY + torsoH);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 8px sans-serif';
      ctx.fillText('HH', 3, torsoY + 11);
    } else if (outfit === 'amazon') {
      // Corporate grey hoodie + Amazon blue badge lanyard
      ctx.fillStyle = '#27303f';
      ctx.beginPath();
      ctx.roundRect(-16, torsoY, 32, torsoH, 8);
      ctx.fill();
      ctx.stroke();
      // Blue Amazon lanyard + badge
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-6, torsoY);
      ctx.lineTo(0, torsoY + 16);
      ctx.lineTo(6, torsoY);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4, torsoY + 15, 8, 9);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-3, torsoY + 21, 6, 2);
    } else if (outfit === 'hospital') {
      // Light-blue speckled hospital gown!
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.roundRect(-17, torsoY, 34, torsoH + 8, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      for (let gx = -10; gx <= 10; gx += 10) {
        ctx.beginPath();
        ctx.arc(gx, torsoY + 10, 2.5, 0, Math.PI * 2);
        ctx.arc(gx + 3, torsoY + 22, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      // Red ER wristband accent
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-15, torsoY + 2, 30, 3);
    } else {
      // Bali grey graphic t-shirt (Photo 3!)
      ctx.fillStyle = '#6b6865';
      ctx.beginPath();
      ctx.roundRect(-16, torsoY, 32, torsoH, 8);
      ctx.fill();
      ctx.stroke();
      // Sunset logo on chest
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(5, torsoY + 11, 4.5, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, torsoY + 11, 10, 3);
    }
    ctx.restore();

    // Arms + Punch / Phone
    ctx.save();
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = (outfit === 'bali') ? '#e0ab82' : '#1e293b';
    if (punching) {
      ctx.beginPath();
      ctx.moveTo(10 * facing, torsoY + 10);
      ctx.lineTo(34 * facing, torsoY + 7);
      ctx.stroke();
      // Boxing glove / comic fist
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(36 * facing, torsoY + 7, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const armSwing = Math.sin(walkPhase) * 9;
      ctx.beginPath();
      ctx.moveTo(-14, torsoY + 9);
      ctx.lineTo(-18 - armSwing * 0.5, torsoY + 22);
      ctx.moveTo(14, torsoY + 9);
      ctx.lineTo(18 + armSwing * 0.5, torsoY + 22);
      ctx.stroke();
    }
    ctx.restore();

    // Oversized South-Park-style real Kha Head!
    drawHead(ctx, headKey, 0, torsoY - 21, 22, tilt, facing);

    // Optional label above head (e.g. P1 KHA)
    if (label) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.beginPath();
      ctx.roundRect(-28, torsoY - 58, 56, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(label, 0, torsoY - 46);
    }

    ctx.restore();
  }

  // Player 2 / Co-Op Wingman ("THE BOY") for Level 4 Bali
  function drawWingman(ctx, x, y, opts = {}) {
    const {
      scale = 1,
      facing = 1,
      walkPhase = 0,
      punching = false,
      hurt = false,
      ridingAtv = false,
      label = 'P2 BRO'
    } = opts;

    const bob = Math.abs(Math.sin(walkPhase)) * -4.5;
    const legSwing = Math.sin(walkPhase) * 0.65;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    if (hurt && Math.floor(Date.now() / 60) % 2 === 0) ctx.globalAlpha = 0.5;

    if (!ridingAtv) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(0, bob);

    if (!ridingAtv) {
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#d49a73';
      ctx.beginPath();
      ctx.moveTo(-6, -16);
      ctx.lineTo(-6 - legSwing * 14, 0);
      ctx.moveTo(6, -16);
      ctx.lineTo(6 + legSwing * 14, 0);
      ctx.stroke();
      ctx.fillStyle = '#0f766e';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 13, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Hawaiian floral shirt
    const torsoY = -52;
    ctx.fillStyle = '#0ea5e9';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-16, torsoY, 32, 32, 8);
    ctx.fill();
    ctx.stroke();
    // Little hibiscus flowers
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(-6, torsoY + 10, 3.5, 0, Math.PI * 2);
    ctx.arc(7, torsoY + 20, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(6, torsoY + 9, 3, 0, Math.PI * 2);
    ctx.arc(-5, torsoY + 22, 3, 0, Math.PI * 2);
    ctx.fill();

    // Arms
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d49a73';
    if (punching) {
      ctx.beginPath();
      ctx.moveTo(10 * facing, torsoY + 10);
      ctx.lineTo(34 * facing, torsoY + 7);
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(36 * facing, torsoY + 7, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-14, torsoY + 9);
      ctx.lineTo(-18, torsoY + 22);
      ctx.moveTo(14, torsoY + 9);
      ctx.lineTo(18, torsoY + 22);
      ctx.stroke();
    }

    // Stylized Wingman Head with shades & backwards cap
    ctx.save();
    ctx.translate(0, torsoY - 21);
    if (facing < 0) ctx.scale(-1, 1);
    ctx.fillStyle = '#e0ab82';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Backwards cap
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -5, 19, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-25, -9, 14, 5);
    // Cool shades
    ctx.fillStyle = '#111827';
    ctx.fillRect(-13, -4, 12, 7);
    ctx.fillRect(3, -4, 12, 7);
    ctx.fillRect(-1, -2, 4, 2);
    // Confident grin
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(2, 7, 6, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();

    if (label) {
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.beginPath();
      ctx.roundRect(-28, torsoY - 58, 56, 16, 6);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillText(label, 0, torsoY - 46);
    }

    ctx.restore();
  }

  return {
    photos,
    loadAll,
    drawHead,
    drawKha,
    drawWingman,
    isLoaded: () => loaded
  };
})();
