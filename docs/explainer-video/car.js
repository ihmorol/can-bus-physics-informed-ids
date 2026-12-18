// Wireframe car for the hologram-hud engine: body, four wheels, four ECUs and the CAN bus.
// Model format: engine/holo.js (parts → pieces with v/e/q). Metres, y up, x = front. Normalised on build.
import { prepModel, normalizeModel } from './engine/holo.js';

function extrudeBody(pts, half) {      // side profile on both sides; the glasshouse (y > 1) is narrower
  const v = [], e = [], q = [], n = pts.length;
  for (const s of [-1, 1]) for (const [x, y] of pts) v.push(x, y, s * half * (y > 1.0 ? 0.8 : 1));
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) e.push(k * n + i, k * n + (i + 1) % n);
  for (let i = 0; i < n; i++) { e.push(i, n + i); q.push(i, (i + 1) % n, n + (i + 1) % n, n + i); }
  return { v, e, q };
}

function box([cx, cy, cz], [sx, sy, sz]) {
  const v = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push(cx + x * sx / 2, cy + y * sy / 2, cz + z * sz / 2);
  const e = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  const q = [0, 1, 3, 2, 4, 5, 7, 6, 0, 1, 5, 4, 2, 3, 7, 6, 0, 2, 6, 4, 1, 3, 7, 5];
  return { v, e, q };
}

function wheel(cx, cy, cz, r, w) {      // tyre = two rings + longitudinal lines; hub ring + 5 spokes on the outer face
  const v = [], e = [], q = [], n = 24, out = Math.sign(cz);
  for (const z of [cz - w / 2, cz + w / 2]) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; v.push(cx + r * Math.cos(a), cy + r * Math.sin(a), z); }
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) e.push(k * n + i, k * n + (i + 1) % n);
  for (let i = 0; i < n; i++) { if (i % 3 === 0) e.push(i, n + i); q.push(i, (i + 1) % n, n + (i + 1) % n, n + i); }
  const zf = cz + out * w / 2, h0 = v.length / 3;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; v.push(cx + r * 0.5 * Math.cos(a), cy + r * 0.5 * Math.sin(a), zf); }
  for (let i = 0; i < 10; i++) e.push(h0 + i, h0 + (i + 1) % 10);
  const c = v.length / 3; v.push(cx, cy, zf);
  const rim = out > 0 ? n : 0;
  for (let i = 0; i < 5; i++) { e.push(c, h0 + i * 2); e.push(h0 + i * 2, rim + Math.round(i * 2 / 10 * n)); }
  return { v, e, q };
}

export function buildCar() {
  const P = [[-2.3, 0.34]];
  const arch = cx => { for (let i = 0; i <= 8; i++) { const a = Math.PI - i * Math.PI / 8; P.push([cx + 0.44 * Math.cos(a), 0.34 + 0.44 * Math.sin(a)]); } };
  arch(-1.38); arch(1.38);
  P.push([2.3, 0.34], [2.37, 0.58], [2.22, 0.8], [1.0, 0.96], [0.2, 1.42], [-1.05, 1.45], [-1.9, 1.02], [-2.3, 0.97], [-2.37, 0.62]);
  const glass = s => { const z = s * 0.71; return { v: [-1.75, 1.03, z, 0.92, 1.0, z, 0.2, 1.36, z, -1.0, 1.39, z, -0.42, 1.01, z, -0.4, 1.38, z], e: [0, 1, 1, 2, 2, 3, 3, 0, 4, 5], q: [] }; };
  const body = extrudeBody(P, 0.88);
  const part = (id, g, anchor, extra = {}) => ({ id, anchor, pieces: [{ id, explode: [0, 0, 0], ...g, ...extra }] });
  const ecu = { ems: [[1.75, 0.66, 0.32], [0.34, 0.2, 0.28]], tcu: [[1.0, 0.5, -0.18], [0.32, 0.18, 0.26]], esp: [[0.1, 0.46, 0.05], [0.32, 0.14, 0.32]], clu: [[0.6, 1.0, 0.38], [0.18, 0.16, 0.44]] };
  // CAN bus: a trunk along the floor with a stub to every ECU
  const bv = [-0.3, 0.38, 0, 1.9, 0.38, 0], be = [0, 1];
  for (const [[x, y, z]] of Object.values(ecu)) { const i = bv.length / 3; bv.push(x, 0.38, 0, x, 0.38, z, x, y - 0.08, z); be.push(i, i + 1, i + 1, i + 2); }
  const wh = { wfl: [1.38, 0.8], wfr: [1.38, -0.8], wrl: [-1.38, 0.8], wrr: [-1.38, -0.8] };
  const m = {
    name: 'CAR',
    parts: [
      { id: 'body', anchor: [0, 1.2, 0.88], pieces: [{ id: 'body', explode: [0, 0, 0], ...body }, { id: 'glassL', explode: [0, 0, 0], ...glass(1) }, { id: 'glassR', explode: [0, 0, 0], ...glass(-1) }] },
      ...Object.entries(wh).map(([id, [x, z]]) => part(id, wheel(x, 0.34, z, 0.33, 0.22), [x, 0.34, z + Math.sign(z) * 0.11], { axis: { c: [x, 0.34, z], d: [0, 0, 1] } })),
      ...Object.entries(ecu).map(([id, [c, s]]) => part(id, box(c, s), [c[0], c[1] + s[1] / 2, c[2]])),
      { id: 'bus', anchor: [0.8, 0.38, 0], pieces: [{ id: 'bus', explode: [0, 0, 0], v: bv, e: be, q: [], box: false }] },
    ],
  };
  return normalizeModel(prepModel(m));
}
