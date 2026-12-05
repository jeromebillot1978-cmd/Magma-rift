'use strict';
/* =========================================================
   RENDU DE LA SCÈNE (Canvas 2D)
   Décor par zone mis en cache · cœur de magma · machines · créatures · boss
   Particules et textes flottants en pool (pas de garbage collection) · évènements très visibles
   ========================================================= */
const FX = (() => {
  let cv, g, W = 0, H = 0, DPR = 1, tt = 0;
  let bg = null, bgKey = '';
  let hurtA = 0, deathA = 0, lvlA = 0, majorA = 0; const bombs = [], scorch = [], beams = [];
  let shakeA = 0, flashA = 0, flashC = '#fff', squash = 0, ventA = 0, catasA = 0, evFxA = 0, evType = null, bossFx = null, bossA = 0, coreGlow = 0;
  const C = { x: 0, y: 0, r: 60 };
  // veines de lave du cœur (coordonnées en rayons, calculées une fois)
  const VEINS = (() => { const out = []; let s = 7; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 9; i++) { let a = i * 0.7 + R() * 0.5, r = 0.1 + R() * 0.15; const v = [Math.cos(a) * r, Math.sin(a) * r];
      while (r < 0.98) { r += 0.12 + R() * 0.14; a += (R() - 0.5) * 0.7; v.push(Math.cos(a) * Math.min(r, 0.99), Math.sin(a) * Math.min(r, 0.99)); } out.push(v);
      if (i % 3 === 0) { const j = 2 + 2 * (R() * (v.length / 2 - 2) | 0), b = [v[j], v[j + 1]]; let x = v[j], y = v[j + 1], aa = a + 1.2; for (let k = 0; k < 3; k++) { x += Math.cos(aa) * 0.13; y += Math.sin(aa) * 0.13; aa += (R() - 0.5); b.push(x, y); } out.push(b); } }
    return out; })();

  /* ---------- Pools ---------- */
  const PN = 700, P = Array.from({ length: PN }, () => ({ on: false, x: 0, y: 0, vx: 0, vy: 0, l: 0, m: 1, s: 2, c: '#fff', gr: 0 }));
  let pi = 0;
  function part(x, y, vx, vy, life, size, col, grav = 300) { const p = P[pi]; pi = (pi + 1) % PN; p.on = true; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.l = life; p.m = life; p.s = size; p.c = col; p.gr = grav; }
  function burst(x, y, n, col, sp = 260) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = sp * (0.3 + Math.random()); part(x, y, Math.cos(a) * v, Math.sin(a) * v - 80, 0.5 + Math.random() * 0.6, 2 + Math.random() * 3, col); } }
  const FN = 70, FL = Array.from({ length: FN }, () => ({ on: false, x: 0, y: 0, vy: 0, l: 0, m: 1, t: '', c: '#fff', s: 16, ic: null }));
  let fi = 0;
  function float(text, x, y, col, size = 16, ic = null) { const f = FL[fi]; fi = (fi + 1) % FN; f.on = true; f.x = x; f.y = y; f.vy = -70 - size * 2; f.l = 1.1; f.m = 1.1; f.t = String(text); f.c = col; f.s = size; f.ic = ic; }

  /* ---------- Taille ---------- */
  let lowQ = false, ema = 0.016, emaT = 0;     // qualité adaptative : résolution réduite si l'appareil rame
  function resize() {
    const r = cv.getBoundingClientRect(); DPR = lowQ ? 1 : Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(200, r.width); H = Math.max(200, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); g.setTransform(DPR, 0, 0, DPR, 0, 0);
    C.x = W / 2; C.y = H * 0.6; C.r = Math.max(38, Math.min(W * 0.17, H * 0.17, 110));
    bgKey = '';
  }
  const zone = () => D.ZONES[S.zone];

  /* ---------- Décor de la zone (mis en cache) ---------- */
  function seeded(seed) { let s = seed >>> 0; return () => { s = Math.imul(s ^ (s >>> 13), 1274126177) >>> 0; s = (s ^ (s >>> 16)) >>> 0; return (s % 100000) / 100000; }; }
  function buildBg() {
    const z = zone(), key = z.id + W + 'x' + H; if (key === bgKey) return; bgKey = key;
    bg = document.createElement('canvas'); bg.width = Math.round(W * DPR); bg.height = Math.round(H * DPR);
    const b = bg.getContext('2d'); b.setTransform(DPR, 0, 0, DPR, 0, 0); const R = seeded(hashStr(z.id));
    const sk = b.createLinearGradient(0, 0, 0, H); sk.addColorStop(0, z.sky[0]); sk.addColorStop(0.7, z.sky[1]); sk.addColorStop(1, z.hill[2]);
    b.fillStyle = sk; b.fillRect(0, 0, W, H);
    // étoiles / cendres lointaines
    for (let i = 0; i < 90; i++) { b.fillStyle = `rgba(255,${200 + R() * 55 | 0},${180 + R() * 75 | 0},${0.15 + R() * 0.5})`; b.fillRect(R() * W, R() * H * 0.55, 1 + R() * 1.4, 1 + R() * 1.4); }
    // lune / astre de la zone
    const mx = W * (0.15 + R() * 0.7), my = H * (0.1 + R() * 0.12), mr = 18 + R() * 22;
    const mg = b.createRadialGradient(mx, my, 2, mx, my, mr * 3); mg.addColorStop(0, `rgba(${z.glow},.5)`); mg.addColorStop(1, `rgba(${z.glow},0)`); b.fillStyle = mg; b.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
    b.fillStyle = `rgba(${z.glow},.85)`; b.beginPath(); b.arc(mx, my, mr * 0.6, 0, 7); b.fill();
    // 3 couches de montagnes (parallaxe figée)
    for (let L = 0; L < 3; L++) {
      const base = H * (0.42 + L * 0.1), amp = H * (0.16 - L * 0.035);
      b.fillStyle = z.hill[L]; b.beginPath(); b.moveTo(0, H);
      let x = 0; b.lineTo(0, base - R() * amp);
      while (x < W) { x += 30 + R() * 70; b.lineTo(x, base - R() * amp - (L === 0 && Math.abs(x - W / 2) < W * 0.25 ? amp * 0.4 : 0)); }
      b.lineTo(W, H); b.closePath(); b.fill();
      // arêtes lumineuses
      b.strokeStyle = `rgba(${z.glow},${0.08 + L * 0.05})`; b.lineWidth = 1; b.stroke();
    }
    // grand volcan derrière le cœur
    const vx = W / 2, vb = H * 0.78, vt = H * 0.3, vw = Math.min(W * 0.48, 560);
    const vg = b.createLinearGradient(0, vt, 0, vb); vg.addColorStop(0, z.hill[0]); vg.addColorStop(1, z.hill[2]);
    b.fillStyle = vg; b.beginPath(); b.moveTo(vx - vw, vb); b.lineTo(vx - vw * 0.16, vt); b.lineTo(vx + vw * 0.16, vt); b.lineTo(vx + vw, vb); b.closePath(); b.fill();
    // coulées de lave : partent du cratère et descendent le long des flancs
    b.lineCap = 'round'; b.lineJoin = 'round';
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, t0 = 0.15 + R() * 0.7, sx = vx + side * vw * 0.16 * t0;
      const len = 0.25 + R() * 0.35, pts = [[sx, vt + 2]];
      let px = sx, py = vt + 2; const steps = 7;
      for (let k = 1; k <= steps; k++) { py = vt + (vb - vt) * len * k / steps; const flank = vx + side * (vw * 0.16 + (vw - vw * 0.16) * (py - vt) / (vb - vt)) * (0.25 + t0 * 0.6); px = flank + (R() - 0.5) * 10; pts.push([px, py]); }
      for (let p = 0; p < 2; p++) {
        b.strokeStyle = p ? 'rgba(255,230,170,.55)' : `rgba(${z.glow},.6)`; b.lineWidth = p ? 1.4 : 4 + R() * 2; b.shadowColor = `rgb(${z.glow})`; b.shadowBlur = p ? 0 : 10;
        b.beginPath(); b.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k < pts.length - 1; k++) b.quadraticCurveTo(pts[k][0], pts[k][1], (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2); b.stroke();
      }
      // goutte refroidie au bout
      const e = pts[pts.length - 1]; b.fillStyle = `rgba(${z.glow},.35)`; b.beginPath(); b.ellipse(e[0], e[1], 6, 3, 0, 0, 7); b.fill();
    }
    // lèvre incandescente du cratère
    b.strokeStyle = `rgba(${z.glow},.9)`; b.lineWidth = 3; b.shadowColor = `rgb(${z.glow})`; b.shadowBlur = 16; b.beginPath(); b.moveTo(vx - vw * 0.16, vt); b.quadraticCurveTo(vx, vt + 8, vx + vw * 0.16, vt); b.stroke();
    b.shadowBlur = 0;
    // sol
    const gy = H * 0.84, gg = b.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#1d0f0c'); gg.addColorStop(1, '#0a0504');
    b.fillStyle = gg; b.fillRect(0, gy, W, H - gy);
    // fissures du sol (lueur douce)
    b.lineCap = 'round'; b.shadowColor = `rgb(${z.glow})`; b.shadowBlur = 8;
    for (let i = 0; i < 9; i++) { const sx = R() * W; let px = sx, py = gy + 6; b.strokeStyle = `rgba(${z.glow},${0.25 + R() * 0.35})`; b.lineWidth = 1.5 + R() * 2; b.beginPath(); b.moveTo(px, py); for (let k = 0; k < 3; k++) { const nx = px + (R() - 0.5) * 70, ny = py + 8 + R() * 12; b.quadraticCurveTo((px + nx) / 2 + (R() - 0.5) * 20, (py + ny) / 2, nx, ny); px = nx; py = ny; } b.stroke(); }
    b.shadowBlur = 0;
    b.fillStyle = `rgba(${z.glow},.35)`; b.fillRect(0, gy - 1, W, 2);
  }

  /* ---------- Sprites mis en cache (halo du cœur) ---------- */
  const sprites = {};
  function glowSprite(col, r) {
    const k = col + r; if (sprites[k]) return sprites[k];
    const c = document.createElement('canvas'); c.width = c.height = r * 2; const x = c.getContext('2d');
    const gr = x.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, `rgba(${col},.9)`); gr.addColorStop(0.35, `rgba(${col},.35)`); gr.addColorStop(1, `rgba(${col},0)`);
    x.fillStyle = gr; x.fillRect(0, 0, r * 2, r * 2); sprites[k] = c; return c;
  }

  function veinSprite(col, r) {
    r = Math.round(r); const k = 'v' + col + r; if (sprites[k]) return sprites[k];
    const c = document.createElement('canvas'), sz = Math.ceil(r * 2.2 * DPR); c.width = c.height = sz; const x = c.getContext('2d');
    x.scale(sz / (r * 2.2), sz / (r * 2.2)); x.translate(r * 1.1, r * 1.1);
    x.beginPath(); x.arc(0, 0, r * 0.985, 0, 7); x.clip();
    x.lineCap = 'round'; x.lineJoin = 'round'; x.shadowColor = col; x.shadowBlur = 14;
    for (let pass = 0; pass < 2; pass++) {
      x.strokeStyle = pass ? 'rgba(255,245,200,.85)' : col; x.lineWidth = pass ? 1.4 : 4.5;
      for (const v of VEINS) { x.beginPath(); x.moveTo(v[0] * r, v[1] * r); for (let q = 2; q < v.length; q += 2) x.lineTo(v[q] * r, v[q + 1] * r); x.stroke(); }
    }
    return (sprites[k] = c);
  }

  // fissures du décor (précalculées, coordonnées 0..1)
  const CR = (() => { const out = []; let s = 11; const Rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) { let x = Rn(), y = 0.86 + Rn() * 0.12; const c = [x, y]; const up = 3 + (Rn() * 5 | 0); for (let k = 0; k < up; k++) { x += (Rn() - 0.5) * 0.06; y -= 0.03 + Rn() * 0.05; c.push(x, y); } out.push(c); }
    return out; })();

  /* ---------- Créatures et monstres (dessin procédural) ---------- */
  function crea(x, sh, px, py, s, t, col, hit, cheap) {
    x.save(); x.translate(px, py); x.scale(s / 40, s / 40);
    const glow = hit ? '#fff' : col; x.shadowColor = glow; x.shadowBlur = cheap ? 0 : hit ? 30 : 14;
    const dark = '#1a0c08', eye = hit ? '#fff' : '#fff2a8';
    const E = (ex, ey, r = 2.6) => { if (!cheap) { x.shadowBlur = 8; x.shadowColor = eye; } x.fillStyle = eye; x.beginPath(); x.arc(ex, ey, r, 0, 7); x.fill(); if (!cheap) { x.shadowBlur = 14; x.shadowColor = glow; } };
    x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round'; x.lineJoin = 'round';
    const b = Math.sin(t * 4) * 2;
    switch (sh) {
      case 'salamander': {
        x.lineWidth = 7; x.beginPath(); x.moveTo(-14, 4); x.quadraticCurveTo(-30, 12 + b, -34, -2); x.stroke();
        x.beginPath(); x.ellipse(0, 2, 18, 9, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(18, -2, 9, 7, -0.2, 0, 7); x.fill();
        x.lineWidth = 4; [[-8, 1], [8, -1]].forEach(([lx, d]) => { x.beginPath(); x.moveTo(lx, 6); x.lineTo(lx - 4 * d, 16 + b * d); x.stroke(); });
        x.fillStyle = dark; for (let i = -12; i < 12; i += 6) { x.beginPath(); x.arc(i, 0, 2, 0, 7); x.fill(); } E(21, -4); break;
      }
      case 'scorpion': {
        x.beginPath(); x.ellipse(0, 6, 16, 9, 0, 0, 7); x.fill();
        x.lineWidth = 6; x.beginPath(); x.moveTo(-12, 2); x.quadraticCurveTo(-26, -22, -6, -30 + b); x.stroke();
        x.beginPath(); x.moveTo(-6, -30 + b); x.lineTo(2, -24 + b); x.lineTo(-4, -36 + b); x.fill();
        x.lineWidth = 4; for (let i = -1; i <= 1; i += 2) { x.beginPath(); x.moveTo(12, 4); x.lineTo(24, 4 + i * 8); x.stroke(); x.beginPath(); x.arc(28, 4 + i * 10, 5, 0, 7); x.fill(); }
        for (let i = -10; i <= 8; i += 6) { x.beginPath(); x.moveTo(i, 10); x.lineTo(i - 3, 20); x.stroke(); } E(10, 2, 2); E(14, 4, 2); break;
      }
      case 'bat': {
        const f = Math.sin(t * 10) * 10;
        x.beginPath(); x.moveTo(0, 0); x.lineTo(-36, -10 - f); x.lineTo(-28, 4); x.lineTo(-20, -2); x.lineTo(-14, 8); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(0, 0); x.lineTo(36, -10 - f); x.lineTo(28, 4); x.lineTo(20, -2); x.lineTo(14, 8); x.closePath(); x.fill();
        x.beginPath(); x.ellipse(0, 2, 8, 11, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(-6, -7); x.lineTo(-4, -16); x.lineTo(-1, -8); x.moveTo(6, -7); x.lineTo(4, -16); x.lineTo(1, -8); x.fill();
        E(-3, -2, 2); E(3, -2, 2); break;
      }
      case 'golem': {
        x.fillStyle = '#3a2620'; x.beginPath(); x.moveTo(-20, -10); x.lineTo(-10, -26); x.lineTo(12, -24); x.lineTo(22, -8); x.lineTo(18, 18); x.lineTo(-18, 18); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(-28, -12); x.lineTo(-20, -14); x.lineTo(-24, 14 + b); x.lineTo(-34, 10 + b); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(28, -12); x.lineTo(20, -14); x.lineTo(24, 14 - b); x.lineTo(34, 10 - b); x.closePath(); x.fill();
        x.fillRect(-14, 18, 10, 14); x.fillRect(4, 18, 10, 14);
        x.strokeStyle = col; x.lineWidth = 2.5; x.beginPath(); x.moveTo(-8, -18); x.lineTo(-2, -4); x.lineTo(-8, 8); x.moveTo(6, -16); x.lineTo(2, 0); x.lineTo(10, 12); x.stroke();
        x.fillStyle = col; x.beginPath(); x.arc(0, 2, 5, 0, 7); x.fill(); E(-6, -14); E(7, -14); break;
      }
      case 'worm': {
        for (let i = 6; i >= 0; i--) { const sx = -30 + i * 9, sy = Math.sin(t * 5 + i * 0.9) * 7; x.fillStyle = i % 2 ? col : '#ffd23a'; x.beginPath(); x.arc(sx, sy, 8 + i * 0.6, 0, 7); x.fill(); }
        const hy = Math.sin(t * 5 + 6 * 0.9) * 7; x.fillStyle = dark; x.beginPath(); x.arc(30, hy, 6, -0.8, 0.8); x.lineTo(30, hy); x.fill(); E(26, hy - 6, 2.2); break;
      }
      case 'dragon': {
        const f = Math.sin(t * 6) * 12;
        x.beginPath(); x.moveTo(-4, -4); x.lineTo(-30, -30 - f); x.lineTo(-24, -6); x.lineTo(-38, -12 - f * 0.6); x.lineTo(-12, 8); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(4, -4); x.lineTo(26, -34 - f); x.lineTo(22, -8); x.lineTo(36, -16 - f * 0.6); x.lineTo(12, 8); x.closePath(); x.fill();
        x.beginPath(); x.ellipse(0, 6, 16, 10, 0, 0, 7); x.fill();
        x.lineWidth = 6; x.beginPath(); x.moveTo(-14, 10); x.quadraticCurveTo(-34, 24 + b, -40, 10); x.stroke();
        x.beginPath(); x.moveTo(10, 2); x.quadraticCurveTo(22, -6, 26, -14); x.stroke();
        x.beginPath(); x.ellipse(30, -16, 9, 6, -0.3, 0, 7); x.fill(); x.beginPath(); x.moveTo(26, -20); x.lineTo(22, -30); x.lineTo(30, -21); x.fill();
        E(32, -18, 2.2); break;
      }
      case 'titan': {
        x.fillStyle = '#2a1a14'; x.beginPath(); x.moveTo(-18, -16); x.lineTo(18, -16); x.lineTo(14, 16); x.lineTo(-14, 16); x.closePath(); x.fill();
        x.beginPath(); x.arc(0, -24, 10, 0, 7); x.fill();
        x.fillStyle = col; x.beginPath(); x.moveTo(-8, -32); x.lineTo(-16, -44); x.lineTo(-4, -34); x.moveTo(8, -32); x.lineTo(16, -44); x.lineTo(4, -34); x.fill();
        x.fillStyle = '#2a1a14'; x.save(); x.translate(-20, -12); x.rotate(0.3 + b * 0.03); x.fillRect(-6, 0, 10, 28); x.restore(); x.save(); x.translate(20, -12); x.rotate(-0.3 - b * 0.03); x.fillRect(-4, 0, 10, 28); x.restore();
        x.fillRect(-12, 16, 9, 18); x.fillRect(3, 16, 9, 18);
        x.fillStyle = col; x.beginPath(); x.arc(0, -2, 6 + Math.sin(t * 3), 0, 7); x.fill(); E(-4, -25, 2); E(4, -25, 2); break;
      }
      case 'ent': {
        x.fillStyle = '#2a1a10'; x.beginPath(); x.moveTo(-10, 30); x.lineTo(-14, -10); x.lineTo(-30, -30 + b); x.lineTo(-10, -18); x.lineTo(-6, -36); x.lineTo(4, -20); x.lineTo(26, -34 - b); x.lineTo(12, -8); x.lineTo(12, 30); x.closePath(); x.fill();
        x.strokeStyle = col; x.lineWidth = 2; x.beginPath(); x.moveTo(-6, 26); x.lineTo(-2, 4); x.lineTo(4, -10); x.moveTo(6, 24); x.lineTo(2, 10); x.stroke();
        for (let i = 0; i < 6; i++) { x.fillStyle = col; x.globalAlpha = 0.6 + 0.4 * Math.sin(t * 5 + i); x.beginPath(); x.arc(-24 + i * 10, -32 + Math.sin(i * 2) * 6, 2.5, 0, 7); x.fill(); } x.globalAlpha = 1;
        E(-6, -4); E(6, -4); break;
      }
      case 'priest': {
        x.fillStyle = '#2a0c24'; x.beginPath(); x.moveTo(0, -30); x.lineTo(22, 30); x.lineTo(-22, 30); x.closePath(); x.fill();
        x.beginPath(); x.arc(0, -28, 9, Math.PI, 0); x.lineTo(9, -18); x.lineTo(-9, -18); x.fill();
        x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.arc(0, -4, 14 + b, 0, 7); x.stroke();
        x.fillStyle = col; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.09; x.beginPath(); x.arc(Math.cos(a) * 24, -4 + Math.sin(a) * 10, 3, 0, 7); x.fill(); }
        E(-3, -24, 1.8); E(3, -24, 1.8); break;
      }
      case 'kraken': {
        x.lineWidth = 6;
        for (let i = 0; i < 6; i++) { const a = -0.3 + i * 0.6; x.beginPath(); x.moveTo(Math.cos(a + 1.2) * 10, 8); x.quadraticCurveTo(Math.cos(a + 1.2) * 30, 24 + Math.sin(t * 4 + i) * 8, Math.cos(a + 1.2) * 36 + Math.sin(t * 3 + i) * 6, 36); x.stroke(); }
        x.beginPath(); x.ellipse(0, -8, 20, 24, 0, 0, 7); x.fill(); x.fillStyle = dark; x.beginPath(); x.ellipse(0, -14, 12, 6, 0, 0, 7); x.fill(); E(-6, -12); E(6, -12); break;
      }
    }
    x.restore();
  }
  const iconCache = {};
  function creaIcon(sh, col, size = 96, dim = false) {
    const k = sh + col + size + dim; if (iconCache[k]) return iconCache[k];
    const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d');
    if (dim) { x.globalAlpha = 1; crea(x, sh, size / 2, size / 2 + 4, size * 0.34, 0.3, '#2a2220', false); }
    else crea(x, sh, size / 2, size / 2 + 4, size * 0.34, 0.3, col, false);
    return (iconCache[k] = c.toDataURL());
  }

  /* ---------- Machines des outils (au pied du volcan) ---------- */
  function machines() {
    const gy = H * 0.84, slots = [-0.42, 0.42, -0.3, 0.3, -0.18, 0.18];
    D.TOOLS.forEach((t, i) => {
      const l = G.lvl(t.id); if (!l) return;
      const x = C.x + slots[i] * Math.min(W, 900), s = Math.min(1.25, 0.75 + G.msCount(l) * 0.06) * Math.min(1, W / 520 + 0.35);
      const off = G.toolOff(t.id);
      g.save(); g.translate(x, gy); g.scale(s, s); if (off) g.globalAlpha = 0.35;
      const sp = off ? 0 : 1 + Math.min(4, l / 25);
      if (t.icon === 'pick') {
        g.fillStyle = '#3a2620'; g.beginPath(); g.moveTo(-18, 0); g.lineTo(-10, -14); g.lineTo(10, -16); g.lineTo(18, 0); g.fill();
        g.save(); g.translate(4, -22); g.rotate(-0.6 + Math.max(0, Math.sin(tt * 5 * sp)) * 0.9);
        g.strokeStyle = '#8a6a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -26); g.stroke();
        g.strokeStyle = t.col; g.lineWidth = 5; g.beginPath(); g.moveTo(-12, -24); g.quadraticCurveTo(0, -32, 12, -24); g.stroke(); g.restore();
      } else if (t.icon === 'drill') {
        g.fillStyle = '#2a1e1a'; g.fillRect(-14, -46, 28, 40); g.fillStyle = t.col; g.fillRect(-14, -46, 28, 5);
        g.strokeStyle = '#6a5a52'; g.lineWidth = 3; g.beginPath(); g.moveTo(-14, -6); g.lineTo(-20, 0); g.moveTo(14, -6); g.lineTo(20, 0); g.stroke();
        g.save(); g.translate(0, -6); g.fillStyle = '#c9b8a8'; const k = Math.sin(tt * 20 * sp) * 3; g.beginPath(); g.moveTo(-6 + k, 0); g.lineTo(6 + k, 0); g.lineTo(0, 12); g.fill(); g.restore();
        if (Math.random() < 0.15 * sp) part(x + rnd(-6, 6), gy, rnd(-60, 60), rnd(-160, -60), 0.5, 2, t.col);
      } else if (t.icon === 'pump') {
        const a = Math.sin(tt * 2 * sp) * 0.35;
        g.fillStyle = '#2a1e1a'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(0, -34); g.lineTo(6, 0); g.fill();
        g.save(); g.translate(0, -34); g.rotate(a); g.fillStyle = t.col; g.fillRect(-26, -4, 52, 8); g.fillStyle = '#3a2a24'; g.fillRect(20, -2, 10, 20); g.restore();
        g.fillStyle = '#1a1210'; g.fillRect(-22, -6, 44, 6);
      } else {
        g.fillStyle = '#241a16'; g.fillRect(-22, -40, 44, 40); g.fillRect(8, -66, 10, 28); g.fillStyle = t.col; g.globalAlpha = 0.5 + 0.5 * Math.sin(tt * 3);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) g.fillRect(-18 + c * 9, -34 + r * 10, 5, 5); g.globalAlpha = 1;
        if (Math.random() < 0.2) part(x + 13 * s, gy - 66 * s, rnd(-10, 10), rnd(-50, -30), 2.2, 6, 'rgba(120,110,110,.25)', -10);
      }
      g.globalAlpha = 1; if (off) { g.strokeStyle = '#ff3355'; g.lineWidth = 4; g.beginPath(); g.moveTo(-16, -40); g.lineTo(16, -6); g.moveTo(16, -40); g.lineTo(-16, -6); g.stroke(); }
      g.restore();
      // niveau
      g.font = '700 11px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,230,200,.75)'; g.fillText(l, x, gy + 16);
    });
  }

  /* ---------- Cœur de magma ---------- */
  function core(dt) {
    const z = zone(), inst = S.inst / 100, fus = G.fusion(), halted = G.halted > 0;
    squash = Math.max(0, squash - dt * 5); coreGlow += dt;
    const pul = 1 + Math.sin(coreGlow * (2 + inst * 8)) * (0.025 + inst * 0.04), sq = 1 - squash * 0.12;
    // halo
    const hs = glowSprite(fus ? '255,60,40' : z.glow, 160), hr = C.r * (2.6 + inst * 0.8 + squash);
    g.globalAlpha = halted ? 0.2 : 0.55 + 0.25 * Math.sin(coreGlow * 3); g.drawImage(hs, C.x - hr, C.y - hr, hr * 2, hr * 2); g.globalAlpha = 1;
    // cratère (bol de roche)
    g.fillStyle = '#1c0f0c'; g.beginPath(); g.ellipse(C.x, C.y + C.r * 0.75, C.r * 1.55, C.r * 0.45, 0, 0, 7); g.fill();
    g.fillStyle = '#2e1812'; g.beginPath(); g.ellipse(C.x, C.y + C.r * 0.68, C.r * 1.35, C.r * 0.32, 0, 0, 7); g.fill();
    // orbe
    g.save(); g.translate(C.x, C.y); g.scale(pul * (1 + squash * 0.08), pul * sq);
    // sphère de basalte sombre…
    const og = g.createRadialGradient(-C.r * 0.35, -C.r * 0.4, C.r * 0.05, 0, 0, C.r);
    if (halted) { og.addColorStop(0, '#5a4a45'); og.addColorStop(1, '#1a1210'); }
    else { og.addColorStop(0, '#6a3a2a'); og.addColorStop(0.55, '#2a120c'); og.addColorStop(1, '#0c0504'); }
    g.fillStyle = og; g.beginPath(); g.arc(0, 0, C.r, 0, 7); g.fill();
    // …fendue par des veines de lave incandescentes
    if (!halted) {
      const hot = 0.55 + 0.45 * Math.sin(coreGlow * 4) * 0.5 + squash * 0.6 + inst * 0.4;
      g.save(); g.beginPath(); g.arc(0, 0, C.r * 0.985, 0, 7); g.clip();
      const cg = g.createRadialGradient(0, 0, 0, 0, 0, C.r * 0.75); cg.addColorStop(0, `rgba(255,240,180,${0.55 * hot})`); cg.addColorStop(0.5, `rgba(255,140,30,${0.35 * hot})`); cg.addColorStop(1, 'rgba(255,60,0,0)');
      g.fillStyle = cg; g.fillRect(-C.r, -C.r, C.r * 2, C.r * 2);
      const vs2 = veinSprite(fus ? '#ff4020' : z.lava, C.r); g.globalAlpha = Math.min(1, 0.55 + hot * 0.5); g.drawImage(vs2, -C.r * 1.1, -C.r * 1.1, C.r * 2.2, C.r * 2.2); g.globalAlpha = 1;
      g.shadowBlur = 0; g.restore();
      // reflet
      g.fillStyle = 'rgba(255,220,180,.12)'; g.beginPath(); g.ellipse(-C.r * 0.35, -C.r * 0.45, C.r * 0.35, C.r * 0.18, -0.5, 0, 7); g.fill();
      g.strokeStyle = `rgba(${z.glow},.6)`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, C.r, 0, 7); g.stroke();
    }
    // fissures d'instabilité
    if (inst > 0.25) {
      g.strokeStyle = `rgba(255,${fus ? 60 : 220},${fus ? 40 : 120},${inst})`; g.lineWidth = 1.5 + inst * 2;
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + Math.sin(coreGlow) * 0.05; g.beginPath(); g.moveTo(0, 0); let r = 0, aa = a; while (r < C.r * inst) { r += C.r * 0.18; aa += (i % 2 ? 0.3 : -0.3); g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } g.stroke(); }
    }
    g.restore();
    // braises qui jaillissent
    if (!halted && Math.random() < 0.25 + inst) part(C.x + rnd(-C.r, C.r) * 0.6, C.y - C.r * 0.5, rnd(-40, 40), rnd(-220, -120), 1.1, 2 + Math.random() * 2, z.lava, 120);
  }

  /* ---------- Roche à frapper (posée sur le cœur) ---------- */
  let quakeT = 5, rockS = 0, rockSeed = -1, rockPts = [], rockCr = [], hintT = 0;
  const RK = { rock: ['#8a5e48', '#3a2218', '#ffa040'], gold: ['#d9a420', '#6a4a08', '#fff2a0'], crystal: ['#2a7f9a', '#0c2a38', '#bff8ff'], fossil: ['#e6d2a8', '#7a6040', '#ffb347'] };
  const rockR = () => C.r * 0.62;
  const rX = () => C.x, rY = () => C.y - C.r * 0.08;
  function rockShape(seed) {
    let s2 = (seed * 9301 + 49297) >>> 0; const Rn = () => (s2 = (Math.imul(s2, 1103515245) + 12345) >>> 0) / 4294967296;
    rockPts = []; const n = 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + Rn() * 0.4; rockPts.push([Math.cos(a) * (0.78 + Rn() * 0.3), Math.sin(a) * (0.7 + Rn() * 0.28)]); }
    rockCr = []; for (let i = 0; i < 6; i++) { const a = Rn() * 6.283, l = []; let x = 0, y = 0; for (let j = 0; j < 4; j++) { x += Math.cos(a + (Rn() - 0.5)) * 0.24; y += Math.sin(a + (Rn() - 0.5)) * 0.24; l.push([x, y]); } rockCr.push(l); }
  }
  function drawRock(dt) {
    if (G.boss) return;
    const rk = G.rock; if (rk.born !== rockSeed) { rockSeed = rk.born; rockShape(Math.floor(rk.born)); }
    rockS = Math.max(0, rockS - dt * 6);
    const col = RK[rk.kind] || RK.rock, r = rockR(), dmg = 1 - Math.max(0, rk.hp) / rk.max;
    const x = rX() + (rockS > 0 ? rnd(-1, 1) * rockS * 6 : 0), y = rY() + Math.sin(tt * 2) * 2;
    if (rk.kind !== 'rock') { const hs = glowSprite(rk.kind === 'gold' ? '255,210,60' : rk.kind === 'crystal' ? '63,240,255' : '255,220,170', 80); g.globalAlpha = 0.6 + 0.3 * Math.sin(tt * 5); g.drawImage(hs, x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); g.globalAlpha = 1; }
    g.save(); g.translate(x, y); const sc = 1 + rockS * 0.06; g.scale(sc, sc);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, r * 0.62, r * 0.85, r * 0.18, 0, 0, 7); g.fill();
    const rg = g.createLinearGradient(-r * 0.5, -r * 0.8, r * 0.4, r * 0.8); rg.addColorStop(0, col[0]); rg.addColorStop(1, col[1]);
    g.fillStyle = rg; g.beginPath(); rockPts.forEach(([px, py], i) => (i ? g.lineTo(px * r, py * r) : g.moveTo(px * r, py * r))); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.stroke();
    if (rk.kind === 'crystal') { g.fillStyle = 'rgba(190,250,255,.85)'; for (let i = 0; i < 3; i++) { const a = -1.9 + i * 0.6; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); g.lineTo(Math.cos(a - 0.15) * r * 0.75, Math.sin(a - 0.15) * r * 0.75); g.lineTo(Math.cos(a + 0.15) * r * 0.75, Math.sin(a + 0.15) * r * 0.75); g.closePath(); g.fill(); } }
    if (rk.kind === 'fossil') { g.strokeStyle = 'rgba(90,60,30,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * 0.35, 0.3, 5.2); g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.18, 0.3, 5.2); g.stroke(); }
    // fissures incandescentes : plus la roche est frappée, plus elles s'étendent
    g.strokeStyle = col[2]; g.lineCap = 'round'; g.shadowColor = col[2]; g.shadowBlur = lowQ ? 0 : 10;
    const n = Math.ceil(dmg * rockCr.length + (rk.kind !== 'rock' ? 2 : 0));
    for (let i = 0; i < Math.min(n, rockCr.length); i++) { g.lineWidth = 2 + dmg * 2.5; g.beginPath(); g.moveTo(0, 0); for (const [px, py] of rockCr[i]) g.lineTo(px * r, py * r); g.stroke(); }
    g.shadowBlur = 0;
    g.fillStyle = 'rgba(255,240,220,.18)'; g.beginPath(); g.ellipse(-r * 0.25, -r * 0.35, r * 0.28, r * 0.12, -0.5, 0, 7); g.fill();
    g.restore();
    // découverte guidée : anneau qui invite à frapper
    if (S.onb === 0) { hintT += dt; const k = (hintT % 1.1) / 1.1; g.strokeStyle = `rgba(255,230,140,${1 - k})`; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * (1.1 + k * 0.7), 0, 7); g.stroke(); hand(x + r * 0.55, y + r * 0.45 + Math.sin(hintT * 6) * 6); }
  }
  function hand(x, y) {
    g.save(); g.translate(x, y); g.rotate(-0.4); g.fillStyle = '#fff'; g.strokeStyle = '#1a0a06'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, 20); g.lineTo(-10, 40); g.lineTo(14, 40); g.lineTo(16, 22); g.lineTo(8, 18); g.lineTo(6, 0); g.quadraticCurveTo(3, -6, 0, 0); g.closePath(); g.fill(); g.stroke(); g.restore();
  }

  /* ---------- Créatures en orbite ---------- */
  function orbit() {
    const own = K.team(); const n = own.length; if (!n) return;
    own.forEach((c, i) => {
      const a = tt * 0.35 + i * 6.283 / n, rx = C.r * 2.3, ry = C.r * 0.55;
      const x = C.x + Math.cos(a) * rx, y = C.y + C.r * 0.2 + Math.sin(a) * ry - (c.shape === 'bat' || c.shape === 'dragon' ? C.r * 0.9 : 0);
      const s = (14 + c.rar * 3 + K.stage(c.id) * 5 + Math.min(10, K.lv(c.id) / 6)) * (0.75 + 0.25 * (Math.sin(a) + 1) / 2) * Math.min(1.2, W / 600 + 0.4);
      g.save(); if (Math.cos(a) < 0) { g.translate(x, 0); g.scale(-1, 1); g.translate(-x, 0); }
      const hs = glowSprite('255,120,40', 48); g.globalAlpha = 0.45; g.drawImage(hs, x - s * 1.4, y - s * 1.4, s * 2.8, s * 2.8); g.globalAlpha = 1;
      crea(g, c.shape, x, y, s, tt + i, c.col, false, true); g.restore();
    });
  }

  /* ---------- Objets à toucher ---------- */
  const objXY = o => ({ x: o.x * W, y: o.y * H });
  function objects() {
    for (const o of G.objs) {
      const q = objXY(o), a = Math.min(1, (o.life - o.t) * 2);
      g.globalAlpha = a;
      if (o.type === 'bomb') {
        g.globalAlpha = 1; const r = 18, k = Math.min(1, o.y / 0.84);
        g.fillStyle = `rgba(255,30,30,${0.2 + 0.3 * k})`; g.beginPath(); g.ellipse(q.x, H * 0.86, 26 + k * 10, 8 + k * 3, 0, 0, 7); g.fill();
        const hs = glowSprite('255,60,20', 60); g.drawImage(hs, q.x - 44, q.y - 44, 88, 88);
        g.fillStyle = '#2a1008'; g.strokeStyle = '#ff3a1a'; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill(); g.stroke();
        g.strokeStyle = '#ffd23a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(q.x - 7, q.y - 4); g.lineTo(q.x + 2, q.y + 2); g.lineTo(q.x - 3, q.y + 3); g.lineTo(q.x + 7, q.y + 9); g.stroke();
        if (Math.sin(o.t * 18) > 0) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.y, r + 6, 0, 7); g.stroke(); }
        if (Math.random() < 0.5) part(q.x, q.y - r, rnd(-20, 20), rnd(-60, -20), 0.4, 3, '#ffb347', 0);
        continue;
      }
      if (o.type === 'egg') {
        g.globalAlpha = 1; const r = 30, wob = Math.sin(o.t * 9) * 0.18 * (Math.sin(o.t * 1.7) > 0.3 ? 1 : 0.2);
        const hs = glowSprite('255,210,90', 90); g.globalAlpha = 0.7 + 0.3 * Math.sin(o.t * 4); g.drawImage(hs, q.x - r * 3, q.y - r * 3, r * 6, r * 6); g.globalAlpha = 1;
        g.save(); g.translate(q.x, q.y); g.rotate(wob);
        const eg = g.createRadialGradient(-8, -12, 3, 0, 0, r * 1.3); eg.addColorStop(0, '#fff3d0'); eg.addColorStop(0.6, '#ffb347'); eg.addColorStop(1, '#a84a10');
        g.fillStyle = eg; g.beginPath(); g.ellipse(0, 0, r * 0.8, r, 0, 0, 7); g.fill(); g.strokeStyle = '#5a2008'; g.lineWidth = 2.5; g.stroke();
        g.fillStyle = '#ff6a1a'; [[-8, -8, 5], [9, 4, 6], [-4, 14, 4]].forEach(([a, b, c]) => { g.beginPath(); g.arc(a, b, c, 0, 7); g.fill(); });
        g.restore();
        const k = (o.t % 1.1) / 1.1; g.strokeStyle = `rgba(255,230,140,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, r * (1.3 + k * 0.8), 0, 7); g.stroke();
        continue;
      }
      if (o.type === 'drop') {
        g.globalAlpha = 1; const r = o.tutDrop ? 20 : o.kind && o.kind !== 'normal' ? 15 : 13;
        const KC = { gold: ['255,220,80', '#ffd23a', '#b07a00'], crystal: ['63,240,255', '#3ff0ff', '#0a5a7a'], titan: ['120,140,255', '#8aa0ff', '#2a2a9a'] }[o.kind] || ['255,150,40', '#ffb030', '#c02a00'];
        const hs = glowSprite(KC[0], 48); g.drawImage(hs, q.x - r * 2.6, q.y - r * 2.6, r * 5.2, r * 5.2);
        g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(o.vy, o.vx) - Math.PI / 2);
        const dg = g.createRadialGradient(-3, 4, 1, 0, 0, r * 1.3); dg.addColorStop(0, '#fffbe0'); dg.addColorStop(0.4, KC[1]); dg.addColorStop(1, KC[2]);
        g.fillStyle = dg; g.beginPath(); g.moveTo(0, -r * 1.7); g.quadraticCurveTo(r, -r * 0.2, r, r * 0.3); g.arc(0, r * 0.3, r, 0, Math.PI); g.quadraticCurveTo(-r, -r * 0.2, 0, -r * 1.7); g.fill(); g.restore();
        if (Math.random() < 0.7) part(q.x + rnd(-4, 4), q.y - 6, rnd(-20, 20), rnd(-40, 0), 0.35, 2.5, '#ff8a2a', 0);
        if (o.tutDrop) { const k = (tt % 0.9) / 0.9; g.strokeStyle = `rgba(255,230,140,${1 - k})`; g.lineWidth = 3; g.beginPath(); g.arc(q.x, q.y, r * (1.6 + k), 0, 7); g.stroke(); }
        continue;
      }
      if (o.type === 'bubble') {
        const r = 22 + Math.sin(o.t * 6) * 2, hs = glowSprite('255,180,60', 64); g.drawImage(hs, q.x - r * 2, q.y - r * 2, r * 4, r * 4);
        const bg2 = g.createRadialGradient(q.x - 6, q.y - 8, 2, q.x, q.y, r); bg2.addColorStop(0, '#fff3c0'); bg2.addColorStop(0.5, '#ff9a2a'); bg2.addColorStop(1, 'rgba(255,60,0,.4)');
        g.fillStyle = bg2; g.beginPath(); g.arc(q.x, q.y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,240,200,.8)'; g.lineWidth = 2; g.stroke();
      } else if (o.type === 'meteor') {
        if (o.y < o.ty) for (let i = 0; i < 3; i++) part(q.x + rnd(-8, 8), q.y - 10, rnd(-30, 30), rnd(-120, -60), 0.6, 4, '#ffb347', 0);
        const hs = glowSprite('255,200,80', 90); const r = 30 + Math.sin(o.t * 8) * 3; g.drawImage(hs, q.x - r * 2.4, q.y - r * 2.4, r * 4.8, r * 4.8);
        g.fillStyle = '#3a2218'; g.beginPath(); for (let i = 0; i < 9; i++) { const aa = i / 9 * 6.283, rr = r * (0.8 + ((i * 37) % 5) / 12); g.lineTo(q.x + Math.cos(aa) * rr, q.y + Math.sin(aa) * rr); } g.closePath(); g.fill();
        g.strokeStyle = '#ffc23a'; g.lineWidth = 2.5; g.stroke(); g.fillStyle = '#ffe680'; g.beginPath(); g.arc(q.x, q.y, r * 0.3, 0, 7); g.fill();
        ring(q.x, q.y, r + 16, o);
      } else if (o.type === 'dragon') {
        const hs = glowSprite('255,90,210', 110); g.drawImage(hs, q.x - 110, q.y - 110, 220, 220);
        crea(g, 'dragon', q.x, q.y, 52, o.t * 1.5, '#ff5ad2', false);
        for (let i = 0; i < o.max; i++) { g.fillStyle = i < o.hp ? '#ff5ad2' : 'rgba(255,255,255,.2)'; g.beginPath(); g.arc(q.x - (o.max - 1) * 8 + i * 16, q.y - 64, 5, 0, 7); g.fill(); }
        if (Math.random() < 0.6) part(q.x - 30, q.y, rnd(-80, -20), rnd(-30, 30), 0.8, 3, '#ff9ae6', 0);
      } else if (o.type === 'zone') {
        const z = zone(), r = 26 + Math.sin(o.t * 5) * 3, hs = glowSprite(z.glow, 80); g.drawImage(hs, q.x - r * 2.6, q.y - r * 2.6, r * 5.2, r * 5.2);
        g.save(); g.translate(q.x, q.y); g.rotate(o.t * 0.8); g.fillStyle = z.lava; g.strokeStyle = '#fff'; g.lineWidth = 2;
        g.beginPath(); for (let i = 0; i < 6; i++) { const aa = i * 1.047; g.lineTo(Math.cos(aa) * r, Math.sin(aa) * r * 1.2); } g.closePath(); g.fill(); g.stroke(); g.restore();
        ring(q.x, q.y, r + 14, o);
      }
      g.globalAlpha = 1;
    }
  }
  function ring(x, y, r, o) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + 6.283 * (1 - o.t / o.life)); g.stroke(); }

  /* ---------- Boss ---------- */
  function drawBoss() {
    const B = G.boss; bossA = B ? Math.min(1, bossA + 0.05) : Math.max(0, bossA - 0.05);
    if (!bossFx || bossA <= 0) return;
    const b = bossFx, x = C.x, y = C.y - C.r * 0.4 + Math.sin(tt * 1.5) * 6, s = Math.min(W, H) * (b.world ? 0.34 : 0.27);
    g.globalAlpha = bossA;
    const hs = glowSprite('255,40,40', 160); g.drawImage(hs, x - s * 1.6, y - s * 1.6, s * 3.2, s * 3.2);
    crea(g, b.shape, x + (B && B.hitT > 0 ? rnd(-6, 6) : 0), y, s, tt, b.col, B && B.hitT > 0);
    if (B && B.shield) { g.strokeStyle = `rgba(160,200,230,${0.35 + 0.15 * Math.sin(tt * 4)})`; g.lineWidth = 5; g.beginPath(); g.arc(x, y, s * 1.15, 0, 7); g.stroke(); }
    g.globalAlpha = 1;
    if (B) arena(B, x, y, s);
  }
  /* ---------- Arène de boss : couloirs, attaques annoncées, boules, œufs, point faible, joueur ---------- */
  const laneX = l => W * (0.2 + 0.3 * l), PY = () => H * 0.9;
  let bossGeo = { x: 0, y: 0, s: 1 }, laneA = 0;
  function arena(B, bx, by, s) {
    bossGeo = { x: bx, y: by, s };
    const top = H * 0.5;
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, H * 0.8, W, H * 0.2);
    for (let l = 1; l < 3; l++) { g.strokeStyle = 'rgba(255,200,150,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W * l / 3, H * 0.8); g.lineTo(W * l / 3, H); g.stroke(); }
    for (const a of B.atks) {
      if (a.done) { const k = Math.max(0, 1 + a.t / 0.35); for (const l of a.lanes) { g.fillStyle = `rgba(255,200,80,${0.5 * k})`; g.fillRect(laneX(l) - W / 6, top, W / 3, H - top); } continue; }
      const k = 1 - a.t / a.w;
      for (const l of a.lanes) {
        g.fillStyle = `rgba(255,30,30,${0.12 + 0.3 * k + 0.08 * Math.sin(tt * 30)})`; g.fillRect(laneX(l) - W / 6 + 3, top, W / 3 - 6, H - top);
        g.strokeStyle = `rgba(255,60,60,${0.5 + 0.5 * k})`; g.lineWidth = 3; g.strokeRect(laneX(l) - W / 6 + 3, top, W / 3 - 6, H - top);
        g.fillStyle = '#fff'; g.font = '900 22px Orbitron, sans-serif'; g.textAlign = 'center'; g.fillText('!', laneX(l), H * 0.72);
      }
    }
    for (const bl of B.balls) {
      const k = Math.min(1, bl.t / bl.dur), x = bx + (laneX(bl.lane) - bx) * k, y = by + (PY() - by) * k * k;
      g.fillStyle = 'rgba(255,40,40,.25)'; g.beginPath(); g.ellipse(laneX(bl.lane), PY(), 30, 10, 0, 0, 7); g.fill();
      const hs = glowSprite('255,120,30', 60); g.drawImage(hs, x - 40, y - 40, 80, 80); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill();
      if (Math.random() < 0.6) part(x, y, rnd(-30, 30), rnd(-80, -20), 0.4, 3, '#ff7a1a', 0);
    }
    for (const a of B.adds) {
      const x = addX(a), y = addY(a), r = 22;
      g.fillStyle = '#ffb347'; g.strokeStyle = '#5a2008'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y + Math.sin(tt * 10) * 2, r * 0.8, r, 0, 0, 7); g.fill(); g.stroke();
      g.strokeStyle = '#5cff9d'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r + 10, -1.57, -1.57 + 6.283 * (1 - a.t / a.life)); g.stroke();
    }
    if (B.weak) {
      const x = bossWX(B.weak), y = bossWY(B.weak), p = 1 + 0.15 * Math.sin(tt * 14);
      const hs = glowSprite('255,230,90', 60); g.drawImage(hs, x - 50, y - 50, 100, 100);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 20 * p, 0, 7); g.stroke(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill();
      g.beginPath(); g.moveTo(x - 30 * p, y); g.lineTo(x - 22, y); g.moveTo(x + 22, y); g.lineTo(x + 30 * p, y); g.moveTo(x, y - 30 * p); g.lineTo(x, y - 22); g.moveTo(x, y + 22); g.lineTo(x, y + 30 * p); g.stroke();
    }
    // joueur : bouclier de lave dans son couloir
    laneA += (laneX(B.lane) - laneA) * 0.35; if (!laneA) laneA = laneX(B.lane);
    const px = laneA, py = PY();
    g.globalAlpha = B.inv > 0 && Math.sin(tt * 40) > 0 ? 0.35 : 1;
    const hs = glowSprite('63,240,255', 50); g.drawImage(hs, px - 45, py - 45, 90, 90);
    g.fillStyle = '#1a2a3a'; g.strokeStyle = '#3ff0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(px, py - 24); g.lineTo(px + 20, py - 14); g.lineTo(px + 16, py + 10); g.lineTo(px, py + 22); g.lineTo(px - 16, py + 10); g.lineTo(px - 20, py - 14); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#3ff0ff'; g.beginPath(); g.arc(px, py - 2, 6, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,.35)'; [[-1, px - 30], [1, px + 30]].forEach(([d, x]) => { g.beginPath(); g.moveTo(x + d * 7, py); g.lineTo(x - d * 5, py - 7); g.lineTo(x - d * 5, py + 7); g.closePath(); g.fill(); });
  }
  const bossWX = w => bossGeo.x + w.x * bossGeo.s, bossWY = w => bossGeo.y + w.y * bossGeo.s;
  const addX = a => bossGeo.x + a.side * bossGeo.s * 1.25, addY = a => bossGeo.y + bossGeo.s * 0.55;

  /* ---------- Monstres sauvages ---------- */
  function monsters() {
    const gy = H * 0.84;
    for (const m of R.mons) {
      const q = R.monXY(m), s = (26 + m.def.rar * 8) * Math.min(1.2, W / 600 + 0.45), z = D.ZONES[m.z];
      const lx = m.lunge > 0 ? m.dir * Math.sin(m.lunge / 0.25 * Math.PI) * 14 : 0, by = m.fight ? 0 : Math.abs(Math.sin(m.t * 8)) * -4;
      const hs = glowSprite(m.def.rar >= 2 ? '255,60,40' : '255,140,60', 64); g.globalAlpha = 0.6; g.drawImage(hs, q.x - s * 1.6 + lx, q.y - s * 1.6, s * 3.2, s * 3.2); g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(q.x, gy - 2, s * 0.9, s * 0.2, 0, 0, 7); g.fill();
      g.save(); if (m.dir < 0) { g.translate(q.x, 0); g.scale(-1, 1); g.translate(-q.x, 0); }
      crea(g, m.def.shape, q.x + lx * m.dir, q.y + by, s, tt + m.x * 9, m.tier > 0 || m.z ? mix(m.def.col, z.lava) : m.def.col, m.hitT > 0, true); g.restore();
      // barre de vie + nom
      const bw = Math.max(60, s * 2.2), bx = q.x - bw / 2, byy = q.y - s * 1.35;
      g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(bx - 1, byy - 1, bw + 2, 8); g.fillStyle = D.RARITY[m.def.rar].col; g.fillRect(bx, byy, bw * Math.max(0, m.hp / m.max), 6);
      g.font = '900 10px Orbitron, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineWidth = 3; g.strokeStyle = '#000';
      const nm = (m.def.crea ? K.name(m.def.id, 0) : T('mon.' + m.def.id)) + (m.tier ? ' +' + m.tier : ''); g.strokeText(nm, q.x, byy - 4); g.fillStyle = D.RARITY[m.def.rar].col; g.fillText(nm, q.x, byy - 4);
      if (m.fight && Math.random() < 0.1) part(q.x - m.dir * s, q.y, rnd(-40, 40), rnd(-80, -20), 0.5, 2, m.def.col);
    }
    for (const b of bombs) {
      b.t += 1 / 60; const k = Math.min(1, b.t / 0.7), x = b.x0 + (C.x - b.x0) * k, y = -20 + (C.y + C.r * 0.2 + 20) * k - Math.sin(k * Math.PI) * 120;
      const hs = glowSprite('255,80,0', 40); g.drawImage(hs, x - 30, y - 30, 60, 60); g.fillStyle = '#2a0a04'; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.strokeStyle = '#ffb347'; g.lineWidth = 2; g.stroke();
      part(x, y, rnd(-30, 30), rnd(-30, 30), 0.4, 3, '#ff7a1a', 0);
      if (k >= 1 && !b.done) { b.done = true; burst(x, y, 40, '#ff5a1a', 380); shakeA = 10; b.cb(); }
    }
    for (let i = bombs.length - 1; i >= 0; i--) if (bombs[i].done) bombs.splice(i, 1);
  }
  function mix(a, b) { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v * 0.55 + B[i] * 0.45).toString(16).padStart(2, '0')).join(''); }

  // couleurs « feu » rendues en braises lumineuses rondes
  const FIRE = { '#ff5a1a': '255,90,26', '#ffc23a': '255,194,58', '#ff3d00': '255,61,0', '#ffd23a': '255,210,58', '#ff7a1a': '255,122,26', '#ffb347': '255,179,71', '#ff8a2a': '255,138,42', '#fff3b0': '255,243,176' };

  /* ---------- Boules de feu (éruptions) ---------- */
  const balls = [], rings = [];
  function fireball(big) {
    const x0 = W / 2 + rnd(-W * 0.03, W * 0.03), y0 = H * 0.3;
    const sz = Math.min(1.3, Math.max(0.7, Math.min(W, H) / 600));
    balls.push({ x: x0, y: y0, vx: rnd(-1, 1) * W * 0.24, vy: -H * rnd(0.75, 1.05), g: H * 1.15, r: ((big ? 22 : 14) + Math.random() * (big ? 14 : 8)) * sz, trail: [], rot: 0, t: 0, fl: Math.random() * 6 });
  }
  function drawBalls(dt) {
    const gy = H * 0.86;
    for (const b of balls) {
      b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 6;
      b.trail.unshift(b.x, b.y); if (b.trail.length > 36) b.trail.length = 36;
      // traînée de feu (additive) + fumée
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < b.trail.length; i += 2) {
        const k = 1 - i / b.trail.length, r = b.r * (0.4 + k * 1.6);
        g.globalAlpha = k * 0.85; g.drawImage(glowSprite(k > 0.7 ? '255,220,120' : k > 0.35 ? '255,120,20' : '200,40,0', 48), b.trail[i] - r, b.trail[i + 1] - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
      const hr = b.r * (5 + Math.sin(b.t * 30 + b.fl)); g.drawImage(glowSprite('255,150,40', 90), b.x - hr, b.y - hr, hr * 2, hr * 2);
      // langues de flammes autour du noyau
      for (let i = 0; i < 7; i++) { const a = Math.atan2(-b.vy, -b.vx) + (i - 3) * 0.32, len = b.r * (1.6 + Math.sin(b.t * 25 + i * 1.7 + b.fl) * 0.5); const fx2 = b.x + Math.cos(a) * len, fy2 = b.y + Math.sin(a) * len, fr = b.r * 0.9; g.globalAlpha = 0.7; g.drawImage(glowSprite(i % 2 ? '255,200,60' : '255,90,10', 40), fx2 - fr, fy2 - fr, fr * 2, fr * 2); }
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      if (Math.random() < 0.5) part(b.x + rnd(-b.r, b.r) * 0.5, b.y, rnd(-20, 20), rnd(-30, 10), 1.6, b.r * 0.9, 'rgba(60,40,36,.35)', -20);
      if (Math.random() < 0.8) part(b.x, b.y, rnd(-60, 60) - b.vx * 0.1, rnd(-60, 60) - b.vy * 0.1, 0.5, 2 + Math.random() * 3, Math.random() < 0.5 ? '#ffc23a' : '#ff5a1a', 200);
      // noyau en fusion : roche sombre craquelée + cœur incandescent
      g.save(); g.translate(b.x, b.y); g.rotate(b.rot);
      const cg = g.createRadialGradient(-b.r * 0.25, -b.r * 0.25, 1, 0, 0, b.r);
      cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.25, '#fff0a0'); cg.addColorStop(0.55, '#ff9a1a'); cg.addColorStop(0.85, '#d23a00'); cg.addColorStop(1, '#5a1000');
      g.fillStyle = cg; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283, rr = b.r * (0.92 + 0.08 * Math.sin(a * 5 + b.t * 20 + b.fl)); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.4 * Math.sin(b.t * 40 + b.fl); g.drawImage(glowSprite('255,250,220', 32), -b.r * 0.7, -b.r * 0.7, b.r * 1.4, b.r * 1.4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.restore();
      if (b.y >= gy && b.vy > 0) { b.dead = true; explode(b.x, gy, b.r); }
    }
    for (let i = balls.length - 1; i >= 0; i--) if (balls[i].dead || balls[i].y > H + 80) balls.splice(i, 1);
    // ondes de choc
    for (const r of rings) {
      r.t += dt; const k = r.t / 0.6; if (k >= 1) { r.dead = true; continue; }
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,${180 - k * 120 | 0},60,${(1 - k) * 0.9})`; g.lineWidth = 6 * (1 - k) + 1;
      g.beginPath(); g.ellipse(r.x, r.y, r.R * k, r.R * k * 0.32, 0, 0, 7); g.stroke();
      const fr = r.R * 0.9 * (1 - k * 0.5); g.globalAlpha = (1 - k) * 0.8; g.drawImage(glowSprite('255,120,20', 80), r.x - fr, r.y - fr, fr * 2, fr * 2); g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
    }
    for (let i = rings.length - 1; i >= 0; i--) if (rings[i].dead) rings.splice(i, 1);
  }
  function explode(x, y, r) {
    rings.push({ x, y, R: r * 9, t: 0 });
    for (let i = 0; i < 26; i++) { const a = -Math.PI * Math.random(), v = 150 + Math.random() * 380; part(x, y, Math.cos(a) * v, Math.sin(a) * v, 0.7 + Math.random() * 0.5, 3 + Math.random() * 4, ['#fff3b0', '#ffc23a', '#ff7a1a', '#ff3d00'][i % 4], 600); }
    for (let i = 0; i < 8; i++) { const a = -Math.PI * Math.random(), v = 120 + Math.random() * 260; part(x, y, Math.cos(a) * v, Math.sin(a) * v, 1.1, 4 + Math.random() * 4, '#2a1410', 900); }
    for (let i = 0; i < 5; i++) part(x + rnd(-20, 20), y - 5, rnd(-30, 30), rnd(-70, -30), 2.2, 16 + Math.random() * 14, 'rgba(50,35,32,.3)', -15);
    scorch.push({ x, y, t: 6 }); shakeA = Math.max(shakeA, 4 + r * 0.25);
    if (Math.random() < 0.5) Snd.play('smash', 0.18, 0.55 + Math.random() * 0.2);
  }

  /* ---------- Particules + textes ---------- */
  function particles(dt) {
    for (const p of P) {
      if (!p.on) continue; p.l -= dt; if (p.l <= 0) { p.on = false; continue; }
      p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.l / p.m * 1.5);
      if (p.c.charCodeAt(0) === 35 && FIRE[p.c]) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; const r = p.s * 2.2; g.drawImage(glowSprite(FIRE[p.c], 24), p.x - r, p.y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
      else { g.globalAlpha = a; g.fillStyle = p.c; if (p.s > 6) { g.beginPath(); g.arc(p.x, p.y, p.s / 2 * (1.6 - a * 0.6), 0, 7); g.fill(); } else g.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    }
    g.globalAlpha = 1;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const f of FL) {
      if (!f.on) continue; f.l -= dt; if (f.l <= 0) { f.on = false; continue; }
      f.y += f.vy * dt; f.vy *= 0.94; const k = f.l / f.m, sc = k > 0.85 ? 1 + (k - 0.85) * 3 : 1;
      g.globalAlpha = Math.min(1, k * 2); g.font = `900 ${Math.round(f.s * sc)}px Orbitron, sans-serif`;
      g.lineWidth = 4; g.strokeStyle = 'rgba(0,0,0,.75)'; g.strokeText(f.t, f.x, f.y); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y);
    }
    g.globalAlpha = 1;
  }

  /* ---------- Superpositions d'évènements ---------- */
  function overlays(dt) {
    const e = G.ev, et = e ? e.type : null;
    const ro = G.rush && G.rush.phase === 'on';
    evFxA = et === 'eruption' || et === 'ash' || ro ? Math.min(1, evFxA + dt * 2) : Math.max(0, evFxA - dt);
    if (ro) evType = 'eruption'; else if (et) evType = et;
    if (evFxA > 0 && evType === 'eruption') {
      g.fillStyle = `rgba(255,40,0,${0.12 * evFxA + 0.05 * Math.sin(tt * 8) * evFxA})`; g.fillRect(0, 0, W, H);
      if (Math.random() < dt * 3 * evFxA) fireball(Math.random() < 0.3);
      if (Math.random() < 0.6) part(W / 2 + rnd(-30, 30), H * 0.3, rnd(-90, 90), rnd(-260, -140), 1.2, 4 + Math.random() * 4, Math.random() < 0.5 ? '#ff5a1a' : '#ffc23a', 220);
    }
    if (evFxA > 0 && evType === 'ash') {
      g.fillStyle = `rgba(40,40,50,${0.3 * evFxA})`; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) part(rnd(-50, W), -10, rnd(60, 160), rnd(80, 160), 4, 2 + Math.random() * 2, 'rgba(200,200,210,.7)', 0);
    }
    // stabilité du volcan : fissures dans le décor
    const PR = G.erupting() ? 100 : S.press || 0;
    if (PR >= 25 && Math.random() < dt * (2 + PR / 12)) part(C.x + rnd(-C.r * 0.3, C.r * 0.3), C.y - C.r * 1.3, rnd(-20, 20), rnd(-70, -40), 2.2, 10 + Math.random() * 12, PR >= 75 ? '#5a3a3a' : '#4a4040', -10);
    if (PR >= 50) { quakeT -= dt; if (quakeT <= 0) { quakeT = rnd(4, 8) * (PR >= 75 ? 0.5 : 1); shakeA = Math.max(shakeA, PR >= 75 ? 9 : 5); } }
    if (PR >= 75) {
      const k = Math.min(1, (PR - 55) / 45), n = Math.ceil(k * CR.length);
      g.lineCap = 'round'; g.strokeStyle = `rgba(255,${120 - k * 80 | 0},40,${0.35 + 0.4 * k + 0.15 * Math.sin(tt * (3 + k * 8))})`; g.lineWidth = 1.5 + k * 2.5;
      for (let i = 0; i < n; i++) { const c = CR[i]; g.beginPath(); g.moveTo(c[0] * W, c[1] * H); for (let j = 2; j < c.length; j += 2) g.lineTo(c[j] * W, c[j + 1] * H); g.stroke(); }
      if (k > 0.6 && Math.random() < k * 0.3) { const c = CR[Math.random() * n | 0]; part(c[2] * W, c[3] * H, rnd(-20, 20), rnd(-120, -60), 0.8, 3, '#ff5a1a', 200); }
    }
    for (const sc of scorch) { sc.t -= dt; if (sc.t <= 0) continue; g.globalAlpha = Math.min(1, sc.t / 2) * 0.8; const hs = glowSprite('255,60,0', 40); g.drawImage(hs, sc.x - 34, sc.y - 14, 68, 28); g.fillStyle = 'rgba(20,5,2,.85)'; g.beginPath(); g.ellipse(sc.x, sc.y, 22, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    for (let i = scorch.length - 1; i >= 0; i--) if (scorch[i].t <= 0) scorch.splice(i, 1);
    for (const b of beams) { b.t -= dt; if (b.t <= 0) continue; g.strokeStyle = `rgba(63,240,255,${b.t * 2})`; g.lineWidth = 3; g.beginPath(); g.moveTo(b.x0, b.y0); g.lineTo(b.x, b.y); g.stroke(); g.fillStyle = '#3ff0ff'; g.fillRect(b.x0 - 6, b.y0 - 3, 12, 6); }
    for (let i = beams.length - 1; i >= 0; i--) if (beams[i].t <= 0) beams.splice(i, 1);
    if (S.fireUntil > now()) { for (let i = 0; i < 4; i++) part(rnd(0, W), H * 0.86 + rnd(-6, 6), rnd(-15, 15), rnd(-160, -70), 0.9, 4 + Math.random() * 5, Math.random() < 0.5 ? '#ff5a1a' : '#ffc23a', -40); g.fillStyle = `rgba(255,70,0,${0.08 + 0.04 * Math.sin(tt * 9)})`; g.fillRect(0, H * 0.6, W, H * 0.4); }
    if (majorA > 0) {
      majorA = Math.max(0, majorA - dt * 0.35);
      g.fillStyle = `rgba(255,${60 + 100 * (1 - majorA) | 0},0,${majorA * 0.55})`; g.fillRect(0, 0, W, H);
      if (Math.random() < dt * 9 * majorA) fireball(true);
      for (let i = 0; i < 3; i++) part(W / 2 + rnd(-40, 40), H * 0.3, rnd(-300, 300), rnd(-700, -400), 1.6, 5 + Math.random() * 5, Math.random() < 0.5 ? '#ff3d00' : '#ffd23a', 600);
      if (majorA > 0.5) shakeA = Math.max(shakeA, 16);
    }
    // zone de fusion : vignette rouge pulsante
    const inst = S.inst / 100;
    if (inst > 0.6) {
      const a = (inst - 0.6) * 1.6 * (0.6 + 0.4 * Math.sin(tt * (6 + inst * 10)));
      const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
      vg.addColorStop(0, 'rgba(255,0,0,0)'); vg.addColorStop(1, `rgba(255,20,0,${a * 0.55})`); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    }
    if (catasA > 0) { catasA = Math.max(0, catasA - dt * 0.6); g.fillStyle = `rgba(255,${120 * catasA | 0},0,${catasA * 0.6})`; g.fillRect(0, 0, W, H); }
    if (G.halted > 0) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, W, H); if (Math.random() < 0.4) part(C.x + rnd(-C.r, C.r), C.y, rnd(-20, 20), rnd(-60, -30), 2.5, 8, 'rgba(90,90,90,.4)', -5); }
    if (ventA > 0) { ventA = Math.max(0, ventA - dt); for (let i = 0; i < 4; i++) part(C.x + rnd(-C.r * 0.5, C.r * 0.5), C.y - C.r, rnd(-40, 40), rnd(-300, -180), 1.2, 6, 'rgba(160,230,255,.5)', -40); }
    // joueur blessé : bords rouges · niveau supérieur : anneau doré · mort : voile sombre
    if (hurtA > 0) { hurtA = Math.max(0, hurtA - dt * 1.8); const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.7); vg.addColorStop(0, 'rgba(255,0,0,0)'); vg.addColorStop(1, `rgba(200,0,0,${Math.min(0.75, hurtA)})`); g.fillStyle = vg; g.fillRect(0, 0, W, H); }
    if (G.boss && S.pl.hp < R.maxHp() * 0.25 && !R.dead) { const a = 0.18 + 0.12 * Math.sin(tt * 7); g.strokeStyle = `rgba(255,0,40,${a})`; g.lineWidth = 14; g.strokeRect(0, 0, W, H); }
    if (lvlA > 0) { lvlA = Math.max(0, lvlA - dt * 0.8); const r = (1 - lvlA) * Math.max(W, H) * 0.6; g.strokeStyle = `rgba(255,210,80,${lvlA})`; g.lineWidth = 10 * lvlA + 2; g.beginPath(); g.arc(C.x, C.y, r, 0, 7); g.stroke(); }
    if (R.dead) { deathA = Math.min(0.7, deathA + dt); g.fillStyle = `rgba(20,0,0,${deathA})`; g.fillRect(0, 0, W, H); } else deathA = 0;
    if (R.invul > 0 && !R.dead) { g.strokeStyle = `rgba(63,240,255,${0.3 + 0.2 * Math.sin(tt * 10)})`; g.lineWidth = 4; g.beginPath(); g.arc(C.x, C.y, C.r * 1.7, 0, 7); g.stroke(); }
    if (flashA > 0) { flashA = Math.max(0, flashA - dt * 2.5); g.globalAlpha = flashA * 0.4; g.fillStyle = flashC; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* ---------- Image ---------- */
  function draw(dt) {
    tt += dt; buildBg();
    if (dt > 0) { ema += (dt - ema) * 0.05; emaT += dt; if (!lowQ && emaT > 4 && ema > 0.026 && DPR > 1) { lowQ = true; resize(); } }
    shakeA = Math.max(0, shakeA - dt * 30);
    g.save(); if (shakeA > 0) g.translate(rnd(-shakeA, shakeA), rnd(-shakeA, shakeA));
    g.drawImage(bg, 0, 0, W, H);
    // lueur du sommet du volcan
    const z = zone(), vs = glowSprite(z.glow, 120), vr = Math.min(W, H) * (0.22 + 0.04 * Math.sin(tt * 1.3)) * (G.ev && G.ev.type === 'eruption' ? 1.6 : 1);
    g.globalAlpha = 0.5; g.drawImage(vs, W / 2 - vr, H * 0.3 - vr, vr * 2, vr * 2); g.globalAlpha = 1;
    if (Math.random() < 0.3) part(W / 2 + rnd(-30, 30), H * 0.3, rnd(-15, 15), rnd(-40, -20), 4, 10 + Math.random() * 14, 'rgba(70,55,55,.18)', -4);
    if (Math.random() < 0.35) part(rnd(0, W), H * 0.88, rnd(-10, 10), rnd(-60, -25), 3, 2, `rgba(${z.glow},.8)`, -5);
    orbit(); if (bossA <= 0.5) { core(dt); drawRock(dt); } else squash = 0; drawBoss(); monsters(); objects(); drawBalls(dt); particles(dt); overlays(dt);
    g.restore();
  }

  /* ---------- Réactions ---------- */
  function tap(x, y, v, crit, mega, auto) {
    if (G.boss) { x = x || C.x; y = y || C.y; } else if (x == null) { x = C.x; y = C.y; }
    squash = Math.min(1, squash + (auto ? 0.2 : 0.6));
    const n = auto ? 3 : crit ? 26 : 9, z = zone();
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = (crit ? 420 : 240) * (0.3 + Math.random()); part(x, y, Math.cos(a) * sp, Math.sin(a) * sp - 120, 0.5 + Math.random() * 0.5, 2 + Math.random() * (crit ? 5 : 3), Math.random() < 0.3 ? '#fff3b0' : z.lava); }
    if (v > 0 && (!auto || Math.random() < 0.3)) float('+' + fmt(v), x + rnd(-24, 24), y - 20, mega ? '#ff5ad2' : crit ? '#ff3355' : '#ffe0a0', mega ? 34 : crit ? 26 : 17);
    if (crit) { float(mega ? T('mega') : T('crit'), x, y - 60, mega ? '#ff5ad2' : '#ff6a3a', mega ? 24 : 18); shakeA = Math.max(shakeA, mega ? 14 : 7); }
    else if (!auto) shakeA = Math.max(shakeA, 1.5);
  }
  return {
    init(c) { cv = c; g = cv.getContext('2d', { alpha: false }); resize(); },
    resize, draw, tap, float, burst, crea, creaIcon, objXY,
    W: () => W, H: () => H, groundY: () => H * 0.84,
    rockX: rX, rockY: rY, bossWX, bossWY, addX, addY,
    weakHit(x, y) { burst(x, y, 40, '#ffd23a', 420); flashA = 0.5; flashC = '#ffd23a'; shakeA = Math.max(shakeA, 8); },
    laneMove() { Snd.play('pop', 0.3, 1.5); },
    bossImpact(lanes, sh) { for (const l of lanes) { burst(laneX(l), PY(), 26, sh === 'ball' ? '#ffd23a' : '#ff3d00', 380); scorch.push({ x: laneX(l), y: H * 0.86, t: 2 }); } shakeA = Math.max(shakeA, sh === 'collapse' ? 16 : 9); Snd.play('smash', 0.6, 0.6); },
    bossPhase(ph) { flashA = 1; flashC = '#ff2020'; shakeA = 20; burst(bossGeo.x, bossGeo.y, 120, '#ff3d00', 600); },
    rockHit(auto) { rockS = auto ? Math.max(rockS, 0.4) : 1; squash = Math.min(1, squash + 0.3); const r = rockR(); for (let i = 0; i < (auto ? 2 : 5); i++) part(rX() + rnd(-r, r) * 0.5, rY() + rnd(-r, r) * 0.4, rnd(-160, 160), rnd(-260, -80), 0.6, 2 + Math.random() * 3, Math.random() < 0.5 ? '#3a2218' : '#ffb347', 700); },
    rockBreak(kind, m) {
      const col = RK[kind] || RK.rock, r = rockR(), x = rX(), y = rY();
      for (let i = 0; i < 26; i++) { const a = Math.random() * 6.283, v = 200 + Math.random() * 360; part(x, y, Math.cos(a) * v, Math.sin(a) * v - 200, 0.9 + Math.random() * 0.5, 4 + Math.random() * 6, Math.random() < 0.5 ? col[0] : col[1], 900); }
      for (let i = 0; i < 5; i++) { const a = -1.57 + (i - 2) * 0.35; part(x, y - r * 0.2, Math.cos(a) * 260, Math.sin(a) * 420, 0.8, 7, '#ffd23a', 300); }
      burst(x, y, 30, col[2], 380); shakeA = Math.max(shakeA, kind === 'gold' ? 10 : 4); if (kind === 'gold') { flashA = 0.6; flashC = '#ffd23a'; }
      float('+' + fmt(m), x, y - r * 0.9, kind === 'gold' ? '#ffd23a' : '#ffe0a0', kind === 'gold' ? 34 : 24, 'magma');
    },
    dropSplash(x, y) { burst(x, H * 0.85, 12, '#ff8a2a', 160); },
    salaPick(x, y) { burst(x, y, 10, '#ffb347', 120); },
    bigBuy() { flashA = 0.9; flashC = '#ffd23a'; shakeA = Math.max(shakeA, 8); burst(C.x, C.y, 110, '#ffd23a', 620); burst(C.x, C.y, 50, '#ff7a1a', 420); lvlA = 1; },
    dropImpact(x, y) { burst(x, y, 34, '#ff5a1a', 360); burst(x, y, 12, '#ffd23a', 200); shakeA = Math.max(shakeA, 9); flashA = Math.max(flashA, 0.45); flashC = '#ff1a1a'; scorch.push({ x, y: H * 0.86, t: 5 }); },
    droneCatch(x, y) { beams.push({ x0: x + rnd(-80, 80), y0: H * 0.93, x, y, t: 0.5 }); burst(x, y, 10, '#3ff0ff', 160); },
    fire() { flashA = 0.8; flashC = '#ff7a1a'; shakeA = 8; },
    majorEruption() { for (let i = 0; i < 12; i++) fireball(true); majorA = 1; flashA = 1; flashC = '#ffffff'; shakeA = 34; burst(W / 2, H * 0.3, 200, '#ff3d00', 900); burst(C.x, C.y, 120, '#ffd23a', 700); },
    hurt(k) { hurtA = Math.min(1, hurtA + 0.35 + k * 2); shakeA = Math.max(shakeA, 4 + k * 30); },
    death() { shakeA = 30; flashA = 1; flashC = '#ff0000'; burst(C.x, C.y, 140, '#ff2a00', 650); },
    levelUp() { lvlA = 1; flashA = 0.7; flashC = '#ffd23a'; burst(C.x, C.y, 90, '#ffd23a', 520); float(F(T('levelUp'), { n: S.pl.lv }), C.x, C.y - C.r * 1.4, '#ffd23a', 30); },
    bomb(cb) { bombs.push({ x0: rnd(0, W), t: 0, cb }); },
    monAttack(q) { burst(C.x + (q.x < C.x ? -C.r : C.r) * 0.8, C.y + C.r * 0.3, 14, '#ff3355', 240); },
    coreX: () => C.x, coreY: () => C.y, coreR: () => C.r, inCore: (x, y) => Math.hypot(x - C.x, y - C.y) < C.r * 1.5,
    setZone() { bgKey = ''; },
    shake(a) { shakeA = Math.max(shakeA, a); },
    rushTier(i) { flashA = 0.35 + i * 0.1; flashC = '#ffd23a'; shakeA = Math.max(shakeA, 4 + i * 3); burst(C.x, C.y, 30 + i * 20, '#ffd23a', 300 + i * 60); float('x' + D.RUSH.tiers[i][1] + ' !', C.x, C.y - C.r * 1.4, '#ffd23a', 34 + i * 4); },
    flash(c) { flashA = 1; flashC = c || '#fff'; },
    vent() { ventA = 1.2; },
    catastrophe() { catasA = 1; shakeA = 26; burst(C.x, C.y, 120, '#ff5a1a', 700); burst(C.x, C.y, 60, '#ffc23a', 500); },
    eventStart(k) { flashA = 1; flashC = D.EVENTS[k].col; shakeA = k === 'eruption' ? 14 : 5; if (k === 'eruption') { burst(W / 2, H * 0.3, 90, '#ff5a1a', 600); for (let i = 0; i < 6; i++) fireball(i < 2); } },
    catchFx(x, y, type) { burst(x, y, 80, type === 'dragon' ? '#ff5ad2' : '#ffc23a', 520); flashA = 0.8; flashC = '#fff'; shakeA = 10; },
    bossIn(b) { bossFx = b; flashA = 1; flashC = '#ff2020'; shakeA = 18; },
    bossOut(win) { if (win) { burst(C.x, C.y - C.r * 0.4, 160, bossFx ? bossFx.col : '#ffc23a', 700); flashA = 1; flashC = '#ffc23a'; shakeA = 22; } },
  };
})();
