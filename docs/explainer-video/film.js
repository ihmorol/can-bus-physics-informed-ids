// Explainer film: timeline + scene drawing. Only calls the hologram-hud engine (engine/, MIT, Lemo-Opuscar).
import * as U from './engine/hud.js';
import { Holo, drawPad, drawScanPlane, makeCamera } from './engine/holo.js';
import { buildCar } from './car.js';
import { timeline } from './script.js';

const W = 1920, H = 1080, FPS = 24, F = U.FONT;
const T = U.theme(188, 32);
const clamp = U.clamp, eo = t => 1 - Math.pow(1 - clamp(t), 3);
const hash = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const col = (c, a) => (T[c] || T.line)(a);

export function makeFilm(audioDur = {}) {
  const TL = timeline(audioDur);
  const DUR = TL.at(-1).t0 + TL.at(-1).dur;
  const car = buildCar(), holo = new Holo(W, H);
  const wt = (sc, at) => { const i = Math.floor(at); if (i >= sc.beats.length) return sc.dur; const b = sc.beats[i]; return b.t + (at - i) * b.d; };
  const beatAt = (sc, ts) => { let i = 0; sc.beats.forEach((b, j) => { if (ts >= b.t) i = j; }); return i; };

  // subtitles: each beat split into short chunks, timed by word count
  const subs = [];
  for (const sc of TL) sc.beats.forEach(b => {
    const ws = b.text.split(/\s+/), out = []; let cur = [];
    for (const w of ws) { cur.push(w); if (/[.?!:;]$/.test(w) || (/,$/.test(w) && cur.length >= 7) || cur.length >= 13) { out.push(cur); cur = []; } }
    if (cur.length) { if (cur.length < 3 && out.length) out.at(-1).push(...cur); else out.push(cur); }
    const speak = b.d - b.gap; let n0 = 0;
    out.forEach((c, j) => {
      const t0 = sc.t0 + b.t + speak * n0 / ws.length; n0 += c.length;
      const t1 = j === out.length - 1 ? sc.t0 + b.t + b.d : sc.t0 + b.t + speak * n0 / ws.length;
      subs.push({ t0, t1, text: c.join(' ') });
    });
  });

  // ---------- widgets ----------
  const D = {};
  D.text = (g, w, k, a, fr) => {
    const size = w.size || 34, lh = Math.round(size * (w.lh || 1.18));
    g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.font = w.mono ? `${size}px ${F.mono}` : `${w.weight || 500} ${size}px ${F.ui}`;
    g.fillStyle = col(w.col || 'line', 0.95 * a);
    U.wrap(g, w.text, w.w || 800).forEach((ln, i) => g.fillText(U.rollText(ln, clamp(k * 1.6 - i * 0.2), fr, i), w.x, w.y + i * lh));
    g.restore();
  };
  D.card = (g, w, k, a, fr) => U.specCard(g, T, w.x + 22, w.y + 20, w,
    { reveal: clamp(k / 0.5), roll: clamp((k - 0.3) / 0.8), detail: clamp((k - 0.7) / 0.8), frame: fr, flash: k > 1.1 && k < 1.23 },
    { w: (w.w || 460) - 44, alpha: a, big: w.big ?? 120, index: w.index || '' });
  D.chip = (g, w, k, a) => U.chip(g, T, w.x + 16 + 40 * (1 - eo(k / 0.35)), w.y + 16, { label: w.label, value: w.value || '', unit: w.unit || '', detail: w.detail }, a * clamp(k / 0.25), { w: (w.w || 360) - 32 });
  D.ref = (g, w, k, a, fr) => {
    const x = w.x, y = w.y, wd = w.w || 520;
    g.save(); g.font = `500 24px ${F.ui}`;
    const lines = U.wrap(g, w.take, wd - 40), h = 122 + lines.length * 30, r = eo(k / 0.4);
    U.plate(g, T, x, y, wd * r, h, a);
    if (k < 0.9) U.targetBox(g, T, [x, y, x + wd, y + h], clamp(k / 0.3), { pad: 8, alpha: a * (1 - clamp((k - 0.6) / 0.3)), flash: k > 0.3 && k < 0.42 });
    g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.font = `20px ${F.mono}`; const tw = g.measureText(w.id).width + 16;
    g.fillStyle = T.line(0.9 * a * r); g.fillRect(x + 16, y + 16, tw, 30);
    g.globalCompositeOperation = 'source-over'; g.fillStyle = T.bg0; g.fillText(w.id, x + 24, y + 21);
    g.globalCompositeOperation = 'lighter';
    g.letterSpacing = '2px'; U.fitFont(g, w.name, 600, 28, F.ui, wd - tw - 50, 16); g.textBaseline = 'top';
    g.fillStyle = T.hi(0.95 * a * r); g.fillText(U.rollText(w.name, clamp(k * 2 - 0.2), fr, 3), x + 16 + tw + 14, y + 16); g.letterSpacing = '0px';
    g.font = `18px ${F.mono}`; g.fillStyle = T.dim(0.95 * a * r); g.fillText(w.meta || '', x + 16, y + 58);
    g.font = `16px ${F.mono}`; g.fillStyle = T.hi(0.75 * a * r); g.fillText('WE TAKE ▸', x + 16, y + 86);
    g.font = `500 24px ${F.ui}`; g.fillStyle = T.line(0.9 * a);
    lines.forEach((ln, i) => g.fillText(U.rollText(ln, clamp(k * 1.5 - 0.4 - i * 0.15), fr, 9 + i), x + 16, y + 108 + i * 30));
    g.restore();
  };
  D.box = (g, w, k, a, fr) => {
    const sm = w.small, ts = sm ? 23 : 28, ls = sm ? 22 : 26, lh = sm ? 30 : 36, wd = w.w || 600;
    const h = (sm ? 58 : 70) + w.lines.length * lh + 16, r = eo(k / 0.4);
    U.plate(g, T, w.x, w.y, wd * r, h, a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.strokeStyle = T.line(0.9 * a); g.lineWidth = 1.6; g.beginPath(); g.moveTo(w.x, w.y); g.lineTo(w.x + wd * r, w.y); g.stroke();
    g.letterSpacing = '2px'; U.fitFont(g, w.title, 600, ts, F.ui, wd - 36, 14); g.textBaseline = 'top';
    g.fillStyle = T.hi(0.95 * a * r); g.fillText(U.rollText(w.title, clamp(k * 2), fr, 5), w.x + 18, w.y + 16); g.letterSpacing = '0px';
    w.lines.forEach((ln, i) => {
      const kk = (k - 0.4 - i * (w.stagger ?? 0.15)) / 0.5; if (kk <= 0) return;
      U.fitFont(g, ln, 500, ls, F.ui, wd - 52, 14); g.textBaseline = 'top';
      const hiL = /[A-Z]{4,}/.test(ln) && !w.dim;
      g.fillStyle = (hiL ? T.hi : w.dim ? T.dim : T.line)(0.92 * a * clamp(kk * 2));
      g.fillRect(w.x + 18, w.y + (sm ? 58 : 70) + i * lh + ls * 0.45, 6, 2);
      g.fillText(U.rollText(ln, clamp(kk), fr, 30 + i), w.x + 34, w.y + (sm ? 58 : 70) + i * lh);
    });
    g.restore();
  };
  D.lockbox = (g, w, k, a) => U.targetBox(g, T, [w.x, w.y, w.x + w.w, w.y + w.h], clamp(k / 0.35), { tag: w.tag, pad: 12, alpha: a, flash: k > 0.35 && k < 0.47 });
  D.seg = (g, w, k, a, fr) => {
    const n = w.items.length, gap = 12, sw = (w.w - gap * (n - 1)) / n, h = w.h || 110;
    g.save(); g.textBaseline = 'top'; g.textAlign = 'left';
    w.items.forEach((it, i) => {
      const kk = (k - i * (w.stagger ?? 0.15)) / 0.4; if (kk <= 0) return;
      const x = w.x + i * (sw + gap), aa = a * clamp(kk), st = it.st || 'dim';
      U.plate(g, T, x, w.y, sw, h, aa);
      g.globalCompositeOperation = 'lighter';
      if (st === 'hi') { g.fillStyle = T.line(0.12 * aa); g.fillRect(x, w.y, sw, h); }
      g.fillStyle = (st === 'hi' ? T.hi : T.line)(0.9 * aa); g.fillRect(x, w.y, sw * eo(kk), 3);
      g.letterSpacing = '1px'; U.fitFont(g, it.t, 600, 25, F.ui, sw - 28, 13); g.textBaseline = 'top';
      g.fillStyle = (st === 'dim' ? T.line : T.hi)(0.95 * aa); g.fillText(U.rollText(it.t, clamp(kk), fr, i), x + 14, w.y + 16); g.letterSpacing = '0px';
      g.font = `17px ${F.mono}`; g.fillStyle = (st === 'hi' ? T.hi : st === 'line' ? T.line : T.dim)(0.9 * aa);
      U.wrap(g, it.s, sw - 28).forEach((ln, j) => g.fillText(ln, x + 14, w.y + 52 + j * 22));
      g.globalCompositeOperation = 'source-over';
    });
    g.restore();
  };
  D.bars = (g, w, k, a, fr) => {
    const rh = 66, tx = w.x + 330, tw = w.w - 330 - 110;
    U.plate(g, T, w.x - 20, w.y - 20, w.w + 40, w.items.length * rh + 74, a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'middle'; g.textAlign = 'left';
    w.items.forEach(([lab, v], i) => {
      const kk = clamp((k - i * 0.35) / 0.9), y = w.y + 18 + i * rh, key = i === w.key, locked = kk >= 1;
      g.font = `600 22px ${F.ui}`; g.letterSpacing = '1px'; g.fillStyle = (key ? T.hi : T.line)(0.92 * a * clamp(kk * 3)); g.fillText(lab, w.x, y); g.letterSpacing = '0px';
      g.fillStyle = T.dim(0.35 * a); g.fillRect(tx, y - 1, tw, 2);
      g.fillStyle = (key && locked ? T.acc : T.line)(0.85 * a); g.fillRect(tx, y - 7, tw * v * eo(kk), 14);
      g.font = `400 34px ${F.ui}`; g.fillStyle = (key && locked ? T.acc : T.line)(0.95 * a * clamp(kk * 3));
      U.monoText(g, U.rollText(v.toFixed(3), kk, fr, i), tx + tw + 18, y + 12, 17);
    });
    g.font = `17px ${F.mono}`; g.fillStyle = T.dim(0.9 * a); g.textBaseline = 'top'; g.fillText(w.cap, w.x, w.y + w.items.length * rh + 6);
    g.restore();
  };
  D.ae = (g, w, k, a, fr, ts) => {
    const { x, y } = w, ww = w.w, hh = w.h, bad = clamp((k - 6) / 0.6);
    U.plate(g, T, x, y, ww, hh, a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.font = `18px ${F.mono}`; g.fillStyle = T.dim(0.95 * a); g.fillText('AUTOENCODER · TRAINED ON NORMAL DRIVING ONLY', x + 20, y + 16);
    const rows = 5, r0 = y + 70, rs = (hh - 150) / rows, cx0 = x + 20, cw = ww * 0.24, ox = x + ww * 0.7;
    const spark = (x0, i, off) => { g.beginPath(); for (let j = 0; j <= 40; j++) { const u = j / 40, v = 0.5 + 0.3 * Math.sin(u * 7 + i * 1.7 + ts * 1.5) + 0.1 * Math.sin(u * 19 + i); g.lineTo(x0 + u * cw, r0 + i * rs + rs * (0.9 - 0.7 * v) - off); } g.stroke(); };
    g.lineWidth = 1.8;
    for (let i = 0; i < rows; i++) {
      const off = i === 2 ? bad * rs * 0.45 : 0;
      g.strokeStyle = (off ? T.hi : T.line)(0.85 * a * clamp(k * 2 - i * 0.2)); spark(cx0, i, off);
      g.strokeStyle = T.line(0.7 * a * clamp(k - 1.2 - i * 0.15)); spark(ox, i, 0);
    }
    g.font = `16px ${F.mono}`; g.fillStyle = T.dim(0.9 * a); g.fillText('INPUT · 1 s WINDOW', cx0, y + hh - 70); g.fillText('REBUILT', ox, y + hh - 70);
    const mx = x + ww * 0.5, my = r0 + rs * rows / 2 - 10, e0 = x + ww * 0.3, e1 = mx - 24;
    g.strokeStyle = T.line(0.9 * a * clamp(k * 1.5)); g.lineWidth = 1.6; g.beginPath();
    g.moveTo(e0, r0); g.lineTo(e1, my - 28); g.lineTo(e1, my + 28); g.lineTo(e0, r0 + rs * rows); g.closePath();
    g.moveTo(2 * mx - e0, r0); g.lineTo(2 * mx - e1, my - 28); g.lineTo(2 * mx - e1, my + 28); g.lineTo(2 * mx - e0, r0 + rs * rows); g.closePath(); g.stroke();
    g.strokeRect(mx - 18, my - 28, 36, 56);
    for (let i = 0; i < 14; i++) { const u = ((ts * 0.35 + hash(i)) % 1), px = e0 + u * (2 * mx - 2 * e0), half = (r0 + rs * rows - my) * Math.abs(1 - 2 * u) * 0.9 + 14; g.fillStyle = T.hi(0.6 * a); g.fillRect(px, my + (hash(i * 3) - 0.5) * 2 * half, 2, 2); }
    g.font = `16px ${F.mono}`; g.fillStyle = T.dim(0.9 * a); g.textAlign = 'center'; g.fillText('SQUEEZE', (e0 + e1) / 2, r0 + rs * rows + 8); g.fillText('REBUILD', 2 * mx - (e0 + e1) / 2, r0 + rs * rows + 8);
    g.textAlign = 'left'; const by = y + hh - 36, bw = ww - 260, err = 0.12 + 0.02 * Math.sin(ts * 3) + bad * 0.7;
    g.fillStyle = T.dim(0.9 * a); g.fillText('REBUILD ERROR', x + 20, by - 9);
    g.fillStyle = T.dim(0.35 * a); g.fillRect(x + 190, by, bw, 2);
    g.fillStyle = (bad > 0.5 ? T.hi : T.line)(0.9 * a); g.fillRect(x + 190, by - 6, bw * err, 12);
    if (bad > 0.5) { g.font = `600 20px ${F.ui}`; g.fillText('LARGE → UNUSUAL', x + 200 + bw * err, by - 12); }
    g.restore();
  };
  D.place = (g, w, k, a, fr, ts, sc) => {
    const { x, y } = w, ww = w.w, hh = w.h, hiMap = w.hi || {}, hi = hiMap[beatAt(sc, ts)] ?? (w.seq ? null : 'all');
    const ry = y + hh * 0.6, bh = Math.min(118, hh * 0.32);
    const bx = [['SIGNALS', '1 s window', 0, 0.15], ['AUTOENCODER', 'squeeze → rebuild', 0.25, 0.24], ['ERROR SCORE', 'how unusual', 0.58, 0.15], ['ALARM', 'score > threshold', 0.84, 0.16]];
    const box = (t, s, x0, w0, kk, lit) => {
      if (kk <= 0) return; const aa = a * clamp(kk);
      U.plate(g, T, x0, ry, w0, bh, aa);
      g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
      if (lit) { g.fillStyle = T.line(0.14 * aa); g.fillRect(x0, ry, w0, bh); }
      g.letterSpacing = '2px'; U.fitFont(g, t, 600, 26, F.ui, w0 - 24, 14); g.textBaseline = 'top';
      g.fillStyle = (lit ? T.hi : T.line)(0.95 * aa); g.fillText(U.rollText(t, clamp(kk), fr, 2), x0 + 14, ry + bh / 2 - 24); g.letterSpacing = '0px';
      g.font = `17px ${F.mono}`; g.fillStyle = T.dim(0.95 * aa); g.fillText(s, x0 + 14, ry + bh / 2 + 8);
      g.restore();
    };
    const arrow = (x0, y0, x1, y1, aa, lit, dash) => {
      g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = (lit ? T.hi : T.line)(aa); g.fillStyle = g.strokeStyle; g.lineWidth = lit ? 2.6 : 1.5;
      if (dash) g.setLineDash([8, 6]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]);
      const an = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - 14 * Math.cos(an - 0.4), y1 - 14 * Math.sin(an - 0.4)); g.lineTo(x1 - 14 * Math.cos(an + 0.4), y1 - 14 * Math.sin(an + 0.4)); g.fill(); g.restore();
    };
    bx.forEach(([t, s, fx, fw], i) => box(t, s, x + fx * ww, fw * ww, k * 2.5 - i * 0.6, hi === 'ae' && i < 2));
    for (let i = 0; i < 3; i++) { const x0 = x + (bx[i][2] + bx[i][3]) * ww + 8, x1 = x + bx[i + 1][2] * ww - 8; arrow(x0, ry + bh / 2, x1, ry + bh / 2, 0.7 * a * clamp(k * 2.5 - i * 0.6 - 0.5), false); }
    const px = x + ww * 0.33, pw = ww * 0.3, ph = Math.min(80, hh * 0.2);
    const pk = clamp(k * 2 - 1.2), plit = hi === 'phys' || hi === 'all';
    if (pk > 0) {
      U.plate(g, T, px, y, pw, ph, a * pk);
      g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'middle'; g.textAlign = 'center';
      if (plit) { g.fillStyle = T.line(0.14 * a * pk); g.fillRect(px, y, pw, ph); }
      g.letterSpacing = '3px'; g.font = `600 26px ${F.ui}`; g.fillStyle = (plit ? T.hi : T.line)(0.95 * a * pk); g.fillText('PHYSICS · R1–R5 RESIDUALS', px + pw / 2, y + ph / 2); g.letterSpacing = '0px'; g.restore();
    }
    const tg = [   // label sits part-way along its arrow; the middle one lower, so the three never collide
      ['in', '① AS INPUTS · D3', x + 0.2 * ww, ry - 6, px + pw * 0.1, 0.35],
      ['loss', '② AS TRAINING PENALTY · D4', x + 0.37 * ww, ry - 6, px + pw * 0.5, 0.72],
      ['score', '③ AS FUSED SCORE · D5', x + 0.655 * ww, ry - 6, px + pw * 0.9, 0.35],
    ];
    tg.forEach(([id, lab, tx, ty, sx, f], i) => {
      const kk = w.seq ? clamp((k - 1.4 - i * 1.6) / 0.5) : clamp(k * 2 - 1.6 - i * 0.3); if (kk <= 0) return;
      const lit = hi === id || hi === 'all', aa = a * kk * (hi && !lit ? 0.45 : 1);
      arrow(sx, y + ph + 4, tx, ty, 0.9 * aa, lit, !lit);
      const mx = sx + (tx - sx) * f, my = y + ph + 4 + (ty - y - ph - 4) * f;
      g.save(); g.font = `600 21px ${F.ui}`; g.letterSpacing = '1px'; const lw = g.measureText(lab).width + 22;
      g.fillStyle = `rgba(1,8,12,${0.9 * aa})`; g.fillRect(mx - lw / 2, my - 16, lw, 32);
      g.globalCompositeOperation = 'lighter'; g.strokeStyle = (lit ? T.hi : T.line)(0.8 * aa); g.lineWidth = 1.2; g.strokeRect(mx - lw / 2, my - 16, lw, 32);
      g.fillStyle = (lit ? T.hi : T.line)(aa); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(lab, mx, my + 1); g.restore();
      if (lit && hi !== 'all') U.targetBox(g, T, [mx - lw / 2, my - 16, mx + lw / 2, my + 16], 1, { pad: 8, alpha: aa * 0.8 });
    });
    if (w.note && k > 6.4) D.text(g, { x, y: y + hh - 20, w: ww, text: w.note, mono: 1, size: 24, col: 'hi' }, k - 6.4, a, fr);
  };

  // ---------- plots ----------
  const sig = (t, ch = 0) => 0.5 + 0.19 * Math.sin(0.45 * t + ch * 0.25) + 0.07 * Math.sin(1.6 * t + 1 + ch * 0.4) + 0.012 * (hash(Math.floor(t * 12) + ch * 977) - 0.5);
  D.plot = (g, w, k, a, fr) => {
    const { x, y, mode } = w, ww = w.w, hh = w.h;
    U.plate(g, T, x, y, ww, hh, a);
    g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
    g.font = `18px ${F.mono}`; g.fillStyle = T.dim(0.95 * a); g.fillText(w.label, x + 18, y + 14);
    const hasRes = ['relation', 'consistent', 'partial', 'whole'].includes(mode);
    const ix = x + 20, iy = y + 48, iw = ww - 40, ih = (hh - 64) * (hasRes ? 0.68 : 1), ry = iy + ih + 14, rh = hh - 64 - ih - 18;
    const span = mode === 'slots' ? 120 : 20, A = [8, 14], inA = t => t >= A[0] && t <= A[1];
    const X = t => ix + t / span * iw, Y = v => iy + ih * (1 - v), reveal = clamp(k / 1.6);
    g.strokeStyle = T.dim(0.12 * a); g.lineWidth = 1; g.beginPath();
    for (let i = 1; i < 4; i++) { g.moveTo(ix, iy + ih * i / 4); g.lineTo(ix + iw, iy + ih * i / 4); } g.stroke();
    g.beginPath(); g.rect(ix - 2, y, iw * reveal + 4, hh); g.clip();
    const win = (t0, t1, lab) => { g.fillStyle = T.line(0.07 * a); g.fillRect(X(t0), iy, X(t1) - X(t0), hasRes ? ih + rh + 14 : ih); g.font = `15px ${F.mono}`; g.fillStyle = T.line(0.8 * a); g.fillText(lab, X(t0) + 6, iy + 4); };
    const tr = (f, c, lw = 2, dash, yy = Y) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash ? [6, 5] : []); g.beginPath(); for (let i = 0; i <= 300; i++) { const t = i / 300 * span; g.lineTo(X(t), yy(f(t))); } g.stroke(); g.setLineDash([]); };
    const res = (f, thr = 0.35) => { const Yr = v => ry + rh * (1 - clamp(v)); g.font = `15px ${F.mono}`; g.fillStyle = T.dim(0.9 * a); g.fillText('RESIDUAL', ix + 4, ry - 2); g.strokeStyle = T.acc(0.6 * a); g.setLineDash([4, 6]); g.beginPath(); g.moveTo(ix, Yr(thr)); g.lineTo(ix + iw, Yr(thr)); g.stroke(); g.setLineDash([]); tr(f, T.hi(0.9 * a), 1.8, false, Yr); };
    const legend = items => { g.font = `16px ${F.mono}`; let lx = x + ww - 20; g.textAlign = 'right'; for (const [lab, c] of items.reverse()) { g.fillStyle = c; g.fillText(lab, lx, y + 15); lx -= g.measureText(lab).width + 26; } g.textAlign = 'left'; };
    const lie = { offset: t => sig(t) + (inA(t) ? 0.17 : 0), drift: t => sig(t) + (inA(t) ? 0.27 * (t - A[0]) / 6 : 0), freeze: t => (inA(t) ? sig(A[0]) : sig(t)) };
    if (lie[mode]) { win(...A, 'ATTACK'); tr(t => sig(t), T.dim(0.7 * a), 1.4, true); tr(lie[mode], T.line(0.95 * a), 2.2); tr(t => inA(t) ? lie[mode](t) : NaN, T.hi(a), 2.6); }
    else if (mode === 'relation') { win(...A, 'LIE: SPEEDO +'); tr(t => sig(t), T.line(0.9 * a), 2); tr(t => sig(t) + 0.012 + (inA(t) ? 0.2 : 0), T.hi(0.85 * a), 1.6, true); res(t => Math.abs(0.012 + (inA(t) ? 0.2 : 0) + 0.01 * (hash(Math.floor(t * 10)) - 0.5)) * 3); legend([['WHEELS', T.line(a)], ['SPEEDO', T.hi(a)]]); }
    else if (mode === 'consistent' || mode === 'partial') {
      const f = 1.22, sc = t => inA(t) ? f : 1; win(...A, 'SCALED BY f');
      tr(t => sig(t) * sc(t) - 0.08, T.line(0.9 * a), 2); tr(t => sig(t) * sc(t) - 0.06, T.hi(0.85 * a), 1.6, true);
      if (mode === 'partial') tr(t => sig(t) - 0.04, T.acc(0.8 * a), 1.6);
      res(t => (mode === 'partial' && inA(t) ? sig(t) * (f - 1) * 3.2 : 0) + 0.05 + 0.03 * hash(Math.floor(t * 10)));
      legend(mode === 'partial' ? [['WHEELS', T.line(a)], ['SPEEDO', T.hi(a)], ['GEARBOX (HONEST)', T.acc(a)]] : [['WHEELS', T.line(a)], ['SPEEDO', T.hi(a)]]);
    } else if (mode === 'whole') {
      win(...A, '4 WHEELS +'); for (let c = 0; c < 4; c++) tr(t => sig(t) + c * 0.006 - 0.04 + (inA(t) ? 0.16 : 0), T.line(0.55 * a), 1.4);
      tr(t => sig(t) - 0.02, T.hi(0.85 * a), 1.6, true); res(t => (inA(t) ? 0.5 : 0) + 0.05 + 0.03 * hash(Math.floor(t * 10)));
      legend([['4 WHEELS', T.line(a)], ['CLUSTER', T.hi(a)]]);
    } else if (mode === 'threshold') {
      const s = t => 0.1 + 0.2 * Math.pow(hash(Math.floor(t * 15)), 4) + (inA(t) ? 0.55 * Math.sin(Math.PI * (t - A[0]) / 6) ** 0.5 : 0);
      win(...A, 'ATTACK'); const th = 0.42;
      g.strokeStyle = T.acc(0.8 * a); g.setLineDash([8, 6]); g.beginPath(); g.moveTo(ix, Y(th)); g.lineTo(ix + iw, Y(th)); g.stroke(); g.setLineDash([]);
      g.font = `16px ${F.mono}`; g.fillStyle = T.acc(0.95 * a); g.fillText('THRESHOLD = 99.9TH PCT OF NORMAL SCORES', ix + 8, Y(th) - 22);
      tr(s, T.line(0.95 * a), 1.8);
      for (let t = 0; t < span; t += 0.25) if (s(t) > th) { g.fillStyle = T.hi(a); g.fillRect(X(t) - 3, Y(s(t)) - 3, 6, 6); }
    } else if (mode === 'slots') {
      [10, 34, 58, 82, 104].forEach((s0, i) => win(s0, s0 + 10, `SLOT ${i + 1}`));
      tr(t => 0.15 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.09)) * (0.8 + 0.2 * Math.sin(t * 0.7)), T.line(0.9 * a), 1.8);
    } else if (mode === 'ticks') {
      const rows = [['NORMAL · EVERY 10 ms', t => true], ['INJECTION · EXTRA FRAMES → TIMING DETECTOR ALARMS', t => true, 1], ['MASQUERADE · TIMING UNCHANGED → TIMING DETECTOR SEES NOTHING', t => true, 2]];
      rows.forEach(([lab, , kind], r) => {
        const yy = iy + 18 + r * (ih / 3); g.font = `16px ${F.mono}`; g.fillStyle = (kind === 2 ? T.hi : T.dim)(0.95 * a); g.fillText(lab, ix + 4, yy - 4);
        g.strokeStyle = T.line(0.8 * a); g.lineWidth = 2; g.beginPath();
        for (let t = 0.2; t < span; t += 0.5) { g.moveTo(X(t), yy + 24); g.lineTo(X(t), yy + 54); }
        g.stroke();
        if (kind === 1) { g.strokeStyle = T.hi(a); g.beginPath(); for (let t = A[0]; t < A[1]; t += 0.12) { g.moveTo(X(t), yy + 20); g.lineTo(X(t), yy + 58); } g.stroke(); }
        if (kind === 2) { g.fillStyle = T.hi(0.9 * a); for (let t = A[0] + 0.2; t < A[1]; t += 0.5) g.fillRect(X(t) - 3, yy + 16, 6, 6); }
      });
    }
    g.restore();
  };
  D.lock = () => {};   // drawn with the car (needs its screen boxes)

  // ---------- car ----------
  function drawCar(g, sc, ts, act) {
    const c = sc.car;
    const cam = { target: [0, 0.42, 0], yaw: c.yaw + ts * (c.orbit ?? 0.03), pitch: c.pitch ?? 0.32, dist: c.dist ?? 4.6, fov: 0.6, cx: c.cx, cy: c.cy };
    const flash = {}; for (const { w, k } of act) for (const p of w.parts) flash[p] = Math.max(flash[p] || 0, k < 0.5 ? 1 - k : 0.5);
    const ang = c.spin ? Object.fromEntries(['wfl', 'wfr', 'wrl', 'wrr'].map(id => [id, -ts * 5])) : null;
    const solid = c.solidAt != null ? clamp((ts - wt(sc, c.solidAt)) / 1.6) : 0;
    const sy = c.scan ? clamp(ts / 3.6) * (car.ymax + 0.1) : null;
    drawPad(g, cam, W, H, { hue: T.hue, rot: ts * 0.15 });
    if (solid > 0) U.beam(g, T, makeCamera(cam, W, H).project, solid, ts, { r0: 1.15, r1: 1.0, y1: 0.95 });
    const info = holo.draw(g, car, cam, { hue: T.hue, scan: sy != null && sy < car.ymax ? { y: sy } : null, flash, angle: ang, solid });
    if (sy != null && sy < car.ymax) drawScanPlane(g, cam, W, H, sy, { hue: T.hue, r: 1.25 });
    return info;
  }
  function drawLocks(g, act, info) {
    for (const { w, k, a } of act) {
      const lk = clamp(k / 0.35);
      w.parts.forEach((p, i) => U.targetBox(g, T, info.bbox[p], lk, { tag: i === 0 ? w.tag : null, alpha: a, pad: 14, flash: k > 0.35 && k < 0.47 }));
      const an = info.anchor[w.parts[0]];
      if (w.lead && an) U.leader(g, T, [an[0], an[1]], [w.lead[0] - 90, w.lead[1]], w.lead, clamp((k - 0.2) / 0.5), { alpha: a });
    }
  }

  function render(g, t, o = {}) {
    let sc = TL[0]; for (const s of TL) if (t >= s.t0) sc = s;
    const ts = t - sc.t0, fr = Math.floor(t * FPS);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    const isCar = sc.view === 'car';
    U.background(g, W, H, T, { px: -t * 7, py: t * 2.5, cx: isCar ? sc.car.cx : W / 2, cy: H * 0.55 });
    const live = [];
    for (const w of sc.w) {
      const a0 = wt(sc, w.at), a1 = w.until != null ? wt(sc, w.until) : Infinity;
      if (ts < a0 || ts > a1 + 0.35) continue;
      live.push({ w, k: ts - a0, a: ts > a1 ? 1 - (ts - a1) / 0.35 : 1 });
    }
    const locks = live.filter(l => l.w.k === 'lock');
    if (isCar) { const info = drawCar(g, sc, ts, locks); U.vignette(g, W, H, 0.45); drawLocks(g, locks, info); }
    else U.vignette(g, W, H, 0.45);
    for (const { w, k, a } of live) D[w.k](g, w, k, a, fr, ts, sc);
    if (!sc.nohead) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.textBaseline = 'top'; g.textAlign = 'left';
      g.font = `20px ${F.mono}`; g.fillStyle = T.dim(0.95); g.fillText(`${sc.id.slice(1)} // ${sc.mode}`, 92, 112);
      g.letterSpacing = '4px'; g.font = `600 46px ${F.ui}`; g.fillStyle = T.hi(0.97);
      g.fillText(U.rollText(sc.title, clamp(ts / 0.9), fr, 7), 90, 140); g.letterSpacing = '0px';
      g.restore();
    }
    const mm = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    U.chrome(g, W, H, T, { px: -t * 7, tl: 'WHERE SHOULD PHYSICS GO? // CSE 4531', tr: `SCENE ${String(sc.si + 1).padStart(2, '0')}/${TL.length} · ${mm(t)} / ${mm(DUR)}`, bl: 'X-CANIDS · ONE REAL CAR · 107 SIGNALS · CPU ONLY', br: 'STATUS 15 DEC 2026 · NO DETECTOR BUILT YET' });
    if (!o.nosub) { const s = subs.find(s => t >= s.t0 && t < s.t1); if (s) U.subtitle(g, W, H, T, s.text, clamp((t - s.t0) / 0.12) * clamp((s.t1 - t) / 0.08 + 0.2), { t, maxW: 1400 }); }
    if (sc.si > 0 && ts < 0.5) {   // scan-line wipe into each scene
      const yl = H * eo(ts / 0.5); g.fillStyle = T.bg0; g.fillRect(0, yl, W, H - yl);
      g.globalCompositeOperation = 'lighter'; g.fillStyle = T.hi(0.9); g.fillRect(0, yl - 1, W, 2); g.fillStyle = T.line(0.12); g.fillRect(0, yl - 18, W, 18);
      g.globalCompositeOperation = 'source-over';
    }
    if (sc.glitchAt != null) { const gt = ts - wt(sc, sc.glitchAt); if (gt >= 0 && gt < 3 / FPS) U.glitch(g, W, H, 0.8, fr); }
    g.restore();
  }
  return { render, DUR, TL, subs };
}
