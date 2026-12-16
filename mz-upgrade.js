/* ==========================================================================
   MONGOL KHAAD CS2 SERVER — COMPLETE FEATURE UPGRADE MODULE (mz-upgrade.js)
   1. Multi-page SPA Router (Home, Live, Servers, Skins, Cases, Shop, Top15, Community, Banlist)
   2. Ulaanbaatar, Mongolia Real-Time 4-Season Weather Engine + Manual Override
   3. Exact Server Lineup (2x Public 24-slot, 2x DM, 1x KZ/Bhop, 40x 5v5) + Map Backgrounds
   4. Skin Changer: 16 CS2 Player Models + VIP+ Skin Color Customizer
   5. Exact 3 Case Types (50k ELO Free, 10k Standard, 50k Elite Knife/Glove)
   6. Exact 5 Ranks Shop (VIP, VIP+, Mod, Admin, Overlord) + Warning Modal + Server Choice
   7. Full Top 15 Stats (Kill, HS, AK-47, AWP, Knife, Zeus, Public, KZ)
   8. Official Discord OAuth Login alongside Steam
   9. Dedicated Community Page (Posts, Categories, Likes, Comments)
  10. Direct Call Admin inside Floating Live Chat
   ========================================================================== */

// ===================== 1. MULTI-PAGE SPA ROUTER =====================
let currentPageId = 'home';

function navigatePage(pageId) {
  const validPages = ['home', 'arena', 'servers', 'clanwar', 'aimlab', 'skinchanger', 'cases', 'shop', 'leaderboard', 'community', 'profile', 'banlist'];
  if (!validPages.includes(pageId)) pageId = 'home';
  currentPageId = pageId;

  document.querySelectorAll('.page-section').forEach(sec => {
    const isMatch = sec.dataset.pageId === pageId;
    sec.classList.toggle('active', isMatch);
    sec.style.display = isMatch ? '' : 'none';
  });

  document.querySelectorAll('.nav-links .nav-link').forEach(link => {
    link.classList.toggle('active', link.dataset.page === pageId);
  });

  // Sync mobile bottom navigation active tab
  document.querySelectorAll('#mobileBottomNav .mbn-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === pageId);
  });

  // Close mobile nav if open
  const navLinks = document.querySelector('.nav-links');
  if (navLinks) navLinks.classList.remove('open');

  if (history.replaceState) {
    history.replaceState(null, '', '#' + pageId);
  }
  if (pageId === 'servers' && window._matchesDirty && typeof renderMatches === 'function') {
    window._matchesDirty = false;
    renderMatches();
  }
  if (pageId === 'arena' && typeof updateArenaAccessGateUI === 'function') {
    updateArenaAccessGateUI();
  }
  if ((pageId === 'skinchanger' || pageId === 'cases' || pageId === 'profile') && typeof ensureRealCS2SkinsLoaded === 'function') {
    ensureRealCS2SkinsLoaded();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Wrap watchMatchInArena so clicking Featured 5v5 Match #1, #2, #3 jumps straight to Live Arena 3D POV
const _origWatchMatchInArena = window.watchMatchInArena;
window.watchMatchInArena = function(matchObj, open3dPov = true) {
  if (matchObj && matchObj.id <= 3) {
    navigatePage('arena');
  }
  if (typeof _origWatchMatchInArena === 'function') {
    _origWatchMatchInArena(matchObj, open3dPov);
  }
};


// ===================== 2. ULAANBAATAR 4-SEASON WEATHER ENGINE =====================
let ubWeatherMode = 'summer';    // 'auto' | 'winter' | 'rain' | 'spring' | 'summer' | 'autumn'
let ubActiveWeather = 'summer';  // Default to Summer (Bright Sun, Trees, River, Grass & Flowers)
let ubWeatherDesc = 'Улаанбаатар · Зун (+25°C ☀️)';

const ubRainDrops = [];
const ubLeaves = [];
const ubPetals = [];
const ubSummerTrees = [];
const ubSummerFlowers = [];
const ubSummerGrass = [];
const ubRiverRipples = [];
let ubSummerTick = 0;

function initUBWeatherParticles() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  ubRainDrops.length = 0;
  ubLeaves.length = 0;
  ubPetals.length = 0;
  ubSummerTrees.length = 0;
  ubSummerFlowers.length = 0;
  ubSummerGrass.length = 0;
  ubRiverRipples.length = 0;

  for (let i = 0; i < 160; i++) {
    ubRainDrops.push({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 12 + Math.random() * 18,
      vy: 11 + Math.random() * 8,
      vx: -2.2 - Math.random() * 1.5,
      alpha: 0.25 + Math.random() * 0.45
    });
  }

  const leafColors = ['#f59e0b', '#ea580c', '#dc2626', '#eab308', '#b45309'];
  for (let i = 0; i < 55; i++) {
    ubLeaves.push({
      x: Math.random() * w,
      y: Math.random() * h,
      size: 5 + Math.random() * 7,
      vy: 0.9 + Math.random() * 1.4,
      vx: 0.4 + Math.random() * 0.9,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.06,
      color: leafColors[Math.floor(Math.random() * leafColors.length)],
      alpha: 0.65 + Math.random() * 0.3
    });
  }

  const petalColors = ['#fbcfe8', '#f9a8d4', '#fdf2f8', '#f472b6'];
  for (let i = 0; i < 65; i++) {
    ubPetals.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 3 + Math.random() * 4,
      vy: 0.7 + Math.random() * 1.1,
      vx: 0.5 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      color: petalColors[Math.floor(Math.random() * petalColors.length)],
      alpha: 0.55 + Math.random() * 0.35
    });
  }

  // Summer Trees along the hills and riverbanks
  const treeCount = Math.max(12, Math.floor(w / 105));
  for (let i = 0; i < treeCount; i++) {
    const xRatio = (i + 0.3 + Math.random() * 0.4) / treeCount;
    // Leave a natural gap near the river channel around xRatio 0.45-0.62
    const isNearRiver = xRatio > 0.46 && xRatio < 0.60;
    const layer = isNearRiver ? 0 : (i % 3); // 0=far hill, 1=mid hill, 2=near meadow
    const scale = layer === 0 ? 0.58 + Math.random() * 0.18 : layer === 1 ? 0.82 + Math.random() * 0.22 : 1.05 + Math.random() * 0.25;
    ubSummerTrees.push({
      x: xRatio * w,
      layer,
      scale,
      kind: i % 2 === 0 ? 'pine' : 'oak',
      phase: Math.random() * Math.PI * 2,
      green1: i % 2 === 0 ? '#15803d' : '#16a34a',
      green2: i % 2 === 0 ? '#22c55e' : '#4ade80'
    });
  }

  // Summer Grass Blades across the bottom meadow
  const grassCount = Math.max(95, Math.floor(w / 13));
  for (let i = 0; i < grassCount; i++) {
    ubSummerGrass.push({
      x: (i / grassCount) * (w + 80) - 40 + (Math.random() * 10 - 5),
      yOffset: Math.random() * 68,
      height: 16 + Math.random() * 22,
      lean: (Math.random() - 0.5) * 6,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.45 ? '#22c55e' : '#4ade80'
    });
  }

  // Summer Blooming Wildflowers across the bottom meadow
  const flowerPalette = [
    { petal: '#facc15', center: '#b45309' }, // Golden Dandelion
    { petal: '#f472b6', center: '#fef08a' }, // Pink Steppe Flower
    { petal: '#ffffff', center: '#facc15' }, // White Daisy
    { petal: '#38bdf8', center: '#fef08a' }, // Sky Forget-me-not
    { petal: '#fb7185', center: '#fde047' }, // Red Poppy
    { petal: '#c084fc', center: '#fef08a' }  // Violet Iris
  ];
  const flowerCount = Math.max(42, Math.floor(w / 32));
  for (let i = 0; i < flowerCount; i++) {
    const pal = flowerPalette[i % flowerPalette.length];
    ubSummerFlowers.push({
      x: Math.random() * w,
      yOffset: 6 + Math.random() * 64,
      size: 3.6 + Math.random() * 3.2,
      stemH: 12 + Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      petalColor: pal.petal,
      centerColor: pal.center
    });
  }

  // Animated River Ripples & Water Current Lines
  for (let i = 0; i < 38; i++) {
    ubRiverRipples.push({
      t: Math.random(), // 0 (far upstream) to 1 (foreground bottom)
      speed: 0.0022 + Math.random() * 0.0025,
      lateral: (Math.random() - 0.5) * 0.72, // position across river width
      len: 14 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function getSeasonFromMonth(month) {
  if (month === 11 || month <= 2) return 'winter';
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  return 'autumn';
}

function applySkyTheme(weather) {
  const sky = document.getElementById('cs2SkyGlow');
  const titleEl = document.getElementById('hudWeatherTitle');
  const labels = {
    winter: '❄️ Өвөл · Цас',
    christmas: '🎄 Шинэ Жил · Гацуур & Санта',
    rain: '🌧️ Бороо · Солонго',
    spring: '🌸 Хавар',
    summer: '☀️ Зун · Нар & Гол ус',
    autumn: '🍂 Намар'
  };
  if (titleEl) {
    titleEl.textContent = `🔫 AK-47 · ${labels[weather] || 'Улаанбаатар'}`;
  }
  if (!sky) return;
  const gradients = {
    winter:    'radial-gradient(ellipse at 50% 0%, rgba(147,197,253,0.22), rgba(15,23,42,0) 70%)',
    christmas: 'radial-gradient(ellipse at 25% 10%, rgba(34,197,94,0.20) 0%, rgba(56,189,248,0.16) 35%, rgba(239,68,68,0.12) 65%, rgba(6,11,26,0) 90%)',
    rain:      'radial-gradient(ellipse at 50% 0%, rgba(56,189,248,0.22), rgba(15,23,42,0) 70%)',
    spring:    'radial-gradient(ellipse at 50% 0%, rgba(244,114,182,0.18), rgba(34,197,94,0.08) 45%, transparent 72%)',
    summer:    'radial-gradient(circle at 82% 14%, rgba(254,240,138,0.38) 0%, rgba(56,189,248,0.18) 38%, rgba(34,197,94,0.08) 72%, transparent 90%)',
    autumn:    'radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.22), rgba(180,83,9,0.10) 45%, transparent 72%)'
  };
  sky.style.background = gradients[weather] || gradients.summer;
}

async function fetchUlaanbaatarWeather() {
  const tempEl = document.getElementById('ubTempText');
  const month = new Date().getMonth() + 1;
  const fallbackSeason = getSeasonFromMonth(month);
  try {
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=47.8864&longitude=106.9057&current=temperature_2m,weather_code&timezone=Asia%2FUlaanbaatar');
    if (!res.ok) throw new Error('Weather API error');
    const data = await res.json();
    const temp = Math.round(data.current.temperature_2m);
    const code = data.current.weather_code;

    let resolved = fallbackSeason;
    let condLabel = 'Тогтуун';
    if ([71, 73, 75, 77, 85, 86].includes(code)) {
      resolved = 'winter';
      condLabel = 'Цас орж байна ❄️';
    } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code)) {
      resolved = 'rain';
      condLabel = 'Бороотой 🌧️';
    } else if (temp <= -2) {
      resolved = 'winter';
      condLabel = 'Хүйтэн / Цастай ❄️';
    } else {
      const seasonNames = { winter: 'Өвөл ❄️', spring: 'Хавар 🌸', summer: 'Зун ☀️', autumn: 'Намар 🍂' };
      condLabel = seasonNames[fallbackSeason];
    }

    ubWeatherDesc = `${temp > 0 ? '+' : ''}${temp}°C · ${condLabel}`;
    if (tempEl) tempEl.textContent = ubWeatherDesc;
    if (ubWeatherMode === 'auto') {
      ubActiveWeather = resolved;
      applySkyTheme(ubActiveWeather);
    }
  } catch (e) {
    const seasonNames = { winter: '-9°C · Өвөл ❄️', spring: '+8°C · Хавар 🌸', summer: '+24°C · Зун ☀️', autumn: '+6°C · Намар 🍂' };
    ubWeatherDesc = seasonNames[fallbackSeason];
    if (tempEl) tempEl.textContent = ubWeatherDesc;
    if (ubWeatherMode === 'auto') {
      ubActiveWeather = fallbackSeason;
      applySkyTheme(ubActiveWeather);
    }
  }
}

function setManualWeather(mode, btn, silent = false) {
  ubWeatherMode = mode;
  document.querySelectorAll('.hw-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  if (mode === 'auto') {
    fetchUlaanbaatarWeather();
    if (!silent) {
      showToast('info', '🇲🇳', 'Улаанбаатар Цаг Агаар', 'Автомат горим идэвхжлээ (Live Ulaanbaatar)', 2500);
    }
  } else {
    ubActiveWeather = mode;
    applySkyTheme(ubActiveWeather);
    if (!silent) {
      const names = {
        winter: '❄️ Өвөл · Цас орж байна',
        christmas: '🎄 Шинэ Жил · Гацуур & Санта',
        rain: '🌧️ Бороо & Солонго',
        spring: '🌸 Хаврын улирал',
        summer: '☀️ Зуны нартай өдөр',
        autumn: '🍂 Намрын навчис'
      };
      showToast('info', '🌦️', 'Цаг агаар солигдлоо', names[mode] || mode, 2200);
    }
  }
}

function drawColoredClouds(ctx, w, h, rgbTop, rgbMid) {
  if (typeof cs2Clouds === 'undefined') return;
  for (const cl of cs2Clouds) {
    cl.x += cl.speed;
    if (cl.x - 220 * cl.scale > w) cl.x = -220 * cl.scale;
    const px = cl.x + (window.currentParallaxX || 0) * cl.z * 26;
    const py = cl.y + (window.currentParallaxY || 0) * cl.z * 14;
    const s = cl.scale;
    ctx.save();
    ctx.translate(px, py);
    const puffs = [
      { dx: -75 * s, dy: 10 * s, rx: 65 * s, ry: 32 * s },
      { dx: -25 * s, dy: -6 * s, rx: 78 * s, ry: 42 * s },
      { dx: 35 * s,  dy: 0 * s,  rx: 72 * s, ry: 38 * s },
      { dx: 85 * s,  dy: 12 * s, rx: 58 * s, ry: 28 * s }
    ];
    for (const p of puffs) {
      const grad = ctx.createRadialGradient(p.dx, p.dy - p.ry * 0.3, p.ry * 0.1, p.dx, p.dy, p.rx);
      grad.addColorStop(0, `rgba(${rgbTop}, ${cl.alpha * 1.25})`);
      grad.addColorStop(0.55, `rgba(${rgbMid}, ${cl.alpha * 0.85})`);
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(p.dx, p.dy, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawRainbowArc(ctx, w, h) {
  ctx.save();
  const cx = w * 0.52;
  const cy = h * 0.72;
  const baseR = Math.min(w, h) * 0.56;
  const colors = [
    'rgba(239,68,68,0.16)',
    'rgba(249,115,22,0.16)',
    'rgba(234,179,8,0.16)',
    'rgba(34,197,94,0.16)',
    'rgba(59,130,246,0.16)',
    'rgba(139,92,246,0.16)'
  ];
  colors.forEach((col, i) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, baseR - i * 13, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  });
  ctx.restore();
}

function drawSeasonalGround(ctx, w, h, color1, color2, ridgeColor, px, py) {
  ctx.save();
  const nearGrad = ctx.createLinearGradient(0, h - 95, 0, h);
  nearGrad.addColorStop(0, color1);
  nearGrad.addColorStop(1, color2);
  ctx.fillStyle = nearGrad;
  ctx.beginPath();
  ctx.moveTo(-100, h);
  ctx.quadraticCurveTo(w * 0.28 + px * 35, h - 82 + py * 18, w * 0.62 + px * 35, h - 52 + py * 18);
  ctx.quadraticCurveTo(w * 0.88 + px * 35, h - 34 + py * 18, w + 100, h - 72 + py * 18);
  ctx.lineTo(w + 100, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = ridgeColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-100, h - 55 + py * 18);
  ctx.quadraticCurveTo(w * 0.28 + px * 35, h - 82 + py * 18, w * 0.62 + px * 35, h - 52 + py * 18);
  ctx.quadraticCurveTo(w * 0.88 + px * 35, h - 34 + py * 18, w + 100, h - 72 + py * 18);
  ctx.stroke();
  ctx.restore();
}

window.renderUBWeatherScene = function(ctx, w, h, px = 0, py = 0) {
  if (ubActiveWeather === 'winter') {
    if (typeof drawWinterClouds === 'function') drawWinterClouds(ctx, w, h);
    if (typeof drawSnowGround === 'function') drawSnowGround(ctx, w, h);
    if (typeof updateAndDrawSnowflakes === 'function') updateAndDrawSnowflakes(ctx, w, h);
    return;
  }

  if (ubActiveWeather === 'rain') {
    drawRainbowArc(ctx, w, h);
    drawColoredClouds(ctx, w, h, '100, 116, 139', '51, 65, 85');
    drawSeasonalGround(ctx, w, h, 'rgba(30, 58, 95, 0.45)', 'rgba(15, 23, 42, 0.72)', 'rgba(56, 189, 248, 0.45)', px, py);
    ctx.save();
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.55)';
    ctx.lineWidth = 1.3;
    for (const r of ubRainDrops) {
      r.x += r.vx;
      r.y += r.vy;
      if (r.y > h) { r.y = -20; r.x = Math.random() * w; }
      if (r.x < 0) r.x = w;
      ctx.globalAlpha = r.alpha;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + r.vx * 1.4, r.y + r.len);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  if (ubActiveWeather === 'spring') {
    drawColoredClouds(ctx, w, h, '248, 250, 252', '203, 213, 225');
    drawSeasonalGround(ctx, w, h, 'rgba(34, 197, 94, 0.28)', 'rgba(20, 83, 45, 0.55)', 'rgba(134, 239, 172, 0.45)', px, py);
    for (const p of ubPetals) {
      p.phase += 0.03;
      p.x += p.vx + Math.sin(p.phase) * 0.8;
      p.y += p.vy;
      if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
      if (p.x > w + 10) p.x = -10;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.phase);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  if (ubActiveWeather === 'summer') {
    ubSummerTick += 1;
    const parXFar = px * 16;
    const parYFar = py * 10;
    const parXMid = px * 28;
    const parYMid = py * 16;
    const parXNear = px * 42;
    const parYNear = py * 22;

    // 1. BRIGHT BLAZING SUMMER SUN WITH ROTATING RAYS AT THE TOP
    const sunX = w * 0.84 + px * 14;
    const sunY = h * 0.14 + py * 10;
    ctx.save();
    ctx.translate(sunX, sunY);

    // Outer large warm sun aura
    const outerAura = ctx.createRadialGradient(0, 0, 12, 0, 0, 290);
    outerAura.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
    outerAura.addColorStop(0.28, 'rgba(250, 204, 21, 0.34)');
    outerAura.addColorStop(0.62, 'rgba(245, 158, 11, 0.11)');
    outerAura.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = outerAura;
    ctx.beginPath();
    ctx.arc(0, 0, 290, 0, Math.PI * 2);
    ctx.fill();

    // Rotating golden sunbeams / god-rays
    ctx.save();
    ctx.rotate(ubSummerTick * 0.0025);
    const rayCount = 12;
    for (let r = 0; r < rayCount; r++) {
      ctx.rotate((Math.PI * 2) / rayCount);
      const rayGrad = ctx.createLinearGradient(0, 0, 230, 0);
      rayGrad.addColorStop(0, 'rgba(254, 249, 195, 0.42)');
      rayGrad.addColorStop(0.6, 'rgba(250, 204, 21, 0.12)');
      rayGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(230, -24);
      ctx.lineTo(230, 24);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Bright dazzling sun core
    const coreGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 52);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.55, '#fef08a');
    coreGrad.addColorStop(0.85, '#facc15');
    coreGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = coreGrad;
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 35;
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. FLUFFY WHITE SUMMER CLOUDS
    drawColoredClouds(ctx, w, h, '255, 255, 255', '186, 230, 253');

    // Helper for drawing swaying summer trees
    function drawTreeAt(tx, ty, s, kind, phase, g1, g2) {
      const sway = Math.sin(ubSummerTick * 0.025 + phase) * 3.5 * s;
      ctx.save();
      ctx.translate(tx, ty);

      // Trunk
      ctx.fillStyle = '#5c3a21';
      ctx.beginPath();
      ctx.moveTo(-4 * s, 0);
      ctx.lineTo(4 * s, 0);
      ctx.lineTo(2.2 * s + sway * 0.25, -24 * s);
      ctx.lineTo(-2.2 * s + sway * 0.25, -24 * s);
      ctx.closePath();
      ctx.fill();

      if (kind === 'pine') {
        // 3-tier lush pine tree
        const tiers = [
          { y: -14 * s, w: 22 * s, h: 22 * s },
          { y: -27 * s, w: 18 * s, h: 20 * s },
          { y: -39 * s, w: 13 * s, h: 17 * s }
        ];
        tiers.forEach((tr, idx) => {
          ctx.fillStyle = idx === 2 ? g2 : g1;
          ctx.beginPath();
          ctx.moveTo(-tr.w + sway * (0.3 + idx * 0.2), tr.y);
          ctx.lineTo(tr.w + sway * (0.3 + idx * 0.2), tr.y);
          ctx.lineTo(sway * (0.5 + idx * 0.25), tr.y - tr.h);
          ctx.closePath();
          ctx.fill();
        });
      } else {
        // Broadleaf summer tree with sunlit crown
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(-8 * s + sway * 0.6, -27 * s, 12 * s, 0, Math.PI * 2);
        ctx.arc(8 * s + sway * 0.6, -27 * s, 11 * s, 0, Math.PI * 2);
        ctx.arc(sway * 0.8, -36 * s, 14 * s, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit top-right foliage highlight
        ctx.fillStyle = g2;
        ctx.beginPath();
        ctx.arc(4 * s + sway * 0.8, -37 * s, 9 * s, 0, Math.PI * 2);
        ctx.arc(10 * s + sway * 0.6, -29 * s, 7.5 * s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. FAR GREEN SUMMER HILLS + FAR TREES
    ctx.save();
    const farHillGrad = ctx.createLinearGradient(0, h - 185, 0, h);
    farHillGrad.addColorStop(0, 'rgba(22, 163, 74, 0.36)');
    farHillGrad.addColorStop(1, 'rgba(20, 83, 45, 0.58)');
    ctx.fillStyle = farHillGrad;
    ctx.beginPath();
    ctx.moveTo(-100, h);
    ctx.quadraticCurveTo(w * 0.22 + parXFar, h - 170 + parYFar, w * 0.52 + parXFar, h - 118 + parYFar);
    ctx.quadraticCurveTo(w * 0.82 + parXFar, h - 76 + parYFar, w + 100, h - 145 + parYFar);
    ctx.lineTo(w + 100, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (const tr of ubSummerTrees) {
      if (tr.layer === 0) {
        const ty = h - 112 + Math.sin(tr.x * 0.005) * 18 + parYFar;
        drawTreeAt(tr.x + parXFar, ty, tr.scale, tr.kind, tr.phase, tr.green1, tr.green2);
      }
    }

    // 4. MID-GROUND LUSH MEADOW HILLS + MID TREES
    ctx.save();
    const midHillGrad = ctx.createLinearGradient(0, h - 140, 0, h);
    midHillGrad.addColorStop(0, 'rgba(34, 197, 94, 0.52)');
    midHillGrad.addColorStop(1, 'rgba(21, 128, 61, 0.72)');
    ctx.fillStyle = midHillGrad;
    ctx.beginPath();
    ctx.moveTo(-100, h);
    ctx.quadraticCurveTo(w * 0.18 + parXMid, h - 92 + parYMid, w * 0.45 + parXMid, h - 125 + parYMid);
    ctx.quadraticCurveTo(w * 0.76 + parXMid, h - 148 + parYMid, w + 100, h - 85 + parYMid);
    ctx.lineTo(w + 100, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (const tr of ubSummerTrees) {
      if (tr.layer === 1) {
        const ty = h - 84 + Math.cos(tr.x * 0.006) * 14 + parYMid;
        drawTreeAt(tr.x + parXMid, ty, tr.scale, tr.kind, tr.phase, tr.green1, tr.green2);
      }
    }

    // 5. FOREGROUND SUNLIT GREEN MEADOW
    ctx.save();
    const nearMeadowGrad = ctx.createLinearGradient(0, h - 95, 0, h);
    nearMeadowGrad.addColorStop(0, 'rgba(74, 222, 128, 0.68)');
    nearMeadowGrad.addColorStop(0.5, 'rgba(34, 197, 94, 0.80)');
    nearMeadowGrad.addColorStop(1, 'rgba(21, 128, 61, 0.92)');
    ctx.fillStyle = nearMeadowGrad;
    ctx.beginPath();
    ctx.moveTo(-100, h);
    ctx.quadraticCurveTo(w * 0.28 + parXNear, h - 94 + parYNear, w * 0.62 + parXNear, h - 58 + parYNear);
    ctx.quadraticCurveTo(w * 0.88 + parXNear, h - 38 + parYNear, w + 100, h - 76 + parYNear);
    ctx.lineTo(w + 100, h);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 6. FLOWING CRYSTAL BLUE RIVER WINDING THROUGH THE MEADOW
    const rTopY = h - 118 + parYMid;
    const rBotY = h + 6;
    function getRiverCenter(t) {
      // Smooth S-curve winding from x=0.47*w upstream to x=0.58*w at the bottom
      const baseX = w * (0.47 + t * 0.11) + Math.sin(t * Math.PI * 1.45) * 58;
      const parShift = parXMid * (1 - t) + parXNear * t;
      return baseX + parShift;
    }
    function getRiverHalfWidth(t) {
      return 16 + Math.pow(t, 1.25) * 95;
    }

    ctx.save();
    // River grassy/golden shore border
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.beginPath();
    const steps = 22;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ry = rTopY + (rBotY - rTopY) * t;
      const rx = getRiverCenter(t) - getRiverHalfWidth(t) - 6;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const ry = rTopY + (rBotY - rTopY) * t;
      const rx = getRiverCenter(t) + getRiverHalfWidth(t) + 6;
      ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();

    // River water body
    const riverGrad = ctx.createLinearGradient(0, rTopY, 0, rBotY);
    riverGrad.addColorStop(0, 'rgba(14, 165, 233, 0.78)');
    riverGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.86)');
    riverGrad.addColorStop(1, 'rgba(2, 132, 199, 0.94)');
    ctx.fillStyle = riverGrad;
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const ry = rTopY + (rBotY - rTopY) * t;
      const rx = getRiverCenter(t) - getRiverHalfWidth(t);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    for (let i = steps; i >= 0; i--) {
      const t = i / steps;
      const ry = rTopY + (rBotY - rTopY) * t;
      const rx = getRiverCenter(t) + getRiverHalfWidth(t);
      ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.fill();

    // Animated flowing water ripples & sun sparkles inside the river
    for (const rp of ubRiverRipples) {
      rp.t += rp.speed;
      if (rp.t > 1) rp.t -= 1;
      const ry = rTopY + (rBotY - rTopY) * rp.t;
      const hw = getRiverHalfWidth(rp.t);
      const rx = getRiverCenter(rp.t) + rp.lateral * hw;
      const waveW = (8 + rp.t * 22);
      const alpha = Math.sin(rp.t * Math.PI) * 0.75;

      // Flowing water wave line
      ctx.strokeStyle = `rgba(224, 242, 254, ${alpha})`;
      ctx.lineWidth = 1.2 + rp.t * 1.3;
      ctx.beginPath();
      ctx.moveTo(rx - waveW * 0.5, ry);
      ctx.quadraticCurveTo(rx, ry + Math.sin(ubSummerTick * 0.08 + rp.phase) * 2.5, rx + waveW * 0.5, ry);
      ctx.stroke();

      // Golden sun reflection sparkle on water
      if (Math.sin(ubSummerTick * 0.09 + rp.phase) > 0.65) {
        ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
        ctx.beginPath();
        ctx.arc(rx, ry, 1.4 + rp.t * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 7. FOREGROUND TREES
    for (const tr of ubSummerTrees) {
      if (tr.layer === 2) {
        const ty = h - 42 + Math.sin(tr.x * 0.008) * 10 + parYNear;
        drawTreeAt(tr.x + parXNear, ty, tr.scale, tr.kind, tr.phase, tr.green1, tr.green2);
      }
    }

    // 8. SWAYING GREEN GRASS BLADES ACROSS THE FOREGROUND MEADOW
    ctx.save();
    ctx.lineCap = 'round';
    for (const gr of ubSummerGrass) {
      const gx = gr.x + parXNear;
      const gy = h - gr.yOffset + parYNear * 0.6;
      // Skip grass directly in the middle of the water channel
      const tEst = Math.max(0, Math.min(1, (gy - rTopY) / (rBotY - rTopY)));
      if (Math.abs(gx - getRiverCenter(tEst)) < getRiverHalfWidth(tEst) * 0.88) continue;

      const sway = Math.sin(ubSummerTick * 0.04 + gr.phase) * 5.5;
      ctx.strokeStyle = gr.color;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + gr.lean * 0.5 + sway * 0.5, gy - gr.height * 0.5, gx + gr.lean + sway, gy - gr.height);
      ctx.stroke();
    }
    ctx.restore();

    // 9. BLOOMING SUMMER WILDFLOWERS (DANDELIONS, DAISIES, POPPIES, FORGET-ME-NOTS)
    ctx.save();
    for (const fl of ubSummerFlowers) {
      const fx = fl.x + parXNear;
      const fy = h - fl.yOffset + parYNear * 0.6;
      const tEst = Math.max(0, Math.min(1, (fy - rTopY) / (rBotY - rTopY)));
      if (Math.abs(fx - getRiverCenter(tEst)) < getRiverHalfWidth(tEst) * 0.95) continue;

      const sway = Math.sin(ubSummerTick * 0.038 + fl.phase) * 4;
      const headX = fx + sway;
      const headY = fy - fl.stemH;

      // Green flower stem
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo(fx + sway * 0.5, fy - fl.stemH * 0.5, headX, headY);
      ctx.stroke();

      // 5 Flower petals
      ctx.fillStyle = fl.petalColor;
      for (let p = 0; p < 5; p++) {
        const ang = (p * Math.PI * 2) / 5 + ubSummerTick * 0.005;
        const pxPos = headX + Math.cos(ang) * fl.size * 0.85;
        const pyPos = headY + Math.sin(ang) * fl.size * 0.85;
        ctx.beginPath();
        ctx.arc(pxPos, pyPos, fl.size * 0.62, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flower center
      ctx.fillStyle = fl.centerColor;
      ctx.beginPath();
      ctx.arc(headX, headY, fl.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Christmas / New Year Festive Wonderland (Decorated Trees, Flying Santa + Reindeer, Crystal Snowflakes, Twinkling Lights)
  if (ubActiveWeather === 'christmas') {
    drawChristmasWonderland(ctx, w, h, px, py);
    return;
  }

  // Autumn
  drawColoredClouds(ctx, w, h, '253, 230, 138', '217, 119, 6');
  drawSeasonalGround(ctx, w, h, 'rgba(180, 83, 9, 0.36)', 'rgba(69, 26, 3, 0.65)', 'rgba(251, 191, 36, 0.45)', px, py);
  for (const lf of ubLeaves) {
    lf.angle += lf.spin;
    lf.x += lf.vx + Math.sin(lf.angle) * 0.7;
    lf.y += lf.vy;
    if (lf.y > h + 15) { lf.y = -15; lf.x = Math.random() * w; }
    if (lf.x > w + 15) lf.x = -15;
    ctx.save();
    ctx.globalAlpha = lf.alpha;
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.angle);
    ctx.fillStyle = lf.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, lf.size, lf.size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};


// ===================== 3. SERVERS (2 PUBLIC 24-SLOT, 2 DM, 1 KZ) + EXACT LOCAL CS2 HD MAP BACKGROUNDS =====================
const MAP_BG_CONFIG = {
  de_dust2:    { img: 'assets/images/maps/de_dust2.webp',    fallback: 'assets/images/map_dust2.webp',  tint: 'rgba(245, 158, 11, 0.16)' },
  de_mirage:   { img: 'assets/images/maps/de_mirage.webp',   fallback: 'assets/images/map_mirage.webp', tint: 'rgba(234, 88, 12, 0.16)' },
  de_inferno:  { img: 'assets/images/maps/de_inferno.webp',  fallback: 'assets/images/map_mirage.webp', tint: 'rgba(220, 38, 38, 0.18)' },
  de_ancient:  { img: 'assets/images/maps/de_ancient.webp',  fallback: 'assets/images/hero_bg.webp',    tint: 'rgba(22, 163, 74, 0.18)' },
  de_nuke:     { img: 'assets/images/maps/de_nuke.webp',     fallback: 'assets/images/hero_bg.webp',    tint: 'rgba(59, 130, 246, 0.18)' },
  de_anubis:   { img: 'assets/images/maps/de_anubis.webp',   fallback: 'assets/images/map_dust2.webp',  tint: 'rgba(234, 179, 8, 0.18)' },
  de_overpass: { img: 'assets/images/maps/de_overpass.webp', fallback: 'assets/images/map_surf.webp',   tint: 'rgba(16, 185, 129, 0.18)' },
  de_vertigo:  { img: 'assets/images/maps/de_vertigo.webp',  fallback: 'assets/images/map_surf.webp',   tint: 'rgba(14, 165, 233, 0.18)' },
  de_train:    { img: 'assets/images/maps/de_train.webp',    fallback: 'assets/images/hero_bg.webp',    tint: 'rgba(148, 163, 184, 0.18)' },
  kz_neon_bhop:{ img: 'assets/images/map_surf.webp',         fallback: 'assets/images/map_surf.webp',   tint: 'rgba(168, 85, 247, 0.2)' }
};

function getMapBgInfo(mapName) {
  const raw = String(mapName || '').toLowerCase();
  if (raw.includes('dust2') || raw.includes('dust 2')) return MAP_BG_CONFIG.de_dust2;
  if (raw.includes('mirage')) return MAP_BG_CONFIG.de_mirage;
  if (raw.includes('inferno')) return MAP_BG_CONFIG.de_inferno;
  if (raw.includes('ancient')) return MAP_BG_CONFIG.de_ancient;
  if (raw.includes('nuke')) return MAP_BG_CONFIG.de_nuke;
  if (raw.includes('anubis')) return MAP_BG_CONFIG.de_anubis;
  if (raw.includes('overpass')) return MAP_BG_CONFIG.de_overpass;
  if (raw.includes('vertigo')) return MAP_BG_CONFIG.de_vertigo;
  if (raw.includes('train')) return MAP_BG_CONFIG.de_train;
  if (raw.includes('kz') || raw.includes('bhop') || raw.includes('surf')) return MAP_BG_CONFIG.kz_neon_bhop;
  return MAP_BG_CONFIG[raw.trim()] || MAP_BG_CONFIG.de_mirage;
}

function bind3DServerCardTilt(selector) {
  if (window.innerWidth <= 860) return;
  document.querySelectorAll(selector).forEach(card => {
    if (card.dataset.tiltBound) return;
    card.dataset.tiltBound = '1';
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 14;
      const rotX = (0.5 - y) * 10;
      card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

const COMMUNITY_SERVERS = [
  {
    id: 'pub1', mode: 'public', title: 'PUBLIC #1', badge: '24 SLOT',
    desc: '24 хүнтэй сонгодог Public сервер · Бүх skin, VIP +HP, хөгжилтэй тоглолт.',
    players: 22, maxPlayers: 24, map: 'de_dust2', tick: '128-tick', basePing: 15,
    ip: 'connect.mongolkhaad.gg:27015', tags: ['24 Slot', 'Auto-Balance', '!ws !knife']
  },
  {
    id: 'pub2', mode: 'public', title: 'PUBLIC #2', badge: '24 SLOT',
    desc: '24 хүнтэй Public #2 · Mirage / Inferno / Dust2 rotation, шинэ тоглогчдод нээлттэй.',
    players: 19, maxPlayers: 24, map: 'de_mirage', tick: '128-tick', basePing: 17,
    ip: 'connect.mongolkhaad.gg:27016', tags: ['24 Slot', 'Map Vote', 'Fun']
  },
  {
    id: 'dm1', mode: 'deathmatch', title: 'DEATHMATCH #1 (FFA)', badge: 'AIM WARMUP',
    desc: '128-tick Free-For-All DM сервер · Шууд respawn, AK/M4/AWP бэлтгэл.',
    players: 18, maxPlayers: 20, map: 'de_mirage', tick: '128-tick', basePing: 16,
    ip: 'connect.mongolkhaad.gg:27017', tags: ['FFA', 'Instant Respawn', '128-tick']
  },
  {
    id: 'dm2', mode: 'deathmatch', title: 'DEATHMATCH #2 (HS / PISTOL)', badge: 'HEADSHOT',
    desc: 'Headshot & Pistol aim дасгалжуулалт · Pro тоглогчид шиг буудлагаа сайжруул.',
    players: 16, maxPlayers: 20, map: 'de_dust2', tick: '128-tick', basePing: 19,
    ip: 'connect.mongolkhaad.gg:27018', tags: ['HS Only', 'Pistols', '128-tick']
  },
  {
    id: 'kz1', mode: 'kz', title: 'KZ / BHOP #1', badge: '★ RECORDS',
    desc: 'KZ Climb & Bunny Hop сервер · Timer, checkpoint, дэлхийн болон Монголын рекорд.',
    players: 18, maxPlayers: 32, map: 'kz_neon_bhop', tick: '128-tick', basePing: 21,
    ip: 'connect.mongolkhaad.gg:27019', tags: ['Timer', 'KZ + Bhop', 'Top 15 DB']
  }
];

window.copyConnectCmd = function(ip, btnEl) {
  const cmd = `connect ${ip}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cmd).catch(() => {});
  }
  if (btnEl) {
    const prev = btnEl.dataset.origHtml || btnEl.innerHTML;
    btnEl.dataset.origHtml = prev;
    btnEl.innerHTML = '✅ Хуулагдлаа!';
    btnEl.classList.add('is-copied');
    clearTimeout(btnEl._copyTimer);
    btnEl._copyTimer = setTimeout(() => {
      btnEl.innerHTML = prev;
      btnEl.classList.remove('is-copied');
    }, 1600);
  }
  if (typeof showToast === 'function') {
    showToast('success', '📋', 'Connect IP хуулагдлаа!', `CS2 Console дээр paste хийнэ үү: ${cmd}`, 3200);
  }
};

window.joinSteamServer = function(ip) {
  const cmd = `connect ${ip}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(cmd).catch(() => {});
  }
  if (typeof showToast === 'function') {
    showToast('success', '🎮', 'CS2 руу холбогдож байна!', `Steam: ${ip} · Console: ${cmd}`, 3600);
  }
  setTimeout(() => {
    window.location.href = `steam://connect/${ip}`;
  }, 150);
};

window.copyWaitingMatchIP = function() {
  let target = null;
  if (typeof ALL_MATCHES !== 'undefined' && Array.isArray(ALL_MATCHES)) {
    target = ALL_MATCHES.find(m => m.status === 'waiting') || ALL_MATCHES[0];
  }
  const matchId = target ? target.id : 38;
  const mapName = target ? target.map : 'de_mirage';
  const ip = `connect.mongolkhaad.gg:${27050 + matchId}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(`connect ${ip}`).catch(() => {});
  }
  if (typeof showToast === 'function') {
    showToast('gold', '⚡', `Server #${matchId} (${mapName}) — Сул тоглолт олдлоо!`, `Console руу хуулагдлаа: connect ${ip}`, 4000);
  }
};

window.refreshAllLivePings = function(showFeedback = false) {
  document.querySelectorAll('.srv-ping-pill[data-ping-base]').forEach(pill => {
    const base = parseInt(pill.dataset.pingBase, 10) || 18;
    const jitter = Math.floor(Math.random() * 5) - 2; // -2ms .. +2ms
    const ms = Math.max(10, base + jitter);
    const valEl = pill.querySelector('.srv-ping-val');
    if (valEl) valEl.textContent = `${ms}ms`;
    pill.classList.toggle('is-warn', ms >= 35 && ms < 80);
    pill.classList.toggle('is-high', ms >= 80);
  });
  if (showFeedback && typeof showToast === 'function') {
    const heroMs = document.getElementById('heroPingMs')?.textContent || '16ms';
    showToast('info', '📶', 'Серверийн Ping шалгагдлаа', `Улаанбаатар Node: ${heroMs} (Тогтвортой · 0% Loss)`, 2600);
  }
};

if (!window._mzPingTimerStarted) {
  window._mzPingTimerStarted = true;
  setInterval(() => {
    if (!document.hidden && typeof window.refreshAllLivePings === 'function') {
      window.refreshAllLivePings(false);
    }
  }, 3500);
}

function renderCommunityServers() {
  const grid = document.getElementById('communityServersGrid');
  if (!grid) return;
  grid.innerHTML = COMMUNITY_SERVERS.map(srv => {
    const pct = Math.round((srv.players / srv.maxPlayers) * 100);
    const bg = getMapBgInfo(srv.map);
    const ping = srv.basePing || 17;
    return `
      <div class="server-card server-card-mapbg" data-mode="${srv.mode}" style="--map-img: url('${bg.img}'), url('${bg.fallback}'); --map-tint: ${bg.tint}">
        <div class="card-map-overlay"></div>
        <div class="card-header">
          <span class="srv-map-pill">🗺️ ${srv.map}</span>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
            <span class="srv-ping-pill" data-ping-base="${ping}" title="Live Ping (УБ Сервер)"><span class="ping-dot"></span><span class="srv-ping-val">${ping}ms</span></span>
            <div class="card-status status-online"><span class="status-pulse"></span>${srv.badge}</div>
          </div>
        </div>
        <h3 class="card-title">${srv.title}</h3>
        <p class="card-desc">${srv.desc}</p>
        <div class="card-meta">
          <div class="meta-row">
            <span class="meta-label">Тоглогч</span>
            <div class="player-bar"><div class="player-fill" style="width:${pct}%"></div></div>
            <span class="meta-value">${srv.players}/${srv.maxPlayers}</span>
          </div>
          <div class="meta-row">
            <span class="meta-label">Tick / Rate</span>
            <span class="meta-value blue">${srv.tick}</span>
          </div>
          <div class="srv-ip-strip" onclick="copyConnectCmd('${srv.ip}', this.querySelector('.srv-ip-copy-mini'))" title="Дарж Connect IP хуулах">
            <span class="srv-ip-addr">connect ${srv.ip}</span>
            <button type="button" class="srv-ip-copy-mini">📋 Хуулах</button>
          </div>
        </div>
        <div class="card-tags">
          ${srv.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div class="srv-card-actions">
          <button type="button" class="card-btn" onclick="joinSteamServer('${srv.ip}')">
            ▶ Steam-ээр орох
          </button>
          <button type="button" class="srv-copy-ip-btn" onclick="copyConnectCmd('${srv.ip}', this)">
            📋 IP Хуулах
          </button>
        </div>
      </div>
    `;
  }).join('');

  updateHeroOnlineBreakdown();
  bind3DServerCardTilt('#communityServersGrid .server-card-mapbg');
}

function updateHeroOnlineBreakdown() {
  const pub = COMMUNITY_SERVERS.filter(s => s.mode === 'public').reduce((a, b) => a + b.players, 0);
  const dm  = COMMUNITY_SERVERS.filter(s => s.mode === 'deathmatch').reduce((a, b) => a + b.players, 0);
  const kz  = COMMUNITY_SERVERS.filter(s => s.mode === 'kz').reduce((a, b) => a + b.players, 0);
  let comp = 380;
  if (typeof ALL_MATCHES !== 'undefined') {
    comp = ALL_MATCHES.reduce((acc, m) => acc + (m.status === 'live' ? 10 : 8), 0);
  }
  const total = pub + dm + kz + comp;
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setTxt('onlinePublicCount', pub);
  setTxt('onlineDmCount', dm);
  setTxt('onlineKzCount', kz);
  setTxt('onlineCompCount', comp);
  setTxt('heroTotalOnlineBadge', total);
  setTxt('heroTotalOnlineNum', total);
}

// Enhance 5v5 renderMatches so every match card shows its map background, live ping, and 1-click IP copy!
const _origRenderMatches = window.renderMatches;
window.renderMatches = function() {
  if (typeof _origRenderMatches === 'function') {
    _origRenderMatches();
  }
  const cards = document.querySelectorAll('#matchesGrid .match-card');
  cards.forEach((card, idx) => {
    const mapEl = card.querySelector('.match-map');
    if (mapEl) {
      const mapName = mapEl.textContent.trim();
      const bg = getMapBgInfo(mapName);
      card.classList.add('match-card-mapbg');
      card.style.setProperty('--map-img', `url('${bg.img}'), url('${bg.fallback}')`);
      card.style.setProperty('--map-tint', bg.tint);
      card.style.setProperty('--drift-delay', `${-((idx % 7) * 2.1).toFixed(1)}s`);
    }

    const numEl = card.querySelector('.match-server-num');
    const idMatch = numEl ? numEl.textContent.match(/#(\d+)/) : null;
    const matchId = idMatch ? parseInt(idMatch[1], 10) : (idx + 1);
    const serverIp = `connect.mongolkhaad.gg:${27050 + matchId}`;
    const basePing = 14 + (matchId % 9);

    const headerEl = card.querySelector('.match-header');
    if (headerEl && !headerEl.querySelector('.srv-ping-pill')) {
      const pingSpan = document.createElement('span');
      pingSpan.className = 'srv-ping-pill srv-ping-mini';
      pingSpan.dataset.pingBase = String(basePing);
      pingSpan.title = 'Live Server Ping';
      pingSpan.innerHTML = `<span class="ping-dot"></span><span class="srv-ping-val">${basePing}ms</span>`;
      headerEl.insertBefore(pingSpan, headerEl.lastElementChild);
    }

    if (!card.querySelector('.match-ip-row')) {
      const ipRow = document.createElement('div');
      ipRow.className = 'match-ip-row';
      ipRow.innerHTML = `
        <span class="match-ip-code">${serverIp}</span>
        <div class="match-ip-btns">
          <button type="button" class="match-mini-btn" onclick="event.stopPropagation();copyConnectCmd('${serverIp}', this)">📋 IP Хуулах</button>
          <button type="button" class="match-mini-btn is-steam" onclick="event.stopPropagation();joinSteamServer('${serverIp}')">▶ Орох</button>
        </div>
      `;
      card.appendChild(ipRow);
    }
  });
  bind3DServerCardTilt('#matchesGrid .match-card-mapbg');
};


// ===================== 4. SKIN CHANGER: PLAYER MODELS + VIP+ SKIN COLOR =====================
let vipCustomSkinColor = '';

function hasVipOrAbove() {
  if (typeof activeRankId === 'undefined') return false;
  return ['vip', 'vip_plus', 'moderator', 'admin', 'overlord'].includes(activeRankId);
}

function updateVipColorLockUI() {
  const badge = document.getElementById('vipColorLockBadge');
  const upBtn = document.getElementById('vipColorUpgradeBtn');
  const box = document.getElementById('vipColorBox');
  if (!badge) return;
  if (hasVipOrAbove()) {
    badge.textContent = '✅ VIP+ Нээлттэй';
    badge.style.color = '#4ade80';
    badge.style.borderColor = 'rgba(34,197,94,0.4)';
    if (upBtn) upBtn.style.display = 'none';
    if (box) box.classList.add('unlocked');
  } else {
    badge.textContent = '🔒 VIP болон түүнээс дээш';
    badge.style.color = '#fbbf24';
    if (upBtn) upBtn.style.display = '';
    if (box) box.classList.remove('unlocked');
  }
}

function setVipSkinColor(hex, btn) {
  if (hex && !hasVipOrAbove()) {
    showToast('warning', '🔒', 'VIP+ Эрх шаардлагатай', 'Skin-ийхээ өнгийг тусгайлан солихын тулд VIP болон түүнээс дээш эрх авна уу!', 3800);
    return;
  }
  vipCustomSkinColor = hex;
  document.querySelectorAll('.svc-swatch').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const svgWrap = document.getElementById('weaponSvg');
  const previewBox = document.getElementById('previewBox');
  if (svgWrap) {
    if (hex) {
      svgWrap.style.filter = `drop-shadow(0 0 22px ${hex}) drop-shadow(0 0 8px ${hex})`;
    } else {
      svgWrap.style.filter = '';
    }
  }
  if (previewBox) {
    previewBox.style.boxShadow = hex ? `inset 0 0 45px ${hex}44, 0 0 24px ${hex}33` : '';
  }
  if (hex) {
    showToast('success', '🎨', 'VIP Skin Өнгө', `Таны skin-ийн тусгай өнгө (${hex}) идэвхжлээ!`, 2200);
  }
}

function initPlayerModelsInSkinChanger() {
  if (typeof WEAPONS === 'undefined' || typeof SKINS_DB === 'undefined') return;

  WEAPONS.agents = [
    { id: 'agent_sas', name: 'SAS Tactical (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_ava', name: 'Special Agent Ava (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_goggles', name: 'Cmdr. Davida Goggles (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_fbi_sniper', name: 'FBI Sniper (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_seal_frogman', name: 'SEAL Frogman (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_gendarmerie', name: 'Chef d\'Escadron Rouchard (CT)', emoji: '🛡️', isAgent: true },
    { id: 'agent_number_k', name: 'Number K — Professionals (T)', emoji: '💀', isAgent: true },
    { id: 'agent_darryl_miami', name: 'Sir Bloody Miami Darryl (T)', emoji: '💀', isAgent: true },
    { id: 'agent_romanov', name: 'The Doctor Romanov (T)', emoji: '💀', isAgent: true },
    { id: 'agent_phoenix', name: 'Street Soldier Phoenix (T)', emoji: '💀', isAgent: true },
    { id: 'agent_sabre', name: 'Blackwolf Sabre (T)', emoji: '💀', isAgent: true },
    { id: 'agent_guerrilla', name: 'Elite Trapper Solman (T)', emoji: '💀', isAgent: true },
    { id: 'agent_vip_cyber', name: '⭐ VIP Cyber Ghost', emoji: '🤖', isAgent: true },
    { id: 'agent_vip_mongol', name: '💎 VIP+ Mongol Warrior', emoji: '🏹', isAgent: true },
    { id: 'agent_admin_crimson', name: '👑 Admin Crimson Reaper', emoji: '👹', isAgent: true },
    { id: 'agent_overlord_gold', name: '⚡ Overlord Golden Emperor', emoji: '👑', isAgent: true }
  ];

  const agentSvgStr = `<svg viewBox="0 0 260 150" width="220" height="130" fill="none">
    <defs>
      <linearGradient id="agGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="SKINCOLOR1"/><stop offset="100%" stop-color="SKINCOLOR2"/>
      </linearGradient>
    </defs>
    <circle cx="130" cy="34" r="20" fill="url(#agGrad)" stroke="#fff" stroke-width="1.5"/>
    <rect x="116" y="27" width="28" height="8" rx="4" fill="#0f172a"/>
    <path d="M96 66 C96 55 164 55 164 66 L172 118 L148 118 L144 144 L116 144 L112 118 L88 118 Z" fill="url(#agGrad)" stroke="#fff" stroke-width="1.5"/>
    <rect x="112" y="72" width="36" height="24" rx="4" fill="rgba(0,0,0,0.35)" stroke="#ffd000" stroke-width="1"/>
    <text x="130" y="88" fill="#ffd000" font-family="Orbitron" font-size="10" font-weight="900" text-anchor="middle">MK</text>
  </svg>`;

  if (typeof WEAPON_SVGS !== 'undefined') {
    WEAPON_SVGS['Agent'] = agentSvgStr;
  }

  WEAPONS.agents.forEach(ag => {
    ag.svgKey = 'Agent';
    SKINS_DB[ag.id] = [
      { name: 'Default Tactical', rarity: 'restricted', emoji: ag.emoji, color1: '#3b82f6', color2: '#0f172a', float: 0.02, wear: 'Factory New' },
      { name: 'MongolZ Gold Edition', rarity: 'covert', emoji: '👑', color1: '#f0a800', color2: '#451a03', float: 0.008, wear: 'Factory New' },
      { name: 'Stealth Shadow', rarity: 'classified', emoji: '🕶️', color1: '#475569', color2: '#020617', float: 0.03, wear: 'Factory New' }
    ];
  });
}


// ===================== 5. EXACT 3 CASE TYPES =====================
function upgradeCasesToExactThree() {
  if (typeof CS2_CASES === 'undefined') return;
  CS2_CASES.length = 0;
  CS2_CASES.push(
    {
      id: 'elo_50k',
      name: '🏆 50,000 ELO REWARD CASE',
      sub: '50,000 ELO хүрэх бүрд 1 удаа ҮНЭГҮЙ skin задлах кейс унана!',
      emoji: '🏆',
      price: 0,
      isEloCase: true,
      badge: '50K ELO FREE',
      accent: '#22c55e',
      items: [
        { weaponId: 'glock', weaponName: 'Glock-18', skinName: 'Water Elemental', emoji: '💧', rarity: 'restricted', color: '#8847ff', sellPrice: 2500, weight: 28, color1: '#00bcd4', color2: '#01579b', float: 0.06, wear: 'Minimal Wear' },
        { weaponId: 'ak47', weaponName: 'AK-47', skinName: 'Redline', emoji: '🔴', rarity: 'classified', color: '#d32ce6', sellPrice: 4500, weight: 24, color1: '#c0392b', color2: '#1a0808', float: 0.14, wear: 'Field-Tested' },
        { weaponId: 'm4a1s', weaponName: 'M4A1-S', skinName: 'Printstream', emoji: '🤍', rarity: 'covert', color: '#eb4b4b', sellPrice: 7500, weight: 18, color1: '#ffffff', color2: '#1e293b', float: 0.02, wear: 'Factory New' },
        { weaponId: 'deagle', weaponName: 'Desert Eagle', skinName: 'Blaze', emoji: '🔥', rarity: 'covert', color: '#eb4b4b', sellPrice: 12000, weight: 14, color1: '#ff8c00', color2: '#1a0500', float: 0.01, wear: 'Factory New' },
        { weaponId: 'ak47', weaponName: 'AK-47', skinName: 'Vulcan', emoji: '⚡', rarity: 'covert', color: '#eb4b4b', sellPrice: 16000, weight: 10, color1: '#38bdf8', color2: '#0f172a', float: 0.03, wear: 'Factory New' },
        { weaponId: 'awp', weaponName: 'AWP', skinName: 'Asiimov', emoji: '🤖', rarity: 'covert', color: '#eb4b4b', sellPrice: 22000, weight: 6, color1: '#f97316', color2: '#111827', float: 0.18, wear: 'Field-Tested' }
      ]
    },
    {
      id: 'standard_10k',
      name: '📦 STANDARD CASE (10K MZ)',
      sub: '10,000 Khaad Coin — CS2-ийн хамгийн эрэлттэй бууны skin-үүд унана',
      emoji: '📦',
      price: 10000,
      badge: '10,000 KD',
      accent: '#3b82f6',
      items: [
        { weaponId: 'usps', weaponName: 'USP-S', skinName: 'Neo-Noir', emoji: '🌙', rarity: 'classified', color: '#d32ce6', sellPrice: 6500, weight: 28, color1: '#9b2ef4', color2: '#1a0a2e', float: 0.06, wear: 'Minimal Wear' },
        { weaponId: 'ak47', weaponName: 'AK-47', skinName: 'Bloodsport', emoji: '💉', rarity: 'classified', color: '#d32ce6', sellPrice: 9500, weight: 24, color1: '#cc0000', color2: '#111111', float: 0.04, wear: 'Factory New' },
        { weaponId: 'm4a4', weaponName: 'M4A4', skinName: 'Neo-Noir', emoji: '💜', rarity: 'covert', color: '#eb4b4b', sellPrice: 12500, weight: 19, color1: '#ec4899', color2: '#1e1b4b', float: 0.05, wear: 'Factory New' },
        { weaponId: 'ak47', weaponName: 'AK-47', skinName: 'Fire Serpent', emoji: '🐍', rarity: 'covert', color: '#eb4b4b', sellPrice: 18000, weight: 14, color1: '#22c55e', color2: '#14532d', float: 0.07, wear: 'Minimal Wear' },
        { weaponId: 'awp', weaponName: 'AWP', skinName: 'Hyper Beast', emoji: '👾', rarity: 'covert', color: '#eb4b4b', sellPrice: 24000, weight: 10, color1: '#a855f7', color2: '#0f172a', float: 0.02, wear: 'Factory New' },
        { weaponId: 'm4a4', weaponName: 'M4A4', skinName: 'Howl (Contraband)', emoji: '🐺', rarity: 'covert', color: '#eb4b4b', sellPrice: 38000, weight: 5, color1: '#dc2626', color2: '#450a0a', float: 0.03, wear: 'Factory New' }
      ]
    },
    {
      id: 'elite_50k',
      name: '👑 ELITE KNIFE & GLOVE CASE (50K MZ)',
      sub: '50,000 Khaad Coin — Ховор Skin-үүд + Аз таарвал ★ Хутга & Бээлий унана!',
      emoji: '👑',
      price: 50000,
      badge: '★ ХУТГА & БЭЭЛИЙ',
      accent: '#ffd700',
      items: [
        { weaponId: 'ak47', weaponName: 'AK-47', skinName: 'Wild Lotus', emoji: '🌸', rarity: 'covert', color: '#eb4b4b', sellPrice: 38000, weight: 28, color1: '#e879a0', color2: '#2d0a1f', float: 0.02, wear: 'Factory New' },
        { weaponId: 'awp', weaponName: 'AWP', skinName: 'Gungnir', emoji: '⚡', rarity: 'covert', color: '#eb4b4b', sellPrice: 46000, weight: 22, color1: '#5b9bd5', color2: '#1a2d44', float: 0.009, wear: 'Factory New' },
        { weaponId: 'awp', weaponName: 'AWP', skinName: 'Dragon Lore (FN)', emoji: '🐉', rarity: 'covert', color: '#eb4b4b', sellPrice: 68000, weight: 16, color1: '#c8860a', color2: '#5c3800', float: 0.007, wear: 'Factory New' },
        { weaponId: 'sport', weaponName: '★ Sport Gloves', skinName: "Pandora's Box", emoji: '🧤', rarity: 'gold', color: '#ffd700', sellPrice: 95000, weight: 13, color1: '#9b2ef4', color2: '#2d0040', float: 0.06, wear: 'Minimal Wear' },
        { weaponId: 'butterfly', weaponName: '★ Butterfly Knife', skinName: 'Fade 100%', emoji: '🗡️', rarity: 'gold', color: '#ffd700', sellPrice: 135000, weight: 12, color1: '#ff6600', color2: '#9b2ef4', float: 0.004, wear: 'Factory New' },
        { weaponId: 'karambit', weaponName: '★ Karambit', skinName: 'Gamma Doppler Emerald', emoji: '💎', rarity: 'gold', color: '#ffd700', sellPrice: 180000, weight: 9, color1: '#22c55e', color2: '#052e16', float: 0.005, wear: 'Factory New' }
      ]
    }
  );
  if (typeof renderCaseSelector === 'function') renderCaseSelector();
  if (typeof selectCaseTier === 'function') selectCaseTier(0);
}


// ===================== 6. EXACT 5 RANKS SHOP + WARNING MODAL + SERVER CHOICE =====================
const EXACT_RANKS = [
  {
    id: 'vip',
    name: 'VIP',
    emoji: '⭐',
    color: '#22c55e',
    chatTag: '[VIP]',
    tagline: 'Энгийн тоглогчоос ялгарах VIP давуу эрхүүд',
    popular: false,
    needsServer: true,
    durations: [
      { days: 7,  label: '7 хоног',  price: 10000 },
      { days: 30, label: '30 хоног', price: 30000 }
    ],
    perks: [
      'Энгийн хүн хутгалж эсвэл Zeus хийвэл +10 HP нэмнэ',
      'Гранат шидэхэд өнгөт мөр гарна (Colored Grenade Trail)',
      'Player Model сонголтоор тусдаа өөрчилнө',
      'Skin Changer дээр Skin-ийхээ өнгийг солих эрх',
      'Тоглоом, Сайт болон Discord дээр [VIP] таг & давуу эрх'
    ]
  },
  {
    id: 'vip_plus',
    name: 'VIP+',
    emoji: '💎',
    color: '#f0a800',
    chatTag: '[VIP+]',
    tagline: 'Хамгийн эрэлттэй — Хутга/Zeus +20 HP & Онцгой Model',
    popular: true,
    needsServer: true,
    durations: [
      { days: 7,  label: '7 хоног',  price: 18000 },
      { days: 30, label: '30 хоног', price: 40000 }
    ],
    perks: [
      'Энгийн хүн хутгалж эсвэл Zeus хийвэл +20 HP нэмнэ',
      'Гранат шидэхэд тод өнгөт мөртэй (Neon Trail)',
      'VIP+ онцгой Player Model-ууд + Skin өнгө солих эрх',
      'Алтан [VIP+] таг · Discord & Сайт дээр VIP+ давуу эрх',
      '5v5 Match & Public серверт дараалалгүй орох (Reserved Slot)'
    ]
  },
  {
    id: 'moderator',
    name: 'MODERATOR',
    emoji: '🛡️',
    color: '#3b82f6',
    chatTag: '[MOD]',
    tagline: 'VIP+ бүх эрх + Серверийн дэг журам сахиулах эрх',
    popular: false,
    needsServer: true,
    durations: [
      { days: 30,  label: '30 хоног', price: 60000 },
      { days: 90,  label: '90 хоног', price: 120000 },
      { days: 999, label: 'Үүрдийн',  price: 250000 }
    ],
    perks: [
      'VIP болон VIP+-ийн бүх эрх 100% багтсан',
      'kick, slay, mute, gag, silence, chat & mic хаах эрх',
      'votemap ажиллуулах болон тоглогчдыг хянах',
      'Cheater байвал түр зуурын бан (Temp-Ban) хийх эрх',
      'Public / Deathmatch / Competitive аль дээр авахаа сонгоно'
    ]
  },
  {
    id: 'admin',
    name: 'ADMIN',
    emoji: '👑',
    color: '#ef4444',
    chatTag: '[ADMIN]',
    tagline: 'Улаан тагтай бүрэн Админ · Бүх 40x 5v5 дараалалгүй Spec',
    popular: false,
    needsServer: true,
    durations: [
      { days: 30,  label: '30 хоног', price: 80000 },
      { days: 90,  label: '90 хоног', price: 200000 },
      { days: 999, label: 'Үүрдийн',  price: 500000 }
    ],
    perks: [
      'VIP, VIP+ болон Moderator-ийн бүх эрх багтсан',
      'Бүх 40 ширхэг 5v5 серверт дараалалгүй Spec хийх эрх',
      'Улаан [ADMIN] таг + Тусгай Admin Skin & Player Model',
      'Map солих, Match Start / Pause, Perm-Ban хүртэл өгөх эрх',
      'Public / Deathmatch / Competitive аль дээр авахаа сонгоно'
    ]
  },
  {
    id: 'overlord',
    name: 'OVERLORD',
    emoji: '⚡',
    color: '#d946ef',
    chatTag: '[★OVERLORD★]',
    tagline: 'Хамгийн том Админ — Бүх 45 сервер & 40 Match дээр бүрэн эрхтэй!',
    popular: false,
    isOverlord: true,
    needsServer: false,
    durations: [
      { days: 999, label: 'Бүх Match · Үүрдийн', price: 3000000 }
    ],
    perks: [
      'Алтан-ягаан [★OVERLORD★] цол — Бүх match & серверт эрхтэй',
      'Бүрэн RCON эрх & Серверийн тохиргоо удирдах',
      'Дурын 3 хүнийг Moderator-оор томилох онцгой эрх',
      'Бүх Ban / Mute цуцлах & Тусгай Overlord командууд',
      'Серверт ороход бүх тоглогчдод Overlord мэндчилгээ гарна!'
    ]
  }
];

const rankSelectedDurIdx = { vip: 0, vip_plus: 0, moderator: 0, admin: 0, overlord: 0 };
let pendingPurchaseRankId = null;
let pendingPurchaseServer = 'Public';

function selectRankCardDuration(rankId, idx) {
  rankSelectedDurIdx[rankId] = idx;
  renderExactRanksShop();
}

function renderExactRanksShop() {
  const grid = document.getElementById('ranksGrid');
  const dp = document.getElementById('durationPicker');
  if (dp) dp.style.display = 'none';
  if (!grid) return;

  grid.innerHTML = EXACT_RANKS.map(rank => {
    const durIdx = rankSelectedDurIdx[rank.id] || 0;
    const dur = rank.durations[durIdx];
    const isActive = typeof activeRankId !== 'undefined' && activeRankId === rank.id;
    return `
      <div class="rank-card ${rank.popular ? 'rank-popular' : ''} ${rank.isOverlord ? 'rank-overlord' : ''} ${isActive ? 'rank-owned' : ''}" style="--rc-color:${rank.color};--rank-color:${rank.color}">
        ${rank.popular ? '<div class="rank-ribbon">🔥 ХАМГИЙН ЭРЭЛТТЭЙ</div>' : ''}
        ${rank.isOverlord ? '<div class="rank-ribbon overlord-ribbon">👑 ДЭЭД АДМИН · БҮХ MATCH</div>' : ''}
        <div class="rank-header">
          <div class="rank-emoji">${rank.emoji}</div>
          <div class="rank-title-wrap">
            <div class="rank-name">${rank.name}</div>
            <span class="rank-chat-tag ${rank.isOverlord ? 'overlord-tag' : ''}" style="color:${rank.color};border-color:${rank.color}55;background:${rank.color}18">${rank.chatTag}</span>
          </div>
        </div>
        <p class="rank-tagline">${rank.tagline}</p>

        <div class="rank-dur-pills">
          ${rank.durations.map((d, i) => `
            <button type="button" class="rdp-btn ${i === durIdx ? 'active' : ''}" onclick="selectRankCardDuration('${rank.id}', ${i})">
              ${d.label}
            </button>
          `).join('')}
        </div>

        <div class="rank-price-box">
          <div class="rank-price">${dur.price.toLocaleString()} <small>KHAAD COIN</small></div>
          <div class="rank-dur-row">
            <span class="rank-dur-pill">⏱ ${dur.label}</span>
            <span class="rank-srv-pill">${rank.needsServer ? '🖥️ Сервер сонгоно' : '🌐 Бүх 45 сервер'}</span>
          </div>
        </div>

        <ul class="rank-perks">
          ${rank.perks.map(p => `<li><span class="rp-check">✓</span><span>${p}</span></li>`).join('')}
        </ul>

        <button class="rank-buy-btn" onclick="openRankWarningModal('${rank.id}')">
          ${isActive ? '✅ Идэвхтэй эрх (Сунгах)' : `🛒 Худалдан авах · ${dur.price.toLocaleString()} KD`}
        </button>
      </div>
    `;
  }).join('');
}

function openRankWarningModal(rankId) {
  const rank = EXACT_RANKS.find(r => r.id === rankId);
  if (!rank) return;
  pendingPurchaseRankId = rankId;
  pendingPurchaseServer = rank.needsServer ? 'Public' : 'Бүх сервер & 40x 5v5 Match';

  const dur = rank.durations[rankSelectedDurIdx[rankId] || 0];
  const sumBox = document.getElementById('rwSummaryBox');
  const srvWrap = document.getElementById('rwServerSelectWrap');
  const agreeCb = document.getElementById('rwAgreeCheckbox');
  if (agreeCb) agreeCb.checked = false;

  if (sumBox) {
    sumBox.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
        <div>
          <div style="font-weight:800;font-size:1.05rem;color:${rank.color}">${rank.emoji} ${rank.name} ${rank.chatTag}</div>
          <div style="font-size:0.8rem;color:var(--text-secondary)">Хугацаа: <strong>${dur.label}</strong></div>
        </div>
        <div style="text-align:right">
          <div style="font-family:var(--font-display);font-size:1.15rem;font-weight:900;color:#ffd000">${dur.price.toLocaleString()} KD</div>
          <div style="font-size:0.74rem;color:var(--text-muted)">Таны үлдэгдэл: ${(window.mzBalance || 0).toLocaleString()} KD</div>
        </div>
      </div>
    `;
  }
  if (srvWrap) {
    srvWrap.style.display = rank.needsServer ? '' : 'none';
    document.querySelectorAll('.rw-srv-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
  }
  const modal = document.getElementById('rankWarningModal');
  if (modal) modal.classList.add('open');
}

function closeRankWarningModal() {
  const modal = document.getElementById('rankWarningModal');
  if (modal) modal.classList.remove('open');
}

function pickRankServer(srvName, btn) {
  pendingPurchaseServer = srvName;
  document.querySelectorAll('.rw-srv-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function executeConfirmedRankPurchase() {
  const agreeCb = document.getElementById('rwAgreeCheckbox');
  if (agreeCb && !agreeCb.checked) {
    showToast('warning', '⚠️', 'Санамж зөвшөөрөх', 'Худалдан авахын өмнө дүрэм, санамжийг зөвшөөрсөн чагтаа дарна уу!', 3200);
    return;
  }
  const rank = EXACT_RANKS.find(r => r.id === pendingPurchaseRankId);
  if (!rank) return;
  const dur = rank.durations[rankSelectedDurIdx[rank.id] || 0];

  if (typeof mzBalance !== 'undefined' && mzBalance < dur.price) {
    closeRankWarningModal();
    showToast('warning', '🪙', 'Khaad Coin хүрэлцэхгүй байна', `${dur.price.toLocaleString()} KD шаардлагатай. Дээд хэсгээс Khaad Coin цэнэглээрэй!`, 4000);
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') mzBalance -= dur.price;
  if (typeof activeRankId !== 'undefined') activeRankId = rank.id;

  const rankText = document.getElementById('userRankText');
  if (rankText) rankText.textContent = `${rank.name} (${pendingPurchaseServer})`;
  const shopRankEl = document.getElementById('shopCurrentRank');
  if (shopRankEl) shopRankEl.innerHTML = `<span style="color:${rank.color};font-weight:800">${rank.chatTag} ${rank.name}</span> · ${pendingPurchaseServer}`;

  if (typeof ownedItems !== 'undefined') {
    ownedItems.unshift(`${rank.emoji} ${rank.name} (${dur.label} · ${pendingPurchaseServer})`);
  }
  if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  if (typeof renderOwnedStrip === 'function') renderOwnedStrip();
  renderExactRanksShop();
  updateVipColorLockUI();
  closeRankWarningModal();

  showToast('success', rank.emoji, `${rank.name} Эрх Идэвхжлээ!`, `${pendingPurchaseServer} дээр ${dur.label} хугацаатай амжилттай идэвхжлээ!`, 4500);
  if (rank.isOverlord && typeof appendChatMessage === 'function') {
    appendChatMessage('[★OVERLORD★]', '#d946ef', 'SYSTEM', '⚡ ШИНЭ OVERLORD АДМИН НЭГДЛЭЭ! Бүх тоглогчид мэндчилж байна! 👑');
  }
}

// Override app.js renderRanksShop so our exact 5 ranks always render
window.renderRanksShop = renderExactRanksShop;


// ===================== 7. FULL TOP 15 LEADERBOARD (8 CATEGORIES) =====================
const TOP15_PLAYERS = [
  'bLitz', 'Senzu', '910', 'Techno4K', 'mzinho',
  'Zolboo_MN', 'Khaan_AWP', 'TemkaCS', 'Tuguldur99', 'Anand_Aim',
  'Bilguun_UB', 'Chingis_Pro', 'Batuka_MZ', 'Ochir_HS', 'Enkhee_KZ'
];

const TOP15_CONFIG = {
  kills:    { cols: ['#', 'Тоглогч', 'Нийт Алалт', 'HS%', 'K/D', 'ELO'],            unit: 'kills', base: 18420, step: 740 },
  headshot: { cols: ['#', 'Тоглогч', 'Headshot Алалт', 'HS%', 'K/D', 'Тоглолт'],    unit: 'HS',    base: 11250, step: 490 },
  ak47:     { cols: ['#', 'Тоглогч', 'AK-47 Алалт', 'AK HS%', 'Нарийвчлал', 'ELO'], unit: 'AK',    base: 8940,  step: 380 },
  awp:      { cols: ['#', 'Тоглогч', 'AWP Алалт', 'No-Scope', 'K/D', 'ELO'],        unit: 'AWP',   base: 7620,  step: 340 },
  knife:    { cols: ['#', 'Тоглогч', 'Хутга Алалт', 'Backstab%', 'VIP +HP', 'ELO'], unit: 'Knife', base: 642,   step: 29 },
  zeus:     { cols: ['#', 'Тоглогч', 'Zeus Алалт', 'Онолт%', 'Streak', 'ELO'],      unit: 'Zeus',  base: 418,   step: 21 },
  public:   { cols: ['#', 'Тоглогч', 'Public Оноо', 'Алалт', 'K/D', 'Цаг'],         unit: 'PTS',   base: 54200, step: 2100 },
  kz:       { cols: ['#', 'Тоглогч', 'KZ Record', 'Map', 'Bhop Jump', 'Оноо'],      unit: 'time',  base: 42.18, step: 1.45 }
};

let activeTop15Tab = 'kills';
let activeTop15Search = '';
let showTop50Expanded = false;

const EXTENDED_RANKED_PLAYERS = [
  'DarkMeister', 'Techno', 'tikuak', 'maaRaa', 'Chinggis',
  'Kublai', 'Temujin', 'ArhanGai', 'Ganbold', 'Mongolchin',
  'Baatar', 'Sukhbaa', 'kzGod_MN', 'BhopKing', 'TemujinKZ',
  'AltaiFlyer', 'Nomad_AWP', 'SteppeKing', 'GobiSniper', 'UlaanClutch',
  'KhangaiPro', 'Munkh_HS', 'Bayar_MN', 'Garid_CS2', 'Sodbayar99',
  'Tuvshin_UB', 'Erdenebat', 'Khurel_Aim', 'Davaa_MZ', 'Orgil_GG',
  'Amaraa_T', 'Boldoo_CT', 'Naran_PRO', 'Tsogt_AWP', 'Batzorig_MN'
];

window.toggleShowTop50 = function() {
  showTop50Expanded = !showTop50Expanded;
  const btn = document.getElementById('lbShowTop50Btn');
  if (btn) {
    btn.textContent = showTop50Expanded
      ? '▲ Зөвхөн TOP 15-ийг харах (Хураах)'
      : '🥉 #16 – #50 Хүрэл Картын Тоглогчдыг Харах (▼ Дэлгэх)';
  }
  renderTop15Leaderboard();
};

function escLbText(str) {
  return String(str || '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

window.searchTop15Players = function(val) {
  activeTop15Search = (val || '').trim();
  const clearBtn = document.getElementById('lbSearchClearBtn');
  if (clearBtn) clearBtn.style.display = activeTop15Search ? 'inline-flex' : 'none';
  renderTop15Leaderboard();
};

window.clearTop15Search = function() {
  activeTop15Search = '';
  const inp = document.getElementById('lbSearchInput');
  if (inp) {
    inp.value = '';
    inp.focus();
  }
  const clearBtn = document.getElementById('lbSearchClearBtn');
  if (clearBtn) clearBtn.style.display = 'none';
  renderTop15Leaderboard();
};

window.switchLBTab = function(tab) {
  activeTop15Tab = TOP15_CONFIG[tab] ? tab : 'kills';
  document.querySelectorAll('.lb-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.lbtab === activeTop15Tab);
  });
  renderTop15Leaderboard();
  if (typeof fetchLiveTop15ForTab === 'function') fetchLiveTop15ForTab(activeTop15Tab);
};

function buildTop15RowHtml(pName, idx, isExtended, cfg, offset, kzMaps) {
  const liveRec = window.LIVE_TOP15_MAP && window.LIVE_TOP15_MAP[activeTop15Tab]
    ? window.LIVE_TOP15_MAP[activeTop15Tab][pName]
    : null;
  const rankNum = liveRec ? liveRec.position : (idx + 1);
  const medal = rankNum === 1 ? '🥇' : rankNum === 2 ? '🥈' : rankNum === 3 ? '🥉' : `#${rankNum}`;
  const avatarColor = (typeof AVATAR_COLORS !== 'undefined') ? AVATAR_COLORS[idx % AVATAR_COLORS.length] : '#f0a800';
  const kd = liveRec ? Number(liveRec.kd || 0).toFixed(2) : Math.max(0.85, 2.15 - idx * 0.06).toFixed(2);
  const hs = liveRec ? Number(liveRec.hsPercent || 0) : Math.max(32, 72 - idx * 2);
  const elo = liveRec ? Number(liveRec.points || 0) : Math.max(12000, 62000 - idx * 1150);

  let rankTier = liveRec ? liveRec.rankTier : 14;
  let rankName = liveRec ? liveRec.rankName : 'Хаан';
  let rankColor = '#f59e0b';
  if (liveRec) {
    const mr = (typeof MONGOL_15_RANKS !== 'undefined') ? MONGOL_15_RANKS.find(r => r.tier === rankTier) : null;
    if (mr) rankColor = mr.color;
  } else if (rankNum <= 10) {
    rankTier = 15;
    rankName = 'Их Хаан';
  } else if (isExtended) {
    rankTier = Math.max(4, 14 - Math.floor((rankNum - 14) / 2));
    const mr = (typeof MONGOL_15_RANKS !== 'undefined') ? MONGOL_15_RANKS.find(r => r.tier === rankTier) : null;
    if (mr) {
      rankName = mr.name;
      rankColor = mr.color;
    }
  }

  const rankSvg = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(rankTier, 24) : '';
  const rankBadgeHtml = rankNum <= 10
    ? `<span class="mr-badge is-ih-haan">${rankSvg}<span class="mr-badge-txt">Их Хаан</span></span>`
    : `<span class="mr-badge" style="--mr-color:${rankColor}">${rankSvg}<span>${rankName}</span></span>`;

  let col3, col4, col5, col6;
  if (activeTop15Tab === 'kz') {
    const sec = (cfg.base + idx * cfg.step).toFixed(2);
    col3 = `<span style="color:#a855f7;font-weight:800">00:${sec}</span>`;
    col4 = kzMaps[idx % kzMaps.length];
    col5 = `${Math.max(220, 282 - idx * 2)} u/s`;
    col6 = `${Math.max(1200, 15400 - idx * 620).toLocaleString()}`;
  } else if (activeTop15Tab === 'public') {
    col3 = `<span style="color:#ffd000;font-weight:800">${Math.max(1500, cfg.base - idx * cfg.step).toLocaleString()}</span>`;
    col4 = Math.max(400, 6400 - idx * 290).toLocaleString();
    col5 = kd;
    col6 = `${Math.max(18, 320 - idx * 14)} цаг`;
  } else if (activeTop15Tab === 'knife') {
    col3 = `<span style="color:#ef4444;font-weight:800">🗡️ ${Math.max(18, cfg.base - idx * cfg.step)}</span>`;
    col4 = `${Math.max(25, 74 - idx)}%`;
    col5 = idx < 5 ? '+20 HP' : (idx < 15 ? '+10 HP' : '+5 HP');
    col6 = elo.toLocaleString();
  } else if (activeTop15Tab === 'zeus') {
    col3 = `<span style="color:#38bdf8;font-weight:800">⚡ ${Math.max(12, cfg.base - idx * cfg.step)}</span>`;
    col4 = `${Math.max(30, 88 - idx * 2)}%`;
    col5 = `${Math.max(2, 9 - Math.floor(idx / 2))}x`;
    col6 = elo.toLocaleString();
  } else {
    col3 = `<span style="color:#ffd000;font-weight:800">${Math.max(180, cfg.base - idx * cfg.step).toLocaleString()}</span>`;
    col4 = `${hs}%`;
    col5 = kd;
    col6 = elo.toLocaleString();
  }

  const safeNameHtml = escLbText(pName);
  const safeNameJs = pName.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const cardBtnCls = rankNum <= 3 ? 'is-gold' : (rankNum <= 15 ? 'is-silver' : (rankNum <= 50 ? 'is-bronze' : 'is-std'));
  const cardBtnLbl = rankNum <= 3 ? '🥇 Алтан' : (rankNum <= 15 ? '🥈 Мөнгөн' : (rankNum <= 50 ? '🥉 Хүрэл' : '🃏 Карт'));

  return `
    <tr class="${activeTop15Search ? 'lb-row-matched' : ''}" onclick="if(typeof openPlayerProfile==='function')openPlayerProfile('${safeNameJs}')" style="cursor:pointer">
      <td class="lb-rank">${medal}</td>
      <td>
        <div class="lb-player">
          <div class="lb-avatar" style="background:${avatarColor}">${safeNameHtml.slice(0, 2).toUpperCase()}</div>
          <span class="lb-name">${safeNameHtml}</span>
        </div>
      </td>
      <td>${rankBadgeHtml}</td>
      <td>${col3}</td>
      <td>${col4}</td>
      <td>${col5}</td>
      <td>${col6}</td>
      <td>
        <button type="button" class="lb-card-pill ${cardBtnCls}" onclick="event.stopPropagation();if(typeof openHoloCardModal==='function')openHoloCardModal('${safeNameJs}', ${rankNum})">${cardBtnLbl}</button>
      </td>
    </tr>
  `;
}

function renderTop15Leaderboard() {
  const headRow = document.getElementById('lbHeadRow');
  const tbody = document.getElementById('lbBody');
  const statusEl = document.getElementById('lbSearchStatus');
  const cfg = TOP15_CONFIG[activeTop15Tab];
  if (!tbody || !cfg) return;

  if (headRow) {
    headRow.innerHTML = [...cfg.cols.slice(0, 2), '🇲🇳 Цол', ...cfg.cols.slice(2), '🃏 Карт'].map(c => `<th>${c}</th>`).join('');
  }

  const kzMaps = ['kz_neon_bhop', 'kz_quantum', 'kz_colors_v2', 'bhop_mongol', 'kz_synergy'];
  const offset = Object.keys(TOP15_CONFIG).indexOf(activeTop15Tab);
  const q = activeTop15Search.toLowerCase();

  const top15Entries = Array.from({ length: 15 }, (_, i) => ({
    name: TOP15_PLAYERS[(i + offset * 2) % TOP15_PLAYERS.length],
    idx: i,
    isExtended: false
  }));

  if (!q) {
    if (statusEl) {
      statusEl.style.display = 'none';
      statusEl.innerHTML = '';
    }
    let html = top15Entries.map(entry => {
      const cutoffDivider = entry.idx === 10
        ? `<tr class="lb-cutoff-row"><td colspan="8">▲ TOP 1–10: 👑 ИХ ХААН ЦОЛНЫ БҮС · ▼ #11 БОЛОН ТҮҮНЭЭС ДООШ: ⚔️ ХААН</td></tr>`
        : '';
      return cutoffDivider + buildTop15RowHtml(entry.name, entry.idx, false, cfg, offset, kzMaps);
    }).join('');

    if (showTop50Expanded) {
      html += `<tr class="lb-cutoff-row"><td colspan="8">▼ #16 – #50: 🥉 ХҮРЭЛ КАРТЫН БҮС (5,000 KHAAD COIN БЭЛЭГ)</td></tr>`;
      html += EXTENDED_RANKED_PLAYERS.map((name, i) => {
        const rotatedName = EXTENDED_RANKED_PLAYERS[(i + offset) % EXTENDED_RANKED_PLAYERS.length];
        return buildTop15RowHtml(rotatedName, 15 + i, true, cfg, offset, kzMaps);
      }).join('');
    }
    tbody.innerHTML = html;
    return;
  }

  // Search both Top 15 (#1-#15) and extended ranked server players (#16+)
  const top15Matches = top15Entries.filter(e => e.name.toLowerCase().includes(q));

  const extNames = [...EXTENDED_RANKED_PLAYERS];
  if (window.steamUser && window.steamUser.name) {
    const myName = window.steamUser.name;
    const inTop15 = top15Entries.some(e => e.name.toLowerCase() === myName.toLowerCase());
    const inExt = extNames.some(n => n.toLowerCase() === myName.toLowerCase());
    if (!inTop15 && !inExt) extNames.unshift(myName);
  }

  const extEntries = extNames
    .map((name, i) => ({ name, idx: 15 + ((i + offset) % extNames.length), isExtended: true }))
    .filter(e => e.name.toLowerCase().includes(q));

  const totalMatches = top15Matches.length + extEntries.length;

  if (statusEl) {
    statusEl.style.display = 'flex';
    statusEl.innerHTML = totalMatches > 0
      ? `<span>🔍 <strong>"${escLbText(activeTop15Search)}"</strong> — Нийт <strong>${totalMatches}</strong> тоглогч олдлоо</span>`
      : `<span>❌ <strong>"${escLbText(activeTop15Search)}"</strong> нэртэй тоглогч олдсонгүй</span>`;
  }

  if (totalMatches === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="lb-search-empty">
          <div style="font-size:1.5rem;margin-bottom:6px">🔎</div>
          <div style="font-weight:700;color:#fff;margin-bottom:4px">"${escLbText(activeTop15Search)}" нэртэй тоглогч TOP 15 болон серверийн чансаанд олдсонгүй.</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:12px">Нэрээ зөв бичсэн эсэхээ шалгаад дахин хайна уу.</div>
          <button type="button" class="cw-btn-outline" onclick="clearTop15Search()">↺ Бүх TOP 15-ийг харах</button>
        </td>
      </tr>
    `;
    return;
  }

  let html = top15Matches.map(e => buildTop15RowHtml(e.name, e.idx, false, cfg, offset, kzMaps)).join('');
  if (extEntries.length > 0) {
    html += `<tr class="lb-cutoff-row"><td colspan="8">▼ TOP 15-ААС ГАДНА (#16–#50 ХҮРЭЛ КАРТ · СЕРВЕРИЙН НИЙТ ЧАНСАА)</td></tr>`;
    html += extEntries.map(e => buildTop15RowHtml(e.name, e.idx, true, cfg, offset, kzMaps)).join('');
  }
  tbody.innerHTML = html;
}
window.renderLeaderboard = renderTop15Leaderboard;


// ===================== 8. OFFICIAL DISCORD AUTH =====================
let linkedDiscordUser = null;

function openDiscordModal() {
  const m = document.getElementById('discordModal');
  if (m) m.classList.add('open');
}
function closeDiscordModal() {
  const m = document.getElementById('discordModal');
  if (m) m.classList.remove('open');
}
function redirectToRealDiscordOAuth() {
  const redirectUri = encodeURIComponent(window.location.href.split('#')[0]);
  const url = `https://discord.com/oauth2/authorize?client_id=123456789012345678&response_type=code&redirect_uri=${redirectUri}&scope=identify%20guilds.join`;
  showToast('info', '💬', 'Discord OAuth2', 'Discord албан ёсны нэвтрэх хуудас руу шилжиж байна...', 3000);
  window.open(url, '_blank', 'noopener');
}
function confirmDiscordLink() {
  const input = document.getElementById('discordUserInput');
  const username = (input ? input.value.trim() : '') || 'MongolZ_Pro#0001';
  linkedDiscordUser = { username };
  try { localStorage.setItem('mz_discord_user', JSON.stringify(linkedDiscordUser)); } catch (e) {}
  renderDiscordNav();
  closeDiscordModal();
  showToast('success', '💬', 'Discord Холбогдлоо!', `${username} амжилттай нэвтэрлээ.`, 3200);
}
function renderDiscordNav() {
  const area = document.getElementById('discordNavArea');
  if (!area) return;
  if (linkedDiscordUser) {
    area.innerHTML = `
      <button class="btn-discord-nav linked" onclick="openDiscordModal()" title="Discord холбогдсон">
        <span>💬 ${linkedDiscordUser.username.split('#')[0]}</span>
      </button>
    `;
  }
}


// ===================== 9. DEDICATED COMMUNITY PAGE =====================
const DEFAULT_COMMUNITY_POSTS = [
  {
    id: 1,
    author: 'bLitz',
    tag: '[★OVERLORD★]',
    tagColor: '#d946ef',
    cat: 'guide',
    catLabel: '📚 Зөвлөмж & Smoke',
    time: '2 цагийн өмнө',
    title: 'de_mirage Window + Jungle Instant Smoke (CS2 Sub-tick)',
    body: 'T-Spawn-аас 1-р болон 2-р байрлалаас Jump-Throw хийхэд яг Window хаагдах шинэ CS2 lineup. 5v5 сервер дээрээ туршаад үзээрэй манайхаан!',
    likes: 84,
    liked: false,
    comments: [
      { author: 'Senzu', text: 'Энэ smoke үнэхээр хурдан унадаг шүү, баярлалаа!' },
      { author: 'Zolboo_MN', text: 'Public #1 дээр туршиж үзлээ яг орж байна 🔥' }
    ]
  },
  {
    id: 2,
    author: 'Senzu',
    tag: '[ADMIN]',
    tagColor: '#ef4444',
    cat: 'config',
    catLabel: '⚙️ Config & Crosshair',
    time: '5 цагийн өмнө',
    title: 'Миний CS2 Pro Crosshair код & 1280x960 Stretched тохиргоо',
    body: 'Олон хүн асуусан болохоор энд хуваалцлаа -> Crosshair Code: CSGO-MZ26-BLITZ-PRO9-HEAD-SHOT | Sensitivity: 1.65 @ 400 DPI.',
    likes: 129,
    liked: false,
    comments: [
      { author: 'TemkaCS', text: 'Энэ crosshair-аар DM #2 дээр HS% шууд өслөө 🎯' }
    ]
  },
  {
    id: 3,
    author: '910',
    tag: '[VIP+]',
    tagColor: '#f0a800',
    cat: 'highlight',
    catLabel: '🎬 Highlights',
    time: 'Өчигдөр',
    title: '5v5 Server #12 дээр AWP 1v5 Clutch + Knife kill хийлээ!',
    body: '11-11 дээр B-site дээр ганцаараа үлдээд 4 хүнийг AWP-аар унагаад сүүлийн хүнийг хутгалж +20 HP аваад раунд авсан нь хамгийн гоё мөч байлаа 😂',
    likes: 96,
    liked: false,
    comments: [
      { author: 'Techno4K', text: 'GOTV дээр шууд үзсэн, галзуу clutch байсан 🔥' }
    ]
  },
  {
    id: 4,
    author: 'Anand_Aim',
    tag: '[VIP]',
    tagColor: '#22c55e',
    cat: 'discussion',
    catLabel: '💬 Санал бодол',
    time: '2 өдрийн өмнө',
    title: '50,000 KD Кейснээс Butterfly Fade унагасан хүн байна уу?',
    body: 'Сая 50k ELO хүрээд үнэгүй кейсээ задалсан чинь AK-47 Vulcan уналаа. Одоо 50k KD цуглуулж байгаад Elite Knife кейс задлах гэж байна, амжилт хүсээрэй!',
    likes: 53,
    liked: false,
    comments: []
  }
];

let communityPosts = [];
let activeCommFilter = 'all';

function loadCommunityPosts() {
  try {
    const saved = localStorage.getItem('mz_community_posts');
    communityPosts = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_COMMUNITY_POSTS));
  } catch (e) {
    communityPosts = JSON.parse(JSON.stringify(DEFAULT_COMMUNITY_POSTS));
  }
}

function saveCommunityPosts() {
  try { localStorage.setItem('mz_community_posts', JSON.stringify(communityPosts)); } catch (e) {}
}

function openNewPostForm(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const el = document.getElementById('commComposer');
  if (!el) return;
  el.classList.add('open');
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  document.getElementById('commPostTitle')?.focus();
}

function closeNewPostForm(e) {
  if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
  const el = document.getElementById('commComposer');
  if (!el) return;
  el.classList.remove('open');
  el.style.display = 'none';
}

function toggleNewPostForm(e) {
  openNewPostForm(e);
}

function filterCommunityPosts(cat, btn) {
  activeCommFilter = cat;
  document.querySelectorAll('.comm-filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderCommunityFeed();
}

function onCommMediaFileSelected(input) {
  const lbl = document.getElementById('commMediaFileName');
  if (!lbl) return;
  if (input && input.files && input.files[0]) {
    lbl.style.display = 'block';
    lbl.textContent = `✅ Сонгосон файл: ${input.files[0].name}`;
  } else {
    lbl.style.display = 'none';
    lbl.textContent = '';
  }
}

function renderCommunityMediaHtml(p) {
  if (p.mediaImage) {
    return `<div class="comm-media-wrap"><img src="${p.mediaImage}" alt="${p.title}" class="comm-post-img" loading="lazy" /></div>`;
  }
  const url = (p.videoUrl || '').trim();
  if (!url) return '';

  // YouTube / Shorts / youtu.be embed
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return `
      <div class="comm-media-wrap">
        <div class="comm-video-ratio">
          <iframe class="comm-video-iframe" src="https://www.youtube.com/embed/${ytMatch[1]}" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
        </div>
      </div>`;
  }

  // Direct MP4/WebM or blob video
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url) || url.startsWith('blob:')) {
    return `
      <div class="comm-media-wrap">
        <video class="comm-video-player" src="${url}" controls playsinline preload="metadata"></video>
      </div>`;
  }

  // Direct Image URL
  if (/\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(url)) {
    return `<div class="comm-media-wrap"><img src="${url}" alt="${p.title}" class="comm-post-img" loading="lazy" /></div>`;
  }

  // External clip link (TikTok, Medal, Twitch, etc.)
  return `
    <div class="comm-media-wrap">
      <a href="${url}" target="_blank" rel="noopener" class="comm-ext-video-link">🎬 Видео / Клип нээж үзэх ↗</a>
    </div>`;
}

function publishCommunityPost() {
  const titleEl = document.getElementById('commPostTitle');
  const bodyEl = document.getElementById('commPostBody');
  const catEl = document.getElementById('commPostCat');
  const videoEl = document.getElementById('commPostVideoUrl');
  const fileEl = document.getElementById('commPostMediaFile');
  const title = titleEl ? titleEl.value.trim() : '';
  const body = bodyEl ? bodyEl.value.trim() : '';
  if (!title || !body) {
    showToast('warning', '✍️', 'Мэдээлэл дутуу', 'Гарчиг болон агуулгаа бичнэ үү!', 2500);
    return;
  }
  const catLabels = {
    discussion: '💬 Санал бодол',
    guide: '📚 Зөвлөмж & Smoke',
    highlight: '🎬 Highlights',
    config: '⚙️ Config & Crosshair'
  };
  const cat = catEl ? catEl.value : 'discussion';
  const author = (typeof currentSteamUser !== 'undefined' && currentSteamUser)
    ? currentSteamUser.name
    : (linkedDiscordUser ? linkedDiscordUser.username.split('#')[0] : 'MongolZ_Player');

  const finalizePost = (videoUrl, mediaImage) => {
    communityPosts.unshift({
      id: Date.now(),
      author,
      tag: hasVipOrAbove() ? `[${(activeRankId || 'VIP').toUpperCase()}]` : '[ТОГЛОГЧ]',
      tagColor: hasVipOrAbove() ? '#f0a800' : '#94a3b8',
      cat,
      catLabel: catLabels[cat] || '💬 Санал бодол',
      time: 'Дөнгөж сая',
      title,
      body,
      videoUrl: videoUrl || '',
      mediaImage: mediaImage || '',
      likes: 1,
      liked: true,
      comments: []
    });

    saveCommunityPosts();
    if (titleEl) titleEl.value = '';
    if (bodyEl) bodyEl.value = '';
    if (videoEl) videoEl.value = '';
    if (fileEl) fileEl.value = '';
    onCommMediaFileSelected(null);
    toggleNewPostForm();
    renderCommunityFeed();
    showToast('success', '🚀', 'Пост нийтлэгдлээ!', 'Таны нийтлэл Community хэсэгт амжилттай орлоо.', 3000);
  };

  const urlVal = videoEl ? videoEl.value.trim() : '';
  const file = fileEl && fileEl.files && fileEl.files[0] ? fileEl.files[0] : null;
  if (file) {
    if (file.type.startsWith('video/')) {
      finalizePost(URL.createObjectURL(file), '');
    } else {
      const reader = new FileReader();
      reader.onload = (ev) => finalizePost(urlVal, ev.target.result);
      reader.readAsDataURL(file);
    }
  } else {
    finalizePost(urlVal, '');
  }
}

function togglePostLike(postId) {
  const post = communityPosts.find(p => p.id === postId);
  if (!post) return;
  post.liked = !post.liked;
  post.likes += post.liked ? 1 : -1;
  saveCommunityPosts();
  renderCommunityFeed();
}

function addPostComment(postId, event) {
  event.preventDefault();
  const input = document.getElementById(`commInput-${postId}`);
  const text = input ? input.value.trim() : '';
  if (!text) return;
  const post = communityPosts.find(p => p.id === postId);
  if (!post) return;
  const author = (typeof currentSteamUser !== 'undefined' && currentSteamUser)
    ? currentSteamUser.name
    : (linkedDiscordUser ? linkedDiscordUser.username.split('#')[0] : 'Зочин');
  post.comments.push({ author, text });
  saveCommunityPosts();
  renderCommunityFeed();
}

function renderCommunityFeed() {
  const feed = document.getElementById('communityFeed');
  if (!feed) return;
  const list = activeCommFilter === 'all'
    ? communityPosts
    : communityPosts.filter(p => p.cat === activeCommFilter);

  if (list.length === 0) {
    feed.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-muted)">Энэ ангилалд одоогоор пост алга. Эхний постыг та оруулаарай!</div>`;
    return;
  }

  feed.innerHTML = list.map(p => `
    <article class="comm-card">
      <div class="comm-card-top">
        <div class="comm-author-row">
          <span class="comm-tag" style="color:${p.tagColor}">${p.tag}</span>
          <strong class="comm-author">${p.author}</strong>
          <span class="comm-time">· ${p.time}</span>
        </div>
        <span class="comm-cat-pill">${p.catLabel}</span>
      </div>
      <h3 class="comm-card-title">${p.title}</h3>
      <p class="comm-card-body">${p.body}</p>
      ${renderCommunityMediaHtml(p)}
      <div class="comm-card-actions">
        <button type="button" class="comm-like-btn ${p.liked ? 'liked' : ''}" onclick="togglePostLike(${p.id})">
          ${p.liked ? '❤️' : '🤍'} Like (${p.likes})
        </button>
        <span class="comm-comment-count">💬 ${p.comments.length} сэтгэгдэл</span>
      </div>
      <div class="comm-comments-box">
        ${p.comments.map(c => `
          <div class="comm-comment-item">
            <strong>${c.author}:</strong> <span>${c.text}</span>
          </div>
        `).join('')}
        <form class="comm-comment-form" onsubmit="addPostComment(${p.id}, event)">
          <input type="text" id="commInput-${p.id}" class="steam-input" placeholder="Сэтгэгдэл бичих..." maxlength="200" />
          <button type="submit" class="comm-send-btn">Илгээх</button>
        </form>
      </div>
    </article>
  `).join('');
}


// ===================== 10. DIRECT CALL ADMIN IN LIVE CHAT =====================
window.switchChatTab = function(tab, btn) {
  document.querySelectorAll('.lc-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const map = { chat: 'lcFeedChat', admin: 'lcFeedAdmin', drops: 'lcFeedDrops' };
  document.querySelectorAll('.lc-feed').forEach(f => f.classList.remove('active'));
  const target = document.getElementById(map[tab] || 'lcFeedChat');
  if (target) target.classList.add('active');
};

function submitCallAdmin() {
  const srv = document.getElementById('adminCallServer')?.value || 'Public #1';
  const reason = document.getElementById('adminCallReason')?.value || 'Cheater';
  const note = document.getElementById('adminCallNote')?.value.trim() || 'Яаралтай шалгаж өгнө үү!';

  if (typeof appendChatMessage === 'function') {
    appendChatMessage('[🚨 АДМИН ДУУДЛАГА]', '#ef4444', 'SYSTEM', `${srv} · ${reason} — "${note}"`);
  }
  const noteEl = document.getElementById('adminCallNote');
  if (noteEl) noteEl.value = '';

  showToast('success', '🚨', 'Админ дуудлага илгээгдлээ!', `${srv} руу онлайн Админ руу яаралтай мэдэгдэл очлоо.`, 4000);

  // Switch back to chat tab so user sees the alert & admin reply
  const chatTabBtn = document.querySelector('.lc-tab');
  window.switchChatTab('chat', chatTabBtn);

  setTimeout(() => {
    if (typeof appendChatMessage === 'function') {
      appendChatMessage('[ADMIN]', '#ef4444', 'Senzu', `Хүлээж авлаа! ${srv} руу Spec хийж шалгаж эхэллээ 🛡️`);
    }
  }, 2200);
}


// ===================== BOOTSTRAP UPGRADE ON DOM READY =====================
window.addEventListener('DOMContentLoaded', () => {
  // Set generous starter balance for easy testing if still at default 2500
  if (typeof mzBalance !== 'undefined' && mzBalance <= 2500) {
    mzBalance = 25000;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  // Restore saved Discord user
  try {
    const savedDisc = localStorage.getItem('mz_discord_user');
    if (savedDisc) {
      linkedDiscordUser = JSON.parse(savedDisc);
      renderDiscordNav();
    }
  } catch (e) {}

  // Init weather particles & apply summer theme + fetch live Ulaanbaatar weather
  initUBWeatherParticles();
  applySkyTheme(ubActiveWeather);
  fetchUlaanbaatarWeather();
  window.addEventListener('resize', initUBWeatherParticles);

  // Init Community Servers (2 Public 24-slot, 2 DM, 1 KZ) + Map Backgrounds on 5v5
  renderCommunityServers();
  if (typeof renderMatches === 'function') renderMatches();

  // Init Player Models & VIP Color Customizer
  initPlayerModelsInSkinChanger();
  updateVipColorLockUI();

  // Init Exact 3 Cases
  upgradeCasesToExactThree();

  // Init Exact 5 Ranks Shop
  renderExactRanksShop();

  // Init Full Top 15 Leaderboard
  renderTop15Leaderboard();

  // Init Community Page
  loadCommunityPosts();
  renderCommunityFeed();

  // Init Multi-Page Router from URL hash + listen to hashchange
  const initialHash = (window.location.hash || '#home').replace('#', '');
  navigatePage(initialHash);
  window.addEventListener('hashchange', () => {
    const h = (window.location.hash || '#home').replace('#', '');
    if (h && h !== currentPageId) navigatePage(h);
  });
});


// ===================== 11. REAL CS2 HD PNG SKINS API + 63+ OFFICIAL AGENTS + 3D INSPECT VIEWER =====================

const CS2_WEAPON_DEFINDEX = {
  deagle: 1, dualies: 2, fiveseven: 3, glock: 4, ak47: 7, aug: 8, awp: 9, famas: 10,
  g3sg1: 11, galil: 13, m249: 14, m4a4: 16, mac10: 17, p90: 19, mp5sd: 23, ump45: 24,
  xm1014: 25, bizon: 26, mag7: 27, negev: 28, sawedoff: 29, tec9: 30, p2000: 32,
  mp7: 33, mp9: 34, nova: 35, p250: 36, scar20: 38, sg553: 39, ssg08: 40,
  m4a1s: 60, usps: 61, cz75: 63, r8: 64,
  bayonet: 500, classic: 503, flip: 505, gut: 506, karambit: 507, m9knife: 508,
  huntsman: 509, falchion: 512, bowie: 514, butterfly: 515, shadow: 516, paracord: 517,
  survival: 518, ursus: 519, nomad: 521, stiletto: 522, talon: 523, skeleton: 525, kukri: 526,
  bloodhound: 5027, sport: 5030, driver: 5031, hand: 5032, moto: 5033, specialist: 5034,
  hydra: 5035, brokenfang: 4725
};

// Normalized CS2 API weapon name -> our local weapon ID
const API_WEAPON_NAME_TO_ID = {
  ak47: 'ak47', m4a4: 'm4a4', m4a1s: 'm4a1s', awp: 'awp', galilar: 'galil', famas: 'famas',
  sg553: 'sg553', aug: 'aug', ssg08: 'ssg08', scar20: 'scar20', g3sg1: 'g3sg1',
  deserteagle: 'deagle', usps: 'usps', glock18: 'glock', p2000: 'p2000', p250: 'p250',
  fiveseven: 'fiveseven', tec9: 'tec9', cz75auto: 'cz75', dualberettas: 'dualies', r8revolver: 'r8',
  mp9: 'mp9', mac10: 'mac10', mp7: 'mp7', mp5sd: 'mp5sd', ump45: 'ump45', p90: 'p90', ppbizon: 'bizon',
  xm1014: 'xm1014', nova: 'nova', mag7: 'mag7', sawedoff: 'sawedoff', m249: 'm249', negev: 'negev',
  karambit: 'karambit', butterflyknife: 'butterfly', m9bayonet: 'm9knife', bayonet: 'bayonet',
  skeletonknife: 'skeleton', talonknife: 'talon', stilettoknife: 'stiletto', flipknife: 'flip',
  ursusknife: 'ursus', huntsmanknife: 'huntsman', bowieknife: 'bowie', falchionknife: 'falchion',
  shadowdaggers: 'shadow', kukriknife: 'kukri', nomadknife: 'nomad', paracordknife: 'paracord',
  survivalknife: 'survival', classicknife: 'classic', gutknife: 'gut',
  sportgloves: 'sport', specialistgloves: 'specialist', drivergloves: 'driver', motogloves: 'moto',
  handwraps: 'hand', hydragloves: 'hydra', bloodhoundgloves: 'bloodhound', brokenfanggloves: 'brokenfang'
};

const RARITY_SORT_RANK = {
  contraband: 0, covert: 1, classified: 2, restricted: 3, mil: 4, industrial: 5, consumer: 6
};

const RARITY_COLORS = {
  contraband: ['#f59e0b', '#451a03'],
  covert: ['#eb4b4b', '#3b0a0a'],
  classified: ['#d32ce6', '#2e1065'],
  restricted: ['#8847ff', '#1e1b4b'],
  mil: ['#4b69ff', '#0f172a'],
  industrial: ['#5e98d9', '#0f172a'],
  consumer: ['#94a3b8', '#0f172a']
};

function mapApiRarity(apiRarity) {
  const r = (apiRarity?.name || '').toLowerCase();
  if (r.includes('contraband')) return 'contraband';
  if (r.includes('covert') || r.includes('extraordinary') || r.includes('master')) return 'covert';
  if (r.includes('classified') || r.includes('superior')) return 'classified';
  if (r.includes('restricted') || r.includes('exceptional')) return 'restricted';
  if (r.includes('mil-spec') || r.includes('distinguished')) return 'mil';
  if (r.includes('industrial')) return 'industrial';
  return 'consumer';
}

// Cache: normalized "weaponName|skinName" -> { image, paintId }
const realCs2SkinLookup = new Map();
const realCs2WeaponFallbackImg = new Map();
const apiRealSkinsLoaded = new Set();
let currentExportTab = 'chat';

function normalizeSkinKey(wepName, skinName) {
  const w = (wepName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const s = (skinName || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
  return `${w}|${s}`;
}

function getRealSkinData(weaponName, skinObj) {
  if (!skinObj) return null;
  if (skinObj.image) return { image: skinObj.image, paintId: skinObj.paintId || 0 };

  const key = normalizeSkinKey(weaponName, skinObj.name);
  if (realCs2SkinLookup.has(key)) return realCs2SkinLookup.get(key);

  const wClean = (weaponName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const sClean = (skinObj.name || '').toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9]/g, '');
  for (const [k, v] of realCs2SkinLookup.entries()) {
    if (k.startsWith(wClean + '|') && (k.includes(sClean) || sClean.includes(k.split('|')[1]))) {
      return v;
    }
  }
  return null;
}

// Override getSkinsForWeapon so weapons loaded from real CS2 API return 100% real skins (zero missing images!)
const _origGetSkinsForWeapon = window.getSkinsForWeapon;
window.getSkinsForWeapon = function(wid) {
  if (apiRealSkinsLoaded.has(wid) && Array.isArray(SKINS_DB[wid]) && SKINS_DB[wid].length > 0) {
    return SKINS_DB[wid];
  }
  if (typeof _origGetSkinsForWeapon === 'function') return _origGetSkinsForWeapon(wid);
  return SKINS_DB[wid] || [];
};

async function loadRealCS2SkinImagesFromAPI() {
  const statusEl = document.getElementById('realSkinApiStatus');
  try {
    const [skinsRes, agentsRes] = await Promise.all([
      fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/skins.json'),
      fetch('https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/api/en/agents.json')
    ]);

    let totalSkinsCount = 0;
    let totalAgentsCount = 0;

    // 1. Populate ALL 61 weapons with ALL official CS2 skins + real HD PNG images
    if (skinsRes.ok) {
      const allSkins = await skinsRes.json();
      const groupedByWid = {};

      for (const item of allSkins) {
        if (!item.image || !item.weapon || !item.pattern) continue;
        const wName = item.weapon.name;
        const pName = item.pattern.name;
        const wClean = wName.toLowerCase().replace(/[^a-z0-9]/g, '');
        const key = normalizeSkinKey(wName, pName);
        const paintId = parseInt(item.paint_index, 10) || 0;
        const entry = { image: item.image, paintId };

        if (!realCs2SkinLookup.has(key)) {
          realCs2SkinLookup.set(key, entry);
          totalSkinsCount++;
        }
        if (!realCs2WeaponFallbackImg.has(wClean)) {
          realCs2WeaponFallbackImg.set(wClean, item.image);
        }

        const wid = API_WEAPON_NAME_TO_ID[wClean];
        if (wid) {
          if (!groupedByWid[wid]) groupedByWid[wid] = [];
          if (!groupedByWid[wid].some(x => x.name.toLowerCase() === pName.toLowerCase())) {
            const rarity = mapApiRarity(item.rarity);
            const [c1, c2] = RARITY_COLORS[rarity] || ['#f0a800', '#0f172a'];
            groupedByWid[wid].push({
              name: pName,
              rarity,
              emoji: '🖼️',
              image: item.image,
              paintId,
              color1: c1,
              color2: c2,
              float: typeof item.min_float === 'number' ? Math.max(0.005, item.min_float + 0.01) : 0.015,
              wear: 'Factory New'
            });
          }
        }
      }

      // Preserve user's custom uploaded skins at the top of each weapon
      let customSaved = {};
      try { customSaved = JSON.parse(localStorage.getItem('mz_custom_skins') || '{}'); } catch (e) {}

      for (const [wid, list] of Object.entries(groupedByWid)) {
        list.sort((a, b) => (RARITY_SORT_RANK[a.rarity] ?? 9) - (RARITY_SORT_RANK[b.rarity] ?? 9));
        const customList = Array.isArray(customSaved[wid]) ? customSaved[wid] : [];
        SKINS_DB[wid] = [...customList, ...list];
        apiRealSkinsLoaded.add(wid);
      }
    }

    // 2. Populate ALL 63+ Official CS2 Player Models (Agents) with real HD PNG renders
    if (agentsRes.ok && typeof WEAPONS !== 'undefined') {
      const allAgents = await agentsRes.json();
      const apiAgents = [];

      allAgents.sort((a, b) => {
        const ra = RARITY_SORT_RANK[mapApiRarity(a.rarity)] ?? 9;
        const rb = RARITY_SORT_RANK[mapApiRarity(b.rarity)] ?? 9;
        return ra - rb;
      });

      for (const ag of allAgents) {
        if (!ag.image || !ag.name) continue;
        const isCT = (ag.team?.name || '').toLowerCase().includes('counter');
        const aid = 'agent_' + String(ag.id || ag.name).toLowerCase().replace(/[^a-z0-9]/g, '_');
        const rarity = mapApiRarity(ag.rarity);
        const [c1, c2] = RARITY_COLORS[rarity] || ['#3b82f6', '#0f172a'];
        const factionTag = isCT ? 'CT' : 'T';

        apiAgents.push({
          id: aid,
          name: `${ag.name} (${factionTag})`,
          emoji: isCT ? '🛡️' : '💀',
          svgKey: 'Agent',
          image: ag.image,
          isAgent: true,
          team: factionTag
        });

        SKINS_DB[aid] = [
          {
            name: 'Official CS2 Model',
            rarity,
            emoji: isCT ? '🛡️' : '💀',
            image: ag.image,
            color1: c1,
            color2: c2,
            float: 0.005,
            wear: 'Factory New',
            filterCss: ''
          },
          {
            name: 'Mongol KhaaD Gold Showcase',
            rarity: 'covert',
            emoji: '👑',
            image: ag.image,
            color1: '#f0a800',
            color2: '#451a03',
            float: 0.002,
            wear: 'Factory New',
            filterCss: 'sepia(0.28) saturate(1.45) brightness(1.08)'
          },
          {
            name: 'Stealth Night Ops',
            rarity: 'classified',
            emoji: '🕶️',
            image: ag.image,
            color1: '#64748b',
            color2: '#020617',
            float: 0.012,
            wear: 'Factory New',
            filterCss: 'contrast(1.18) saturate(0.72) brightness(0.92)'
          }
        ];
        apiRealSkinsLoaded.add(aid);
        totalAgentsCount++;
      }

      if (apiAgents.length > 0) {
        // Keep 4 exclusive Mongol KhaaD VIP/Admin/Overlord models at the end
        const exclusives = (WEAPONS.agents || []).filter(a => a.id.includes('vip') || a.id.includes('admin') || a.id.includes('overlord'));
        WEAPONS.agents = [...apiAgents, ...exclusives];
        const tabBtn = document.getElementById('scAgentsTabBtn');
        if (tabBtn) tabBtn.textContent = `🧍 Player Models (${WEAPONS.agents.length})`;
      }
    }

    if (statusEl) {
      statusEl.textContent = `🖼️ ${totalSkinsCount.toLocaleString()}+ CS2 HD Скин · 🧍 ${totalAgentsCount} Жинхэнэ Player Model · 🧊 3D Inspect`;
    }

    if (typeof renderWeaponList === 'function') renderWeaponList();
    if (typeof renderSkinsGrid === 'function') renderSkinsGrid();
    if (typeof updatePreview === 'function') updatePreview();
    if (typeof renderEquippedStrip === 'function') renderEquippedStrip();
  } catch (e) {
    if (statusEl) {
      statusEl.textContent = '🎨 Offline SVG горим (Өөрөө PNG зураг нэмэх боломжтой)';
    }
  }
}

// Load saved custom user skins from localStorage
function loadCustomSavedSkins() {
  try {
    const saved = JSON.parse(localStorage.getItem('mz_custom_skins') || '{}');
    for (const [wid, list] of Object.entries(saved)) {
      if (!SKINS_DB[wid]) SKINS_DB[wid] = [];
      for (const sk of list) {
        if (!SKINS_DB[wid].some(x => x.name === sk.name)) {
          SKINS_DB[wid].unshift(sk);
        }
      }
    }
  } catch (e) {}
}

// Wrap renderWeaponList so agents display crisp HD mini avatars
const _origRenderWeaponList = window.renderWeaponList;
window.renderWeaponList = function() {
  if (typeof _origRenderWeaponList === 'function') _origRenderWeaponList();
  const list = document.getElementById('weaponList');
  if (!list || typeof WEAPONS === 'undefined') return;
  const items = list.querySelectorAll('.sc-weapon-item');
  let weapons = WEAPONS[sc_weaponCat] || WEAPONS.rifles;
  if (typeof sc_weaponSearch !== 'undefined' && sc_weaponSearch) {
    const q = sc_weaponSearch.toLowerCase();
    weapons = getAllWeaponsFlat().filter(w => w.name.toLowerCase().includes(q) || w.id.toLowerCase().includes(q));
  }
  items.forEach((el, idx) => {
    const w = weapons[idx];
    if (w && w.image) {
      const emojiSpan = el.querySelector('.sc-wep-emoji');
      if (emojiSpan) {
        emojiSpan.innerHTML = `<img src="${w.image}" alt="${w.name}" class="sc-wep-mini-img" loading="lazy" />`;
      }
    }
  });
};

// Wrap updatePreview, renderSkinsGrid, renderEquippedStrip to display real HD PNGs for BOTH weapons AND agents
const _origUpdatePreview = window.updatePreview;
window.updatePreview = function() {
  if (typeof _origUpdatePreview === 'function') _origUpdatePreview();
  if (typeof sc_weaponData === 'undefined') return;

  const filteredSkins = typeof getFilteredSkinsForCurrentWeapon === 'function' ? getFilteredSkinsForCurrentWeapon() : [];
  const allSkins = typeof getSkinsForWeapon === 'function' ? getSkinsForWeapon(sc_weaponId) : [];
  const skin = filteredSkins[sc_skinIdx] || allSkins[0];
  if (!skin) return;

  const isAgent = !!sc_weaponData.isAgent || sc_weaponCat === 'agents';
  const realData = getRealSkinData(sc_weaponData.name, skin) || (sc_weaponData.image ? { image: sc_weaponData.image, paintId: 0 } : null);
  const svgContainer = document.getElementById('weaponSvg');
  if (svgContainer && realData && realData.image) {
    const extraFilter = skin.filterCss ? `style="filter: drop-shadow(0 18px 28px rgba(0,0,0,0.85)) ${skin.filterCss}"` : '';
    svgContainer.innerHTML = `<img src="${realData.image}" alt="${sc_weaponData.name} | ${skin.name}" class="sc-real-skin-img ${isAgent ? 'is-agent-img' : ''}" ${extraFilter} draggable="false" />`;
  }
  apply3DSkinTransform();
};

const _origRenderSkinsGrid = window.renderSkinsGrid;
window.renderSkinsGrid = function() {
  if (typeof _origRenderSkinsGrid === 'function') _origRenderSkinsGrid();
  if (typeof sc_weaponData === 'undefined') return;

  const grid = document.getElementById('skinsGrid');
  if (!grid) return;
  const isAgent = !!sc_weaponData.isAgent || sc_weaponCat === 'agents';
  const skins = typeof getFilteredSkinsForCurrentWeapon === 'function' ? getFilteredSkinsForCurrentWeapon() : [];
  const cards = grid.querySelectorAll('.skin-card');
  cards.forEach((card, idx) => {
    const sk = skins[idx];
    if (!sk) return;
    const realData = getRealSkinData(sc_weaponData.name, sk) || (sc_weaponData.image ? { image: sc_weaponData.image } : null);
    const emojiEl = card.querySelector('.skin-card-emoji');
    if (emojiEl && realData && realData.image) {
      const styleAttr = sk.filterCss ? `style="filter:${sk.filterCss}"` : '';
      emojiEl.innerHTML = `<img src="${realData.image}" alt="${sk.name}" class="skin-card-thumb ${isAgent ? 'is-agent-thumb' : ''}" ${styleAttr} loading="lazy" />`;
    }
  });
};

const _origRenderEquippedStrip = window.renderEquippedStrip;
window.renderEquippedStrip = function() {
  if (typeof _origRenderEquippedStrip === 'function') _origRenderEquippedStrip();
  const list = document.getElementById('equippedList');
  if (!list || typeof sc_equipped === 'undefined') return;
  const equipped = Object.values(sc_equipped);
  const slots = list.querySelectorAll('.eq-slot');
  slots.forEach((slot, idx) => {
    const eq = equipped[idx];
    if (!eq) return;
    const realData = getRealSkinData(eq.weaponName, eq);
    const emojiEl = slot.querySelector('.eq-slot-emoji');
    if (emojiEl && realData && realData.image) {
      emojiEl.innerHTML = `<img src="${realData.image}" alt="${eq.name}" class="eq-slot-thumb" loading="lazy" />`;
    }
  });
};

// ===================== 11B. INTERACTIVE 3D CRISP ROTATE & INSPECT ENGINE =====================
const sc3dState = {
  rotX: -6,
  rotY: -14,
  zoom: 1.05,
  dragging: false,
  autoSpin: false,
  lastX: 0,
  lastY: 0,
  rafId: null
};

function apply3DSkinTransform() {
  const card = document.getElementById('sc3dCard');
  const sheen = document.getElementById('sc3dSheen');
  if (!card) return;

  card.style.transform = `scale(${sc3dState.zoom.toFixed(2)}) rotateX(${sc3dState.rotX.toFixed(1)}deg) rotateY(${sc3dState.rotY.toFixed(1)}deg)`;

  if (sheen) {
    const angle = 115 + (sc3dState.rotY % 360) * 0.7;
    const pos = 50 + Math.sin((sc3dState.rotY * Math.PI) / 180) * 35;
    sheen.style.background = `linear-gradient(${angle}deg, transparent ${Math.max(5, pos - 22)}%, rgba(255,255,255,0.22) ${pos}%, transparent ${Math.min(95, pos + 22)}%)`;
  }
}

function step3DAutoSpin() {
  if (!sc3dState.autoSpin) {
    sc3dState.rafId = null;
    return;
  }
  if (!sc3dState.dragging) {
    sc3dState.rotY = (sc3dState.rotY + 1.25) % 360;
    sc3dState.rotX = Math.sin((sc3dState.rotY * Math.PI) / 180) * 8;
    apply3DSkinTransform();
  }
  sc3dState.rafId = requestAnimationFrame(step3DAutoSpin);
}

function toggle3DAutoSpin() {
  sc3dState.autoSpin = !sc3dState.autoSpin;
  const btn = document.getElementById('sc3dSpinBtn');
  const stage = document.getElementById('previewWeapon');
  if (btn) btn.classList.toggle('active', sc3dState.autoSpin);
  if (stage) stage.classList.toggle('spinning', sc3dState.autoSpin);
  if (sc3dState.autoSpin && !sc3dState.rafId) {
    sc3dState.rafId = requestAnimationFrame(step3DAutoSpin);
  }
}

function zoom3DSkin(delta) {
  sc3dState.zoom = Math.max(0.75, Math.min(2.2, sc3dState.zoom + delta));
  apply3DSkinTransform();
}

function reset3DSkinView() {
  sc3dState.rotX = -6;
  sc3dState.rotY = -14;
  sc3dState.zoom = 1.05;
  if (sc3dState.autoSpin) toggle3DAutoSpin();
  apply3DSkinTransform();
}

// Enhance Inspect button to launch smooth 3D 360° showcase spin
window.inspectSkin = function() {
  if (!sc3dState.autoSpin) toggle3DAutoSpin();
  sc3dState.zoom = Math.max(sc3dState.zoom, 1.22);
  apply3DSkinTransform();
  if (typeof showToast === 'function' && typeof sc_weaponData !== 'undefined') {
    const skinName = document.getElementById('previewSkin')?.textContent || '';
    showToast('info', '🧊', `3D Inspect: ${sc_weaponData.name} | ${skinName}`, 'Хулганаар чирж 360° эргүүлэх эсвэл Scroll-оор томруулж харна уу!', 3000);
  }
};

function init3DSkinViewer() {
  const stage = document.getElementById('previewWeapon');
  const box = document.getElementById('previewBox');
  if (!stage) return;

  // Prevent background AK-47 gunshot sound when rotating skins in 3D
  if (box) {
    box.addEventListener('mousedown', (e) => e.stopPropagation());
  }

  stage.addEventListener('pointerdown', (e) => {
    sc3dState.dragging = true;
    sc3dState.lastX = e.clientX;
    sc3dState.lastY = e.clientY;
    stage.classList.add('dragging');
    stage.setPointerCapture?.(e.pointerId);
    e.stopPropagation();
  });

  stage.addEventListener('pointermove', (e) => {
    if (!sc3dState.dragging) return;
    const dx = e.clientX - sc3dState.lastX;
    const dy = e.clientY - sc3dState.lastY;
    sc3dState.lastX = e.clientX;
    sc3dState.lastY = e.clientY;

    sc3dState.rotY += dx * 0.65;
    sc3dState.rotX = Math.max(-55, Math.min(55, sc3dState.rotX - dy * 0.45));
    apply3DSkinTransform();
  });

  const endDrag = () => {
    sc3dState.dragging = false;
    stage.classList.remove('dragging');
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);

  stage.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.12 : -0.12;
    zoom3DSkin(delta);
  }, { passive: false });

  stage.addEventListener('dblclick', () => reset3DSkinView());

  apply3DSkinTransform();
}

// ---- CUSTOM SKIN / IMAGE UPLOAD MODAL ----
function openCustomSkinModal() {
  const modal = document.getElementById('customSkinModal');
  const wepLabel = document.getElementById('csModalWeaponName');
  if (wepLabel && typeof sc_weaponData !== 'undefined') {
    wepLabel.textContent = sc_weaponData.name;
  }
  if (modal) modal.classList.add('open');
}

function closeCustomSkinModal() {
  document.getElementById('customSkinModal')?.classList.remove('open');
}

function saveCustomSkinFromModal() {
  const name = (document.getElementById('csSkinNameInput')?.value || '').trim();
  const imgUrl = (document.getElementById('csSkinImgUrlInput')?.value || '').trim();
  const fileInput = document.getElementById('csSkinFileInput');
  const rarity = document.getElementById('csSkinRarityInput')?.value || 'covert';
  const paintId = parseInt(document.getElementById('csSkinPaintIdInput')?.value || '0', 10) || 0;

  if (!name) {
    showToast('info', '⚠️', 'Скиний нэрээ оруулна уу!', 'Жнь: MongolZ Gold', 2500);
    return;
  }

  const finalizeAdd = (finalImage) => {
    const newSkin = {
      name,
      rarity,
      emoji: '🖼️',
      image: finalImage,
      paintId,
      color1: '#f0a800',
      color2: '#1e1b4b',
      float: 0.0085,
      wear: 'Factory New'
    };

    if (!SKINS_DB[sc_weaponId]) SKINS_DB[sc_weaponId] = [];
    SKINS_DB[sc_weaponId].unshift(newSkin);

    try {
      const saved = JSON.parse(localStorage.getItem('mz_custom_skins') || '{}');
      if (!saved[sc_weaponId]) saved[sc_weaponId] = [];
      saved[sc_weaponId].unshift(newSkin);
      localStorage.setItem('mz_custom_skins', JSON.stringify(saved));
    } catch (e) {}

    sc_skinIdx = 0;
    sc_rarityFilter = 'all';
    closeCustomSkinModal();
    renderSkinsGrid();
    updatePreview();
    equipSkin();

    document.getElementById('csSkinNameInput').value = '';
    document.getElementById('csSkinImgUrlInput').value = '';
    if (fileInput) fileInput.value = '';
    showToast('gold', '🖼️', `Шинэ скин нэмэгдлээ: ${sc_weaponData.name} | ${name}`, 'Skin Changer дээр зүүгдлээ!', 3500);
  };

  if (fileInput && fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (ev) => finalizeAdd(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalizeAdd(imgUrl);
  }
}

// ---- CS2 SERVER WEAPONPAINTS EXPORT MODAL ----
function openServerSkinExportModal() {
  const modal = document.getElementById('serverSkinExportModal');
  if (modal) modal.classList.add('open');
  switchExportTab('chat');
}

function closeServerSkinExportModal() {
  document.getElementById('serverSkinExportModal')?.classList.remove('open');
}

function switchExportTab(tab) {
  currentExportTab = tab;
  ['chat', 'sql', 'json'].forEach(t => {
    const el = document.getElementById(`expTab${t.charAt(0).toUpperCase() + t.slice(1)}`);
    if (el) el.classList.toggle('active', t === tab);
  });

  const ta = document.getElementById('serverExportTextarea');
  if (!ta) return;

  const equipped = Object.values(sc_equipped || {});
  const steamId = (window.steamUser && window.steamUser.steamId) ? window.steamUser.steamId : '76561198992841023';

  if (equipped.length === 0) {
    ta.value = '// Та одоогоор Skin Changer дээр скин зүүгээгүй байна.\n// Эхлээд буу сонгоод "⚡ Equip" эсвэл "⚡ Бүх буунд Pro Skin зүүх" дарна уу!';
    return;
  }

  if (tab === 'chat') {
    const lines = [
      `// === MONGOL KHAAD CS2 SERVER (!wp / WeaponPaints) ===`,
      `// Тоглоом руу ороод чат дээр !wp гэж бичээд скинээ синк хийнэ үү:`,
      `!wp`
    ];
    equipped.forEach(eq => {
      const defIdx = CS2_WEAPON_DEFINDEX[eq.weaponId] || 7;
      const real = getRealSkinData(eq.weaponName, eq);
      const paintId = eq.paintId || (real && real.paintId) || 344;
      const wear = (eq.float || 0.01).toFixed(4);
      lines.push(`css_wp ${defIdx} ${paintId} ${wear} ${eq.statTrak ? 1 : 0}   // ${eq.weaponName} | ${eq.name}`);
    });
    ta.value = lines.join('\n');
  } else if (tab === 'sql') {
    const lines = [
      `-- CounterStrikeSharp WeaponPaints (MySQL wp_player_skins)`,
      `-- SteamID64: ${steamId}`,
      ``
    ];
    equipped.forEach(eq => {
      const defIdx = CS2_WEAPON_DEFINDEX[eq.weaponId] || 7;
      const real = getRealSkinData(eq.weaponName, eq);
      const paintId = eq.paintId || (real && real.paintId) || 344;
      const wear = (eq.float || 0.01).toFixed(4);
      const st = eq.statTrak ? 1 : 0;
      lines.push(`INSERT INTO wp_player_skins (steamid, weapon_team, weapon_defindex, weapon_paint_id, weapon_wear, weapon_seed, weapon_stattrak) VALUES ('${steamId}', 0, ${defIdx}, ${paintId}, ${wear}, 661, ${st}) ON DUPLICATE KEY UPDATE weapon_paint_id=${paintId}, weapon_wear=${wear}, weapon_stattrak=${st}; -- ${eq.weaponName} | ${eq.name}`);
    });
    ta.value = lines.join('\n');
  } else {
    const payload = {
      steamid64: steamId,
      updated_at: new Date().toISOString(),
      skins: equipped.map(eq => {
        const real = getRealSkinData(eq.weaponName, eq);
        return {
          weapon_id: eq.weaponId,
          weapon_defindex: CS2_WEAPON_DEFINDEX[eq.weaponId] || 7,
          weapon_name: eq.weaponName,
          skin_name: eq.name,
          paint_index: eq.paintId || (real && real.paintId) || 0,
          wear: Number((eq.float || 0.01).toFixed(4)),
          stattrak: !!eq.statTrak,
          image: (real && real.image) || eq.image || ''
        };
      })
    };
    ta.value = JSON.stringify(payload, null, 2);
  }
}

function copyServerSkinExport() {
  const ta = document.getElementById('serverExportTextarea');
  if (!ta) return;
  navigator.clipboard?.writeText(ta.value).catch(() => {});
  showToast('success', '📋', 'Скиний код амжилттай хуулагдлаа!', 'CS2 сервер эсвэл WeaponPaints database руу хуулж тавина уу.', 3500);
}

let realSkinsFetchPromise = null;
function ensureRealCS2SkinsLoaded() {
  if (!realSkinsFetchPromise) {
    realSkinsFetchPromise = loadRealCS2SkinImagesFromAPI();
  }
  return realSkinsFetchPromise;
}

window.addEventListener('DOMContentLoaded', () => {
  loadCustomSavedSkins();
  init3DSkinViewer();
  // Lazy-load large ByMykel skins/agents JSON on idle so initial #home load is instant
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => ensureRealCS2SkinsLoaded(), { timeout: 3500 });
  } else {
    setTimeout(() => ensureRealCS2SkinsLoaded(), 2500);
  }
});


// ===================== 12. CLAN WAR ARENA ENGINE (KING OF THE MAP, BOUNTY, VETO, BRACKET, LFT) =====================

const CW_CS2_MAPS = [
  { key: 'de_mirage',   name: 'Mirage',   emoji: '🏜️', kingTag: 'KHAN', daysHeld: 6, record: '9W - 1L', tax: 2000, img: 'assets/images/maps/de_mirage.webp',   fallback: 'assets/images/map_mirage.webp', tint: 'rgba(245, 158, 11, 0.22)' },
  { key: 'de_dust2',    name: 'Dust2',    emoji: '☀️', kingTag: 'MGL',  daysHeld: 4, record: '7W - 2L', tax: 2000, img: 'assets/images/maps/de_dust2.webp',    fallback: 'assets/images/map_dust2.webp',  tint: 'rgba(234, 179, 8, 0.22)' },
  { key: 'de_inferno',  name: 'Inferno',  emoji: '🔥', kingTag: 'GDG',  daysHeld: 3, record: '6W - 1L', tax: 2000, img: 'assets/images/maps/de_inferno.webp',  fallback: 'assets/images/map_mirage.webp', tint: 'rgba(239, 68, 68, 0.24)' },
  { key: 'de_nuke',     name: 'Nuke',     emoji: '☢️', kingTag: 'UBX',  daysHeld: 2, record: '5W - 2L', tax: 2000, img: 'assets/images/maps/de_nuke.webp',     fallback: 'assets/images/hero_bg.webp',    tint: 'rgba(59, 130, 246, 0.24)' },
  { key: 'de_ancient',  name: 'Ancient',  emoji: '🌿', kingTag: 'WOLF', daysHeld: 5, record: '6W - 0L', tax: 2000, img: 'assets/images/maps/de_ancient.webp',  fallback: 'assets/images/hero_bg.webp',    tint: 'rgba(34, 197, 94, 0.24)' },
  { key: 'de_anubis',   name: 'Anubis',   emoji: '🏺', kingTag: 'KHAN', daysHeld: 3, record: '4W - 1L', tax: 2000, img: 'assets/images/maps/de_anubis.webp',   fallback: 'assets/images/map_dust2.webp',  tint: 'rgba(245, 158, 11, 0.24)' },
  { key: 'de_overpass', name: 'Overpass', emoji: '🌉', kingTag: 'NOIR', daysHeld: 1, record: '3W - 1L', tax: 2000, img: 'assets/images/maps/de_overpass.webp', fallback: 'assets/images/map_surf.webp',   tint: 'rgba(16, 185, 129, 0.24)' }
];

function bind3DMapTilt(container) {
  if (!container) return;
  container.querySelectorAll('.cw-map-card, .cw-veto-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (card.classList.contains('banned')) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotY = (x - 0.5) * 18;
      const rotX = (0.5 - y) * 14;
      const px = (0.5 - x) * 14;
      const py = (0.5 - y) * 10;
      card.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) translateY(-4px)`;
      card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      card.style.setProperty('--px', `${px.toFixed(1)}px`);
      card.style.setProperty('--py', `${py.toFixed(1)}px`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.setProperty('--px', '0px');
      card.style.setProperty('--py', '0px');
    });
  });
}

let cwClans = [
  { id: 'c_khan', tag: 'KHAN', name: 'Chinggis Five',    color: '#f0a800', members: 7, max: 7, elo: 2840, wins: 28, losses: 4,  streak: 6, needRole: '' },
  { id: 'c_mgl',  tag: 'MGL',  name: 'MongolZ Academy',  color: '#3b82f6', members: 6, max: 7, elo: 2715, wins: 24, losses: 6,  streak: 4, needRole: 'AWPer' },
  { id: 'c_gdg',  tag: 'GDG',  name: 'Golden Dragon',    color: '#22c55e', members: 6, max: 7, elo: 2590, wins: 20, losses: 7,  streak: 3, needRole: 'IGL' },
  { id: 'c_wolf', tag: 'WOLF', name: 'Steppe Wolves',    color: '#a855f7', members: 5, max: 7, elo: 2480, wins: 17, losses: 8,  streak: 2, needRole: 'Entry Fragger' },
  { id: 'c_ubx',  tag: 'UBX',  name: 'Ulaanbaatar X',    color: '#06b6d4', members: 6, max: 7, elo: 2390, wins: 15, losses: 9,  streak: 1, needRole: 'Rifler' },
  { id: 'c_noir', tag: 'NOIR', name: 'Dark Nomads',      color: '#ec4899', members: 5, max: 7, elo: 2260, wins: 13, losses: 11, streak: 0, needRole: 'Lurker' },
  { id: 'c_apex', tag: 'APEX', name: 'Apex Mongolia',    color: '#f97316', members: 5, max: 7, elo: 2140, wins: 10, losses: 12, streak: 0, needRole: 'AWPer' },
  { id: 'c_sky',  tag: 'SKY',  name: 'Blue Sky Esports', color: '#38bdf8', members: 5, max: 7, elo: 2020, wins: 8,  losses: 13, streak: 0, needRole: 'Entry Fragger' }
];

let cwUserClan = null;
let cwCupRegistered = false;

let cwLftPlayers = [
  { name: 'Temuulen_AWP', role: 'AWPer',         elo: 2680, kd: '1.34' },
  { name: 'BoldooEntry',  role: 'Entry Fragger', elo: 2420, kd: '1.19' },
  { name: 'NaraaIGL',     role: 'IGL',           elo: 2510, kd: '1.08' },
  { name: 'Sukhbat99',    role: 'Rifler',        elo: 2190, kd: '1.15' }
];

const cwVetoState = {
  opponentId: 'c_khan',
  format: 'BO1',
  wager: 5000,
  banned: [],
  turn: 'user', // 'user' | 'enemy' | 'done'
  pickedMaps: []
};

function loadClanWarStorage() {
  try {
    const savedClan = localStorage.getItem('mz_user_clan');
    if (savedClan) {
      cwUserClan = JSON.parse(savedClan);
      if (!cwClans.some(c => c.id === cwUserClan.id)) {
        cwClans.push(cwUserClan);
      }
    }
    const savedLft = localStorage.getItem('mz_cw_lft');
    if (savedLft) {
      const parsed = JSON.parse(savedLft);
      if (Array.isArray(parsed) && parsed.length) cwLftPlayers = parsed;
    }
  } catch (e) {}
}

function switchClanWarTab(tabKey) {
  document.querySelectorAll('#cwTabs .cw-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.cwtab === tabKey);
  });
  document.querySelectorAll('.cw-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === `cwPanel-${tabKey}`);
  });
}

function renderClanWarTopCards() {
  const myCard = document.getElementById('cwMyClanCard');
  const bountyCard = document.getElementById('cwBountyCard');

  if (myCard) {
    if (cwUserClan) {
      myCard.innerHTML = `
        <div>
          <div style="font-size:0.74rem;color:#4ade80;font-weight:700;margin-bottom:5px">✅ ТАНЫ ИДЭВХТЭЙ КЛАН</div>
          <div style="font-size:1.05rem;font-weight:800;color:#fff">
            <span class="cw-tag-pill" style="background:${cwUserClan.color}">[${cwUserClan.tag}]</span>
            ${cwUserClan.name}
          </div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:4px">
            ELO: <strong style="color:#fde047">${cwUserClan.elo}</strong> · Гишүүд: ${cwUserClan.members}/${cwUserClan.max} · ${cwUserClan.wins}W-${cwUserClan.losses}L
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="cw-btn-gold" onclick="switchClanWarTab('veto')">⚔️ Тулаанд Дуудах</button>
          <button type="button" class="cw-btn-outline" onclick="leaveUserClan()">Гарах</button>
        </div>
      `;
    } else {
      myCard.innerHTML = `
        <div>
          <div style="font-size:0.74rem;color:#fde047;font-weight:700;margin-bottom:5px">🛡️ ТАНЫ КЛАН</div>
          <div style="font-size:0.98rem;font-weight:800;color:#fff">Та одоогоор кланд элсээгүй байна</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:3px">Үнэгүй шинэ клан үүсгээд 5 найзтайгаа Clan War эхлүүлээрэй!</div>
        </div>
        <button type="button" class="cw-btn-gold" onclick="openCreateClanModal()">➕ Шинэ Клан Үүсгэх</button>
      `;
    }
  }

  if (bountyCard) {
    const topStreakClan = [...cwClans].sort((a, b) => b.streak - a.streak)[0];
    const bountyAmt = Math.max(15000, topStreakClan.streak * 5000);
    bountyCard.innerHTML = `
      <div>
        <div style="font-size:0.74rem;color:#fca5a5;font-weight:800;margin-bottom:5px">🔥 ИДЭВХТЭЙ BOUNTY (АВАРГЫГ УНАГА!)</div>
        <div style="font-size:1.02rem;font-weight:800;color:#fff">
          <span class="cw-tag-pill" style="background:${topStreakClan.color}">[${topStreakClan.tag}]</span>
          ${topStreakClan.name}
          <span class="cw-bounty-badge" style="margin-left:6px">🔥 ${topStreakClan.streak}x Streak</span>
        </div>
        <div style="font-size:0.78rem;color:#fecaca;margin-top:4px">
          Тэднийг ялсан анхны клан: <strong style="color:#fde047">+${bountyAmt.toLocaleString()} Khaad Coin</strong> шууд авна!
        </div>
      </div>
      <button type="button" class="cw-btn-danger" onclick="challengeSpecificClan('${topStreakClan.id}')">🎯 Bounty Агнах</button>
    `;
  }
}

function renderClanWarMaps() {
  const grid = document.getElementById('cwMapsGrid');
  if (!grid) return;

  grid.innerHTML = CW_CS2_MAPS.map(m => {
    const king = cwClans.find(c => c.tag === m.kingTag) || cwClans[0];
    return `
      <div class="cw-map-card" style="--map-tint:${m.tint}">
        <div class="cw-map-bg-3d" style="background-image: url('${m.img}'), url('${m.fallback}')"></div>
        <div class="cw-map-vignette"></div>
        <div class="cw-map-glare"></div>
        <div class="cw-map-content">
          <div class="cw-map-top">
            <span class="cw-map-name">${m.emoji} ${m.name}</span>
            <span class="cw-map-tax">+${m.tax.toLocaleString()} KD/өдөр</span>
          </div>
          <div class="cw-map-king">
            <div class="cw-map-king-lbl">👑 ОДООГИЙН МАПЫН ЭЗЭН</div>
            <div class="cw-map-king-row">
              <span><span class="cw-tag-pill" style="background:${king.color}">[${king.tag}]</span>${king.name}</span>
            </div>
          </div>
          <div class="cw-map-meta">
            <span>🗓️ ${m.daysHeld} өдөр барьж буй</span>
            <span>📊 ${m.record}</span>
          </div>
          <button type="button" class="cw-btn-gold" style="width:100%" onclick="challengeSpecificClan('${king.id}', '${m.name}')">
            ⚔️ ${m.name} дээр Дуудах
          </button>
        </div>
      </div>
    `;
  }).join('');
  bind3DMapTilt(grid);
}

function renderClanWarRankings() {
  const tbody = document.getElementById('cwRankingsBody');
  if (!tbody) return;

  const sorted = [...cwClans].sort((a, b) => b.elo - a.elo);
  tbody.innerHTML = sorted.map((c, idx) => {
    const isMine = cwUserClan && cwUserClan.id === c.id;
    const bounty = c.streak >= 3 ? `<span class="cw-bounty-badge">🔥 ${c.streak}W · +${(c.streak * 5000).toLocaleString()} KD</span>` : `<span style="color:var(--text-muted);font-size:0.78rem">${c.streak}W Streak</span>`;
    return `
      <tr style="${isMine ? 'background:rgba(240,168,0,0.09)' : ''}">
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <span class="cw-tag-pill" style="background:${c.color}">[${c.tag}]</span>
          <strong>${c.name}</strong> ${isMine ? '<span style="color:#4ade80;font-size:0.72rem">(Таны клан)</span>' : ''}
        </td>
        <td>${c.members}/${c.max}</td>
        <td><strong style="color:#fde047">${c.elo}</strong></td>
        <td><span style="color:#4ade80">${c.wins}W</span> / <span style="color:#f87171">${c.losses}L</span></td>
        <td>${bounty}</td>
        <td>
          ${isMine
            ? `<button type="button" class="cw-btn-outline" onclick="switchClanWarTab('veto')">🗺️ Veto</button>`
            : `<button type="button" class="cw-btn-gold" style="padding:6px 12px;font-size:0.76rem" onclick="challengeSpecificClan('${c.id}')">⚔️ Дуудах</button>`
          }
        </td>
      </tr>
    `;
  }).join('');
}

function populateVetoOpponents() {
  const sel = document.getElementById('cwVetoOpponent');
  if (!sel) return;
  const opponents = cwClans.filter(c => !cwUserClan || c.id !== cwUserClan.id);
  sel.innerHTML = opponents.map(c => `<option value="${c.id}" ${c.id === cwVetoState.opponentId ? 'selected' : ''}>[${c.tag}] ${c.name} (${c.elo} ELO)</option>`).join('');
  if (!opponents.some(c => c.id === cwVetoState.opponentId) && opponents[0]) {
    cwVetoState.opponentId = opponents[0].id;
  }
}

function challengeSpecificClan(clanId, focusMapName) {
  cwVetoState.opponentId = clanId;
  resetClanVeto();
  populateVetoOpponents();
  switchClanWarTab('veto');
  const opp = cwClans.find(c => c.id === clanId);
  if (opp && typeof showToast === 'function') {
    showToast('gold', '⚔️', `[${opp.tag}] ${opp.name} руу дуудлага бэлтгэлээ!`, focusMapName ? `${focusMapName} мап эсвэл Map Veto хийгээд тоглолтоо эхлүүлнэ үү.` : 'Бооцоо ба мапаа сонгоод BAN хийж эхэлнэ үү.', 3500);
  }
}

function onVetoSetupChange() {
  cwVetoState.opponentId = document.getElementById('cwVetoOpponent')?.value || cwVetoState.opponentId;
  cwVetoState.format = document.getElementById('cwVetoFormat')?.value || 'BO1';
  cwVetoState.wager = parseInt(document.getElementById('cwVetoWager')?.value || '0', 10) || 0;
  resetClanVeto();
}

function resetClanVeto() {
  cwVetoState.banned = [];
  cwVetoState.pickedMaps = [];
  cwVetoState.turn = 'user';
  renderClanVeto();
}

function clickVetoMap(mapKey) {
  if (cwVetoState.turn !== 'user') return;
  if (cwVetoState.banned.includes(mapKey)) return;

  const targetRemaining = cwVetoState.format === 'BO3' ? 3 : 1;
  cwVetoState.banned.push(mapKey);

  const remaining = CW_CS2_MAPS.filter(m => !cwVetoState.banned.includes(m.key));
  if (remaining.length <= targetRemaining) {
    cwVetoState.turn = 'done';
    cwVetoState.pickedMaps = remaining;
    renderClanVeto();
    return;
  }

  cwVetoState.turn = 'enemy';
  renderClanVeto();

  // Enemy clan auto-bans after short realistic pause
  setTimeout(() => {
    const remNow = CW_CS2_MAPS.filter(m => !cwVetoState.banned.includes(m.key));
    if (remNow.length > targetRemaining) {
      const enemyBan = remNow[Math.floor(Math.random() * remNow.length)];
      cwVetoState.banned.push(enemyBan.key);
    }
    const remAfter = CW_CS2_MAPS.filter(m => !cwVetoState.banned.includes(m.key));
    if (remAfter.length <= targetRemaining) {
      cwVetoState.turn = 'done';
      cwVetoState.pickedMaps = remAfter;
    } else {
      cwVetoState.turn = 'user';
    }
    renderClanVeto();
  }, 450);
}

function renderClanVeto() {
  const statusEl = document.getElementById('cwVetoStatus');
  const mapsEl = document.getElementById('cwVetoMaps');
  const roomEl = document.getElementById('cwVetoRoom');
  if (!statusEl || !mapsEl || !roomEl) return;

  const opp = cwClans.find(c => c.id === cwVetoState.opponentId) || cwClans[0];
  const myTag = cwUserClan ? `[${cwUserClan.tag}]` : '[YOUR CLAN]';
  const targetRemaining = cwVetoState.format === 'BO3' ? 3 : 1;
  const remCount = CW_CS2_MAPS.length - cwVetoState.banned.length;

  if (cwVetoState.turn === 'user') {
    statusEl.innerHTML = `<span>🟢 ТАНЫ ЭЭЛЖ (${myTag}): Тоглохгүй 1 мап дээр дарж <strong>BAN</strong> хийнэ үү</span><span>Үлдсэн: ${remCount} → Зорилт: ${targetRemaining} (${cwVetoState.format})</span>`;
  } else if (cwVetoState.turn === 'enemy') {
    statusEl.innerHTML = `<span>⏳ [${opp.tag}] ${opp.name} мап сонгож BAN хийж байна...</span><span>${cwVetoState.format}</span>`;
  } else {
    const mapNames = cwVetoState.pickedMaps.map(m => `${m.emoji} ${m.name}`).join(' · ');
    statusEl.innerHTML = `<span>✅ MAP VETO ДУУСЛАА! Сонгогдсон мап: <strong style="color:#4ade80">${mapNames}</strong></span><span>🪙 Шагналын сан: ${(cwVetoState.wager * 2).toLocaleString()} KD</span>`;
  }

  mapsEl.innerHTML = CW_CS2_MAPS.map(m => {
    const isBanned = cwVetoState.banned.includes(m.key);
    const isPicked = cwVetoState.turn === 'done' && !isBanned;
    const badge = isBanned ? '❌ BANNED' : (isPicked ? '✅ ТОГЛОХ МАП' : '🚫 Дарж BAN хийх');
    return `
      <div class="cw-veto-card ${isBanned ? 'banned' : ''} ${isPicked ? 'picked' : ''}" style="--map-tint:${m.tint}" onclick="clickVetoMap('${m.key}')">
        <div class="cw-map-bg-3d" style="background-image: url('${m.img}'), url('${m.fallback}')"></div>
        <div class="cw-map-vignette"></div>
        <div class="cw-map-glare"></div>
        <div class="cw-map-content" style="align-items:center">
          <div class="cw-veto-name" style="font-weight:900;color:#fff;font-size:1.05rem;text-shadow:0 3px 10px rgba(0,0,0,0.9)">${m.emoji} ${m.name}</div>
          <div style="font-size:0.74rem;font-weight:800;padding:3px 9px;border-radius:999px;background:rgba(2,6,23,0.72);color:${isPicked ? '#4ade80' : (isBanned ? '#f87171' : '#e2e8f0')}">${badge}</div>
        </div>
      </div>
    `;
  }).join('');
  bind3DMapTilt(mapsEl);

  if (cwVetoState.turn === 'done') {
    const mapNames = cwVetoState.pickedMaps.map(m => m.name).join(', ');
    const connectCmd = `connect 103.229.120.45:27051; password mzwar`;
    roomEl.style.display = 'block';
    roomEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
        <div>
          <div style="font-size:0.76rem;color:#4ade80;font-weight:800;margin-bottom:4px">🎮 CLAN WAR 5v5 ӨРӨӨ БЭЛЭН БОЛЛОО!</div>
          <div style="font-size:1.05rem;font-weight:900;color:#fff">${myTag} vs [${opp.tag}] ${opp.name} · ${cwVetoState.format} (${mapNames})</div>
          <div style="font-size:0.82rem;color:#cbd5e1;margin-top:5px">
            Бооцоо: <strong style="color:#fde047">${(cwVetoState.wager * 2).toLocaleString()} Khaad Coin</strong> · Сервер: <code style="color:#4ade80">${connectCmd}</code>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="cw-btn-gold" onclick="copyClanWarIp('${connectCmd}')">📋 IP Хуулах & Тоглох</button>
          <button type="button" class="cw-btn-outline" onclick="navigatePage('arena')">📺 Live Arena</button>
        </div>
      </div>
    `;
  } else {
    roomEl.style.display = 'none';
  }
}

function copyClanWarIp(cmd) {
  navigator.clipboard?.writeText(cmd).catch(() => {});
  if (typeof showToast === 'function') {
    showToast('success', '⚔️', 'Clan War 5v5 IP хуулагдлаа!', 'CS2 Console (~) дээр Paste хийж орно уу. Амжилт!', 3500);
  }
}

function renderClanWarBracket() {
  const container = document.getElementById('cwBracketContainer');
  if (!container) return;

  const userTeamName = cwCupRegistered && cwUserClan ? `[${cwUserClan.tag}] ${cwUserClan.name}` : '[SKY] Blue Sky';
  container.innerHTML = `
    <div>
      <div class="cw-br-col-title">⚔️ Шөвгийн 8 (Quarterfinals)</div>
      <div class="cw-br-list">
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[KHAN] Chinggis Five</span><span class="cw-br-score">13</span></div>
          <div class="cw-br-team"><span>${userTeamName}</span><span class="cw-br-score">8</span></div>
        </div>
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[GDG] Golden Dragon</span><span class="cw-br-score">13</span></div>
          <div class="cw-br-team"><span>[NOIR] Dark Nomads</span><span class="cw-br-score">10</span></div>
        </div>
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[MGL] MongolZ Academy</span><span class="cw-br-score">13</span></div>
          <div class="cw-br-team"><span>[APEX] Apex Mongolia</span><span class="cw-br-score">6</span></div>
        </div>
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[WOLF] Steppe Wolves</span><span class="cw-br-score">13</span></div>
          <div class="cw-br-team"><span>[UBX] Ulaanbaatar X</span><span class="cw-br-score">11</span></div>
        </div>
      </div>
    </div>

    <div>
      <div class="cw-br-col-title">🔥 Хагас Шигшээ (Semifinals)</div>
      <div class="cw-br-list">
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[KHAN] Chinggis Five</span><span class="cw-br-score">2</span></div>
          <div class="cw-br-team"><span>[GDG] Golden Dragon</span><span class="cw-br-score">1</span></div>
        </div>
        <div class="cw-br-match">
          <div class="cw-br-team winner"><span>[MGL] MongolZ Academy</span><span class="cw-br-score">2</span></div>
          <div class="cw-br-team"><span>[WOLF] Steppe Wolves</span><span class="cw-br-score">0</span></div>
        </div>
      </div>
    </div>

    <div>
      <div class="cw-br-col-title">🏆 ИХ ФИНАЛ (BO3 · LIVE)</div>
      <div class="cw-br-list">
        <div class="cw-br-match final">
          <div class="cw-br-team winner"><span>👑 [KHAN] Chinggis Five</span><span class="cw-br-score">1</span></div>
          <div class="cw-br-team"><span>⚔️ [MGL] MongolZ Academy</span><span class="cw-br-score">1</span></div>
        </div>
        <div style="text-align:center;padding:12px;border-radius:11px;background:rgba(240,168,0,0.1);border:1px solid rgba(240,168,0,0.35)">
          <div style="font-size:0.76rem;color:#fde047;font-weight:800;margin-bottom:6px">🥇 ТҮРҮҮЛСЭН КЛАНЫ ШАГНАЛ</div>
          <div style="font-size:0.84rem;color:#fff;font-weight:700;margin-bottom:10px">5x VIP+ Эрх · 100,000 Khaad Coin · Алтан Цом</div>
          <button type="button" class="cw-btn-gold" onclick="navigatePage('arena')">📺 Финалыг Live Үзэх</button>
        </div>
      </div>
    </div>
  `;
}

function registerForWeeklyCup() {
  if (!cwUserClan) {
    openCreateClanModal();
    if (typeof showToast === 'function') {
      showToast('info', '⚔️', 'Эхлээд кланаа үүсгэнэ үү!', 'Клан үүсгэсний дараа 1 Сарын Цомд бүртгүүлэх боломжтой.', 3000);
    }
    return;
  }
  cwCupRegistered = true;
  const btn = document.getElementById('cwRegisterCupBtn');
  if (btn) btn.textContent = '✅ 1 Сарын Цомд Бүртгэгдсэн';
  renderClanWarBracket();
  if (typeof showToast === 'function') {
    showToast('gold', '🏆', `[${cwUserClan.tag}] ${cwUserClan.name} 1 Сарын Цомд бүртгэгдлээ!`, 'Сар бүрийн сүүлийн Бямба гарагт 20:00 цагаас Шөвгийн 8 эхэлнэ.', 3500);
  }
}

function renderClanWarRecruit() {
  const lftEl = document.getElementById('cwLftList');
  const recEl = document.getElementById('cwRecruitingList');

  if (lftEl) {
    lftEl.innerHTML = cwLftPlayers.map(p => `
      <div class="cw-rec-item">
        <div>
          <strong style="color:#fff">${p.name}</strong>
          <span class="cw-tag-pill" style="background:#3b82f6;color:#fff;margin-left:6px;font-size:0.7rem">${p.role}</span>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px">ELO: <strong style="color:#fde047">${p.elo}</strong> · K/D: ${p.kd}</div>
        </div>
        <button type="button" class="cw-btn-outline" onclick="inviteLftPlayer('${p.name}')">📩 Кланд Урих</button>
      </div>
    `).join('');
  }

  if (recEl) {
    const recruiting = cwClans.filter(c => c.needRole);
    recEl.innerHTML = recruiting.map(c => `
      <div class="cw-rec-item">
        <div>
          <span class="cw-tag-pill" style="background:${c.color}">[${c.tag}]</span>
          <strong style="color:#fff">${c.name}</strong>
          <div style="font-size:0.76rem;color:var(--text-muted);margin-top:3px">
            Хайж буй үүрэг: <strong style="color:#4ade80">${c.needRole}</strong> · ELO: ${c.elo} · Гишүүд: ${c.members}/${c.max}
          </div>
        </div>
        <button type="button" class="cw-btn-gold" style="padding:7px 12px;font-size:0.76rem" onclick="applyToClan('${c.name}')">✋ Элсэх Хүсэлт</button>
      </div>
    `).join('');
  }
}

function postLftListing(e) {
  e.preventDefault();
  const name = (document.getElementById('cwLftName')?.value || '').trim();
  const role = document.getElementById('cwLftRole')?.value || 'Rifler';
  const elo = parseInt(document.getElementById('cwLftElo')?.value || '2200', 10) || 2200;
  if (!name) return;

  cwLftPlayers.unshift({ name, role, elo, kd: '1.22' });
  try { localStorage.setItem('mz_cw_lft', JSON.stringify(cwLftPlayers)); } catch (err) {}
  document.getElementById('cwLftName').value = '';
  renderClanWarRecruit();
  if (typeof showToast === 'function') {
    showToast('success', '📢', 'LFT зар амжилттай тавигдлаа!', `${name} (${role} · ${elo} ELO) — Кланууд таныг урих боломжтой.`, 3200);
  }
}

function inviteLftPlayer(playerName) {
  if (typeof showToast === 'function') {
    showToast('gold', '📩', `${playerName} руу кланы урилга илгээгдлээ!`, 'Тоглогч зөвшөөрмөгц танай кланд нэмэгдэнэ.', 3000);
  }
}

function applyToClan(clanName) {
  if (typeof showToast === 'function') {
    showToast('success', '✋', `${clanName} руу элсэх хүсэлт илгээлээ!`, 'Кланы ахлагч шалгаад хариу өгнө.', 3000);
  }
}

function openCreateClanModal() {
  document.getElementById('createClanModal')?.classList.add('open');
}

function closeCreateClanModal() {
  document.getElementById('createClanModal')?.classList.remove('open');
}

function submitCreateClan(e) {
  e.preventDefault();
  const name = (document.getElementById('cwNewName')?.value || '').trim();
  const tag = (document.getElementById('cwNewTag')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  const color = document.getElementById('cwNewColor')?.value || '#f0a800';
  if (!name || tag.length < 2) {
    if (typeof showToast === 'function') showToast('info', '⚠️', 'Кланы нэр болон 2-5 үсэгтэй TAG оруулна уу!', '', 2500);
    return;
  }

  cwUserClan = {
    id: 'c_user_' + Date.now(),
    tag,
    name,
    color,
    members: 1,
    max: 7,
    elo: 2000,
    wins: 0,
    losses: 0,
    streak: 0,
    needRole: 'Rifler'
  };

  cwClans = cwClans.filter(c => !c.id.startsWith('c_user_'));
  cwClans.push(cwUserClan);
  try { localStorage.setItem('mz_user_clan', JSON.stringify(cwUserClan)); } catch (err) {}

  closeCreateClanModal();
  renderAllClanWar();
  if (typeof showToast === 'function') {
    showToast('gold', '⚔️', `[${tag}] ${name} клан амжилттай үүслээ!`, 'Одоо Map-ийн Эзэд рүү дуудаж тулаан эхлүүлээрэй!', 3800);
  }
}

function leaveUserClan() {
  if (!cwUserClan) return;
  const oldName = cwUserClan.name;
  cwClans = cwClans.filter(c => c.id !== cwUserClan.id);
  cwUserClan = null;
  try { localStorage.removeItem('mz_user_clan'); } catch (err) {}
  renderAllClanWar();
  if (typeof showToast === 'function') {
    showToast('info', '👋', `${oldName} кланаас гарлаа.`, 'Хүссэн үедээ шинэ клан үүсгэх боломжтой.', 2500);
  }
}

function renderAllClanWar() {
  renderClanWarTopCards();
  renderClanWarMaps();
  renderClanWarRankings();
  populateVetoOpponents();
  renderClanVeto();
  renderClanWarBracket();
  renderClanWarRecruit();
}

window.addEventListener('DOMContentLoaded', () => {
  loadClanWarStorage();
  renderAllClanWar();
});


// ===================== 13. MOBILE APP UX, RIGHT SLIDE DRAWER & PERFORMANCE OPTIMIZER =====================
function openMobileDrawer() {
  document.getElementById('mobileDrawerBackdrop')?.classList.add('open');
  document.getElementById('mobileSideDrawer')?.classList.add('open');
  document.querySelectorAll('#mobileSideDrawer .mob-drawer-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.page === currentPageId);
  });
}

function closeMobileDrawer() {
  document.getElementById('mobileDrawerBackdrop')?.classList.remove('open');
  document.getElementById('mobileSideDrawer')?.classList.remove('open');
}

function mobileDrawerGo(pageId) {
  closeMobileDrawer();
  navigatePage(pageId);
}

// Override toggleNav so clicking ☰ opens the clean Right Slide-In Drawer instead of overlapping navbar links
window.toggleNav = function() {
  const drawer = document.getElementById('mobileSideDrawer');
  if (drawer) {
    if (drawer.classList.contains('open')) closeMobileDrawer();
    else openMobileDrawer();
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const isMobileScreen = window.innerWidth <= 860 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  if (!isMobileScreen) return;

  // 1. Hide Weather/Chicken HUD completely on phones (exact ID: cs2HuntHud)
  const hud = document.getElementById('cs2HuntHud');
  if (hud) hud.style.display = 'none';

  // 2. Start Live Chat collapsed (minimized) on phones so it never blocks the screen on load
  const chatWidget = document.getElementById('liveChatWidget');
  const chatBtn = document.getElementById('lcToggleBtn');
  if (chatWidget) {
    chatWidget.classList.add('minimized');
    if (chatBtn) chatBtn.textContent = '+';
  }

  // 3. Disable custom crosshair & accidental gunshot SFX on touchscreens
  if (typeof cs2CrosshairEnabled !== 'undefined') cs2CrosshairEnabled = false;
  if (typeof cs2SfxEnabled !== 'undefined') cs2SfxEnabled = false;
  document.body.classList.remove('cs2-aim-active');
  const crosshairEl = document.getElementById('cs2Crosshair');
  if (crosshairEl) crosshairEl.style.display = 'none';

  // 4. Keep background chicken count lightweight for smooth 60fps mobile scrolling
  if (typeof cs2Chickens !== 'undefined' && Array.isArray(cs2Chickens) && cs2Chickens.length > 6) {
    cs2Chickens.length = 6;
  }
});


// ===================== 14. OWNER CONTROL PANEL (WEATHER + LIVE ARENA 3D POV ACCESS GATE) =====================
const MZ_OWNER_CFG_KEY = 'mz_owner_config_v1';
const MZ_ARENA_KEY_UNLOCK = 'mz_arena_unlocked_key';
let mzOwnerAuthenticated = false;

function getOwnerConfig() {
  const defaults = {
    pin: '2026',
    weather: 'summer',
    showHud: false,
    arenaLocked: true,
    arenaMode: 'vip_or_key', // 'vip_or_key' | 'key_only'
    arenaKey: 'MZPOV2026',
    whitelist: []
  };
  try {
    const saved = JSON.parse(localStorage.getItem(MZ_OWNER_CFG_KEY) || '{}');
    return { ...defaults, ...saved };
  } catch (e) {
    return defaults;
  }
}

function saveOwnerConfig(cfg) {
  try { localStorage.setItem(MZ_OWNER_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
}

function hasArena3DPovAccess() {
  const cfg = getOwnerConfig();
  if (!cfg.arenaLocked) return true;
  if (mzOwnerAuthenticated) return true;

  // Check entered Access Key
  const savedKey = (localStorage.getItem(MZ_ARENA_KEY_UNLOCK) || '').trim();
  if (savedKey && cfg.arenaKey && savedKey.toLowerCase() === cfg.arenaKey.toLowerCase()) {
    return true;
  }

  // Check SteamID64 whitelist
  const userSteamId = (window.steamUser && window.steamUser.steamId) ? String(window.steamUser.steamId).trim() : '';
  if (userSteamId && Array.isArray(cfg.whitelist) && cfg.whitelist.includes(userSteamId)) {
    return true;
  }

  // Check VIP+ / Mod / Admin / Overlord rank if vip_or_key mode
  if (cfg.arenaMode === 'vip_or_key') {
    const rankEl = document.getElementById('userRankText');
    const rankTxt = (rankEl?.textContent || '').toUpperCase();
    if (rankTxt.includes('VIP+') || rankTxt.includes('MOD') || rankTxt.includes('ADMIN') || rankTxt.includes('OVERLORD')) {
      return true;
    }
  }

  return false;
}

function updateArenaAccessGateUI(activeMode) {
  const gate = document.getElementById('arenaAccessGate');
  const desc = document.getElementById('arenaLockDesc');
  const shopBtn = document.getElementById('arenaLockShopBtn');
  if (!gate) return;

  // Allow Sponsor Ads tab to remain open to everyone
  const isSponsor = activeMode === 'sponsor' || document.getElementById('arenaView-sponsor')?.classList.contains('active');
  if (isSponsor || hasArena3DPovAccess()) {
    gate.classList.remove('locked');
    return;
  }

  const cfg = getOwnerConfig();
  if (desc) {
    desc.innerHTML = cfg.arenaMode === 'key_only'
      ? 'Энэ хэсгийг зөвхөн <strong>Owner-ээс Зөвшөөрлийн Код эсвэл SteamID</strong> авсан тоглогчид үзнэ. (Stream-Sniping хамгаалалт)'
      : 'Энэ хэсгийг зөвхөн <strong>VIP+ / Admin / Overlord</strong> эсвэл <strong>Зөвшөөрлийн Кодтой</strong> тоглогчид шууд үзнэ. (Stream-Sniping хамгаалалт)';
  }
  if (shopBtn) {
    shopBtn.style.display = cfg.arenaMode === 'key_only' ? 'none' : '';
  }
  gate.classList.add('locked');
}

function submitArenaAccessKey(e) {
  e.preventDefault();
  const inp = document.getElementById('arenaKeyInput');
  const entered = (inp?.value || '').trim();
  const cfg = getOwnerConfig();
  if (!entered) return;

  if (entered.toLowerCase() === (cfg.arenaKey || '').toLowerCase() || entered === cfg.pin) {
    try { localStorage.setItem(MZ_ARENA_KEY_UNLOCK, cfg.arenaKey); } catch (err) {}
    if (inp) inp.value = '';
    updateArenaAccessGateUI();
    if (typeof showToast === 'function') {
      showToast('success', '🔓', 'Зөвшөөрөл баталгаажлаа!', 'Live Arena & 3D POV амжилттай нээгдлээ.', 3200);
    }
  } else {
    if (typeof showToast === 'function') {
      showToast('info', '❌', 'Зөвшөөрлийн код буруу байна!', 'Серверийн админ / эзэмшигчээс зөв кодоо авна уу.', 3000);
    }
  }
}

// Wrap setArenaMode so switching between GOTV / Stream 3D POV / Sponsor updates lock gate
const _origSetArenaMode = window.setArenaMode;
window.setArenaMode = function(mode) {
  if (typeof _origSetArenaMode === 'function') _origSetArenaMode(mode);
  updateArenaAccessGateUI(mode);
};

// ---- OWNER PANEL MODAL CONTROLS ----
function openOwnerPanel() {
  const modal = document.getElementById('ownerPanelModal');
  if (modal) modal.classList.add('open');
  syncOwnerPanelUI();
}

function closeOwnerPanel() {
  document.getElementById('ownerPanelModal')?.classList.remove('open');
}

function syncOwnerPanelUI() {
  const gate = document.getElementById('ownerPinGate');
  const body = document.getElementById('ownerControlsBody');
  if (gate) gate.style.display = mzOwnerAuthenticated ? 'none' : 'block';
  if (body) body.style.display = mzOwnerAuthenticated ? 'block' : 'none';
  if (!mzOwnerAuthenticated) return;

  const cfg = getOwnerConfig();
  document.querySelectorAll('.owner-w-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.ow === cfg.weather);
  });
  const hudCheck = document.getElementById('ownerShowHudCheck');
  if (hudCheck) hudCheck.checked = !!cfg.showHud;
  const lockCheck = document.getElementById('ownerArenaLockCheck');
  if (lockCheck) lockCheck.checked = !!cfg.arenaLocked;
  const modeSel = document.getElementById('ownerArenaModeSelect');
  if (modeSel) modeSel.value = cfg.arenaMode || 'vip_or_key';
  const keyInp = document.getElementById('ownerArenaKeyInput');
  if (keyInp) keyInp.value = cfg.arenaKey || 'MZPOV2026';
  const wlInp = document.getElementById('ownerWhitelistInput');
  if (wlInp) wlInp.value = (cfg.whitelist || []).join(', ');
}

async function hashOwnerPin(pinStr) {
  const txt = 'mz_owner_salt_' + String(pinStr || '');
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
  } catch (e) {}
  // Fallback deterministic hash for non-HTTPS local file://
  let h = 2166136261;
  for (let i = 0; i < txt.length; i++) {
    h ^= txt.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'fnv_' + (h >>> 0).toString(16);
}

async function unlockOwnerPanel(e) {
  e.preventDefault();
  const inp = document.getElementById('ownerPinInput');
  const pin = (inp?.value || '').trim();
  const cfg = getOwnerConfig();
  const enteredHash = await hashOwnerPin(pin);
  const isMatch = cfg.pinHash ? (enteredHash === cfg.pinHash) : (pin === cfg.pin);

  if (isMatch) {
    mzOwnerAuthenticated = true;
    if (inp) inp.value = '';
    syncOwnerPanelUI();
    updateArenaAccessGateUI();
    if (typeof showToast === 'function') {
      showToast('gold', '👑', 'Owner Control Panel нээгдлээ!', 'Улирал болон 3D POV зөвшөөрлөө удирдана уу.', 3000);
    }
  } else {
    if (typeof showToast === 'function') {
      showToast('info', '❌', 'Owner PIN буруу байна!', '', 2500);
    }
  }
}

function ownerLogout() {
  mzOwnerAuthenticated = false;
  syncOwnerPanelUI();
  updateArenaAccessGateUI();
  closeOwnerPanel();
}

function ownerSetWeather(mode) {
  const cfg = getOwnerConfig();
  cfg.weather = mode;
  saveOwnerConfig(cfg);
  if (typeof setManualWeather === 'function') setManualWeather(mode, null);
  syncOwnerPanelUI();
  if (typeof showToast === 'function') {
    showToast('success', '🌤️', `Сайтын улирал солигдлоо: ${mode.toUpperCase()}`, 'Зөвхөн Owner эрхээр өөрчлөгдлөө.', 2500);
  }
}

function ownerToggleHudVisibility(show) {
  const cfg = getOwnerConfig();
  cfg.showHud = !!show;
  saveOwnerConfig(cfg);
  document.body.classList.toggle('owner-hud-visible', !!show);
}

function ownerSaveArenaSettings() {
  const cfg = getOwnerConfig();
  cfg.arenaLocked = !!document.getElementById('ownerArenaLockCheck')?.checked;
  cfg.arenaMode = document.getElementById('ownerArenaModeSelect')?.value || 'vip_or_key';
  cfg.arenaKey = (document.getElementById('ownerArenaKeyInput')?.value || 'MZPOV2026').trim();
  const wlRaw = document.getElementById('ownerWhitelistInput')?.value || '';
  cfg.whitelist = wlRaw.split(',').map(s => s.trim()).filter(Boolean);
  saveOwnerConfig(cfg);
  updateArenaAccessGateUI();
  if (typeof showToast === 'function') {
    showToast('success', '🔒', 'Live Arena 3D POV тохиргоо хадгалагдлаа!', '', 2500);
  }
}

function copyOwnerArenaKey() {
  const val = document.getElementById('ownerArenaKeyInput')?.value || '';
  navigator.clipboard?.writeText(val).catch(() => {});
  if (typeof showToast === 'function') {
    showToast('gold', '📋', `Зөвшөөрлийн код хуулагдлаа: ${val}`, 'Зөвшөөрсөн тоглогчдодоо илгээнэ үү.', 2800);
  }
}

async function ownerChangePin() {
  const newPin = (document.getElementById('ownerNewPinInput')?.value || '').trim();
  if (newPin.length < 4) {
    if (typeof showToast === 'function') showToast('info', '⚠️', 'PIN код 4-өөс дээш тэмдэгт байх ёстой!', '', 2500);
    return;
  }
  const cfg = getOwnerConfig();
  cfg.pin = newPin;
  cfg.pinHash = await hashOwnerPin(newPin);
  saveOwnerConfig(cfg);
  document.getElementById('ownerNewPinInput').value = '';
  const synced = typeof pushGlobalSiteConfigToGitHub === 'function' ? await pushGlobalSiteConfigToGitHub(false) : false;
  if (typeof showToast === 'function') {
    showToast(
      'success',
      '🔐',
      synced ? 'Шинэ Owner PIN бүх браузерт хадгалагдлаа!' : 'Шинэ Owner PIN энэ браузерт хадгалагдлаа!',
      synced ? 'Одоо ямар ч утас, браузер дээр шинэ PIN кодоороо нэвтэрнэ.' : 'Бүх браузерт синх хийхийн тулд дээрх Global Sync дээр GitHub Token-оо 1 удаа холбоно уу.',
      4200
    );
  }
}

// Secret Owner shortcuts: Ctrl+Shift+A OR Triple-tap on Navbar Logo OR ?owner=1
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
    e.preventDefault();
    openOwnerPanel();
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const cfg = getOwnerConfig();
  // Apply Owner saved weather & HUD visibility
  if (cfg.weather && typeof setManualWeather === 'function') {
    setManualWeather(cfg.weather, null, true);
  }
  document.body.classList.toggle('owner-hud-visible', !!cfg.showHud && window.innerWidth > 860);
  updateArenaAccessGateUI();

  // Triple-tap logo shortcut (works on phones & desktop!)
  const logo = document.querySelector('.nav-logo');
  if (logo) {
    let tapCount = 0;
    let tapTimer = null;
    logo.addEventListener('click', () => {
      tapCount++;
      clearTimeout(tapTimer);
      if (tapCount >= 3) {
        tapCount = 0;
        openOwnerPanel();
      } else {
        tapTimer = setTimeout(() => { tapCount = 0; }, 650);
      }
    });
  }

  // ?owner=1 URL shortcut
  if (window.location.search.includes('owner=1')) {
    openOwnerPanel();
  }
});


// ===================== 15. OWNER BIG CLAN WAR BANNER & SPONSOR AD APPROVAL QUEUE =====================
const MZ_AD_REQ_KEY = 'mz_sponsor_requests_v1';
const MZ_APPROVED_ADS_KEY = 'mz_approved_sponsor_ads_v1';

function getPendingSponsorRequests() {
  try {
    const raw = localStorage.getItem(MZ_AD_REQ_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  // Default 1 sample pending request so Owner immediately sees how approval works
  return [
    {
      id: 'req_sample_1',
      brand: 'HYPERX MONGOLIA',
      title: 'CS2 Pro Gaming Headset -20% Хямдрал!',
      desc: 'MONGOL KHAAD серверийн тоглогчдод зориулсан тусгай хямдрал.',
      mediaUrl: '',
      author: 'HyperX_MN',
      time: 'Саяхан'
    }
  ];
}

function savePendingSponsorRequests(list) {
  try { localStorage.setItem(MZ_AD_REQ_KEY, JSON.stringify(list)); } catch (e) {}
}

function renderGlobalOwnerBanner() {
  const banner = document.getElementById('globalOwnerBanner');
  if (!banner) return;
  const cfg = getOwnerConfig();
  const txt = (cfg.bannerText || '').trim();
  if (!txt) {
    banner.style.display = 'none';
    return;
  }

  const isClanWar = /clan\s*war|клан\s*вар|тэмцээн|cup|tournament/i.test(txt);
  banner.classList.toggle('is-clanwar', isClanWar);
  banner.style.display = 'block';

  const badge = document.getElementById('obbBadge');
  const title = document.getElementById('obbTitle');
  const sub = document.getElementById('obbSub');
  const cta = document.getElementById('obbCtaBtn');
  const ownerNameEl = document.getElementById('obbOwnerName');

  if (badge) badge.textContent = isClanWar ? '⚔️ CLAN WAR LIVE EVENT' : '📢 OWNER ЗАРЛАЛ';
  if (title) title.textContent = isClanWar ? `⚔️ ${txt}` : `📢 ${txt}`;
  if (sub) sub.textContent = isClanWar
    ? '7 Мапын Эзэн болох тулаан болон Khaad Coin бооцоот Clan War нээлттэй байна!'
    : 'MONGOL KHAAD — GDG CS2 Серверийн албан ёсны мэдэгдэл';
  if (ownerNameEl) ownerNameEl.textContent = cfg.bannerOwner || 'LorD LaGGeR.!**';
  if (cta) {
    cta.style.display = isClanWar ? '' : 'none';
  }
}

function ownerPublishBanner() {
  const inp = document.getElementById('ownerBannerInput');
  const authorSel = document.getElementById('ownerBannerAuthorSelect');
  const text = (inp?.value || '').trim();
  if (!text) {
    if (typeof showToast === 'function') showToast('info', '⚠️', 'Зарлалын текстээ бичнэ үү!', 'Жнь: Clan War эхэллээ!', 2500);
    return;
  }
  const cfg = getOwnerConfig();
  cfg.bannerText = text;
  cfg.bannerOwner = authorSel ? authorSel.value : 'LorD LaGGeR.!**';
  saveOwnerConfig(cfg);
  renderGlobalOwnerBanner();
  if (typeof showToast === 'function') {
    showToast('gold', '📢', `Том зарлал гарлаа (${cfg.bannerOwner})!`, text, 3200);
  }
}

function ownerQuickClanWarBanner() {
  const inp = document.getElementById('ownerBannerInput');
  const authorSel = document.getElementById('ownerBannerAuthorSelect');
  const text = 'Clan War эхэллээ — 5v5 Мапын Эзэн болох тулаан!';
  if (inp) inp.value = text;
  const cfg = getOwnerConfig();
  cfg.bannerText = text;
  cfg.bannerOwner = authorSel ? authorSel.value : 'LorD LaGGeR.!**';
  saveOwnerConfig(cfg);
  renderGlobalOwnerBanner();
  if (typeof showToast === 'function') {
    showToast('gold', '⚔️', `Том Clan War зарлал гарлаа (${cfg.bannerOwner})!`, 'Сайтын бүх хуудасны дээр харагдаж байна.', 3200);
  }
}

function ownerClearBanner() {
  const inp = document.getElementById('ownerBannerInput');
  if (inp) inp.value = '';
  const cfg = getOwnerConfig();
  cfg.bannerText = '';
  saveOwnerConfig(cfg);
  renderGlobalOwnerBanner();
  if (typeof showToast === 'function') {
    showToast('info', '🗑️', 'Дээд зарлалыг арилгалаа.', '', 2200);
  }
}

function dismissGlobalBannerForSession() {
  const banner = document.getElementById('globalOwnerBanner');
  if (banner) banner.style.display = 'none';
}

// ---- SPONSOR AD APPROVAL QUEUE ----
function renderOwnerPendingAds() {
  const listEl = document.getElementById('ownerPendingAdsList');
  const badgeEl = document.getElementById('ownerPendingAdsBadge');
  const reqs = getPendingSponsorRequests();

  if (badgeEl) badgeEl.textContent = `${reqs.length} хүлээгдэж буй`;
  if (!listEl) return;

  if (reqs.length === 0) {
    listEl.innerHTML = `<div style="font-size:0.78rem;color:var(--text-muted);padding:8px 0;text-align:center">Одоогоор хүлээгдэж буй сурталчилгааны хүсэлт алга байна.</div>`;
    return;
  }

  listEl.innerHTML = reqs.map(r => `
    <div class="owner-ad-req">
      <div class="owner-ad-req-top">
        <strong style="color:#fde047">📺 ${r.brand}</strong>
        <span style="color:var(--text-muted);font-size:0.72rem">${r.author || 'Тоглогч'} · ${r.time || ''}</span>
      </div>
      <div style="font-size:0.8rem;color:#fff;font-weight:700">${r.title}</div>
      <div style="font-size:0.74rem;color:#94a3b8">${r.desc}${r.mediaUrl ? ` · 🔗 ${r.mediaUrl}` : ''}</div>
      <div class="owner-ad-req-btns">
        <button type="button" class="owner-btn-approve" onclick="ownerApproveSponsorAd('${r.id}')">✅ Зөвшөөрөх (Live гаргах)</button>
        <button type="button" class="owner-btn-reject" onclick="ownerRejectSponsorAd('${r.id}')">❌ Татгалзах</button>
      </div>
    </div>
  `).join('');
}

function ownerApproveSponsorAd(reqId) {
  const reqs = getPendingSponsorRequests();
  const idx = reqs.findIndex(r => r.id === reqId);
  if (idx === -1) return;
  const req = reqs.splice(idx, 1)[0];
  savePendingSponsorRequests(reqs);

  const newAd = {
    badge: req.mediaUrl ? 'APPROVED VIDEO SPONSOR' : 'OWNER VERIFIED AD',
    brand: (req.brand || 'PARTNER').toUpperCase(),
    title: req.title,
    desc: req.desc,
    mediaUrl: req.mediaUrl || '',
    ctaText: '🔥 Дэлгэрэнгүй үзэх',
    ctaAction: `showToast('gold','📢','${(req.brand || '').replace(/'/g, '')}','${(req.desc || '').replace(/'/g, '')}',4000)`
  };

  if (typeof ARENA_SPONSORS !== 'undefined' && Array.isArray(ARENA_SPONSORS)) {
    ARENA_SPONSORS.unshift(newAd);
    if (typeof activeSponsorIdx !== 'undefined') activeSponsorIdx = 0;
    if (typeof renderSponsorStage === 'function') renderSponsorStage();
  }

  try {
    const approved = JSON.parse(localStorage.getItem(MZ_APPROVED_ADS_KEY) || '[]');
    approved.unshift(newAd);
    localStorage.setItem(MZ_APPROVED_ADS_KEY, JSON.stringify(approved.slice(0, 10)));
  } catch (e) {}

  renderOwnerPendingAds();
  if (typeof showToast === 'function') {
    showToast('success', '✅', `${req.brand} сурталчилгааг зөвшөөрлөө!`, 'Live Arena сурталчилгааны дэлгэц дээр шууд гарлаа.', 3600);
  }
}

function ownerRejectSponsorAd(reqId) {
  const reqs = getPendingSponsorRequests();
  const idx = reqs.findIndex(r => r.id === reqId);
  if (idx === -1) return;
  const req = reqs.splice(idx, 1)[0];
  savePendingSponsorRequests(reqs);
  renderOwnerPendingAds();
  if (typeof showToast === 'function') {
    showToast('info', '❌', `${req.brand} сурталчилгааны хүсэлтээс татгалзлаа.`, '', 2800);
  }
}

// Override submitCustomAd so user ad requests go into Owner Approval Queue first!
window.submitCustomAd = function() {
  const brand = (document.getElementById('adBrandInput')?.value || '').trim() || 'CUSTOM PARTNER';
  const title = (document.getElementById('adTitleInput')?.value || '').trim() || 'Манай серверт нэгдээрэй!';
  const desc = (document.getElementById('adDescInput')?.value || '').trim() || 'GDG Arena дэлгэц дээрх тусгай сурталчилгаа';
  const mediaUrl = (document.getElementById('adMediaUrlInput')?.value || '').trim();

  if (typeof mzBalance !== 'undefined' && mzBalance < 2000) {
    if (typeof showToast === 'function') showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', 'Сурталчилгаа байршуулахад 2,000 KD шаардлагатай.', 3500);
    if (typeof closeAdBookingModal === 'function') closeAdBookingModal();
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= 2000;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  const author = (window.steamUser && window.steamUser.name) ? window.steamUser.name : 'Тоглогч';
  const reqs = getPendingSponsorRequests();
  reqs.unshift({
    id: 'req_' + Date.now(),
    brand: brand.toUpperCase(),
    title,
    desc,
    mediaUrl,
    author,
    time: new Date().toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })
  });
  savePendingSponsorRequests(reqs);
  renderOwnerPendingAds();

  if (typeof closeAdBookingModal === 'function') closeAdBookingModal();
  if (typeof showToast === 'function') {
    showToast('gold', '📩', 'Сурталчилгааны хүсэлт илгээгдлээ!', `${brand} — Owner шалгаад "✅ Зөвшөөрөх" дармагц Live дэлгэц дээр гарна.`, 4500);
  }
};

// Wrap syncOwnerPanelUI so banner input & pending ads list stay in sync whenever Owner Panel opens
const _origSyncOwnerPanelUI = window.syncOwnerPanelUI;
window.syncOwnerPanelUI = function() {
  if (typeof _origSyncOwnerPanelUI === 'function') _origSyncOwnerPanelUI();
  const cfg = getOwnerConfig();
  const bInp = document.getElementById('ownerBannerInput');
  if (bInp) bInp.value = cfg.bannerText || '';
  const bAuth = document.getElementById('ownerBannerAuthorSelect');
  if (bAuth && cfg.bannerOwner) bAuth.value = cfg.bannerOwner;
  renderOwnerPendingAds();
};

window.addEventListener('DOMContentLoaded', () => {
  // Restore approved sponsor ads into Live Arena
  try {
    const approved = JSON.parse(localStorage.getItem(MZ_APPROVED_ADS_KEY) || '[]');
    if (Array.isArray(approved) && approved.length && typeof ARENA_SPONSORS !== 'undefined') {
      approved.slice().reverse().forEach(ad => {
        if (!ARENA_SPONSORS.some(x => x.brand === ad.brand && x.title === ad.title)) {
          ARENA_SPONSORS.unshift(ad);
        }
      });
    }
  } catch (e) {}

  renderGlobalOwnerBanner();
  renderOwnerPendingAds();
});


// ===================== 16. GLOBAL CLOUD SYNC VIA GITHUB (ALL BROWSERS & PHONES IN REAL TIME) =====================
const MZ_GH_OWNER = 'Lhagvadorj0126';
const MZ_GH_REPO = 'test';
const MZ_GH_CONFIG_PATH = 'site-config.json';
const MZ_GH_TOKEN_KEY = 'mz_owner_gh_token_v1';

function getOwnerGithubToken() {
  try { return (localStorage.getItem(MZ_GH_TOKEN_KEY) || '').trim(); } catch (e) { return ''; }
}

function updateOwnerSyncStatusUI(customText, color) {
  const el = document.getElementById('ownerSyncStatus');
  if (!el) return;
  if (customText) {
    el.textContent = customText;
    el.style.color = color || '#4ade80';
    return;
  }
  const hasTok = !!getOwnerGithubToken();
  el.textContent = hasTok ? '🟢 Бүх браузертай холбогдсон' : '⚪ Зөвхөн энэ браузерт (Token хийнэ үү)';
  el.style.color = hasTok ? '#4ade80' : '#fbbf24';
}

function saveOwnerGithubToken() {
  const inp = document.getElementById('ownerGhTokenInput');
  const tok = (inp?.value || '').trim();
  if (!tok) {
    localStorage.removeItem(MZ_GH_TOKEN_KEY);
    updateOwnerSyncStatusUI();
    if (typeof showToast === 'function') showToast('info', '🔌', 'GitHub Sync салгагдлаа.', '', 2400);
    return;
  }
  try { localStorage.setItem(MZ_GH_TOKEN_KEY, tok); } catch (e) {}
  if (inp) inp.value = '';
  updateOwnerSyncStatusUI('⏳ Синк шалгаж байна...', '#38bdf8');
  pushGlobalSiteConfigToGitHub(true);
}

// Fetch global site-config.json on EVERY visitor's browser (no token needed to read!)
async function fetchGlobalSiteConfig() {
  try {
    const rawUrl = `https://raw.githubusercontent.com/${MZ_GH_OWNER}/${MZ_GH_REPO}/main/${MZ_GH_CONFIG_PATH}?t=${Date.now()}`;
    let res = await fetch(rawUrl, { cache: 'no-store' });
    if (!res.ok) {
      res = await fetch(`./${MZ_GH_CONFIG_PATH}?t=${Date.now()}`, { cache: 'no-store' });
    }
    if (!res.ok) return;
    const remote = await res.json();
    if (!remote || typeof remote !== 'object') return;

    // Merge remote global config while preserving local HUD preference
    const localCfg = getOwnerConfig();
    const merged = {
      ...localCfg,
      pinHash: remote.pinHash || localCfg.pinHash || '',
      weather: remote.weather || localCfg.weather,
      bannerText: typeof remote.bannerText === 'string' ? remote.bannerText : localCfg.bannerText,
      bannerOwner: remote.bannerOwner || localCfg.bannerOwner || 'LorD LaGGeR.!**',
      arenaLocked: typeof remote.arenaLocked === 'boolean' ? remote.arenaLocked : localCfg.arenaLocked,
      arenaMode: remote.arenaMode || localCfg.arenaMode,
      arenaKey: remote.arenaKey || localCfg.arenaKey,
      whitelist: Array.isArray(remote.whitelist) ? remote.whitelist : localCfg.whitelist,
      rankSeason: typeof remote.rankSeason === 'number' ? remote.rankSeason : (localCfg.rankSeason || 1),
      tickerItems: Array.isArray(remote.tickerItems) ? remote.tickerItems : (localCfg.tickerItems || [])
    };
    saveOwnerConfig(merged);

    if (typeof renderCardRewardsShowcase === 'function') renderCardRewardsShowcase();
    if (typeof syncOwnerSeasonBadge === 'function') syncOwnerSeasonBadge();
    if (typeof renderEsportsLiveTicker === 'function') renderEsportsLiveTicker();

    // Activate Live CS2 Backend API if apiBaseUrl is configured in site-config.json
    if (typeof remote.apiBaseUrl === 'string' && remote.apiBaseUrl.trim()) {
      initLiveCs2ApiSync(remote.apiBaseUrl.trim());
    }

    // Apply weather, banner, arena lock & approved sponsor ads globally
    if (merged.weather && typeof setManualWeather === 'function' && merged.weather !== ubWeatherMode) {
      setManualWeather(merged.weather, null, true);
    }
    if (typeof renderGlobalOwnerBanner === 'function') renderGlobalOwnerBanner();
    if (typeof updateArenaAccessGateUI === 'function') updateArenaAccessGateUI();

    if (Array.isArray(remote.approvedAds) && remote.approvedAds.length && typeof ARENA_SPONSORS !== 'undefined') {
      remote.approvedAds.slice().reverse().forEach(ad => {
        if (!ARENA_SPONSORS.some(x => x.brand === ad.brand && x.title === ad.title)) {
          ARENA_SPONSORS.unshift(ad);
        }
      });
      if (typeof renderSponsorStage === 'function') renderSponsorStage();
    }
  } catch (e) {}
}

// Commit updated site-config.json to GitHub so EVERY browser & phone worldwide updates immediately
async function pushGlobalSiteConfigToGitHub(showSuccessToast = false) {
  const token = getOwnerGithubToken();
  if (!token) {
    updateOwnerSyncStatusUI();
    return false;
  }

  updateOwnerSyncStatusUI('⏳ Бүх браузер руу илгээж байна...', '#38bdf8');
  const cfg = getOwnerConfig();
  let approvedAds = [];
  try { approvedAds = JSON.parse(localStorage.getItem(MZ_APPROVED_ADS_KEY) || '[]'); } catch (e) {}

  const payloadObj = {
    pinHash: cfg.pinHash || '',
    weather: cfg.weather || 'summer',
    bannerText: cfg.bannerText || '',
    bannerOwner: cfg.bannerOwner || 'LorD LaGGeR.!**',
    arenaLocked: !!cfg.arenaLocked,
    arenaMode: cfg.arenaMode || 'vip_or_key',
    arenaKey: cfg.arenaKey || 'MZPOV2026',
    whitelist: Array.isArray(cfg.whitelist) ? cfg.whitelist : [],
    rankSeason: cfg.rankSeason || 1,
    tickerItems: Array.isArray(cfg.tickerItems) ? cfg.tickerItems : [],
    approvedAds: approvedAds.slice(0, 8),
    updatedAt: new Date().toISOString()
  };

  const apiUrl = `https://api.github.com/repos/${MZ_GH_OWNER}/${MZ_GH_REPO}/contents/${MZ_GH_CONFIG_PATH}`;
  try {
    // 1. Get current file SHA
    let sha = undefined;
    const getRes = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' }
    });
    if (getRes.ok) {
      const getJson = await getRes.json();
      sha = getJson.sha;
    }

    // 2. UTF-8 safe base64 encode
    const jsonStr = JSON.stringify(payloadObj, null, 2) + '\n';
    const base64Content = btoa(unescape(encodeURIComponent(jsonStr)));

    // 3. PUT updated site-config.json
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message: 'Owner Panel live config update',
        content: base64Content,
        sha
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      updateOwnerSyncStatusUI('❌ Token алдаатай эсвэл эрх дутуу', '#f87171');
      if (typeof showToast === 'function') {
        showToast('info', '❌', 'GitHub Sync амжилтгүй!', errData.message || 'Token-оо шалгаад дахин оруулна уу.', 4200);
      }
      return false;
    }

    updateOwnerSyncStatusUI('🟢 Бүх браузерт хадгалагдлаа!', '#4ade80');
    if (showSuccessToast && typeof showToast === 'function') {
      showToast('success', '🌐', 'Global Cloud Sync амжилттай холбогдлоо!', 'Одоо таны бүх өөрчлөлт бусад бүх утас, браузер дээр шууд харагдана!', 4000);
    }
    return true;
  } catch (e) {
    updateOwnerSyncStatusUI('❌ Сүлжээний алдаа', '#f87171');
    return false;
  }
}

// Automatically sync to GitHub whenever Owner updates Weather, Banner, Arena Lock/Key, or Approves an Ad!
['ownerSetWeather', 'ownerPublishBanner', 'ownerQuickClanWarBanner', 'ownerClearBanner', 'ownerSaveArenaSettings', 'ownerApproveSponsorAd'].forEach(fnName => {
  const orig = window[fnName];
  if (typeof orig === 'function') {
    window[fnName] = function(...args) {
      const result = orig.apply(this, args);
      pushGlobalSiteConfigToGitHub(false);
      return result;
    };
  }
});

const _origSyncOwnerPanelUI2 = window.syncOwnerPanelUI;
window.syncOwnerPanelUI = function() {
  if (typeof _origSyncOwnerPanelUI2 === 'function') _origSyncOwnerPanelUI2();
  updateOwnerSyncStatusUI();
};

window.addEventListener('DOMContentLoaded', () => {
  fetchGlobalSiteConfig();
  updateOwnerSyncStatusUI();
});


// ===================== 17. 5v5 COMPETITIVE SERVER RENTAL (MATCHES #1-#5, 30K/DAY, RCON CODE) =====================
const MZ_RENTAL_STORAGE_KEY = 'mz_5v5_server_rentals_v1';
const RENTABLE_5V5_MATCHES = [
  { id: 1, name: '5v5 Competitive #01', ip: 'connect.mongolkhaad.gg:27051', features: ['🎥 3D POV GOTV', '128-tick', '🔑 RCON Бүрэн эрх'] },
  { id: 2, name: '5v5 Competitive #02', ip: 'connect.mongolkhaad.gg:27052', features: ['🎥 3D POV GOTV', '128-tick', '🔑 RCON Бүрэн эрх'] },
  { id: 3, name: '5v5 Competitive #03', ip: 'connect.mongolkhaad.gg:27053', features: ['🎥 3D POV GOTV', '128-tick', '🔑 RCON Бүрэн эрх'] },
  { id: 4, name: '5v5 Competitive #04', ip: 'connect.mongolkhaad.gg:27054', features: ['🗺️ 2D Radar', '128-tick', '🔑 RCON Бүрэн эрх'] },
  { id: 5, name: '5v5 Competitive #05', ip: 'connect.mongolkhaad.gg:27055', features: ['🗺️ 2D Radar', '128-tick', '🔑 RCON Бүрэн эрх'] }
];

let srActiveModalMatchId = 1;

function getRented5v5Servers() {
  try {
    const raw = JSON.parse(localStorage.getItem(MZ_RENTAL_STORAGE_KEY) || '{}');
    const now = Date.now();
    // Filter out expired rentals
    const active = {};
    for (const [k, v] of Object.entries(raw)) {
      if (v && v.expiresAt && v.expiresAt > now) active[k] = v;
    }
    return active;
  } catch (e) {
    return {};
  }
}

function saveRented5v5Servers(map) {
  try { localStorage.setItem(MZ_RENTAL_STORAGE_KEY, JSON.stringify(map)); } catch (e) {}
}

function getRentalPriceForDays(days) {
  if (days === 7) return 190000;
  return days * 30000;
}

function renderServerRentalGrid() {
  const grid = document.getElementById('serverRentalGrid');
  if (!grid) return;
  const rented = getRented5v5Servers();

  grid.innerHTML = RENTABLE_5V5_MATCHES.map(m => {
    const active = rented[String(m.id)];
    const hrsLeft = active ? Math.max(1, Math.ceil((active.expiresAt - Date.now()) / 3600000)) : 0;
    return `
      <div class="sr-card ${active ? 'rented' : ''}">
        <div class="sr-card-top">
          <span class="sr-card-title">⚔️ ${m.name}</span>
          <span class="sr-status-pill">${active ? `✅ Таны түрээс (${hrsLeft}ц)` : '🟢 Чөлөөтэй'}</span>
        </div>
        <div style="font-size:0.78rem;color:var(--text-muted)">IP: <code style="color:#93c5fd">${m.ip}</code></div>
        <div class="sr-card-specs">
          ${m.features.map(f => `<span class="sr-spec-chip">${f}</span>`).join('')}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-top:4px">
          <span style="font-size:0.86rem;font-weight:800;color:#fde047">30,000 KD <small style="color:var(--text-muted);font-weight:500">/ өдөр</small></span>
          ${active
            ? `<button type="button" class="cw-btn-gold" style="padding:7px 12px;font-size:0.76rem" onclick="openServerRentalModal(${m.id})">🔑 RCON & IP Харах</button>`
            : `<button type="button" class="cw-btn-gold" style="padding:7px 12px;font-size:0.76rem" onclick="openServerRentalModal(${m.id})">⚡ Түрээслэх</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

function openServerRentalModal(matchId) {
  srActiveModalMatchId = matchId;
  const match = RENTABLE_5V5_MATCHES.find(m => m.id === matchId) || RENTABLE_5V5_MATCHES[0];
  const rented = getRented5v5Servers()[String(matchId)];

  const titleEl = document.getElementById('srModalTitle');
  const formEl = document.getElementById('srBookingForm');
  const detailsEl = document.getElementById('srActiveDetails');
  if (titleEl) titleEl.textContent = `🖥️ ${match.name} — Түрээс & RCON`;

  if (rented) {
    if (formEl) formEl.style.display = 'none';
    if (detailsEl) {
      detailsEl.style.display = 'block';
      const connectCmd = rented.svPass ? `connect ${match.ip}; password ${rented.svPass}` : `connect ${match.ip}`;
      const hrsLeft = Math.max(1, Math.ceil((rented.expiresAt - Date.now()) / 3600000));
      detailsEl.innerHTML = `
        <div style="font-size:0.84rem;color:#4ade80;font-weight:800;margin-bottom:10px">✅ Идэвхтэй түрээс · Үлдсэн хугацаа: ${hrsLeft} цаг · Мап: ${rented.map}</div>
        <div class="sr-rcon-box">
          <div class="sr-rcon-row">
            <span>🎮 ${connectCmd}</span>
            <button type="button" class="cw-btn-outline" style="padding:4px 8px;font-size:0.72rem" onclick="copyRentalText('${connectCmd}')">📋 Хуулах</button>
          </div>
          <div class="sr-rcon-row">
            <span>🔑 rcon_password ${rented.rconPass}</span>
            <button type="button" class="cw-btn-outline" style="padding:4px 8px;font-size:0.72rem" onclick="copyRentalText('rcon_password ${rented.rconPass}')">📋 Хуулах</button>
          </div>
        </div>
        <div style="font-size:0.76rem;color:#cbd5e1;line-height:1.55;margin-bottom:12px">
          <strong>Хэрэгтэй RCON командууд (CS2 Console <code>~</code>):</strong><br/>
          • <code>rcon changelevel de_mirage</code> — Мап солих<br/>
          • <code>rcon mp_restartgame 1</code> — Тоглолт шинээр эхлүүлэх<br/>
          • <code>rcon mp_pause_match</code> / <code>rcon mp_unpause_match</code> — Пауз<br/>
          • <code>rcon kick "Name"</code> — Тоглогч гаргах
        </div>
        <button type="button" class="cw-btn-gold" style="width:100%" onclick="closeServerRentalModal()">Ойлголоо</button>
      `;
    }
  } else {
    if (formEl) formEl.style.display = 'flex';
    if (detailsEl) detailsEl.style.display = 'none';
    const rconInp = document.getElementById('srRconInput');
    if (rconInp) rconInp.value = `MZRCON-${Math.floor(1000 + Math.random() * 9000)}`;
    const passInp = document.getElementById('srPassInput');
    if (passInp) passInp.value = `mz5v5`;
    updateServerRentalTotal();
  }

  document.getElementById('serverRentalModal')?.classList.add('open');
}

function closeServerRentalModal() {
  document.getElementById('serverRentalModal')?.classList.remove('open');
}

function updateServerRentalTotal() {
  const days = parseInt(document.getElementById('srDaysSelect')?.value || '1', 10) || 1;
  const price = getRentalPriceForDays(days);
  const btn = document.getElementById('srConfirmBtn');
  if (btn) btn.textContent = `⚡ Түрээслэх (${price.toLocaleString()} KD)`;
}

function confirmServerRental(e) {
  e.preventDefault();
  const days = parseInt(document.getElementById('srDaysSelect')?.value || '1', 10) || 1;
  const price = getRentalPriceForDays(days);
  const rconPass = (document.getElementById('srRconInput')?.value || '').trim() || 'MZRCON2026';
  const svPass = (document.getElementById('srPassInput')?.value || '').trim();
  const map = document.getElementById('srMapSelect')?.value || 'de_mirage';

  if (typeof mzBalance !== 'undefined' && mzBalance < price) {
    if (typeof showToast === 'function') {
      showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', `${price.toLocaleString()} Khaad Coin шаардлагатай. Дансаа цэнэглэнэ үү.`, 3500);
    }
    closeServerRentalModal();
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= price;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  const rented = getRented5v5Servers();
  rented[String(srActiveModalMatchId)] = {
    matchId: srActiveModalMatchId,
    days,
    rconPass,
    svPass,
    map,
    expiresAt: Date.now() + days * 24 * 60 * 60 * 1000
  };
  saveRented5v5Servers(rented);
  renderServerRentalGrid();
  openServerRentalModal(srActiveModalMatchId); // Switch modal immediately to RCON credentials view!

  const match = RENTABLE_5V5_MATCHES.find(m => m.id === srActiveModalMatchId);
  if (typeof showToast === 'function') {
    showToast('gold', '🖥️', `${match?.name || '5v5 Сервер'} амжилттай түрээслэгдлээ!`, `RCON код: ${rconPass} · ${days} өдөр идэвхтэй.`, 4200);
  }
}

function copyRentalText(txt) {
  navigator.clipboard?.writeText(txt).catch(() => {});
  if (typeof showToast === 'function') {
    showToast('success', '📋', 'Амжилттай хуулагдлаа!', txt, 2400);
  }
}

// Hide duration picker when viewing Server Rental tab in Shop
const _origSwitchShopTab = window.switchShopTab;
window.switchShopTab = function(tab) {
  if (typeof _origSwitchShopTab === 'function') _origSwitchShopTab(tab);
  const dp = document.getElementById('durationPicker');
  if (dp && tab === 'rental') dp.style.display = 'none';
  if (tab === 'rental') renderServerRentalGrid();
};

window.addEventListener('DOMContentLoaded', () => {
  renderServerRentalGrid();
});


// ===================== 18. SHOP EXTRAS (#3 EFFECTS/TAG, #4 RARE SKIN RENTAL, #6 MEGAPHONE) =====================

function buyEffectsAndTagPack() {
  const price = 5000;
  const killFx = document.getElementById('fxKillSelect')?.value || '⚡ Цахилгаан';
  const tracer = document.getElementById('fxTracerSelect')?.value || '💛 Алтан Неон';
  const rawTag = (document.getElementById('fxCustomTagInput')?.value || '').trim().toUpperCase().replace(/[^A-Z0-9А-ЯӨҮ_\- ]/gi, '').slice(0, 14);
  const tag = rawTag ? `[${rawTag}]` : '[MZ PRO]';

  if (typeof mzBalance !== 'undefined' && mzBalance < price) {
    if (typeof showToast === 'function') showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', '5,000 Khaad Coin шаардлагатай.', 3200);
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= price;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  const pack = { killFx, tracer, tag, expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000 };
  try { localStorage.setItem('mz_fx_tag_pack_v1', JSON.stringify(pack)); } catch (e) {}

  const st = document.getElementById('fxPackStatus');
  if (st) { st.textContent = `✅ ${tag} (30 хоног)`; st.style.color = '#4ade80'; }

  if (typeof appendChatMessage === 'function') {
    const author = (window.steamUser && window.steamUser.name) ? window.steamUser.name : 'Тоглогч';
    appendChatMessage(tag, '#d946ef', author, `✨ Шинэ Kill Effect (${killFx}) + ${tracer} сумны мөр идэвхжүүллээ!`);
  }
  if (typeof showToast === 'function') {
    showToast('gold', '✨', `Багц идэвхжлээ: ${tag}`, `${killFx} · ${tracer} (30 хоног)`, 3800);
  }
}

function rentRareGodTierSkin() {
  const price = 3000;
  const selVal = document.getElementById('rareSkinSelect')?.value || 'awp|Dragon Lore';
  const [wid, skinName] = selVal.split('|');

  if (typeof mzBalance !== 'undefined' && mzBalance < price) {
    if (typeof showToast === 'function') showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', '3,000 Khaad Coin шаардлагатай.', 3200);
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= price;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  // Equip the rented God-Tier skin directly in Skin Changer!
  const wepObj = (typeof getAllWeaponsFlat === 'function' ? getAllWeaponsFlat() : []).find(w => w.id === wid);
  const wepName = wepObj ? wepObj.name : wid.toUpperCase();
  const realData = typeof getRealSkinData === 'function' ? getRealSkinData(wepName, { name: skinName }) : null;

  if (typeof sc_equipped !== 'undefined') {
    sc_equipped[wid] = {
      weaponId: wid,
      weaponName: wepName,
      name: `${skinName} (3 хоног түрээс)`,
      rarity: 'covert',
      emoji: '👑',
      image: (realData && realData.image) || '',
      paintId: (realData && realData.paintId) || 344,
      float: 0.0042,
      wear: 'Factory New',
      statTrak: true
    };
    if (typeof renderEquippedStrip === 'function') renderEquippedStrip();
  }

  const st = document.getElementById('rareRentStatus');
  if (st) { st.textContent = `✅ ${skinName} (72ц)`; st.style.color = '#4ade80'; }

  if (typeof showToast === 'function') {
    showToast('gold', '🗡️', `${wepName} | ${skinName} 3 хоног түрээслэгдлээ!`, 'Skin Changer дээр шууд зүүгдлээ — 3D Inspect хийж үзээрэй!', 4000);
  }
}

function sendGlobalMegaphone() {
  const price = 1500;
  const inp = document.getElementById('megaphoneMsgInput');
  const msg = (inp?.value || '').trim();
  if (!msg) {
    if (typeof showToast === 'function') showToast('info', '⚠️', 'Мегафоноор цацах мессежээ бичнэ үү!', 'Жнь: 5v5 +1 хүн хэрэгтэй!', 2600);
    return;
  }

  if (typeof mzBalance !== 'undefined' && mzBalance < price) {
    if (typeof showToast === 'function') showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', '1,500 Khaad Coin шаардлагатай.', 3200);
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= price;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  const author = (window.steamUser && window.steamUser.name) ? window.steamUser.name : 'Тоглогч';
  if (typeof appendChatMessage === 'function') {
    appendChatMessage('[📢 МЕГАФОН]', '#f0a800', author, msg);
  }
  if (typeof pushLiveDrop === 'function') {
    pushLiveDrop(`📢 <strong>[МЕГАФОН] ${author}:</strong> ${msg}`);
  }
  if (inp) inp.value = '';

  if (typeof showToast === 'function') {
    showToast('gold', '📢', 'Мегафон зарлал бүх серверт цацагдлаа!', msg, 4000);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  try {
    const savedPack = JSON.parse(localStorage.getItem('mz_fx_tag_pack_v1') || 'null');
    if (savedPack && savedPack.expiresAt > Date.now()) {
      const st = document.getElementById('fxPackStatus');
      if (st) { st.textContent = `✅ ${savedPack.tag} (Идэвхтэй)`; st.style.color = '#4ade80'; }
    }
  } catch (e) {}
});


// ===================== 19. 15 NEON MONGOLIAN EMPIRE CS2 RANKS + CUSTOM VECTOR SVG EMBLEMS =====================
const MONGOL_15_RANKS = [
  { tier: 1,  name: 'Цэрэг',        color: '#94a3b8', c2: '#475569', req: '0+ оноо' },
  { tier: 2,  name: 'Аравт',        color: '#cd7f32', c2: '#7c2d12', req: '1,500+ оноо' },
  { tier: 3,  name: 'Зуут',         color: '#eab308', c2: '#854d0e', req: '3,000+ оноо' },
  { tier: 4,  name: 'Мянгат',       color: '#e2e8f0', c2: '#64748b', req: '5,000+ оноо' },
  { tier: 5,  name: 'Түмэт',        color: '#22c55e', c2: '#14532d', req: '7,500+ оноо' },
  { tier: 6,  name: 'Баатар',       color: '#10b981', c2: '#064e3b', req: '10,500+ оноо' },
  { tier: 7,  name: 'Жанжин',       color: '#06b6d4', c2: '#164e63', req: '14,000+ оноо' },
  { tier: 8,  name: 'Их Жанжин',    color: '#3b82f6', c2: '#1e3a8a', req: '18,000+ оноо' },
  { tier: 9,  name: 'Өрлөг Жанжин', color: '#818cf8', c2: '#312e81', req: '22,500+ оноо' },
  { tier: 10, name: 'Ноён',         color: '#a78bfa', c2: '#4c1d95', req: '27,500+ оноо' },
  { tier: 11, name: 'Их Ноён',      color: '#c084fc', c2: '#581c87', req: '33,000+ оноо' },
  { tier: 12, name: 'Тайж',         color: '#e879f9', c2: '#701a75', req: '39,000+ оноо' },
  { tier: 13, name: 'Ван',          color: '#fb7185', c2: '#881337', req: '46,000+ оноо' },
  { tier: 14, name: 'Хаан',         color: '#fbbf24', c2: '#92400e', req: '55,000+ / #11+' },
  { tier: 15, name: 'Их Хаан',      color: '#ffd700', c2: '#d946ef', req: 'Зөвхөн TOP 1–10', isIhHaan: true }
];

function getMongolRankSvg(tier, size = 40) {
  const r = MONGOL_15_RANKS.find(x => x.tier === tier) || MONGOL_15_RANKS[0];
  const gid = `mrg_${tier}_${size}`;
  const c1 = r.color;
  const c2 = r.c2;

  // Base shield shape evolves by tier stage
  const wings = tier >= 7 ? `
    <path d="M12 22 L3 14 L7 25 L2 28 L12 31 Z" fill="url(#${gid})" opacity="${tier >= 13 ? '0.95' : '0.78'}"/>
    <path d="M52 22 L61 14 L57 25 L62 28 L52 31 Z" fill="url(#${gid})" opacity="${tier >= 13 ? '0.95' : '0.78'}"/>
  ` : '';

  const outerWings = tier >= 13 ? `
    <path d="M14 16 L4 6 L9 18 Z" fill="${c1}" opacity="0.9"/>
    <path d="M50 16 L60 6 L55 18 Z" fill="${c1}" opacity="0.9"/>
  ` : '';

  const shieldPath = tier >= 10
    ? `<polygon points="32,7 51,16 47,42 32,57 17,42 13,16" fill="#090d1a" stroke="url(#${gid})" stroke-width="2.6"/>`
    : `<path d="M32 9 L49 16 L46 39 C45 47 38 53 32 56 C26 53 19 47 18 39 L15 16 Z" fill="#090d1a" stroke="url(#${gid})" stroke-width="2.5"/>`;

  let emblem = '';
  if (tier === 1) {
    emblem = `<polyline points="23,30 32,38 41,30" fill="none" stroke="${c1}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (tier === 2) {
    emblem = `
      <polyline points="23,25 32,33 41,25" fill="none" stroke="${c1}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="23,34 32,42 41,34" fill="none" stroke="${c1}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else if (tier === 3) {
    emblem = `
      <polyline points="23,22 32,29 41,22" fill="none" stroke="${c1}" stroke-width="2.5" stroke-linecap="round"/>
      <polyline points="23,30 32,37 41,30" fill="none" stroke="${c1}" stroke-width="2.5" stroke-linecap="round"/>
      <polyline points="23,38 32,45 41,38" fill="none" stroke="${c1}" stroke-width="2.5" stroke-linecap="round"/>`;
  } else if (tier === 4) {
    // Crossed Arrows (Мянгат)
    emblem = `
      <line x1="22" y1="42" x2="42" y2="22" stroke="${c1}" stroke-width="2.6" stroke-linecap="round"/>
      <line x1="42" y1="42" x2="22" y2="22" stroke="${c1}" stroke-width="2.6" stroke-linecap="round"/>
      <polygon points="42,22 36,22 42,28" fill="${c1}"/>
      <polygon points="22,22 28,22 22,28" fill="${c1}"/>`;
  } else if (tier === 5) {
    // Fierce Crest + 2 Stars (Түмэт)
    emblem = `
      <polygon points="32,19 41,33 32,45 23,33" fill="url(#${gid})" opacity="0.85"/>
      <circle cx="25" cy="21" r="2" fill="${c1}"/><circle cx="39" cy="21" r="2" fill="${c1}"/>`;
  } else if (tier === 6) {
    // Crossed Twin Swords (Баатар)
    emblem = `
      <line x1="21" y1="43" x2="43" y2="21" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>
      <line x1="43" y1="43" x2="21" y2="21" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="32" cy="32" r="4.5" fill="#090d1a" stroke="${c1}" stroke-width="2"/>`;
  } else if (tier === 7) {
    // Falcon Wing + Sword (Жанжин)
    emblem = `
      <line x1="32" y1="18" x2="32" y2="46" stroke="${c1}" stroke-width="3" stroke-linecap="round"/>
      <line x1="25" y1="39" x2="39" y2="39" stroke="${c1}" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="32,16 28,23 36,23" fill="${c1}"/>`;
  } else if (tier === 8) {
    // Lightning Blade + 3 Stars (Их Жанжин)
    emblem = `
      <polygon points="34,17 24,33 32,33 30,47 40,31 32,31" fill="url(#${gid})"/>`;
  } else if (tier === 9) {
    // Mongolian Trident / Сэрээ (Өрлөг Жанжин)
    emblem = `
      <path d="M32 18 L32 46 M24 21 C24 30 32 30 32 30 C32 30 40 30 40 21" fill="none" stroke="${c1}" stroke-width="2.8" stroke-linecap="round"/>
      <polygon points="32,15 29,21 35,21" fill="${c1}"/>`;
  } else if (tier === 10) {
    // Faceted Diamond (Ноён)
    emblem = `
      <polygon points="32,18 43,32 32,46 21,32" fill="url(#${gid})" stroke="#fff" stroke-width="1"/>
      <polygon points="32,23 38,32 32,41 26,32" fill="#090d1a" opacity="0.45"/>`;
  } else if (tier === 11) {
    // Radiant Gem + Cross (Их Ноён)
    emblem = `
      <polygon points="32,16 44,32 32,48 20,32" fill="url(#${gid})"/>
      <polygon points="32,22 36,32 32,42 28,32" fill="#fff" opacity="0.85"/>`;
  } else if (tier === 12) {
    // Sun & Crescent Moon — Соёмбо/Нар-Сар (Тайж)
    emblem = `
      <circle cx="32" cy="27" r="6" fill="${c1}"/>
      <path d="M22 36 A11 11 0 0 0 42 36 A9 9 0 0 1 22 36 Z" fill="#fff"/>`;
  } else if (tier === 13) {
    // Crimson Dragon Crest (Ван)
    emblem = `
      <path d="M22 25 L32 17 L42 25 L37 44 L32 37 L27 44 Z" fill="url(#${gid})" stroke="#fff" stroke-width="1"/>
      <circle cx="32" cy="28" r="3" fill="#fff"/>`;
  } else if (tier === 14) {
    // Golden Crown (Хаан)
    emblem = `
      <path d="M20 38 L22 24 L28 31 L32 20 L36 31 L42 24 L44 38 Z" fill="url(#${gid})" stroke="#fffbeb" stroke-width="1.2"/>
      <rect x="20" y="40" width="24" height="3.5" rx="1.5" fill="${c1}"/>`;
  } else {
    // Supreme Imperial Crown + Aura + Diamond (👑 ИХ ХААН — TOP 1-10)
    emblem = `
      <circle cx="32" cy="32" r="24" fill="none" stroke="url(#${gid})" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.85"/>
      <path d="M18 39 L20 22 L27 30 L32 17 L37 30 L44 22 L46 39 Z" fill="url(#${gid})" stroke="#fff" stroke-width="1.4"/>
      <polygon points="32,27 35.5,32 32,37 28.5,32" fill="#fff"/>
      <rect x="19" y="41" width="26" height="4" rx="2" fill="url(#${gid})"/>
      <circle cx="32" cy="13" r="2.2" fill="#ffd700"/>
      <circle cx="20" cy="18" r="1.8" fill="#f0abfc"/>
      <circle cx="44" cy="18" r="1.8" fill="#f0abfc"/>`;
  }

  return `
    <svg class="mr-svg-logo ${r.isIhHaan ? 'is-ih-haan-svg' : ''}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gid}" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      ${outerWings}
      ${wings}
      ${shieldPath}
      ${emblem}
    </svg>
  `;
}

function renderMongol15RanksShowcase() {
  const grid = document.getElementById('mongolRanksGrid');
  if (!grid) return;
  grid.innerHTML = MONGOL_15_RANKS.map(r => `
    <div class="mr-tier-card ${r.isIhHaan ? 'is-ih-haan' : ''}" style="--mr-color:${r.color}">
      <div class="mr-tier-ico">${getMongolRankSvg(r.tier, 42)}</div>
      <div>
        <div class="mr-tier-name">${r.tier}. ${r.name}</div>
        <div class="mr-tier-elo">${r.req}</div>
      </div>
    </div>
  `).join('');
}

window.addEventListener('DOMContentLoaded', () => {
  renderMongol15RanksShowcase();
});


// ===================== 20. CHRISTMAS / NEW YEAR 3D WONDERLAND ENGINE (GPU-FAST SPRITE CACHE, 60FPS) =====================
const ubXmasFlakes = [];
const ubXmasStars = [];
const ubXmasTrail = [];
const ubXmasSanta = { x: -240, tick: 0 };
let ubXmasFlakeSprite = null;

function getSnowflakeSprite() {
  if (ubXmasFlakeSprite) return ubXmasFlakeSprite;
  const c = document.createElement('canvas');
  c.width = 36;
  c.height = 36;
  const sctx = c.getContext('2d');
  sctx.translate(18, 18);
  sctx.strokeStyle = '#e0f2fe';
  sctx.lineWidth = 1.8;
  sctx.lineCap = 'round';
  const r = 14;
  for (let i = 0; i < 6; i++) {
    sctx.rotate(Math.PI / 3);
    sctx.beginPath();
    sctx.moveTo(0, 0);
    sctx.lineTo(0, -r);
    sctx.moveTo(0, -r * 0.55);
    sctx.lineTo(r * 0.28, -r * 0.78);
    sctx.moveTo(0, -r * 0.55);
    sctx.lineTo(-r * 0.28, -r * 0.78);
    sctx.stroke();
  }
  ubXmasFlakeSprite = c;
  return c;
}

function ensureChristmasAssets(w, h) {
  if (ubXmasFlakes.length === 0) {
    const count = window.innerWidth <= 860 ? 20 : 36;
    for (let i = 0; i < count; i++) {
      ubXmasFlakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        size: 7 + Math.random() * 10,
        vy: 0.55 + Math.random() * 1.05,
        vx: (Math.random() - 0.5) * 0.55,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        alpha: 0.45 + Math.random() * 0.48,
        crystal: i % 2 === 0
      });
    }
  }
  if (ubXmasStars.length === 0) {
    for (let i = 0; i < 32; i++) {
      ubXmasStars.push({
        x: Math.random() * w,
        y: 20 + Math.random() * (h * 0.46),
        r: 0.9 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2
      });
    }
  }
}

function drawCrystalSnowflake(ctx, x, y, r, angle, alpha) {
  const sprite = getSnowflakeSprite();
  const d = r * 2.2;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, -d / 2, -d / 2, d, d);
  ctx.restore();
}

function drawDecoratedChristmasTree(ctx, x, baseY, scale, tick, seed) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(scale, scale);

  // Trunk
  ctx.fillStyle = '#5c3415';
  ctx.fillRect(-7, -18, 14, 22);

  // 4 Snow-dusted evergreen tiers
  const tiers = [
    { y: -16, w: 46, h: 36, c: '#14532d' },
    { y: -42, w: 38, h: 34, c: '#166534' },
    { y: -66, w: 29, h: 30, c: '#15803d' },
    { y: -88, w: 20, h: 26, c: '#16a34a' }
  ];
  tiers.forEach(t => {
    ctx.fillStyle = t.c;
    ctx.beginPath();
    ctx.moveTo(0, t.y - t.h);
    ctx.lineTo(-t.w, t.y);
    ctx.lineTo(t.w, t.y);
    ctx.closePath();
    ctx.fill();

    // Soft white snow cap on bough edge
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-t.w + 3, t.y - 1);
    ctx.quadraticCurveTo(0, t.y + 4, t.w - 3, t.y - 1);
    ctx.stroke();
  });

  // Twinkling colorful ornaments
  const ornColors = ['#ef4444', '#facc15', '#38bdf8', '#f472b6', '#4ade80'];
  const ornSpots = [
    [-22, -22], [18, -24], [0, -32],
    [-16, -48], [14, -50], [-4, -58],
    [-10, -72], [10, -74], [0, -86]
  ];
  ornSpots.forEach((pt, idx) => {
    const col = ornColors[(idx + seed) % ornColors.length];
    const pulse = 0.65 + 0.35 * Math.sin(tick * 0.08 + idx * 1.4 + seed);
    ctx.fillStyle = col;
    ctx.globalAlpha = pulse;
    ctx.beginPath();
    ctx.arc(pt[0], pt[1], 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = pulse * 0.35;
    ctx.beginPath();
    ctx.arc(pt[0], pt[1], 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Glowing Golden Star Topper
  ctx.globalAlpha = 1;
  const starY = -117;
  const starGlow = 0.75 + 0.25 * Math.sin(tick * 0.07 + seed);
  ctx.fillStyle = `rgba(253, 224, 71, ${0.32 * starGlow})`;
  ctx.beginPath();
  ctx.arc(0, starY, 13, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? 8.5 : 3.6;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.cos(a) * rad;
    const sy = starY + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();

  // Gift boxes under tree
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-26, -6, 14, 11);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-20, -6, 2.5, 11);
  ctx.fillRect(-26, -1.5, 14, 2.5);

  ctx.fillStyle = '#2563eb';
  ctx.fillRect(12, -5, 13, 10);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(17.5, -5, 2.2, 10);

  ctx.restore();
}

function drawFlyingSantaSleigh(ctx, x, y, tick) {
  ctx.save();
  ctx.translate(x, y);

  // Golden magic reins connecting sleigh to 3 reindeer
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(132, -2);
  ctx.stroke();

  // 3 Leaping Reindeer (Цаа буга)
  const deerOffsets = [62, 96, 132];
  deerOffsets.forEach((dx, idx) => {
    const bob = Math.sin(tick * 0.14 + idx * 1.1) * 4.5;
    const legSwing = Math.sin(tick * 0.22 + idx * 1.1) * 5;
    ctx.save();
    ctx.translate(dx, bob);

    // Body
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, 2, 11, 5.5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    // Neck & Head
    ctx.beginPath();
    ctx.ellipse(10, -5, 5.5, 3.6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Antlers
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(9, -8); ctx.lineTo(6, -15); ctx.lineTo(3, -13);
    ctx.moveTo(11, -8); ctx.lineTo(13, -15); ctx.lineTo(16, -13);
    ctx.stroke();
    // Galloping Legs
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 6); ctx.lineTo(-10 - legSwing, 14);
    ctx.moveTo(6, 6); ctx.lineTo(10 + legSwing, 14);
    ctx.stroke();

    // Rudolph's Glowing Red Nose on lead reindeer!
    if (idx === 2) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
      ctx.beginPath();
      ctx.arc(16, -4, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(16, -4, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  });

  // Santa's Sleigh (Чарга)
  const sleighBob = Math.sin(tick * 0.09) * 3;
  ctx.translate(0, sleighBob);

  // Golden Runner
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-26, 15);
  ctx.lineTo(22, 15);
  ctx.quadraticCurveTo(31, 15, 30, 7);
  ctx.stroke();

  // Sleigh Red Body
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.moveTo(-24, 12);
  ctx.lineTo(20, 12);
  ctx.lineTo(25, 0);
  ctx.lineTo(-18, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Gift Sack behind Santa
  ctx.fillStyle = '#15803d';
  ctx.beginPath();
  ctx.arc(-13, -4, 9, 0, Math.PI * 2);
  ctx.fill();

  // Santa Claus (Red coat + white beard + Santa hat)
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(4, -5, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(6, -13, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(8, -11, 3.6, 0, Math.PI);
  ctx.fill();
  // Santa Hat
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.moveTo(1, -15);
  ctx.lineTo(11, -15);
  ctx.lineTo(3, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(2, -24, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawChristmasWonderland(ctx, w, h, px, py) {
  ensureChristmasAssets(w, h);
  ubXmasSanta.tick += 1;
  const tick = ubXmasSanta.tick;

  // 1. Twinkling Winter Night Stars
  ctx.save();
  for (const st of ubXmasStars) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(tick * 0.03 + st.phase));
    ctx.fillStyle = `rgba(224, 242, 254, ${tw.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(st.x + px * 4, st.y + py * 3, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 2. Festive Top Garland String Lights (Чимэглэлийн гэрлүүд)
  ctx.save();
  const lightColors = ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6'];
  const garlandY = window.innerWidth <= 860 ? 64 : 76;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  const spans = Math.max(4, Math.floor(w / 240));
  const spanW = w / spans;
  for (let s = 0; s < spans; s++) {
    const x0 = s * spanW;
    ctx.moveTo(x0, garlandY);
    ctx.quadraticCurveTo(x0 + spanW * 0.5, garlandY + 26, x0 + spanW, garlandY);
  }
  ctx.stroke();

  const bulbCount = Math.max(14, Math.floor(w / 52));
  for (let i = 0; i <= bulbCount; i++) {
    const bx = (i / bulbCount) * w;
    const localT = (bx % spanW) / spanW;
    const by = garlandY + 4 * localT * (1 - localT) * 26;
    const col = lightColors[i % lightColors.length];
    const glow = 0.55 + 0.45 * Math.sin(tick * 0.09 + i * 0.9);
    ctx.fillStyle = col;
    ctx.globalAlpha = glow * 0.35;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = glow;
    ctx.beginPath();
    ctx.arc(bx, by + 3, 3.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. Flying Santa Claus + Reindeer Sleigh + Stardust Trail
  ubXmasSanta.x += 1.65;
  if (ubXmasSanta.x > w + 260) ubXmasSanta.x = -240;
  const santaY = Math.max(125, h * 0.19) + Math.sin(tick * 0.025) * 18 + py * 10;

  if (tick % 3 === 0) {
    ubXmasTrail.push({
      x: ubXmasSanta.x - 18,
      y: santaY + 8 + (Math.random() - 0.5) * 10,
      r: 1.8 + Math.random() * 2.4,
      alpha: 0.9
    });
  }
  ctx.save();
  for (let i = ubXmasTrail.length - 1; i >= 0; i--) {
    const tr = ubXmasTrail[i];
    tr.alpha -= 0.022;
    tr.y += 0.25;
    if (tr.alpha <= 0) { ubXmasTrail.splice(i, 1); continue; }
    ctx.fillStyle = `rgba(253, 224, 71, ${tr.alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawFlyingSantaSleigh(ctx, ubXmasSanta.x, santaY, tick);

  // 4. Snowy Winter Hills
  ctx.save();
  const hill1 = ctx.createLinearGradient(0, h - 140, 0, h);
  hill1.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
  hill1.addColorStop(1, 'rgba(30, 58, 138, 0.58)');
  ctx.fillStyle = hill1;
  ctx.beginPath();
  ctx.moveTo(-60, h);
  ctx.quadraticCurveTo(w * 0.25 + px * 10, h - 115 + py * 6, w * 0.55 + px * 10, h - 85 + py * 6);
  ctx.quadraticCurveTo(w * 0.82 + px * 10, h - 125 + py * 6, w + 60, h - 75 + py * 6);
  ctx.lineTo(w + 60, h);
  ctx.closePath();
  ctx.fill();

  const hill2 = ctx.createLinearGradient(0, h - 80, 0, h);
  hill2.addColorStop(0, 'rgba(224, 242, 254, 0.55)');
  hill2.addColorStop(1, 'rgba(148, 163, 184, 0.72)');
  ctx.fillStyle = hill2;
  ctx.beginPath();
  ctx.moveTo(-60, h);
  ctx.quadraticCurveTo(w * 0.35 + px * 18, h - 56 + py * 10, w * 0.72 + px * 18, h - 76 + py * 10);
  ctx.quadraticCurveTo(w * 0.92 + px * 18, h - 42 + py * 10, w + 60, h - 60 + py * 10);
  ctx.lineTo(w + 60, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 5. Decorated Christmas Trees (Гацуур моднууд)
  const treePositions = [
    { rx: 0.07, scale: 1.12, yOff: 28, seed: 1 },
    { rx: 0.16, scale: 0.82, yOff: 46, seed: 2 },
    { rx: 0.28, scale: 0.72, yOff: 58, seed: 3 },
    { rx: 0.72, scale: 0.76, yOff: 54, seed: 4 },
    { rx: 0.84, scale: 0.92, yOff: 40, seed: 5 },
    { rx: 0.93, scale: 1.18, yOff: 24, seed: 6 }
  ];
  treePositions.forEach(tp => {
    drawDecoratedChristmasTree(ctx, w * tp.rx + px * 18 * tp.scale, h - tp.yOff + py * 8, tp.scale, tick, tp.seed);
  });

  // 6. Detailed Rotating Crystal Snowflakes (Цасан ширхэгүүд)
  for (const fl of ubXmasFlakes) {
    fl.y += fl.vy;
    fl.x += fl.vx + Math.sin(tick * 0.02 + fl.angle) * 0.45;
    fl.angle += fl.spin;
    if (fl.y > h + 20) { fl.y = -20; fl.x = Math.random() * w; }
    if (fl.x > w + 20) fl.x = -20;
    if (fl.x < -20) fl.x = w + 20;

    if (fl.crystal) {
      drawCrystalSnowflake(ctx, fl.x, fl.y, fl.size, fl.angle, fl.alpha);
    } else {
      ctx.save();
      ctx.globalAlpha = fl.alpha * 0.85;
      ctx.fillStyle = '#f0f9ff';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, fl.size * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}


// ===================== 21. MY PROFILE DASHBOARD & LIVE PICK'EM (KHAAD COIN ТААВАР) =====================
const MZ_PICKEM_STORAGE_KEY = 'mz_pickem_bets_v1';
let pickemSelectedWager = 500;

const PICKEM_MATCHES = [
  { id: 'pk_cup_final', tag: '🏆 1 САРЫН ЦОМ · ИХ ФИНАЛ (BO3)', map: 'Mirage / Inferno / Dust2', teamA: '[KHAN] Chinggis Five', oddsA: 1.75, teamB: '[MGL] MongolZ Academy', oddsB: 2.10 },
  { id: 'pk_m1', tag: '🎥 5v5 MATCH #01 · LIVE', map: 'de_mirage', teamA: 'Team bLitz', oddsA: 1.85, teamB: 'Team Senzu', oddsB: 1.95 },
  { id: 'pk_m2', tag: '🎥 5v5 MATCH #02 · LIVE', map: 'de_dust2', teamA: 'Team 910', oddsA: 1.90, teamB: 'Team Techno4K', oddsB: 1.90 }
];

function getPickemBets() {
  try { return JSON.parse(localStorage.getItem(MZ_PICKEM_STORAGE_KEY) || '[]'); } catch (e) { return []; }
}

function savePickemBets(list) {
  try { localStorage.setItem(MZ_PICKEM_STORAGE_KEY, JSON.stringify(list.slice(0, 25))); } catch (e) {}
}

function selectPickemWager(amount, btn) {
  pickemSelectedWager = amount;
  document.querySelectorAll('#pickemWagerChips .pk-chip').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function placePickemBet(matchId, side) {
  const m = PICKEM_MATCHES.find(x => x.id === matchId);
  if (!m) return;
  const wager = pickemSelectedWager || 500;

  if (typeof mzBalance !== 'undefined' && mzBalance < wager) {
    if (typeof showToast === 'function') showToast('info', '🪙', 'Khaad Coin хүрэлцэхгүй байна!', `${wager.toLocaleString()} Khaad Coin шаардлагатай.`, 3000);
    if (typeof openTopupModal === 'function') openTopupModal();
    return;
  }

  if (typeof mzBalance !== 'undefined') {
    mzBalance -= wager;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  const pickedTeam = side === 'A' ? m.teamA : m.teamB;
  const odds = side === 'A' ? m.oddsA : m.oddsB;
  const payout = Math.round(wager * odds);

  const bets = getPickemBets();
  bets.unshift({
    id: 'bet_' + Date.now(),
    matchId: m.id,
    matchTag: m.tag,
    side,
    pickedTeam,
    wager,
    odds,
    payout,
    status: 'pending', // 'pending' | 'won' | 'lost'
    time: new Date().toLocaleTimeString('mn-MN', { hour: '2-digit', minute: '2-digit' })
  });
  savePickemBets(bets);
  renderPickemMatches();
  renderMyProfilePage();

  if (typeof showToast === 'function') {
    showToast('gold', '🔮', `Таавар баталгаажлаа: ${pickedTeam}`, `Бооцоо: ${wager.toLocaleString()} KD · Хожвол: +${payout.toLocaleString()} KD!`, 3600);
  }
}

function settlePickemDemo(betId) {
  const bets = getPickemBets();
  const bet = bets.find(b => b.id === betId);
  if (!bet || bet.status !== 'pending') return;

  const won = Math.random() < 0.58; // Slight player-friendly demo settle
  bet.status = won ? 'won' : 'lost';
  savePickemBets(bets);

  if (won && typeof mzBalance !== 'undefined') {
    mzBalance += bet.payout;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  renderPickemMatches();
  renderMyProfilePage();
  if (typeof showToast === 'function') {
    showToast(
      won ? 'gold' : 'info',
      won ? '🎉' : '💔',
      won ? `ТААВАР ХОЖЛОО! +${bet.payout.toLocaleString()} Khaad Coin` : `Энэ удаа ${bet.pickedTeam} ялагдлаа`,
      won ? 'Шагнал таны Khaad Coin дансанд шууд орлоо!' : 'Дараагийн тоглолт дээр даагаа нэхээрэй!',
      3800
    );
  }
}

function renderPickemMatches() {
  const grid = document.getElementById('pickemMatchesGrid');
  if (!grid) return;
  const bets = getPickemBets();

  grid.innerHTML = PICKEM_MATCHES.map(m => {
    const activeBet = bets.find(b => b.matchId === m.id && b.status === 'pending');
    return `
      <div class="pk-match-card">
        <div class="pk-match-top">
          <span>${m.tag}</span>
          <span style="color:#94a3b8">${m.map}</span>
        </div>
        <div class="pk-teams-row">
          <button type="button" class="pk-team-btn ${activeBet && activeBet.side === 'A' ? 'picked' : ''}" onclick="placePickemBet('${m.id}', 'A')">
            <strong>${m.teamA}</strong>
            <span>${m.oddsA.toFixed(2)}x</span>
          </button>
          <span style="font-size:0.74rem;font-weight:900;color:#94a3b8">VS</span>
          <button type="button" class="pk-team-btn ${activeBet && activeBet.side === 'B' ? 'picked' : ''}" onclick="placePickemBet('${m.id}', 'B')">
            <strong>${m.teamB}</strong>
            <span>${m.oddsB.toFixed(2)}x</span>
          </button>
        </div>
        ${activeBet ? `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:9px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.35);font-size:0.75rem">
            <span style="color:#86efac">✅ <strong>${activeBet.pickedTeam}</strong> (+${activeBet.payout.toLocaleString()} KD)</span>
            <button type="button" class="cw-btn-outline" style="padding:4px 9px;font-size:0.72rem" onclick="settlePickemDemo('${activeBet.id}')">🎲 Дүн шалгах</button>
          </div>
        ` : `<div style="font-size:0.74rem;color:var(--text-muted);text-align:center">Ялна гэж бодсон баг дээрээ дарж таавар тавина уу</div>`}
      </div>
    `;
  }).join('');
}

// ---- MY PROFILE RENDERER ----
function getMongolRankByElo(elo) {
  const thresholds = [0, 1500, 3000, 5000, 7500, 10500, 14000, 18000, 22500, 27500, 33000, 39000, 46000, 55000];
  let idx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (elo >= thresholds[i]) idx = i;
  }
  const current = (typeof MONGOL_15_RANKS !== 'undefined' && MONGOL_15_RANKS[idx]) || { tier: 6, name: 'Баатар', color: '#10b981' };
  const next = (typeof MONGOL_15_RANKS !== 'undefined' && MONGOL_15_RANKS[idx + 1]) || MONGOL_15_RANKS[14];
  const currMin = thresholds[idx] || 0;
  const nextMin = thresholds[idx + 1] || 65000;
  const pct = Math.max(4, Math.min(100, Math.round(((elo - currMin) / Math.max(1, nextMin - currMin)) * 100)));
  return { current, next, nextMin, pct, remaining: Math.max(0, nextMin - elo) };
}

function renderMyProfilePage() {
  const hero = document.getElementById('profHeroCard');
  if (!hero) return;

  const userName = (window.steamUser && window.steamUser.name)
    ? window.steamUser.name
    : (typeof linkedDiscordUser !== 'undefined' && linkedDiscordUser ? linkedDiscordUser.username.split('#')[0] : 'Khaad_Player');
  const rankTxt = document.getElementById('userRankText')?.textContent || 'ТОГЛОГЧ';
  const bal = typeof mzBalance !== 'undefined' ? mzBalance : 25000;
  const userElo = typeof playerElo !== 'undefined' ? playerElo : 12450;
  const clanTag = (typeof cwUserClan !== 'undefined' && cwUserClan) ? `[${cwUserClan.tag}]` : '';
  const rInfo = getMongolRankByElo(userElo);
  const svgLogo = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(rInfo.current.tier, 62) : '🔥';

  hero.innerHTML = `
    <div class="prof-rank-emblem" style="border-color:${rInfo.current.color}">${svgLogo}</div>
    <div style="width:100%">
      <div class="prof-name-row">
        ${clanTag ? `<span class="cw-tag-pill">${clanTag}</span>` : ''}
        <h3>${userName}</h3>
        <span class="mr-badge" style="--mr-color:${rInfo.current.color}">${rInfo.current.tier}. ${rInfo.current.name}</span>
        <span class="cw-tag-pill" style="background:rgba(59,130,246,0.22);color:#93c5fd;border:1px solid rgba(59,130,246,0.5)">${rankTxt}</span>
      </div>
      <div class="prof-progress-wrap">
        <div class="prof-progress-labels">
          <span>Одоогийн цол: <strong style="color:${rInfo.current.color}">${rInfo.current.name}</strong> (${userElo.toLocaleString()} оноо)</span>
          <span>Дараагийн цол: <strong style="color:${rInfo.next.color}">${rInfo.next.name}</strong> (+${rInfo.remaining.toLocaleString()} оноо дутуу)</span>
        </div>
        <div class="prof-progress-bar">
          <div class="prof-progress-fill" style="width:${rInfo.pct}%"></div>
        </div>
      </div>
    </div>
    <div class="prof-stats-mini">
      <div class="prof-stat-pill"><strong>${bal.toLocaleString()}</strong><span>KHAAD COIN</span></div>
      <div class="prof-stat-pill"><strong>${userElo.toLocaleString()}</strong><span>ЦОЛНЫ ОНОО</span></div>
    </div>
  `;

  // 1. Equipped Skins
  const skinsEl = document.getElementById('profSkinsList');
  if (skinsEl) {
    const eqList = typeof sc_equipped !== 'undefined' ? Object.values(sc_equipped) : [];
    skinsEl.innerHTML = eqList.length
      ? eqList.map(eq => `
          <div class="prof-item-row">
            <span><strong>${eq.weaponName}</strong> · <span style="color:#fde047">${eq.name}</span></span>
            <span style="color:#4ade80;font-size:0.74rem">Equipped</span>
          </div>`).join('')
      : `<div style="font-size:0.8rem;color:var(--text-muted);padding:10px 0">Одоогоор Skin Changer дээр скин зүүгээгүй байна.</div>`;
  }

  // 2. Active 5v5 Rentals
  const rentEl = document.getElementById('profRentalsList');
  if (rentEl && typeof getRented5v5Servers === 'function') {
    const rented = Object.values(getRented5v5Servers());
    rentEl.innerHTML = rented.length
      ? rented.map(r => {
          const hrs = Math.max(1, Math.ceil((r.expiresAt - Date.now()) / 3600000));
          return `
            <div class="prof-item-row">
              <span><strong>5v5 Match #0${r.matchId}</strong> · RCON: <code style="color:#4ade80">${r.rconPass}</code> (${hrs}ц)</span>
              <button type="button" class="cw-btn-outline" style="padding:4px 8px;font-size:0.72rem" onclick="openServerRentalModal(${r.matchId})">🔑 Харах</button>
            </div>`;
        }).join('')
      : `<div style="font-size:0.8rem;color:var(--text-muted);padding:10px 0">Идэвхтэй 5v5 сервер түрээс алга байна.</div>`;
  }

  // 3. Inventory & Active FX/Tag Pack
  const invEl = document.getElementById('profInventoryList');
  if (invEl) {
    const rows = [];
    try {
      const fx = JSON.parse(localStorage.getItem('mz_fx_tag_pack_v1') || 'null');
      if (fx && fx.expiresAt > Date.now()) {
        rows.push(`<div class="prof-item-row"><span>✨ <strong>${fx.tag}</strong> · ${fx.killFx}</span><span style="color:#4ade80">Идэвхтэй</span></div>`);
      }
    } catch (e) {}
    if (typeof caseWonItems !== 'undefined' && Array.isArray(caseWonItems)) {
      caseWonItems.slice(0, 6).forEach(it => {
        rows.push(`<div class="prof-item-row"><span>${it.emoji || '🎁'} <strong>${it.weaponName || ''} ${it.skinName || it.name || ''}</strong></span><span style="color:#fde047">Кейс</span></div>`);
      });
    }
    invEl.innerHTML = rows.length ? rows.join('') : `<div style="font-size:0.8rem;color:var(--text-muted);padding:10px 0">Кейс нээж эсвэл Дэлгүүрээс багц авснаар энд харагдана.</div>`;
  }

  // 4. Pick'Em History
  const pkEl = document.getElementById('profPickemList');
  if (pkEl) {
    const bets = getPickemBets();
    pkEl.innerHTML = bets.length
      ? bets.slice(0, 8).map(b => {
          const st = b.status === 'won'
            ? `<span style="color:#4ade80;font-weight:800">+${b.payout.toLocaleString()} KD</span>`
            : b.status === 'lost'
              ? `<span style="color:#f87171">-${b.wager.toLocaleString()} KD</span>`
              : `<button type="button" class="cw-btn-outline" style="padding:3px 8px;font-size:0.7rem" onclick="settlePickemDemo('${b.id}')">🎲 Шалгах</button>`;
          return `
            <div class="prof-item-row">
              <span><strong>${b.pickedTeam}</strong> <small style="color:#94a3b8">(${b.wager.toLocaleString()} KD · ${b.odds}x)</small></span>
              ${st}
            </div>`;
        }).join('')
      : `<div style="font-size:0.8rem;color:var(--text-muted);padding:10px 0">Одоогоор Pick'Em таавар тавиагүй байна.</div>`;
  }
}

// Refresh Profile whenever navigating to #profile
const _origNavForProfile = window.navigatePage;
window.navigatePage = function(pageId) {
  if (typeof _origNavForProfile === 'function') _origNavForProfile(pageId);
  if (pageId === 'profile') renderMyProfilePage();
  if (pageId === 'arena') renderPickemMatches();
};

window.addEventListener('DOMContentLoaded', () => {
  renderPickemMatches();
  renderMyProfilePage();
});


// ===================== 22. CS2 AIM LAB & REACTION TRAINER ENGINE =====================
const MZ_AIM_LB_KEY = 'mz_aimlab_top10_v1';
let aimCurrentMode = 'gridshot'; // 'gridshot' | 'reaction' | 'tracking'
let aimRunning = false;
let aimTimerId = null;
let aimRafId = null;
let aimTimeLeft = 30;
let aimHits = 0;
let aimClicks = 0;
let aimLastHitTs = 0;
let aimHitDeltas = [];
let aimLastSummaryText = '';

// Reaction mode state
let aimReactRound = 0;
let aimReactState = 'idle'; // 'wait' | 'go'
let aimReactGoTs = 0;
let aimReactTimeout = null;
let aimReactTimes = [];

// Tracking mode state
let aimTrackX = 200;
let aimTrackY = 180;
let aimTrackVx = 3.2;
let aimTrackVy = 2.1;
let aimTrackOnTargetFrames = 0;
let aimTrackTotalFrames = 0;
let aimPointerX = -999;
let aimPointerY = -999;

function playAimDinkSfx() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!window._mzAimAudioCtx) window._mzAimAudioCtx = new AudioCtx();
    const ctx = window._mzAimAudioCtx;
    if (ctx.state === 'suspended') ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.085);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);
  } catch (e) {}
}

function getAimLeaderboard(mode) {
  const defaults = {
    gridshot: [
      { name: 'Senzu', score: 68, detail: '97% Acc' },
      { name: '910', score: 64, detail: '95% Acc' },
      { name: 'bLitz', score: 60, detail: '94% Acc' },
      { name: 'Techno4K', score: 57, detail: '93% Acc' },
      { name: 'mzinho', score: 54, detail: '92% Acc' }
    ],
    reaction: [
      { name: '910', score: 158, detail: 'AWP God' },
      { name: 'Senzu', score: 169, detail: 'Их Хаан' },
      { name: 'bLitz', score: 178, detail: 'Их Хаан' },
      { name: 'Techno4K', score: 186, detail: 'Хаан' },
      { name: 'mzinho', score: 194, detail: 'Ван' }
    ],
    tracking: [
      { name: 'Senzu', score: 89, detail: '89% Lock' },
      { name: 'bLitz', score: 84, detail: '84% Lock' },
      { name: '910', score: 81, detail: '81% Lock' },
      { name: 'Techno4K', score: 78, detail: '78% Lock' },
      { name: 'mzinho', score: 74, detail: '74% Lock' }
    ]
  };
  try {
    const saved = JSON.parse(localStorage.getItem(MZ_AIM_LB_KEY) || '{}');
    if (Array.isArray(saved[mode]) && saved[mode].length) return saved[mode];
  } catch (e) {}
  return defaults[mode] || defaults.gridshot;
}

function saveAimScore(mode, score, detail) {
  const name = (window.steamUser && window.steamUser.name)
    ? window.steamUser.name
    : (typeof linkedDiscordUser !== 'undefined' && linkedDiscordUser ? linkedDiscordUser.username.split('#')[0] : 'Та (Player)');
  let all = {};
  try { all = JSON.parse(localStorage.getItem(MZ_AIM_LB_KEY) || '{}'); } catch (e) {}
  const list = getAimLeaderboard(mode).slice();
  list.push({ name, score, detail, isUser: true });
  if (mode === 'reaction') {
    list.sort((a, b) => a.score - b.score); // Lower ms is better
  } else {
    list.sort((a, b) => b.score - a.score); // Higher hits or % is better
  }
  all[mode] = list.slice(0, 10);
  try { localStorage.setItem(MZ_AIM_LB_KEY, JSON.stringify(all)); } catch (e) {}
  renderAimLeaderboard();
}

function renderAimLeaderboard() {
  const listEl = document.getElementById('aimLbList');
  const lbl = document.getElementById('aimLbModeLabel');
  if (!listEl) return;
  const labels = { gridshot: 'Gridshot (Hits)', reaction: 'Reaction (ms)', tracking: 'Tracking (%)' };
  if (lbl) lbl.textContent = labels[aimCurrentMode] || 'Gridshot';

  const rows = getAimLeaderboard(aimCurrentMode);
  listEl.innerHTML = rows.map((r, i) => {
    const valTxt = aimCurrentMode === 'reaction' ? `${r.score} ms` : (aimCurrentMode === 'tracking' ? `${r.score}%` : `${r.score} онолт`);
    return `
      <div class="aim-lb-row" style="${r.isUser ? 'border-color:rgba(240,168,0,0.65);background:rgba(240,168,0,0.12)' : ''}">
        <span><strong>#${i + 1}</strong> ${r.name}</span>
        <span style="color:#4ade80;font-weight:800">${valTxt}</span>
      </div>
    `;
  }).join('');
}

function stopAimGame() {
  aimRunning = false;
  clearInterval(aimTimerId);
  clearTimeout(aimReactTimeout);
  if (aimRafId) cancelAnimationFrame(aimRafId);
  aimRafId = null;
}

function switchAimMode(mode) {
  stopAimGame();
  aimCurrentMode = mode;
  document.querySelectorAll('#aimModeTabs .cw-tab').forEach(b => {
    b.classList.toggle('active', b.dataset.aimmode === mode);
  });

  const ov = document.getElementById('aimOverlay');
  const resEl = document.getElementById('aimOvResult');
  const shareBtn = document.getElementById('aimShareBtn');
  const targetsEl = document.getElementById('aimTargetsLayer');
  const reactEl = document.getElementById('aimReactionLayer');
  if (ov) ov.style.display = 'flex';
  if (resEl) resEl.style.display = 'none';
  if (shareBtn) shareBtn.style.display = 'none';
  if (targetsEl) targetsEl.innerHTML = '';
  if (reactEl) reactEl.style.display = 'none';

  const meta = {
    gridshot: { ico: '🎯', title: 'Headshot Gridshot (30 секунд)', desc: 'Гэрэлтсэн 3 байг аль болох хурдан, алдаагүй оноорой! Онох бүрд CS2 Headshot "DINK!" дуу гарна.', time: '30.0с' },
    reaction: { ico: '⚡', title: 'AWP Mid-Door Reaction Test (5 үе)', desc: 'Дэлгэц улаанаас НОГООН болж дайсан цухуйх агшинд аль болох хурдан (ms) дарна уу!', time: '5 үе' },
    tracking: { ico: '🏃', title: 'Moving Target Tracking (20 секунд)', desc: 'Хурдан хөдөлж буй бай дээр хулганаа (эсвэл хуруугаа) алдахгүй дагаж бариарай!', time: '20.0с' }
  }[mode];

  if (document.getElementById('aimOvIcon')) document.getElementById('aimOvIcon').textContent = meta.ico;
  if (document.getElementById('aimOvTitle')) document.getElementById('aimOvTitle').textContent = meta.title;
  if (document.getElementById('aimOvDesc')) document.getElementById('aimOvDesc').textContent = meta.desc;
  if (document.getElementById('aimTimeVal')) document.getElementById('aimTimeVal').textContent = meta.time;
  if (document.getElementById('aimScoreVal')) document.getElementById('aimScoreVal').textContent = '0';
  if (document.getElementById('aimAccVal')) document.getElementById('aimAccVal').textContent = '100%';
  if (document.getElementById('aimMsVal')) document.getElementById('aimMsVal').textContent = '— ms';

  renderAimLeaderboard();
}

function startAimGame() {
  stopAimGame();
  aimRunning = true;
  aimHits = 0;
  aimClicks = 0;
  aimHitDeltas = [];
  aimLastHitTs = performance.now();

  const ov = document.getElementById('aimOverlay');
  if (ov) ov.style.display = 'none';

  if (aimCurrentMode === 'gridshot') {
    startGridshotMode();
  } else if (aimCurrentMode === 'reaction') {
    startReactionMode();
  } else {
    startTrackingMode();
  }
}

function spawnGridshotTarget(layer) {
  const rect = layer.getBoundingClientRect();
  const pad = 44;
  const size = window.innerWidth <= 860 ? 48 : 54;
  const x = pad + Math.random() * Math.max(60, rect.width - pad * 2);
  const y = pad + Math.random() * Math.max(60, rect.height - pad * 2);

  const el = document.createElement('div');
  el.className = 'aim-target';
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    if (!aimRunning) return;
    playAimDinkSfx();
    const now = performance.now();
    aimHitDeltas.push(Math.round(now - aimLastHitTs));
    aimLastHitTs = now;
    aimHits++;
    aimClicks++;
    el.remove();
    spawnGridshotTarget(layer);
    updateAimHud();
  });
  layer.appendChild(el);
}

function updateAimHud() {
  const sc = document.getElementById('aimScoreVal');
  const ac = document.getElementById('aimAccVal');
  const ms = document.getElementById('aimMsVal');
  if (sc) sc.textContent = aimHits;
  if (ac) ac.textContent = `${aimClicks > 0 ? Math.round((aimHits / aimClicks) * 100) : 100}%`;
  if (ms && aimHitDeltas.length) {
    const avg = Math.round(aimHitDeltas.reduce((a, b) => a + b, 0) / aimHitDeltas.length);
    ms.textContent = `${avg} ms`;
  }
}

function startGridshotMode() {
  const layer = document.getElementById('aimTargetsLayer');
  const reactEl = document.getElementById('aimReactionLayer');
  if (reactEl) reactEl.style.display = 'none';
  if (!layer) return;
  layer.innerHTML = '';
  layer.onpointerdown = () => {
    if (!aimRunning) return;
    aimClicks++;
    updateAimHud();
  };

  for (let i = 0; i < 3; i++) spawnGridshotTarget(layer);

  aimTimeLeft = 30.0;
  aimTimerId = setInterval(() => {
    aimTimeLeft = Math.max(0, aimTimeLeft - 0.1);
    const tEl = document.getElementById('aimTimeVal');
    if (tEl) tEl.textContent = `${aimTimeLeft.toFixed(1)}с`;
    if (aimTimeLeft <= 0) {
      stopAimGame();
      layer.innerHTML = '';
      const acc = aimClicks > 0 ? Math.round((aimHits / aimClicks) * 100) : 100;
      const avgMs = aimHitDeltas.length ? Math.round(aimHitDeltas.reduce((a, b) => a + b, 0) / aimHitDeltas.length) : 0;
      const rankTitle = aimHits >= 58 ? '👑 Их Хаан (Pro Түвшин!)' : aimHits >= 44 ? '⚔️ Хаан' : aimHits >= 32 ? '🔥 Баатар' : '🛡️ Зуут';
      saveAimScore('gridshot', aimHits, `${acc}% Acc`);
      aimLastSummaryText = `🎯 MONGOL KHAAD CS2 Aim Lab (Gridshot): ${aimHits} онолт · ${acc}% Accuracy · ${avgMs}ms (${rankTitle})! Чи надаас илүү гарч чадах уу? https://lhagvadorj0126.github.io/test/#aimlab`;
      showAimResult(`<strong>${rankTitle}</strong><br/>🎯 Онолт: <strong>${aimHits}</strong> · Нарийвчлал: <strong>${acc}%</strong> · Дундаж: <strong>${avgMs} ms</strong>`);
    }
  }, 100);
}

function startReactionMode() {
  const layer = document.getElementById('aimTargetsLayer');
  const reactEl = document.getElementById('aimReactionLayer');
  if (layer) layer.innerHTML = '';
  if (!reactEl) return;
  reactEl.style.display = 'flex';
  aimReactRound = 0;
  aimReactTimes = [];
  nextReactionRound();
}

function nextReactionRound() {
  aimReactRound++;
  const reactEl = document.getElementById('aimReactionLayer');
  if (aimReactRound > 5) {
    stopAimGame();
    if (reactEl) reactEl.style.display = 'none';
    const avg = Math.round(aimReactTimes.reduce((a, b) => a + b, 0) / Math.max(1, aimReactTimes.length));
    const rankTitle = avg <= 180 ? '👑 Их Хаан · Pro 910 AWP God!' : avg <= 220 ? '⚔️ Хаан' : avg <= 265 ? '🔥 Баатар' : '🛡️ Аравт';
    saveAimScore('reaction', avg, rankTitle);
    aimLastSummaryText = `⚡ MONGOL KHAAD AWP Reaction Test: Дундаж ${avg}ms (${rankTitle})! Чи надаас хурдан уу? https://lhagvadorj0126.github.io/test/#aimlab`;
    showAimResult(`<strong>${rankTitle}</strong><br/>⚡ 5 үеийн дундаж хурд: <strong style="color:#4ade80;font-size:1.2rem">${avg} ms</strong>`);
    return;
  }

  aimReactState = 'wait';
  if (reactEl) reactEl.classList.remove('go');
  if (document.getElementById('aimReactRound')) document.getElementById('aimReactRound').textContent = `Үе ${aimReactRound} / 5`;
  if (document.getElementById('aimReactText')) document.getElementById('aimReactText').textContent = '⏳ Дайсан цухуйхыг хүлээ...';
  if (document.getElementById('aimReactSub')) document.getElementById('aimReactSub').textContent = 'Дэлгэц НОГООН болонгуут шууд дар!';

  const delay = 1100 + Math.random() * 2400;
  aimReactTimeout = setTimeout(() => {
    if (!aimRunning) return;
    aimReactState = 'go';
    aimReactGoTs = performance.now();
    if (reactEl) reactEl.classList.add('go');
    if (document.getElementById('aimReactText')) document.getElementById('aimReactText').textContent = '🔫 ОДОО БУУД!!';
    if (document.getElementById('aimReactSub')) document.getElementById('aimReactSub').textContent = 'ШУУД ДАР!';
  }, delay);
}

function handleReactionClick(e) {
  if (e) e.stopPropagation();
  if (!aimRunning || aimCurrentMode !== 'reaction') return;

  if (aimReactState === 'wait') {
    clearTimeout(aimReactTimeout);
    if (document.getElementById('aimReactText')) document.getElementById('aimReactText').textContent = '❌ Хэт эрт дарлаа! Дахин хүлээ...';
    aimReactRound--;
    aimReactTimeout = setTimeout(nextReactionRound, 900);
    return;
  }

  if (aimReactState === 'go') {
    playAimDinkSfx();
    const ms = Math.max(85, Math.round(performance.now() - aimReactGoTs));
    aimReactTimes.push(ms);
    aimReactState = 'pause';
    if (document.getElementById('aimMsVal')) document.getElementById('aimMsVal').textContent = `${ms} ms`;
    if (document.getElementById('aimScoreVal')) document.getElementById('aimScoreVal').textContent = `${aimReactRound}/5`;
    if (document.getElementById('aimReactText')) document.getElementById('aimReactText').textContent = `⚡ ${ms} ms!`;
    if (document.getElementById('aimReactSub')) document.getElementById('aimReactSub').textContent = 'Дараагийн үе эхэлж байна...';
    aimReactTimeout = setTimeout(nextReactionRound, 900);
  }
}

function startTrackingMode() {
  const layer = document.getElementById('aimTargetsLayer');
  const reactEl = document.getElementById('aimReactionLayer');
  if (reactEl) reactEl.style.display = 'none';
  if (!layer) return;
  layer.innerHTML = '';

  const rect = layer.getBoundingClientRect();
  aimTrackX = rect.width / 2;
  aimTrackY = rect.height / 2;
  aimTrackVx = 3.4;
  aimTrackVy = 2.2;
  aimTrackOnTargetFrames = 0;
  aimTrackTotalFrames = 0;

  const target = document.createElement('div');
  target.className = 'aim-target is-tracking';
  const radius = 29;
  target.style.width = `${radius * 2}px`;
  target.style.height = `${radius * 2}px`;
  layer.appendChild(target);

  layer.onpointermove = (e) => {
    const r = layer.getBoundingClientRect();
    aimPointerX = e.clientX - r.left;
    aimPointerY = e.clientY - r.top;
  };

  const stepTrack = () => {
    if (!aimRunning || aimCurrentMode !== 'tracking') return;
    const r = layer.getBoundingClientRect();
    aimTrackX += aimTrackVx;
    aimTrackY += aimTrackVy;
    if (aimTrackX < radius + 12 || aimTrackX > r.width - radius - 12) aimTrackVx *= -1;
    if (aimTrackY < radius + 12 || aimTrackY > r.height - radius - 12) aimTrackVy *= -1;
    if (Math.random() < 0.025) aimTrackVx = (Math.random() > 0.5 ? 1 : -1) * (2.6 + Math.random() * 2.8);

    target.style.left = `${aimTrackX}px`;
    target.style.top = `${aimTrackY}px`;

    aimTrackTotalFrames++;
    const dist = Math.hypot(aimPointerX - aimTrackX, aimPointerY - aimTrackY);
    const locked = dist <= radius + 8;
    target.classList.toggle('locked', locked);
    if (locked) aimTrackOnTargetFrames++;

    const pct = Math.round((aimTrackOnTargetFrames / Math.max(1, aimTrackTotalFrames)) * 100);
    if (document.getElementById('aimAccVal')) document.getElementById('aimAccVal').textContent = `${pct}%`;
    if (document.getElementById('aimScoreVal')) document.getElementById('aimScoreVal').textContent = `${pct}%`;

    aimRafId = requestAnimationFrame(stepTrack);
  };
  aimRafId = requestAnimationFrame(stepTrack);

  aimTimeLeft = 20.0;
  aimTimerId = setInterval(() => {
    aimTimeLeft = Math.max(0, aimTimeLeft - 0.1);
    const tEl = document.getElementById('aimTimeVal');
    if (tEl) tEl.textContent = `${aimTimeLeft.toFixed(1)}с`;
    if (aimTimeLeft <= 0) {
      stopAimGame();
      layer.innerHTML = '';
      const pct = Math.round((aimTrackOnTargetFrames / Math.max(1, aimTrackTotalFrames)) * 100);
      const rankTitle = pct >= 80 ? '👑 Их Хаан (Laser Aim!)' : pct >= 60 ? '⚔️ Хаан' : pct >= 40 ? '🔥 Баатар' : '🛡️ Зуут';
      saveAimScore('tracking', pct, `${pct}% Lock`);
      aimLastSummaryText = `🏃 MONGOL KHAAD Tracking Aim: ${pct}% Lock (${rankTitle})! https://lhagvadorj0126.github.io/test/#aimlab`;
      showAimResult(`<strong>${rankTitle}</strong><br/>🏃 Tracking Нарийвчлал: <strong style="color:#4ade80;font-size:1.2rem">${pct}%</strong>`);
    }
  }, 100);
}

function showAimResult(html) {
  const ov = document.getElementById('aimOverlay');
  const resEl = document.getElementById('aimOvResult');
  const shareBtn = document.getElementById('aimShareBtn');
  const startBtn = document.getElementById('aimStartBtn');
  if (ov) ov.style.display = 'flex';
  if (resEl) { resEl.style.display = 'block'; resEl.innerHTML = html; }
  if (shareBtn) shareBtn.style.display = 'inline-block';
  if (startBtn) startBtn.textContent = '🔄 ДАХИН ТОГЛОХ';
}

function shareAimResult() {
  if (!aimLastSummaryText) return;
  navigator.clipboard?.writeText(aimLastSummaryText).catch(() => {});
  if (typeof showToast === 'function') {
    showToast('gold', '📋', 'Aim Lab үр дүн хуулагдлаа!', 'Найзууд руугаа Discord/Facebook дээр явуулаад өрсөлдөөрэй!', 3400);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  renderAimLeaderboard();
  initPlayerCompareSelects();
  render5v5VetoGrid();
});


// ===================== 23. TOP 15 PLAYER COMPARE (HEAD-TO-HEAD) =====================
function getComparePlayerPool() {
  const pool = [];
  const seen = new Set();
  const maps = ['de_mirage', 'de_inferno', 'de_dust2', 'de_anubis', 'de_ancient', 'de_nuke'];

  const addPlayer = (name, idx, isExt) => {
    const key = name.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    const rankNum = idx + 1;
    const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const kills = Math.max(950, 18420 - idx * 740);
    const hs = Math.max(34, 72 - idx * 2);
    const kd = +(Math.max(0.88, 2.15 - idx * 0.06)).toFixed(2);
    const elo = Math.max(12000, 62000 - idx * 1150);
    const winrate = Math.max(46, Math.min(78, 69 - Math.floor(idx * 0.85) + (hash % 5)));
    const bestMap = maps[hash % maps.length];

    let rankTier = rankNum <= 10 ? 15 : 14;
    let rankName = rankNum <= 10 ? 'Их Хаан' : 'Хаан';
    let rankColor = rankNum <= 10 ? '#ffd700' : '#f59e0b';
    if (isExt) {
      rankTier = Math.max(4, 14 - Math.floor((rankNum - 14) / 2));
      const mr = (typeof MONGOL_15_RANKS !== 'undefined') ? MONGOL_15_RANKS.find(r => r.tier === rankTier) : null;
      if (mr) { rankName = mr.name; rankColor = mr.color; }
    }
    pool.push({ name, rankNum, kills, hs, kd, elo, winrate, bestMap, rankTier, rankName, rankColor });
  };

  if (typeof TOP15_PLAYERS !== 'undefined') {
    TOP15_PLAYERS.forEach((n, i) => addPlayer(n, i, false));
  }
  if (typeof EXTENDED_RANKED_PLAYERS !== 'undefined') {
    EXTENDED_RANKED_PLAYERS.forEach((n, i) => addPlayer(n, 15 + i, true));
  }
  if (window.steamUser && window.steamUser.name) {
    addPlayer(window.steamUser.name, pool.length, true);
  }
  return pool;
}

function initPlayerCompareSelects() {
  const selA = document.getElementById('cmpPlayerA');
  const selB = document.getElementById('cmpPlayerB');
  if (!selA || !selB) return;
  const pool = getComparePlayerPool();
  const prevA = selA.value;
  const prevB = selB.value;
  const opts = pool.map(p => `<option value="${escLbText(p.name)}">#${p.rankNum} · ${escLbText(p.name)} (${p.rankName})</option>`).join('');
  selA.innerHTML = opts;
  selB.innerHTML = opts;
  selA.value = pool.some(p => p.name === prevA) ? prevA : (pool[0]?.name || '');
  selB.value = pool.some(p => p.name === prevB) ? prevB : (pool[1]?.name || pool[0]?.name || '');
}

window.togglePlayerComparePanel = function() {
  const panel = document.getElementById('lbComparePanel');
  const btn = document.getElementById('lbCompareToggleBtn');
  if (!panel) return;
  const isOpen = panel.style.display !== 'none';
  if (isOpen) {
    panel.style.display = 'none';
    if (btn) btn.classList.remove('active');
  } else {
    initPlayerCompareSelects();
    panel.style.display = 'block';
    if (btn) btn.classList.add('active');
    renderPlayerCompare();
  }
};

window.swapComparePlayers = function() {
  const selA = document.getElementById('cmpPlayerA');
  const selB = document.getElementById('cmpPlayerB');
  if (!selA || !selB) return;
  const tmp = selA.value;
  selA.value = selB.value;
  selB.value = tmp;
  renderPlayerCompare();
};

window.renderPlayerCompare = function() {
  const body = document.getElementById('lbCompareBody');
  const selA = document.getElementById('cmpPlayerA');
  const selB = document.getElementById('cmpPlayerB');
  if (!body || !selA || !selB) return;
  const pool = getComparePlayerPool();
  const a = pool.find(p => p.name === selA.value) || pool[0];
  const b = pool.find(p => p.name === selB.value) || pool[1] || pool[0];
  if (!a || !b) return;

  const metrics = [
    { label: '💀 Нийт Алалт', va: a.kills, vb: b.kills, fmt: v => v.toLocaleString() },
    { label: '🎯 Headshot %', va: a.hs, vb: b.hs, fmt: v => `${v}%` },
    { label: '⚔️ K/D Ratio', va: a.kd, vb: b.kd, fmt: v => v.toFixed(2) },
    { label: '🏆 GDG ELO', va: a.elo, vb: b.elo, fmt: v => v.toLocaleString() },
    { label: '📈 Winrate %', va: a.winrate, vb: b.winrate, fmt: v => `${v}%` }
  ];

  let scoreA = 0;
  let scoreB = 0;
  const rowsHtml = metrics.map(m => {
    const winA = m.va > m.vb;
    const winB = m.vb > m.va;
    if (winA) scoreA++;
    if (winB) scoreB++;
    const maxV = Math.max(m.va, m.vb, 1);
    const pctA = Math.round((m.va / maxV) * 100);
    const pctB = Math.round((m.vb / maxV) * 100);
    return `
      <div class="lbc-metric">
        <div class="lbc-val ${winA ? 'is-win' : ''}">${m.fmt(m.va)}</div>
        <div class="lbc-bars">
          <div class="lbc-bar-track is-left"><div class="lbc-bar-fill is-a ${winA ? 'is-win' : ''}" style="width:${pctA}%"></div></div>
          <span class="lbc-metric-lbl">${m.label}</span>
          <div class="lbc-bar-track is-right"><div class="lbc-bar-fill is-b ${winB ? 'is-win' : ''}" style="width:${pctB}%"></div></div>
        </div>
        <div class="lbc-val ${winB ? 'is-win' : ''}">${m.fmt(m.vb)}</div>
      </div>
    `;
  }).join('');

  const svgA = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(a.rankTier, 34) : '';
  const svgB = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(b.rankTier, 34) : '';
  const verdict = scoreA === scoreB
    ? `🤝 Тэнцүү үзүүлэлттэй байна (${scoreA} – ${scoreB})`
    : scoreA > scoreB
      ? `🏆 Нийт үзүүлэлтээр <strong>${escLbText(a.name)}</strong> давамгайлж байна (${scoreA} – ${scoreB})`
      : `🏆 Нийт үзүүлэлтээр <strong>${escLbText(b.name)}</strong> давамгайлж байна (${scoreB} – ${scoreA})`;

  body.innerHTML = `
    <div class="lbc-heads">
      <div class="lbc-player-card is-a" onclick="if(typeof openPlayerProfile==='function')openPlayerProfile('${a.name.replace(/'/g, "\\'")}')">
        <div class="lbc-svg">${svgA}</div>
        <div>
          <div class="lbc-pname">${escLbText(a.name)} <span class="lbc-rank-tag">#${a.rankNum}</span></div>
          <div class="lbc-psub" style="color:${a.rankColor}">${a.rankName} · 🗺️ ${a.bestMap}</div>
        </div>
      </div>
      <div class="lbc-vs-badge">VS</div>
      <div class="lbc-player-card is-b" onclick="if(typeof openPlayerProfile==='function')openPlayerProfile('${b.name.replace(/'/g, "\\'")}')">
        <div>
          <div class="lbc-pname"><span class="lbc-rank-tag">#${b.rankNum}</span> ${escLbText(b.name)}</div>
          <div class="lbc-psub" style="color:${b.rankColor}">${b.rankName} · 🗺️ ${b.bestMap}</div>
        </div>
        <div class="lbc-svg">${svgB}</div>
      </div>
    </div>
    <div class="lbc-metrics-wrap">${rowsHtml}</div>
    <div class="lbc-verdict">${verdict}</div>
  `;
};


// ===================== 24. 5v5 CUSTOM LOBBY — TEAM BALANCER & BO1/BO3 MAP VETO =====================
const L5_VETO_MAPS = [
  { key: 'de_mirage',   name: 'Mirage',   img: 'assets/images/maps/de_mirage.webp' },
  { key: 'de_dust2',    name: 'Dust2',    img: 'assets/images/maps/de_dust2.webp' },
  { key: 'de_inferno',  name: 'Inferno',  img: 'assets/images/maps/de_inferno.webp' },
  { key: 'de_nuke',     name: 'Nuke',     img: 'assets/images/maps/de_nuke.webp' },
  { key: 'de_ancient',  name: 'Ancient',  img: 'assets/images/maps/de_ancient.webp' },
  { key: 'de_anubis',   name: 'Anubis',   img: 'assets/images/maps/de_anubis.webp' },
  { key: 'de_overpass', name: 'Overpass', img: 'assets/images/maps/de_overpass.webp' }
];

let l5TeamCT = [];
let l5TeamT = [];
let l5VetoFormat = 'bo1'; // 'bo1' | 'bo3'
let l5VetoActions = [];   // [{ key, action: 'ban'|'pick'|'decider', team: 'CT'|'T'|'DECIDER' }]

window.toggleCustom5v5LobbyTool = function() {
  const body = document.getElementById('l5Body');
  const btn = document.getElementById('l5ToggleBtn');
  if (!body) return;
  const open = body.style.display === 'none';
  body.style.display = open ? 'block' : 'none';
  if (btn) btn.textContent = open ? '▲ Хураах' : '▼ Нээх';
  if (open) {
    const ta = document.getElementById('l5PlayersInput');
    if (ta && !ta.value.trim()) fillDemo5v5Players();
    render5v5VetoGrid();
  }
};

window.openCustom5v5LobbyTool = function() {
  const box = document.getElementById('custom5v5LobbyBox');
  const body = document.getElementById('l5Body');
  const btn = document.getElementById('l5ToggleBtn');
  if (body && body.style.display === 'none') {
    body.style.display = 'block';
    if (btn) btn.textContent = '▲ Хураах';
    const ta = document.getElementById('l5PlayersInput');
    if (ta && !ta.value.trim()) fillDemo5v5Players();
    render5v5VetoGrid();
  }
  if (box) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
};

window.fillDemo5v5Players = function() {
  const ta = document.getElementById('l5PlayersInput');
  if (!ta) return;
  ta.value = [
    'bLitz, 2850',
    'Senzu, 2790',
    '910, 2740',
    'Techno4K, 2690',
    'mzinho, 2640',
    'Zolboo_MN, 2410',
    'Khaan_AWP, 2380',
    'TemkaCS, 2290',
    'Tuguldur99, 2180',
    'Anand_Aim, 2120'
  ].join('\n');
  balance5v5Teams(false);
};

window.clearDemo5v5Players = function() {
  const ta = document.getElementById('l5PlayersInput');
  if (ta) { ta.value = ''; ta.focus(); }
  l5TeamCT = [];
  l5TeamT = [];
  render5v5TeamsUI();
};

function parse5v5PlayersInput() {
  const ta = document.getElementById('l5PlayersInput');
  if (!ta) return [];
  return ta.value
    .split(/\r?\n/)
    .map(l => l.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map(line => {
      const parts = line.split(/[,:\-|]+/).map(s => s.trim()).filter(Boolean);
      let name = parts[0] || line;
      let elo = 2000;
      if (parts.length >= 2 && /^\d{3,5}$/.test(parts[1])) {
        elo = parseInt(parts[1], 10);
      } else {
        const m = line.match(/^(.+?)\s+(\d{3,5})$/);
        if (m) { name = m[1].trim(); elo = parseInt(m[2], 10); }
      }
      return { name, elo };
    });
}

window.balance5v5Teams = function(randomMode = false) {
  const players = parse5v5PlayersInput();
  if (players.length < 2) {
    if (typeof showToast === 'function') {
      showToast('info', '⚠️', 'Хамгийн багадаа 2 тоглогчийн нэр бичнэ үү!', 'Жишээ нь "📋 10 Жишээ" товч дээр дарж туршиж болно.', 3000);
    }
    return;
  }

  const ctSize = Math.ceil(players.length / 2);
  if (randomMode) {
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    l5TeamCT = shuffled.slice(0, ctSize);
    l5TeamT = shuffled.slice(ctSize);
  } else {
    // Exact optimal minimum-ELO-difference split (fast for n <= 12)
    const totalElo = players.reduce((s, p) => s + p.elo, 0);
    let bestDiff = Infinity;
    let bestMask = 0;
    const n = players.length;

    const search = (idx, chosen, sum, mask) => {
      if (chosen === ctSize) {
        const diff = Math.abs((totalElo - sum) - sum);
        if (diff < bestDiff) {
          bestDiff = diff;
          bestMask = mask;
        }
        return;
      }
      if (idx >= n || chosen + (n - idx) < ctSize) return;
      search(idx + 1, chosen + 1, sum + players[idx].elo, mask | (1 << idx));
      search(idx + 1, chosen, sum, mask);
    };
    search(0, 0, 0, 0);

    l5TeamCT = [];
    l5TeamT = [];
    for (let i = 0; i < n; i++) {
      if (bestMask & (1 << i)) l5TeamCT.push(players[i]);
      else l5TeamT.push(players[i]);
    }
    l5TeamCT.sort((a, b) => b.elo - a.elo);
    l5TeamT.sort((a, b) => b.elo - a.elo);
  }

  render5v5TeamsUI();
};

function render5v5TeamsUI() {
  const ctList = document.getElementById('l5CtList');
  const tList = document.getElementById('l5TList');
  const ctAvgEl = document.getElementById('l5CtAvg');
  const tAvgEl = document.getElementById('l5TAvg');
  const diffPill = document.getElementById('l5EloDiffPill');
  if (!ctList || !tList) return;

  if (!l5TeamCT.length && !l5TeamT.length) {
    ctList.innerHTML = `<li class="l5-empty">Баг хуваах товч дарна уу</li>`;
    tList.innerHTML = `<li class="l5-empty">Баг хуваах товч дарна уу</li>`;
    if (ctAvgEl) ctAvgEl.textContent = 'Avg: —';
    if (tAvgEl) tAvgEl.textContent = 'Avg: —';
    if (diffPill) diffPill.textContent = '⚖️ ELO зөрүү: —';
    return;
  }

  const avg = arr => arr.length ? Math.round(arr.reduce((s, p) => s + p.elo, 0) / arr.length) : 0;
  const ctAvg = avg(l5TeamCT);
  const tAvg = avg(l5TeamT);
  const diff = Math.abs(ctAvg - tAvg);

  ctList.innerHTML = l5TeamCT.map((p, i) => `<li><span>${i + 1}. ${escLbText(p.name)}</span><span class="l5-p-elo">${p.elo}</span></li>`).join('');
  tList.innerHTML = l5TeamT.map((p, i) => `<li><span>${i + 1}. ${escLbText(p.name)}</span><span class="l5-p-elo">${p.elo}</span></li>`).join('');
  if (ctAvgEl) ctAvgEl.textContent = `Avg: ${ctAvg} ELO`;
  if (tAvgEl) tAvgEl.textContent = `Avg: ${tAvg} ELO`;
  if (diffPill) {
    const label = diff <= 25 ? 'Маш тэнцүү!' : diff <= 80 ? 'Тэнцүү' : 'Зөрүүтэй';
    diffPill.textContent = `⚖️ Δ ${diff} ELO · ${label}`;
    diffPill.style.color = diff <= 25 ? '#4ade80' : diff <= 80 ? '#fde047' : '#f87171';
  }
}

function get5v5VetoStepInfo() {
  const step = l5VetoActions.filter(a => a.action !== 'decider').length;
  if (l5VetoFormat === 'bo1') {
    if (step >= 6) return null;
    return { team: step % 2 === 0 ? 'CT' : 'T', action: 'ban' };
  }
  const bo3Seq = [
    { team: 'CT', action: 'ban' },
    { team: 'T',  action: 'ban' },
    { team: 'CT', action: 'pick' },
    { team: 'T',  action: 'pick' },
    { team: 'CT', action: 'ban' },
    { team: 'T',  action: 'ban' }
  ];
  return bo3Seq[step] || null;
}

window.set5v5VetoFormat = function(fmt) {
  l5VetoFormat = fmt === 'bo3' ? 'bo3' : 'bo1';
  document.getElementById('l5Bo1Btn')?.classList.toggle('active', l5VetoFormat === 'bo1');
  document.getElementById('l5Bo3Btn')?.classList.toggle('active', l5VetoFormat === 'bo3');
  reset5v5Veto();
};

window.reset5v5Veto = function() {
  l5VetoActions = [];
  render5v5VetoGrid();
};

window.click5v5VetoMap = function(mapKey) {
  if (l5VetoActions.some(a => a.key === mapKey)) return;
  const step = get5v5VetoStepInfo();
  if (!step) return;
  l5VetoActions.push({ key: mapKey, action: step.action, team: step.team });

  // If 6 actions done, last remaining map becomes Decider!
  if (l5VetoActions.length === 6) {
    const remaining = L5_VETO_MAPS.find(m => !l5VetoActions.some(a => a.key === m.key));
    if (remaining) {
      l5VetoActions.push({ key: remaining.key, action: 'decider', team: 'DECIDER' });
    }
  }
  render5v5VetoGrid();
};

function render5v5VetoGrid() {
  const grid = document.getElementById('l5VetoGrid');
  const turnEl = document.getElementById('l5VetoTurnText');
  const sumEl = document.getElementById('l5VetoSummary');
  if (!grid) return;

  grid.innerHTML = L5_VETO_MAPS.map(m => {
    const act = l5VetoActions.find(a => a.key === m.key);
    const cls = act ? (act.action === 'ban' ? 'is-banned' : act.action === 'pick' ? 'is-picked' : 'is-decider') : '';
    const badge = act
      ? (act.action === 'ban' ? `❌ ${act.team} BAN` : act.action === 'pick' ? `✅ ${act.team} PICK` : `🏆 DECIDER`)
      : 'Сонгох';
    return `
      <button type="button" class="l5-map-card ${cls}" style="--l5-map-bg:url('${m.img}')" onclick="click5v5VetoMap('${m.key}')">
        <span class="l5-map-name">${m.name}</span>
        <span class="l5-map-badge">${badge}</span>
      </button>
    `;
  }).join('');

  const next = get5v5VetoStepInfo();
  if (turnEl) {
    if (next) {
      const teamTxt = next.team === 'CT' ? '🛡️ Team CT' : '🔥 Team T';
      const actTxt = next.action === 'ban' ? 'BAN хийх мапаа дарна уу' : 'PICK хийх мапаа сонгоно уу';
      turnEl.textContent = `${teamTxt} ээлж — ${actTxt}`;
      turnEl.style.color = next.action === 'pick' ? '#4ade80' : '#fde047';
    } else {
      turnEl.textContent = '✅ Map Veto дууслаа!';
      turnEl.style.color = '#4ade80';
    }
  }

  if (sumEl) {
    const chosen = l5VetoActions
      .filter(a => a.action === 'pick' || a.action === 'decider')
      .map(a => {
        const m = L5_VETO_MAPS.find(x => x.key === a.key);
        return m ? `${m.name} (${a.action === 'decider' ? 'Decider' : a.team + ' Pick'})` : a.key;
      });
    if (chosen.length > 0) {
      sumEl.innerHTML = `🏆 <strong>Тоглох мап (${l5VetoFormat.toUpperCase()}):</strong> ${chosen.join(' ➜ ')}`;
    } else {
      const left = 6 - l5VetoActions.length;
      sumEl.textContent = `🗺️ Мап сонгогдоогүй байна (${left} үйлдэл үлдлээ)`;
    }
  }
}

window.copy5v5LobbySummary = function() {
  const chosen = l5VetoActions
    .filter(a => a.action === 'pick' || a.action === 'decider')
    .map(a => L5_VETO_MAPS.find(x => x.key === a.key)?.name || a.key);
  const targetMatch = (typeof ALL_MATCHES !== 'undefined' && Array.isArray(ALL_MATCHES))
    ? (ALL_MATCHES.find(m => m.status === 'waiting') || ALL_MATCHES[0])
    : null;
  const serverPort = 27050 + (targetMatch ? targetMatch.id : 38);
  const ipCmd = `connect connect.mongolkhaad.gg:${serverPort}`;

  const ctTxt = l5TeamCT.length ? l5TeamCT.map(p => `${p.name} (${p.elo})`).join(', ') : 'Тохируулаагүй';
  const tTxt = l5TeamT.length ? l5TeamT.map(p => `${p.name} (${p.elo})`).join(', ') : 'Тохируулаагүй';
  const mapTxt = chosen.length ? chosen.join(' / ') : 'Сонгоогүй';

  const summary = [
    `⚔️ MONGOL KHAAD 5v5 CUSTOM LOBBY (${l5VetoFormat.toUpperCase()})`,
    `🛡️ TEAM CT: ${ctTxt}`,
    `🔥 TEAM T: ${tTxt}`,
    `🗺️ MAP: ${mapTxt}`,
    `🎮 SERVER: ${ipCmd}`
  ].join('\n');

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(summary).catch(() => {});
  }
  if (typeof showToast === 'function') {
    showToast('gold', '📋', '5v5 Lobby мэдээлэл хуулагдлаа!', `Discord / чат дээр paste хийгээд орно уу · ${ipCmd}`, 4000);
  }
};


// ===================== 25. LUXURY WOW PACK: 3D HOLO CARD (+ PNG EXPORT), TOP 3 PODIUM & CS2 UI SFX =====================

// --- 25A. CS2 Panorama-Style UI Micro-Sound Engine (Web Audio API) ---
let uiSfxEnabled = true;
try {
  const savedSfx = localStorage.getItem('mz_ui_sfx');
  if (savedSfx === 'off') uiSfxEnabled = false;
} catch (e) {}

let _uiAudioCtx = null;
function getUiAudioCtx() {
  if (!_uiAudioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) _uiAudioCtx = new AC();
  }
  if (_uiAudioCtx && _uiAudioCtx.state === 'suspended') {
    _uiAudioCtx.resume().catch(() => {});
  }
  return _uiAudioCtx;
}

function playCs2UiTone(freq, dur, vol, type = 'triangle') {
  if (!uiSfxEnabled) return;
  try {
    const ctx = getUiAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.65), now + dur);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  } catch (e) {}
}

window.toggleUiSfx = function() {
  uiSfxEnabled = !uiSfxEnabled;
  try { localStorage.setItem('mz_ui_sfx', uiSfxEnabled ? 'on' : 'off'); } catch (e) {}
  const btn = document.getElementById('uiSfxToggleBtn');
  if (btn) {
    btn.classList.toggle('active', uiSfxEnabled);
    btn.textContent = uiSfxEnabled ? '🔊 UI Дуу' : '🔇 Дуугүй';
  }
  if (uiSfxEnabled) playCs2UiTone(880, 0.055, 0.045, 'triangle');
};

document.addEventListener('click', (e) => {
  if (!uiSfxEnabled) return;
  const hit = e.target.closest('.nav-link, .lb-tab, .cw-btn-gold, .cw-btn-outline, .card-btn, .hof-podium-card, .lb-compare-toggle-btn');
  if (hit) playCs2UiTone(760, 0.045, 0.032, 'triangle');
}, { passive: true });

// --- 25B. 3D Holographic Esports Trading Card + HD PNG Exporter ---
let currentProfileHoloData = null;

function getHoloCardTier(rankNum) {
  if (rankNum <= 3) {
    return {
      key: 'gold',
      cls: 'is-gold-card',
      badge: '🥇 АЛТАН КАРТ',
      footer: '★ TOP 1–3 GOLD EDITION ★',
      c1: '#fde047',
      c2: '#f59e0b',
      c3: '#fbbf24',
      bgMid: '#241806'
    };
  }
  if (rankNum <= 15) {
    return {
      key: 'silver',
      cls: 'is-silver-card',
      badge: '🥈 МӨНГӨН КАРТ',
      footer: '★ TOP 4–15 SILVER EDITION ★',
      c1: '#f8fafc',
      c2: '#cbd5e1',
      c3: '#93c5fd',
      bgMid: '#131d31'
    };
  }
  if (rankNum <= 50) {
    return {
      key: 'bronze',
      cls: 'is-bronze-card',
      badge: '🥉 ХҮРЭЛ КАРТ',
      footer: '★ TOP 16–50 BRONZE EDITION ★',
      c1: '#fdba74',
      c2: '#cd7f32',
      c3: '#b45309',
      bgMid: '#21120a'
    };
  }
  return {
    key: 'standard',
    cls: 'is-standard-card',
    badge: '⚔️ ТОГЛОГЧ',
    footer: '★ TOP 50-Д ОРЖ ХҮРЭЛ КАРТ НЭЭГЭЭРЭЙ ★',
    c1: '#94a3b8',
    c2: '#64748b',
    c3: '#475569',
    bgMid: '#0d1324'
  };
}

function buildHoloPlayerData(playerName, forcedRankNum) {
  const pool = typeof getComparePlayerPool === 'function' ? getComparePlayerPool() : [];
  const found = pool.find(p => p.name.toLowerCase() === String(playerName || '').toLowerCase());
  const isSelf = !found && window.steamUser && window.steamUser.name && window.steamUser.name.toLowerCase() === String(playerName || '').toLowerCase();

  const name = found ? found.name : (playerName || (window.steamUser && window.steamUser.name) || 'bLitz');
  const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rankNum = (typeof forcedRankNum === 'number' && forcedRankNum > 0)
    ? forcedRankNum
    : (found ? found.rankNum : 51 + (hash % 40));
  const elo = found ? found.elo : (isSelf ? (window.steamUser.elo || 38400) : 24000 + (hash % 24000));
  const hs = found ? found.hs : (48 + (hash % 24));
  const kd = found ? found.kd : +(1.15 + (hash % 85) / 100).toFixed(2);
  const winrate = found ? found.winrate : (54 + (hash % 22));
  const bestMap = found ? found.bestMap : ['de_mirage', 'de_dust2', 'de_inferno', 'de_anubis'][hash % 4];
  const rankTier = found ? found.rankTier : (rankNum <= 10 ? 15 : Math.min(14, Math.max(5, Math.floor(elo / 3800))));
  const mr = (typeof MONGOL_15_RANKS !== 'undefined') ? MONGOL_15_RANKS.find(r => r.tier === rankTier) : null;
  const rankName = found ? found.rankName : (mr ? mr.name : 'Баатар');
  const rankColor = found ? found.rankColor : (mr ? mr.color : '#ffd700');

  const aim = Math.min(99, Math.round(74 + (kd - 0.8) * 18));
  const awp = Math.min(99, Math.round(70 + ((hash * 7) % 27)));
  const clutch = Math.min(99, Math.round(72 + (winrate - 45) * 0.85));
  const ovr = Math.min(99, Math.max(76, Math.round((aim + hs + awp + clutch + Math.min(99, Math.round(elo / 640))) / 5)));
  const cardTier = getHoloCardTier(rankNum);

  return { name, rankNum, elo, hs, kd, winrate, bestMap, rankTier, rankName, rankColor, aim, awp, clutch, ovr, cardTier };
}

function getMongolKhaadCrestSvg(tierKey, size = 112) {
  const palettes = {
    gold:     { s0: '#fffbeb', s1: '#fde047', s2: '#f59e0b', s3: '#b45309', bg0: '#2a1c06', bg1: '#120b03', bg2: '#050402', jewel: '#fffbeb' },
    silver:   { s0: '#ffffff', s1: '#e2e8f0', s2: '#94a3b8', s3: '#475569', bg0: '#1e293b', bg1: '#0f172a', bg2: '#050811', jewel: '#ffffff' },
    bronze:   { s0: '#ffedd5', s1: '#fdba74', s2: '#cd7f32', s3: '#7c2d12', bg0: '#2d170b', bg1: '#160b05', bg2: '#070402', jewel: '#ffedd5' },
    standard: { s0: '#e2e8f0', s1: '#94a3b8', s2: '#64748b', s3: '#334155', bg0: '#1e293b', bg1: '#0f172a', bg2: '#050811', jewel: '#cbd5e1' }
  };
  const p = palettes[tierKey] || palettes.gold;
  const uid = `mkb_${tierKey}_${Math.floor(Math.random() * 99999)}`;
  return `
    <svg class="holo-back-crest-svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${uid}_m" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${p.s0}"/>
          <stop offset="30%" stop-color="${p.s1}"/>
          <stop offset="70%" stop-color="${p.s2}"/>
          <stop offset="100%" stop-color="${p.s3}"/>
        </linearGradient>
        <linearGradient id="${uid}_d" x1="32" y1="8" x2="32" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="${p.bg0}"/>
          <stop offset="55%" stop-color="${p.bg1}"/>
          <stop offset="100%" stop-color="${p.bg2}"/>
        </linearGradient>
      </defs>
      <!-- Twin Imperial Falcon Wings -->
      <path d="M9 22 L1.5 15 L6 26 L2.5 30.5 L10 31.5 Z" fill="url(#${uid}_m)"/>
      <path d="M55 22 L62.5 15 L58 26 L61.5 30.5 L54 31.5 Z" fill="url(#${uid}_m)"/>
      <!-- Royal Shield -->
      <path d="M32 10 L53 18 L51 39 C50 49 41 56 32 60 C23 56 14 49 13 39 L11 18 Z" fill="url(#${uid}_d)" stroke="url(#${uid}_m)" stroke-width="2.5"/>
      <path d="M32 14 L49 20.5 L47.5 38 C46.6 46 39.5 52 32 55.5 C24.5 52 17.4 46 16.5 38 L15 20.5 Z" fill="none" stroke="url(#${uid}_m)" stroke-width="1" opacity="0.6"/>
      <!-- 3-Peak Khan Crown -->
      <path d="M21 15 L23 7 L28.5 11.5 L32 4 L35.5 11.5 L41 7 L43 15 Z" fill="url(#${uid}_m)" stroke="${p.jewel}" stroke-width="0.7"/>
      <circle cx="32" cy="2.6" r="1.9" fill="${p.jewel}"/>
      <!-- Crossed Blades -->
      <path d="M20 46 L44 23 M44 46 L20 23" stroke="url(#${uid}_m)" stroke-width="1.4" stroke-linecap="round" opacity="0.34"/>
      <!-- Geometric MK Monogram -->
      <text x="32" y="42" font-family="Orbitron, sans-serif" font-size="18" font-weight="900" fill="url(#${uid}_m)" text-anchor="middle" letter-spacing="0.5">MK</text>
      <!-- Bottom Diamond -->
      <polygon points="32,47 35,50.5 32,54 29,50.5" fill="url(#${uid}_m)"/>
    </svg>
  `;
}

function renderHoloCardHtml(d) {
  const rankSvg = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(d.rankTier, 74) : '';
  const ct = d.cardTier || getHoloCardTier(d.rankNum);
  const backCrest = getMongolKhaadCrestSvg(ct.key, 114);
  const serial = String(d.rankNum).padStart(3, '0');
  return `
    <div class="holo-card-scene" title="Дарж картын ар талыг эргүүлж харна уу">
      <div class="holo-card-flipper">
        <!-- FRONT FACE -->
        <div class="holo-card holo-face holo-front ${ct.cls}" data-holo-name="${escLbText(d.name)}">
          <div class="holo-foil"></div>
          <div class="holo-glare"></div>
          <div class="holo-inner">
            <div class="holo-edition-pill">${ct.badge}</div>
            <div class="holo-top-row">
              <div class="holo-ovr-box">
                <div class="holo-ovr-num">${d.ovr}</div>
                <div class="holo-ovr-lbl">OVR</div>
                <div class="holo-rank-pill">#${d.rankNum}</div>
              </div>
              <div class="holo-emblem-wrap">
                ${rankSvg}
                <div class="holo-tier-lbl" style="color:${d.rankColor}">${d.rankName.toUpperCase()}</div>
              </div>
            </div>

            <div class="holo-identity">
              <div class="holo-org">🇲🇳 MONGOL KHAAD · CS2</div>
              <div class="holo-name">${escLbText(d.name)}</div>
              <div class="holo-elo-line">${d.elo.toLocaleString()} ELO · 🗺️ ${d.bestMap}</div>
            </div>

            <div class="holo-stats-grid">
              <div class="holo-stat"><strong>${d.aim}</strong><span>AIM</span></div>
              <div class="holo-stat"><strong>${d.hs}%</strong><span>HS</span></div>
              <div class="holo-stat"><strong>${d.awp}</strong><span>AWP</span></div>
              <div class="holo-stat"><strong>${d.clutch}</strong><span>CLUTCH</span></div>
              <div class="holo-stat"><strong>${d.kd.toFixed(2)}</strong><span>K/D</span></div>
              <div class="holo-stat"><strong>${d.winrate}%</strong><span>WIN</span></div>
            </div>

            <div class="holo-footer">
              <span>SEASON 2026</span>
              <span>${ct.footer}</span>
            </div>
          </div>
        </div>

        <!-- BACK FACE (MATCHING GOLD / SILVER / BRONZE CREST + MONGOL KHAAD + L/T) -->
        <div class="holo-card holo-face holo-back ${ct.cls}" data-holo-name="${escLbText(d.name)}">
          <div class="holo-foil"></div>
          <div class="holo-glare"></div>
          <div class="holo-inner holo-back-inner">
            <div class="holo-back-frame">
              <div class="holo-edition-pill">${ct.badge}</div>
              <div class="holo-back-crest-halo">
                ${backCrest}
              </div>
              <div class="holo-back-brand">
                <div class="holo-back-mongol">MONGOL</div>
                <div class="holo-back-khaad">KhaaD</div>
              </div>
              <div class="holo-back-orn">
                <span></span><i>❖ CS2 ARENA ❖</i><span></span>
              </div>
              <div class="holo-back-lt" title="Founders L / T"><span>L</span><i>/</i><span>T</span></div>
              <div class="holo-back-meta">
                <div>connect.mongolkhaad.gg</div>
                <div class="holo-back-serial">OFFICIAL CARD NO. #${serial} · 2026</div>
              </div>
              <div class="holo-footer" style="width:100%;margin-top:auto">
                <span>${ct.footer}</span>
                <span>SEASON 2026</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

window.flipHoloCardIn = function(selector) {
  const root = document.querySelector(selector);
  const scene = root ? root.querySelector('.holo-card-scene') : null;
  if (!scene) return;
  scene.classList.toggle('is-flipped');
  const flipper = scene.querySelector('.holo-card-flipper');
  if (flipper) flipper.style.transform = '';
  playCs2UiTone(680, 0.06, 0.04, 'triangle');
};

function bindHoloCardTilt(rootEl) {
  if (!rootEl) return;
  rootEl.querySelectorAll('.holo-card-scene').forEach(scene => {
    if (scene.dataset.holoBound) return;
    scene.dataset.holoBound = '1';
    const flipper = scene.querySelector('.holo-card-flipper');
    const faces = scene.querySelectorAll('.holo-card');

    scene.addEventListener('click', () => {
      scene.classList.toggle('is-flipped');
      if (flipper) flipper.style.transform = '';
      playCs2UiTone(680, 0.06, 0.04, 'triangle');
    });

    scene.addEventListener('mousemove', (e) => {
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      const rotY = (x - 0.5) * 24;
      const rotX = (0.5 - y) * 20;
      const baseY = scene.classList.contains('is-flipped') ? 180 : 0;
      if (flipper) {
        flipper.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${(baseY + rotY).toFixed(1)}deg) scale(1.03)`;
      }
      faces.forEach(f => {
        f.style.setProperty('--hx', `${(x * 100).toFixed(1)}%`);
        f.style.setProperty('--hy', `${(y * 100).toFixed(1)}%`);
      });
    });

    scene.addEventListener('mouseleave', () => {
      if (flipper) flipper.style.transform = '';
      faces.forEach(f => {
        f.style.setProperty('--hx', '50%');
        f.style.setProperty('--hy', '50%');
      });
    });
  });
}

window.openHoloCardModal = function(playerName, forcedRankNum) {
  const modal = document.getElementById('holoCardModal');
  const stage = document.getElementById('holoModalStage');
  const rewardBar = document.getElementById('holoModalRewardBar');
  const claimBtn = document.getElementById('holoModalClaimBtn');
  const dlBtn = document.getElementById('holoModalDownloadBtn');
  const profBtn = document.getElementById('holoModalProfileBtn');
  if (!modal || !stage) return;
  const data = buildHoloPlayerData(playerName, forcedRankNum);
  if (data.rankNum > 50) {
    if (typeof showToast === 'function') {
      showToast('info', '🔒', `Зөвхөн TOP 1–50 тоглогчид 3D Карттай! (#${data.rankNum})`, 'TOP 50-д орвол 🥉 Хүрэл, TOP 15-д 🥈 Мөнгөн, TOP 3-т 🥇 Алтан карт нээгдэнэ.', 3800);
    }
    return;
  }
  stage.innerHTML = renderHoloCardHtml(data);
  bindHoloCardTilt(stage);

  const tierKey = data.cardTier?.key || 'standard';
  const reward = typeof CARD_TIER_REWARDS !== 'undefined' ? CARD_TIER_REWARDS[tierKey] : null;
  const seasonNum = typeof getCurrentRankSeason === 'function' ? getCurrentRankSeason() : 1;
  const alreadyClaimed = typeof isCardRewardClaimedThisSeason === 'function' ? isCardRewardClaimedThisSeason() : false;

  if (rewardBar) {
    if (reward) {
      rewardBar.style.display = 'block';
      rewardBar.innerHTML = `🎁 <strong>${data.cardTier.badge} БЭЛЭГ (Улирал #${seasonNum}):</strong> ${reward.summary} <small style="display:block;color:#94a3b8;margin-top:2px">Улиралд зөвхөн 1 удаа · Rank Reset хийхэд дахин байр эзлээд авна</small>`;
    } else {
      rewardBar.style.display = 'block';
      rewardBar.innerHTML = `⚔️ TOP 50-д орж <strong>🥉 Хүрэл (5,000 KD)</strong>, TOP 15-д <strong>🥈 Мөнгөн (7 хоног VIP + 10,000 KD)</strong>, TOP 3-т <strong>🥇 Алтан (1 сар VIP+ + 15,000 KD)</strong> бэлэг нээгээрэй!`;
    }
  }
  if (claimBtn) {
    if (!reward) {
      claimBtn.style.display = 'none';
    } else {
      claimBtn.style.display = 'inline-flex';
      claimBtn.disabled = alreadyClaimed;
      claimBtn.textContent = alreadyClaimed ? '✅ Энэ улирлын бэлгээ авсан' : `🎁 Бэлгээ Авах (${reward.shortLabel})`;
      claimBtn.onclick = () => {
        if (claimCardTierReward(tierKey, data.name)) {
          openHoloCardModal(data.name, data.rankNum);
        }
      };
    }
  }

  if (dlBtn) dlBtn.onclick = () => downloadHoloCardPng(data);
  if (profBtn) {
    profBtn.onclick = () => {
      closeHoloCardModal();
      if (typeof openPlayerProfile === 'function') openPlayerProfile(data.name);
    };
  }
  modal.classList.add('open');
  playCs2UiTone(920, 0.06, 0.04, 'triangle');
};

window.closeHoloCardModal = function() {
  document.getElementById('holoCardModal')?.classList.remove('open');
};

window.downloadHoloCardPng = function(dataObj) {
  const d = dataObj || currentProfileHoloData || buildHoloPlayerData('bLitz', 1);
  const ct = d.cardTier || getHoloCardTier(d.rankNum);
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');

  // Metallic tier-matched backdrop (Gold / Silver / Bronze)
  const bg = ctx.createLinearGradient(0, 0, 720, 1040);
  bg.addColorStop(0, '#070b18');
  bg.addColorStop(0.5, ct.bgMid);
  bg.addColorStop(1, '#05070f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 1040);

  // Diagonal holographic sheen beams
  const sheen = ctx.createLinearGradient(0, 120, 720, 820);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.03)');
  sheen.addColorStop(0.42, `${ct.c1}36`);
  sheen.addColorStop(0.62, `${ct.c3}2e`);
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
  ctx.fillStyle = sheen;
  ctx.fillRect(28, 28, 664, 984);

  // Outer & inner metallic tier borders
  const borderGrad = ctx.createLinearGradient(0, 0, 720, 1040);
  borderGrad.addColorStop(0, ct.c1);
  borderGrad.addColorStop(0.5, ct.c2);
  borderGrad.addColorStop(1, ct.c3);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 9;
  ctx.strokeRect(24, 24, 672, 992);
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.strokeRect(42, 42, 636, 956);

  // Top Edition Banner
  ctx.textAlign = 'center';
  ctx.fillStyle = ct.c1;
  ctx.font = '900 22px Orbitron, sans-serif';
  ctx.fillText(ct.badge, 360, 82);

  // OVR & Rank
  ctx.textAlign = 'left';
  ctx.fillStyle = ct.c1;
  ctx.font = '900 116px Orbitron, Arial Black, sans-serif';
  ctx.fillText(String(d.ovr), 72, 198);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '800 28px Orbitron, sans-serif';
  ctx.fillText(`OVR · RANK #${d.rankNum}`, 76, 240);

  // Emblem on right
  ctx.textAlign = 'center';
  ctx.fillStyle = ct.c1;
  ctx.font = '900 72px sans-serif';
  ctx.fillText(d.rankNum <= 3 ? '👑' : (d.rankNum <= 15 ? '⚔️' : '🛡️'), 555, 182);
  ctx.font = '900 26px Orbitron, sans-serif';
  ctx.fillText(d.rankName.toUpperCase(), 555, 232);

  // Divider glow
  const divG = ctx.createLinearGradient(70, 0, 650, 0);
  divG.addColorStop(0, 'transparent');
  divG.addColorStop(0.5, ct.c1);
  divG.addColorStop(1, 'transparent');
  ctx.fillStyle = divG;
  ctx.fillRect(70, 296, 580, 3);

  // Player Name & Org
  ctx.fillStyle = ct.c2;
  ctx.font = '800 24px Orbitron, sans-serif';
  ctx.fillText('MONGOL KHAAD · GDG CS2 SERVER', 360, 365);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px Orbitron, Arial Black, sans-serif';
  ctx.fillText(d.name.slice(0, 16), 360, 448);

  ctx.fillStyle = ct.c1;
  ctx.font = '800 30px Orbitron, sans-serif';
  ctx.fillText(`${d.elo.toLocaleString()} ELO  ·  ${d.bestMap}`, 360, 502);

  // 6 Stat Tiles (2x3)
  const tiles = [
    { lbl: 'AIM', val: String(d.aim) },
    { lbl: 'HEADSHOT', val: `${d.hs}%` },
    { lbl: 'AWP', val: String(d.awp) },
    { lbl: 'CLUTCH', val: String(d.clutch) },
    { lbl: 'K/D RATIO', val: d.kd.toFixed(2) },
    { lbl: 'WINRATE', val: `${d.winrate}%` }
  ];
  tiles.forEach((t, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const tx = 74 + col * 296;
    const ty = 556 + row * 124;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(tx, ty, 276, 102);
    ctx.strokeStyle = `${ct.c1}66`;
    ctx.lineWidth = 2;
    ctx.strokeRect(tx, ty, 276, 102);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ade80';
    ctx.font = '900 44px Orbitron, Arial Black, sans-serif';
    ctx.fillText(t.val, tx + 138, ty + 54);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '800 20px Orbitron, sans-serif';
    ctx.fillText(t.lbl, tx + 138, ty + 84);
  });

  // Footer
  ctx.textAlign = 'center';
  ctx.fillStyle = ct.c1;
  ctx.font = '800 22px Orbitron, sans-serif';
  ctx.fillText(ct.footer, 360, 968);

  const link = document.createElement('a');
  link.download = `mongolkhaad-card-${d.name.replace(/[^a-zA-Z0-9_-]/g, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();

  if (typeof showToast === 'function') {
    showToast('gold', '📸', '3D Holo Карт PNG зургаар татагдлаа!', `${d.name} (OVR ${d.ovr}) — Instagram Story / Discord дээр хуваалцаарай!`, 3600);
  }
};

function renderProfileHoloCard() {
  const mount = document.getElementById('profHoloCardMount');
  const actionsWrap = document.querySelector('#profHoloShowcase .phs-actions');
  const titleEl = document.querySelector('#profHoloShowcase .phs-title');
  const descEl = document.querySelector('#profHoloShowcase .phs-desc');
  if (!mount) return;

  const userName = (window.steamUser && window.steamUser.name)
    ? window.steamUser.name
    : (typeof linkedDiscordUser !== 'undefined' && linkedDiscordUser ? linkedDiscordUser.username.split('#')[0] : 'Khaad_Player');
  const data = buildHoloPlayerData(userName);
  currentProfileHoloData = data;

  if (data.rankNum > 50) {
    if (titleEl) titleEl.textContent = `3D Карт Түгжээтэй Байна (Одоогийн байр: #${data.rankNum})`;
    if (descEl) {
      descEl.innerHTML = 'Зөвхөн <strong>TOP 50</strong>-д багтсан тоглогчид 3D Holo Карт болон картын бэлэг авна: <strong>🥇 #1–#3 Алтан</strong> · <strong>🥈 #4–#15 Мөнгөн</strong> · <strong>🥉 #16–#50 Хүрэл</strong>.';
    }
    if (actionsWrap) {
      actionsWrap.innerHTML = `<button type="button" class="cw-btn-gold" onclick="navigatePage('leaderboard')">🏆 TOP 50 Чансаа & Картууд Харах</button>`;
    }
    mount.innerHTML = `
      <div class="holo-locked-card">
        <div class="hlc-lock">🔒</div>
        <div class="hlc-rank">Одоогийн байр: #${data.rankNum}</div>
        <div class="hlc-title">TOP 50-д орж 3D Картаа нээгээрэй!</div>
        <div class="hlc-tiers">
          <span style="color:#fde047">🥇 #1–3 Алтан</span>
          <span style="color:#e2e8f0">🥈 #4–15 Мөнгөн</span>
          <span style="color:#fdba74">🥉 #16–50 Хүрэл</span>
        </div>
      </div>
    `;
    return;
  }

  if (titleEl) titleEl.textContent = `Таны ${data.cardTier.badge} (#${data.rankNum})`;
  if (descEl) {
    descEl.innerHTML = 'Карт дээрээ дарж эргүүлэн <strong>ар талын Mongol KhaaD сүлд & L/T тамгыг</strong> хараад, өөрийн картаа <strong>HD PNG зургаар татаж</strong> хуваалцаарай!';
  }
  if (actionsWrap) {
    actionsWrap.innerHTML = `
      <button type="button" class="cw-btn-gold" id="profClaimCardRewardBtn" onclick="claimCurrentHoloCardReward()">🎁 Картын Бэлгээ Авах</button>
      <button type="button" class="cw-btn-outline" onclick="flipHoloCardIn('#profHoloCardMount')">🔄 Ар талыг харах</button>
      <button type="button" class="cw-btn-outline" onclick="downloadHoloCardPng(currentProfileHoloData)">📸 PNG Татах</button>
      <button type="button" class="cw-btn-outline" onclick="openHoloCardModal(currentProfileHoloData.name, currentProfileHoloData.rankNum)">🔍 Бүтэн Харах</button>
    `;
  }
  mount.innerHTML = renderHoloCardHtml(data);
  bindHoloCardTilt(mount);
  if (typeof updateProfileClaimButtonUI === 'function') updateProfileClaimButtonUI();
}

// --- 25C. 🏆 Hall of Fame — 3D TOP 3 Imperial Podium Stage ---
function renderTop3PodiumStage() {
  const stage = document.getElementById('top3PodiumStage');
  if (!stage || typeof TOP15_PLAYERS === 'undefined' || typeof TOP15_CONFIG === 'undefined') return;
  const tab = typeof activeTop15Tab !== 'undefined' ? activeTop15Tab : 'kills';
  const cfg = TOP15_CONFIG[tab] || TOP15_CONFIG.kills;
  const offset = Object.keys(TOP15_CONFIG).indexOf(tab);

  const top3 = [0, 1, 2].map(i => {
    const name = TOP15_PLAYERS[(i + offset * 2) % TOP15_PLAYERS.length];
    const elo = 62000 - i * 1150;
    const kd = (2.15 - i * 0.06).toFixed(2);
    const hs = 72 - i * 2;
    let mainStat = '';
    if (tab === 'kz') mainStat = `00:${(cfg.base + i * cfg.step).toFixed(2)}`;
    else if (tab === 'knife') mainStat = `🗡️ ${cfg.base - i * cfg.step}`;
    else if (tab === 'zeus') mainStat = `⚡ ${cfg.base - i * cfg.step}`;
    else mainStat = `${(cfg.base - i * cfg.step).toLocaleString()} ${cfg.unit}`;
    return { pos: i + 1, name, elo, kd, hs, mainStat };
  });

  // Visual order: #2 (left), #1 (elevated center), #3 (right)
  const order = [top3[1], top3[0], top3[2]];
  const rankSvg = typeof getMongolRankSvg === 'function' ? getMongolRankSvg(15, 42) : '👑';
  const medals = { 1: '🥇 #1 ИХ ХААН', 2: '🥈 #2 ИХ ХААН', 3: '🥉 #3 ИХ ХААН' };

  stage.innerHTML = `
    <div class="hof-head">
      <span>🏛️ ИХ ХААДЫН АЛТАН ТАНХИМ — TOP 3 PODIUM</span>
      <span class="hof-hint">🥇 #1–3 Алтан · 🥈 #4–15 Мөнгөн · 🥉 #16–50 Хүрэл 3D Карт</span>
    </div>
    <div class="hof-podium-grid">
      ${order.map(p => {
        const safeJs = p.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
        return `
          <div class="hof-podium-card is-pos-${p.pos}" onclick="openHoloCardModal('${safeJs}', ${p.pos})">
            ${p.pos === 1 ? '<div class="hof-spotlight"></div><div class="hof-float-crown">👑</div>' : ''}
            <div class="hof-pos-pill">${medals[p.pos]}</div>
            <div class="hof-svg">${rankSvg}</div>
            <div class="hof-name">${escLbText(p.name)}</div>
            <div class="hof-main-stat">${p.mainStat}</div>
            <div class="hof-sub-stats">
              <span>K/D <strong>${p.kd}</strong></span>
              <span>HS <strong>${p.hs}%</strong></span>
              <span>ELO <strong>${p.elo.toLocaleString()}</strong></span>
            </div>
            <div class="hof-card-cta">🃏 3D Holo Карт Харах</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

// Hook Top 3 Podium into Top 15 leaderboard renders & Holo Card into Profile renders
const _origRenderTop15ForPodium = window.renderLeaderboard;
window.renderLeaderboard = function() {
  if (typeof _origRenderTop15ForPodium === 'function') _origRenderTop15ForPodium();
  renderTop3PodiumStage();
};

const _origSwitchLBTabForPodium = window.switchLBTab;
window.switchLBTab = function(tab) {
  if (typeof _origSwitchLBTabForPodium === 'function') _origSwitchLBTabForPodium(tab);
  renderTop3PodiumStage();
};

const _origRenderProfileForHolo = window.renderMyProfilePage;
window.renderMyProfilePage = function() {
  if (typeof _origRenderProfileForHolo === 'function') _origRenderProfileForHolo();
  renderProfileHoloCard();
};

window.addEventListener('DOMContentLoaded', () => {
  const sfxBtn = document.getElementById('uiSfxToggleBtn');
  if (sfxBtn) {
    sfxBtn.classList.toggle('active', uiSfxEnabled);
    sfxBtn.textContent = uiSfxEnabled ? '🔊 UI Дуу' : '🔇 Дуугүй';
  }
  renderTop3PodiumStage();
  renderProfileHoloCard();
  renderCardRewardsShowcase();
  syncOwnerSeasonBadge();
  startCardRewardCountdown();
  renderEsportsLiveTicker();
});

// --- Owner Panel Live Ticker Editor (Synced Globally via site-config.json) ---
const DEFAULT_TICKER_ITEMS = [
  '🔥 LIVE 5v5: Team bLitz 11–9 Team Senzu (de_mirage)',
  '👑 TOP 1 ИХ ХААН: bLitz · 62,000 ELO · 72% HS',
  '🏆 1 САРЫН ЦОМ: 8 Клан Playoff · Шагналын сан 500,000 KD',
  '⚡ 45 СЕРВЕР ОНЛАЙН: 16ms УБ Node · 128-Tick · Skin Changer',
  '🃏 ШИНЭ: 3D Holographic Тоглогчийн Картаа PNG зургаар татаж ав!'
];

function getActiveTickerItems() {
  try {
    const cfg = typeof getOwnerConfig === 'function' ? getOwnerConfig() : {};
    if (Array.isArray(cfg.tickerItems) && cfg.tickerItems.length > 0) {
      return cfg.tickerItems.filter(x => String(x || '').trim());
    }
  } catch (e) {}
  return DEFAULT_TICKER_ITEMS;
}

function renderEsportsLiveTicker() {
  const track = document.getElementById('esportsTickerTrack');
  const items = getActiveTickerItems();
  if (track && items.length > 0) {
    const doubled = [...items, ...items];
    track.innerHTML = doubled.map(line => `<span>${escLbText(line)}</span>`).join('');
  }
  const ta = document.getElementById('ownerTickerInput');
  if (ta && document.activeElement !== ta) {
    ta.value = items.join('\n');
  }
}

window.ownerSaveTicker = function() {
  const ta = document.getElementById('ownerTickerInput');
  if (!ta || typeof getOwnerConfig !== 'function' || typeof saveOwnerConfig !== 'function') return;
  const lines = ta.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, 12);
  if (lines.length === 0) {
    if (typeof showToast === 'function') {
      showToast('info', '⚠️', 'Хамгийн багадаа 1 мөр зар бичнэ үү!', '', 2600);
    }
    return;
  }
  const cfg = getOwnerConfig();
  cfg.tickerItems = lines;
  saveOwnerConfig(cfg);
  renderEsportsLiveTicker();
  if (typeof pushGlobalSiteConfigToGitHub === 'function') {
    pushGlobalSiteConfigToGitHub(false);
  }
  if (typeof showToast === 'function') {
    showToast('success', '🎬', 'Дээд гүйдэг зар шинэчлэгдлээ!', `Нийт ${lines.length} мөр зар дээр гүйж эхэллээ.`, 3200);
  }
};

window.ownerResetTicker = function() {
  if (typeof getOwnerConfig !== 'function' || typeof saveOwnerConfig !== 'function') return;
  const cfg = getOwnerConfig();
  cfg.tickerItems = [];
  saveOwnerConfig(cfg);
  renderEsportsLiveTicker();
  if (typeof pushGlobalSiteConfigToGitHub === 'function') {
    pushGlobalSiteConfigToGitHub(false);
  }
  if (typeof showToast === 'function') {
    showToast('info', '↺', 'Гүйдэг зар анхдагч байдалд орлоо', '', 2600);
  }
};


// ===================== 26. TIERED CARD REWARDS (1x PER RANK RESET SEASON) + COUNTDOWN =====================
const MZ_CARD_REWARDS_KEY = 'mz_card_rewards_claimed_v1';

const CARD_TIER_REWARDS = {
  gold: {
    key: 'gold',
    rankRange: '#1 – #3',
    badge: '🥇 АЛТАН КАРТ',
    shortLabel: '1 сар VIP+ & 15k KD',
    coins: 15000,
    vipId: 'vip_plus',
    vipName: 'VIP+',
    vipEmoji: '💎',
    vipColor: '#a855f7',
    vipDuration: '1 сар (30 хоног)',
    summary: '💎 1 сарын VIP+ эрх + 🪙 15,000 Khaad Coin',
    perks: ['💎 1 сарын VIP+ эрх (Бүх сервер)', '🪙 +15,000 Khaad Coin бэлэг', '👑 Алтан 3D Holo Карт & PNG']
  },
  silver: {
    key: 'silver',
    rankRange: '#4 – #15',
    badge: '🥈 МӨНГӨН КАРТ',
    shortLabel: '7 хоног VIP & 10k KD',
    coins: 10000,
    vipId: 'vip',
    vipName: 'VIP',
    vipEmoji: '⭐',
    vipColor: '#38bdf8',
    vipDuration: '7 хоног',
    summary: '⭐ 7 хоногийн VIP эрх + 🪙 10,000 Khaad Coin',
    perks: ['⭐ 7 хоногийн VIP эрх', '🪙 +10,000 Khaad Coin бэлэг', '🥈 Мөнгөн 3D Holo Карт & PNG']
  },
  bronze: {
    key: 'bronze',
    rankRange: '#16 – #50',
    badge: '🥉 ХҮРЭЛ КАРТ',
    shortLabel: '5,000 Khaad Coin',
    coins: 5000,
    vipId: null,
    vipName: null,
    vipEmoji: null,
    vipColor: null,
    vipDuration: null,
    summary: '🪙 5,000 Khaad Coin бэлэг',
    perks: ['🪙 +5,000 Khaad Coin бэлэг', '🥉 Хүрэл 3D Holo Карт & PNG', '⚔️ TOP 15 руу ахиж VIP нээх']
  }
};

function getCurrentRankSeason() {
  try {
    if (typeof getOwnerConfig === 'function') {
      const cfg = getOwnerConfig();
      return Math.max(1, parseInt(cfg.rankSeason, 10) || 1);
    }
  } catch (e) {}
  return 1;
}

function getClaimedCardRewardsMap() {
  try {
    return JSON.parse(localStorage.getItem(MZ_CARD_REWARDS_KEY) || '{}') || {};
  } catch (e) {
    return {};
  }
}

function isCardRewardClaimedThisSeason() {
  const season = getCurrentRankSeason();
  const map = getClaimedCardRewardsMap();
  return !!map[`season_${season}`];
}

function getClaimedRecordThisSeason() {
  const season = getCurrentRankSeason();
  const map = getClaimedCardRewardsMap();
  return map[`season_${season}`] || null;
}

window.claimCardTierReward = function(tierKey, playerName) {
  const reward = CARD_TIER_REWARDS[tierKey];
  if (!reward) return false;
  const season = getCurrentRankSeason();
  const map = getClaimedCardRewardsMap();
  const sKey = `season_${season}`;

  if (map[sKey]) {
    if (typeof showToast === 'function') {
      showToast('info', '✅', `Улирал #${season}-ийн картын бэлгээ авсан байна!`, 'Зөвхөн 1 удаа авна — Rank Reset хийгдэхэд дахин байр эзлээд шинээр бэлгээ аваарай.', 4200);
    }
    return false;
  }

  // Grant Khaad Coins
  if (typeof mzBalance !== 'undefined') {
    mzBalance += reward.coins;
    if (typeof updateMzWalletUI === 'function') updateMzWalletUI();
  }

  // Grant VIP / VIP+ Rank if Gold or Silver
  if (reward.vipId) {
    if (typeof activeRankId !== 'undefined') activeRankId = reward.vipId;
    if (typeof currentRank !== 'undefined') {
      currentRank = {
        id: reward.vipId,
        name: reward.vipName,
        emoji: reward.vipEmoji,
        color: reward.vipColor,
        durationText: reward.vipDuration
      };
    }
    const rankText = document.getElementById('userRankText');
    if (rankText) rankText.textContent = `${reward.vipName} (${reward.vipDuration})`;
    const shopRankEl = document.getElementById('shopCurrentRank');
    if (shopRankEl) shopRankEl.innerHTML = `<span style="color:${reward.vipColor};font-weight:800">${reward.vipEmoji} ${reward.vipName}</span> · ${reward.vipDuration} (Картын бэлэг)`;
    if (typeof updateVipColorLockUI === 'function') updateVipColorLockUI();
    if (typeof renderExactRanksShop === 'function') renderExactRanksShop();
  }

  if (typeof ownedItems !== 'undefined' && Array.isArray(ownedItems)) {
    ownedItems.unshift(`${reward.badge} Бэлэг (Улирал #${season}): ${reward.summary}`);
    if (typeof renderOwnedStrip === 'function') renderOwnedStrip();
  }

  map[sKey] = {
    tier: tierKey,
    badge: reward.badge,
    summary: reward.summary,
    player: playerName || (window.steamUser && window.steamUser.name) || 'Тоглогч',
    claimedAt: new Date().toISOString()
  };
  try { localStorage.setItem(MZ_CARD_REWARDS_KEY, JSON.stringify(map)); } catch (e) {}

  playCs2UiTone(1046, 0.11, 0.055, 'triangle');
  setTimeout(() => playCs2UiTone(1318, 0.14, 0.05, 'triangle'), 90);

  if (typeof showToast === 'function') {
    showToast('gold', '🎁', `${reward.badge} бэлэг амжилттай авлаа!`, `${reward.summary} · Улирал #${season} (Дараагийн Rank Reset хүртэл 1 удаа)`, 5000);
  }
  if (typeof pushLiveDrop === 'function') {
    const who = playerName || (window.steamUser && window.steamUser.name) || 'Тоглогч';
    pushLiveDrop(`🎁 <strong>${escLbText(who)}</strong> ${reward.badge}-ийн бэлэг (${reward.shortLabel}) авлаа!`);
  }

  renderCardRewardsShowcase();
  updateProfileClaimButtonUI();
  return true;
};

window.claimCurrentHoloCardReward = function() {
  const d = currentProfileHoloData || buildHoloPlayerData((window.steamUser && window.steamUser.name) || 'bLitz');
  const tierKey = d.cardTier?.key;
  if (!tierKey || !CARD_TIER_REWARDS[tierKey]) {
    if (typeof showToast === 'function') {
      showToast('info', '⚔️', 'TOP 50-д орж бэлгээ нээгээрэй!', 'Хүрэл (#16–50), Мөнгөн (#4–15), Алтан (#1–3) карттай тоглогчид бэлэг авна.', 3600);
    }
    return;
  }
  claimCardTierReward(tierKey, d.name);
};

function updateProfileClaimButtonUI() {
  const btn = document.getElementById('profClaimCardRewardBtn');
  if (!btn) return;
  const d = currentProfileHoloData;
  const tierKey = d?.cardTier?.key;
  const reward = tierKey ? CARD_TIER_REWARDS[tierKey] : null;
  const claimed = isCardRewardClaimedThisSeason();
  if (!reward) {
    btn.textContent = '⚔️ TOP 50-д орж бэлэг нээх';
    btn.disabled = true;
  } else if (claimed) {
    btn.textContent = '✅ Энэ улирлын бэлгээ авсан';
    btn.disabled = true;
  } else {
    btn.textContent = `🎁 Бэлгээ Авах (${reward.shortLabel})`;
    btn.disabled = false;
  }
}

function renderCardRewardsShowcase() {
  const box = document.getElementById('cardRewardsShowcase');
  if (!box) return;
  const season = getCurrentRankSeason();
  const claimedRec = getClaimedRecordThisSeason();
  const myData = currentProfileHoloData || buildHoloPlayerData((window.steamUser && window.steamUser.name) || 'bLitz');
  const myTierKey = myData.cardTier?.key || 'bronze';

  box.innerHTML = `
    <div class="crs-header">
      <div>
        <div class="crs-title">🎁 КАРТЫН ШАГНАЛЫН САН · УЛИРАЛ #${season}</div>
        <div class="crs-sub">Улирал бүрд <strong>зөвхөн 1 удаа</strong> авна · <strong>Rank Reset</strong> хийгдэхэд дахин байр эзлээд шинээр бэлгээ авна!</div>
      </div>
      <div class="crs-timer-pill">
        <span>⏳ Rank Reset хүртэл:</span>
        <strong id="cardRewardCountdown">--ө --ц --м --с</strong>
      </div>
    </div>

    <div class="crs-grid">
      ${['gold', 'silver', 'bronze'].map(k => {
        const r = CARD_TIER_REWARDS[k];
        const isMyTier = myTierKey === k;
        const isClaimedThis = claimedRec && claimedRec.tier === k;
        const disabled = !!claimedRec;
        const btnTxt = isClaimedThis
          ? '✅ Бэлгээ авсан (Rank Reset хүлээнэ)'
          : (claimedRec ? '🔒 Энэ улиралд 1 удаа авсан' : `🎁 ${r.shortLabel} Авах`);
        return `
          <div class="crs-card is-${k} ${isMyTier ? 'is-my-tier' : ''}">
            <div class="crs-card-top">
              <span class="crs-badge">${r.badge}</span>
              <span class="crs-range">${r.rankRange}</span>
            </div>
            <div class="crs-main-prize">${r.summary}</div>
            <ul class="crs-perks">
              ${r.perks.map(p => `<li>✓ ${p}</li>`).join('')}
            </ul>
            <div style="display:flex;gap:6px;margin-top:auto">
              <button type="button" class="crs-claim-btn is-${k}" style="flex:1" ${disabled ? 'disabled' : ''} onclick="claimCardTierReward('${k}')">
                ${btnTxt}
              </button>
              <button type="button" class="cw-btn-outline" style="padding:8px 10px;font-size:0.74rem;white-space:nowrap" onclick="openHoloCardModal('${k === 'gold' ? 'bLitz' : (k === 'silver' ? 'Techno4K' : 'DarkMeister')}', ${k === 'gold' ? 1 : (k === 'silver' ? 4 : 16)})" title="3D Картын загвар харах">
                👁️ Карт
              </button>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  updateProfileClaimButtonUI();
}

function startCardRewardCountdown() {
  if (window._mzSeasonCountdownStarted) return;
  window._mzSeasonCountdownStarted = true;
  const tick = () => {
    if (document.hidden) return;
    const el = document.getElementById('cardRewardCountdown');
    if (!el) return;
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
    const diff = Math.max(0, nextMonth.getTime() - now.getTime());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.textContent = `${d}ө ${String(h).padStart(2, '0')}ц ${String(m).padStart(2, '0')}м ${String(s).padStart(2, '0')}с`;
  };
  tick();
  setInterval(tick, 1000);
}

function syncOwnerSeasonBadge() {
  const el = document.getElementById('ownerSeasonBadge');
  if (el) el.textContent = `Улирал #${getCurrentRankSeason()}`;
}

window.ownerTriggerRankReset = function() {
  if (typeof getOwnerConfig !== 'function' || typeof saveOwnerConfig !== 'function') return;
  const curSeason = getCurrentRankSeason();
  const nextSeason = curSeason + 1;
  if (!confirm(`Улирал #${curSeason}-ийг хааж, Rank Reset хийн Улирал #${nextSeason}-ийг эхлүүлэх үү?\nБүх Алтан / Мөнгөн / Хүрэл карт эзэмшигчид шинэ улирлын бэлгээ дахин 1 удаа авах боломжтой болно.`)) {
    return;
  }
  const cfg = getOwnerConfig();
  cfg.rankSeason = nextSeason;
  saveOwnerConfig(cfg);
  syncOwnerSeasonBadge();
  renderCardRewardsShowcase();
  if (typeof pushGlobalSiteConfigToGitHub === 'function') {
    pushGlobalSiteConfigToGitHub(false);
  }
  if (typeof showToast === 'function') {
    showToast('gold', '🔄', `Rank Reset амжилттай! Улирал #${nextSeason} эхэллээ!`, 'Шинэ улирлын Алтан, Мөнгөн, Хүрэл картын бэлгүүд дахин нээгдлээ.', 4500);
  }
};


// ===================== 27. LIVE CS2 BACKEND API CONNECTOR (site-config.json -> apiBaseUrl) =====================
window.LIVE_CS2_API_URL = '';
window.LIVE_TOP15_MAP = {};
let liveCs2PollTimer = null;

async function fetchLiveServersStatus() {
  if (!window.LIVE_CS2_API_URL) return;
  try {
    const res = await fetch(`${window.LIVE_CS2_API_URL}/api/servers`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.servers)) return;

    let changed = false;
    data.servers.forEach(srv => {
      const target = COMMUNITY_SERVERS.find(c => c.id === srv.id);
      if (!target) return;
      target.players = Number(srv.players || 0);
      if (srv.maxPlayers) target.maxPlayers = Number(srv.maxPlayers);
      if (srv.online && srv.map) target.map = srv.map;
      if (typeof srv.ping === 'number') target.basePing = srv.ping;
      if (srv.ip) target.ip = srv.ip;
      changed = true;
    });
    if (changed && typeof renderCommunityServers === 'function') {
      renderCommunityServers();
    }
  } catch (e) {}
}

async function fetchLiveTop15ForTab(tab) {
  if (!window.LIVE_CS2_API_URL) return;
  const t = tab || activeTop15Tab || 'kills';
  try {
    const res = await fetch(`${window.LIVE_CS2_API_URL}/api/top15?tab=${encodeURIComponent(t)}&limit=50`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.players) || !data.players.length) return;

    const map = {};
    data.players.forEach(p => { map[p.name] = p; });
    window.LIVE_TOP15_MAP[t] = map;

    const top15Names = data.players.slice(0, 15).map(p => p.name);
    if (top15Names.length) {
      TOP15_PLAYERS.splice(0, TOP15_PLAYERS.length, ...top15Names);
    }
    const extNames = data.players.slice(15, 50).map(p => p.name);
    if (extNames.length) {
      EXTENDED_RANKED_PLAYERS.splice(0, EXTENDED_RANKED_PLAYERS.length, ...extNames);
    }
    if (typeof renderTop15Leaderboard === 'function') renderTop15Leaderboard();
  } catch (e) {}
}

async function fetchLiveBanlist() {
  if (!window.LIVE_CS2_API_URL || typeof BANLIST_DATA === 'undefined') return;
  try {
    const res = await fetch(`${window.LIVE_CS2_API_URL}/api/bans?limit=50`, { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.ok || !Array.isArray(data.bans) || !data.bans.length) return;

    const mapped = data.bans.map(b => {
      const durMin = Number(b.duration || 0);
      const isPerm = durMin === 0;
      const isExpired = String(b.status || '').toUpperCase() === 'EXPIRED' || String(b.status || '').toUpperCase() === 'UNBANNED';
      return {
        date: b.created ? String(b.created).slice(0, 10) : 'Саяхан',
        name: b.player_name || 'Unknown',
        steamId: String(b.player_steamid || ''),
        reason: b.reason || 'Дүрэм зөрчсөн',
        admin: b.admin_name || 'Admin',
        duration: isPerm ? 'Бүрмөсөн' : (durMin >= 1440 ? `${Math.round(durMin / 1440)} хоног` : `${durMin} мин`),
        type: isPerm ? 'cheat' : 'temp',
        status: isExpired ? 'expired' : (isPerm ? 'perm' : 'temp')
      };
    });
    BANLIST_DATA.splice(0, BANLIST_DATA.length, ...mapped);
    if (typeof renderBanlist === 'function') renderBanlist();
  } catch (e) {}
}

function initLiveCs2ApiSync(baseUrl) {
  const cleanUrl = String(baseUrl || '').replace(/\/+$/, '');
  if (!cleanUrl || window.LIVE_CS2_API_URL === cleanUrl) return;
  window.LIVE_CS2_API_URL = cleanUrl;

  fetchLiveServersStatus();
  fetchLiveTop15ForTab(activeTop15Tab);
  fetchLiveBanlist();

  if (liveCs2PollTimer) clearInterval(liveCs2PollTimer);
  liveCs2PollTimer = setInterval(() => {
    fetchLiveServersStatus();
    fetchLiveTop15ForTab(activeTop15Tab);
  }, 20000);
}
