// The little acrobat who visits the balls after each sort. Everything is drawn, no image.
export interface Balls { row: number[]; x: (k: number) => number; r: (k: number) => number; floor: number; push: (k: number, dx: number) => void; squash: (k: number) => void }
export interface Bar { bottom: number; label: number; linkL: number; linkR: number; width: number }
interface Pose { x: number; y: number; lean: number; spin: number; arms: [number, number]; feet: [number, number, number, number]; crouch: number; face: number; oh: boolean }

const HALF = Math.PI / 2, smooth = (t: number) => t * t * (3 - 2 * t);

export function drawGuy(g: CanvasRenderingContext2D, p: Pose, h: number) {
  const u = h / 10, up = 4.3 * u * (1 - 0.36 * p.crouch), sin = Math.sin(p.lean), cos = Math.cos(p.lean);
  g.save();
  if (p.spin) { g.translate(p.x, p.y - h / 2); g.rotate(p.spin); g.translate(-p.x, -(p.y - h / 2)); }
  const hx = p.x + sin * up * 0.7, hy = p.y - up, nx = hx + sin * 3.1 * u, ny = hy - cos * 3.1 * u, cx = nx + sin * 1.5 * u, cy = ny - cos * 1.5 * u;
  const limbs = new Path2D();
  limbs.moveTo(hx, hy); limbs.lineTo(nx, ny);
  p.arms.forEach((a, i) => { // angle from straight up, clockwise
    const sx = nx - sin * 0.6 * u, sy = ny + cos * 0.6 * u, ex = sx + Math.sin(a) * 3 * u, ey = sy - Math.cos(a) * 3 * u, s = i ? 1 : -1;
    limbs.moveTo(sx, sy); limbs.quadraticCurveTo((sx + ex) / 2 + Math.cos(a) * 0.55 * u * s, (sy + ey) / 2 + Math.abs(Math.sin(a)) * 0.6 * u, ex, ey);
  });
  for (const i of [0, 2]) {
    const fx = p.x + p.feet[i] * u, fy = p.y - p.feet[i + 1] * u;
    limbs.moveTo(hx, hy); limbs.quadraticCurveTo((hx + fx) / 2 + p.face * (0.5 + p.crouch * 1.5) * u, (hy + fy) / 2 - 0.2 * u, fx, fy);
  }
  const head = new Path2D(); head.arc(cx, cy, 1.5 * u, 0, 7);
  g.lineCap = g.lineJoin = 'round';
  // Dark outline first: he must show on the pale sky, on orange balls and on the black bar.
  g.strokeStyle = '#14110f'; g.lineWidth = 1.25 * u + 5; g.stroke(limbs); g.lineWidth = 5; g.stroke(head);
  g.strokeStyle = '#ffc83d'; g.lineWidth = 1.25 * u; g.stroke(limbs); g.fillStyle = '#ffc83d'; g.fill(head);
  g.fillStyle = '#14110f'; const e = p.face * 0.45 * u;
  for (const d of [-0.42, 0.42]) { g.beginPath(); g.arc(cx + e + d * u, cy - 0.15 * u, 0.2 * u, 0, 7); g.fill(); }
  g.beginPath();
  if (p.oh) { g.arc(cx + e, cy + 0.62 * u, 0.27 * u, 0, 7); g.fill(); } else { g.lineWidth = 0.22 * u; g.strokeStyle = '#14110f'; g.arc(cx + e, cy + 0.3 * u, 0.5 * u, 0.35, Math.PI - 0.35); g.stroke(); }
  g.restore();
}

interface Stage { p: Pose; u: number; top: (k: number) => [number, number]; push: (k: number, dx: number) => void; during: (ms: number, f: (t: number) => void) => Generator<void>; reach: (k: number) => number; way: number }
type Move = (s: Stage, k: number) => Generator<void>;
const wave = (t: number, n: number) => Math.sin(t * Math.PI * n);
/** 0 → 1 → 0, with a hold in the middle. */
const hold = (t: number, edge = 0.25) => smooth(Math.min(1, t / edge, (1 - t) / edge));
/** The ways he can fight for his balance. Each one starts and ends standing on top of ball k. */
export const MOVES: Record<string, Move> = {
  // Arms like a windmill while the ball rolls left and right.
  *wobble({ p, top, push, during, reach, way }, k) {
    yield* during(1000, t => {
      const w = way * wave(t, 4) * (1 - 0.5 * t);
      push(k, w * reach(k)); [p.x, p.y] = top(k); p.lean = -w * 0.42; p.crouch = 0.25 + 0.2 * Math.abs(w); p.oh = Math.abs(w) > 0.35;
      p.arms = [-HALF - w * 1.15 + 0.22 * Math.sin(t * 40), HALF - w * 1.15 + 0.22 * Math.sin(t * 40 + 2)];
      p.feet = [-0.8 - Math.max(0, w) * 1.5, Math.max(0, w) * 1.9, 0.8 + Math.max(0, -w) * 1.5, Math.max(0, -w) * 1.9];
    });
  },
  // Calm, on one leg.
  *oneLeg({ p, top, during, way }, k) {
    p.face = way;
    yield* during(1250, t => {
      const h = hold(t), sway = 0.07 * wave(t, 5) * h;
      [p.x, p.y] = top(k); p.lean = sway; p.crouch = 0; p.oh = false; p.arms = [-HALF - 0.25 * h + sway * 3, HALF + 0.25 * h + sway * 3 - 0.5 * h];
      p.feet = way > 0 ? [-0.75 * (1 - h), 0, 0.75 + 2 * h, 2 * h] : [-0.75 - 2 * h, 2 * h, 0.75 * (1 - h), 0];
    });
  },
  // Upside down, legs in the air.
  *handstand({ p, top, during, way }, k) {
    p.face = way;
    yield* during(1500, t => {
      const h = hold(t, 0.24), w = wave(t, 7) * h;
      [p.x, p.y] = top(k); p.spin = way * Math.PI * h + 0.07 * w; p.lean = 0; p.crouch = 0; p.oh = false;
      p.arms = [-HALF + (HALF - 0.85) * h, HALF - (HALF - 0.85) * h]; p.feet = [-0.75 - 0.9 * h - 0.4 * w, 0.3 * h, 0.75 + 0.9 * h - 0.4 * w, 0.3 * h];
    });
    p.spin = 0;
  },
  // Runs on the spot, the ball spinning under his feet.
  *run({ p, top, push, during, reach, way }, k) {
    p.face = way;
    yield* during(1200, t => {
      const h = hold(t, 0.18), a = t * 44, s = Math.sin(a), c = Math.cos(a);
      push(k, -way * wave(t, 2) * reach(k) * 0.9); [p.x, p.y] = top(k); p.lean = way * 0.3 * h; p.crouch = 0.15; p.oh = t > 0.3 && t < 0.85;
      p.feet = [-0.7 * (1 - h) + s * 1.7 * h, Math.max(0, c) * 1.4 * h, 0.7 * (1 - h) - s * 1.7 * h, Math.max(0, -c) * 1.4 * h]; p.arms = [Math.PI - 0.3 + s * 0.9, Math.PI + 0.3 - s * 0.9];
    });
  },
  // Tips right over, hangs there… and saves himself.
  *almost({ p, top, push, during, reach, way }, k) {
    p.face = way;
    yield* during(1350, t => {
      const h = t < 0.62 ? smooth(t / 0.62) : t < 0.76 ? 1 - 1.25 * smooth((t - 0.62) / 0.14) : -0.25 * (1 - smooth((t - 0.76) / 0.24)), a = t * 34;
      push(k, -way * h * reach(k)); [p.x, p.y] = top(k); p.lean = way * h * 1.02; p.crouch = 0.1; p.oh = h > 0.15;
      p.arms = h > 0.15 ? [-a * way, -a * way + Math.PI * 0.8] : [-HALF, HALF];
      const up = Math.max(0, h) * 2.1; p.feet = way > 0 ? [-0.75 - up, up, 0.4, 0] : [-0.4, 0, 0.75 + up, up];
    });
  },
  // Spins round like a dancer.
  *pirouette({ p, top, during, way }, k) {
    yield* during(1100, t => {
      const h = hold(t), c = Math.cos(way * smooth(t) * Math.PI * 6);
      [p.x, p.y] = top(k); p.lean = 0; p.crouch = 0; p.oh = false; p.face = c * way || way;
      p.arms = [-HALF + 0.75 * h, HALF - 0.75 * h]; p.feet = [-0.75 * (1 - h), 0, 0.75 * (1 - h) + 2.5 * c * h, 1.5 * h];
    });
    p.face = way;
  },
  // Sits down for a moment and swings his legs.
  *sit({ p, top, during, way }, k) {
    p.face = way;
    yield* during(1450, t => {
      const h = hold(t, 0.2);
      [p.x, p.y] = top(k); p.lean = -way * 0.12 * h + 0.06 * wave(t, 4) * h; p.crouch = 2.45 * h; p.oh = false; p.arms = [-HALF - 0.75 * h, HALF + 0.75 * h];
      p.feet = [-0.75 + (way * 2 + 0.75) * h, (-1.5 + 0.7 * wave(t, 8)) * h, 0.75 + (way * 2.6 - 0.75) * h, (-1.5 - 0.7 * wave(t, 8)) * h];
    });
  },
};
const mixUp = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** One entry per ball: a move, or null when he only bounces through. Never three bounces in a row, and the last ball always gets a move. */
export function programme(n: number): (string | null)[] {
  let bag: string[] = [], quiet = 0, before: string | null = null;
  return Array.from({ length: n }, (_, i) => {
    const skip = i < n - 1 && quiet < 2 && Math.random() < (before ? 0.75 : 0.45);
    if (skip) { quiet++; return (before = null); }
    if (!bag.length) bag = mixUp(Object.keys(MOVES));
    quiet = 0; return (before = bag.pop()!);
  });
}

/** Runs the show, one frame per call of the returned generator. `kick` is called when his foot hits the label. */
export function* act(p: Pose, h: number, dt: () => number, balls: Balls, bar: () => Bar, kick: () => void): Generator<void> {
  const u = h / 10;
  function* during(ms: number, f: (t: number) => void) { let t = 0; while (t < ms) { t += dt(); f(Math.min(1, t / ms)); yield; } }
  const fly = function* (to: () => [number, number], ms: number, high: number, flip = 0) {
    const [x, y] = [p.x, p.y], dir = Math.sign(to()[0] - x) || p.face;
    p.face = dir; p.oh = false;
    yield* during(ms, t => {
      const [a, b] = to();
      p.x = x + (a - x) * t; p.y = y + (b - y) * t - 4 * high * t * (1 - t);
      p.spin = flip * dir * Math.PI * 2 * smooth(t); p.crouch = flip ? Math.sin(t * Math.PI) * 1.3 : 0.25; p.lean = dir * 0.18;
      const s = Math.sin(t * Math.PI); p.arms = [-0.5 - 0.7 * s, 0.5 + 0.7 * s]; p.feet = [-0.7 - 0.6 * s, 0.9 * s, 0.7 + 0.9 * s, 0.4 * s];
    });
    p.spin = 0;
  };
  const top = (k: number): [number, number] => [balls.x(k), balls.floor - 2 * balls.r(k)];
  const stand = () => { p.feet = [-0.75, 0, 0.75, 0]; };
  const { row } = balls;

  // Falls from above onto the smallest ball.
  p.x = balls.x(row[0]); p.y = -10;
  yield* during(620, t => { const [x, y] = top(row[0]); p.x = x; p.y = -10 + (y + 10) * t * t; p.arms = [-0.4 + 0.3 * Math.sin(t * 30), 0.4 + 0.3 * Math.sin(t * 30 + 1)]; p.feet = [-0.6, 0.5 * Math.sin(t * 24), 0.6, -0.5 * Math.sin(t * 24)]; p.oh = true; });
  const plan = programme(row.length);
  for (let i = 0; i < row.length; i++) {
    const k = row[i], r = balls.r(k), move = plan[i], hop = move ? 2.4 : 1.2 + Math.random() * 3.4;
    balls.squash(k);
    yield* during(110, t => { [p.x, p.y] = top(k); p.crouch = Math.sin(t * Math.PI); p.lean = 0; p.oh = false; stand(); p.arms = [-HALF, HALF]; });
    // Before a move, or now and then for fun, he bounces on the spot first.
    if (move || Math.random() < 0.35) {
      yield* during(150 + 34 * hop, t => { const [x, y] = top(k); p.x = x; p.y = y - 4 * u * hop * t * (1 - t); p.crouch = 0; p.arms = [-HALF + 0.6 * Math.sin(t * 3), HALF - 0.6 * Math.sin(t * 3)]; });
      balls.squash(k);
    }
    if (move) {
      yield* MOVES[move]({ p, u, top, push: balls.push, during, reach: q => Math.min(balls.r(q) * 0.2, 1.6 * u), way: Math.random() < 0.5 ? -1 : 1 }, k);
      balls.push(k, 0); p.spin = 0; p.lean = 0; p.oh = false;
    }
    if (i < row.length - 1) {
      const n = row[i + 1], high = Math.min((2.4 + Math.random() * 2.4) * u + r * 0.25, Math.max(8, p.y - h - 6));
      yield* fly(() => top(n), 380 + 10 * high / u, high, Math.random() < 0.2 ? 1 : 0);
    }
  }
  // Somersault down to the black bar.
  let b = bar();
  const ground = () => bar().bottom - 9;
  const far = b.linkR + 3 * u, spot = Math.min((b.label + b.linkL) / 2 + 0.5 * u, b.label + 3.4 * u), start = Math.min(p.x - 1.5 * u, b.width - 3 * u);
  const direct = start < far + 40;
  yield* fly(() => [direct ? spot : start, ground()], direct ? 780 : 620, 4 * u, 1);
  yield* during(150, t => { p.crouch = Math.sin(t * Math.PI); stand(); p.arms = [-1.2, 1.2]; });
  if (!direct) {
    p.face = -1;
    const from = p.x, ms = (from - far) / 0.62; let step = 0;
    yield* during(ms, t => {
      p.x = from + (far - from) * t; p.y = ground(); step += dt() / 62; const s = Math.sin(step), c = Math.cos(step);
      p.lean = -0.3; p.crouch = 0.15; p.oh = false; p.feet = [s * 2, Math.max(0, c) * 1.3, -s * 2, Math.max(0, -c) * 1.3]; p.arms = [Math.PI - 0.3 + s * 0.9, Math.PI + 0.3 - s * 0.9];
    });
    yield* fly(() => [spot, ground()], 430, 5.2 * u); // over the link
  }
  p.face = -1;
  yield* during(260, t => { p.lean = 0.35 * smooth(t); p.crouch = 0.3; p.feet = [-0.4 + 2 * t, 1.1 * t, 0.6, 0]; p.arms = [-1.2, 1.7]; p.oh = false; });
  yield* during(90, t => { p.lean = 0.35 - 0.1 * t; p.feet = [1.6 - 4.8 * t, 1.1 + 1.7 * t, 0.6, 0]; });
  b = bar(); kick();
  yield* during(240, t => { p.feet = [-3.2 + 2.4 * t, 2.8 * (1 - t), 0.6, 0]; p.lean = 0.25 * (1 - t); });
  // Proud of himself.
  yield* during(760, t => { stand(); const j = Math.abs(Math.sin(t * Math.PI * 2)); p.y = ground() - j * 1.5 * u; p.crouch = 0.3 * (1 - j); p.arms = [-0.45 - 0.25 * j, 0.45 + 0.25 * j]; });
  yield* fly(() => [spot + 5 * u, bar().bottom + h * 1.3], 620, 5 * u);
}
/** If someone changes the sort during the show, he tumbles out. */
export function* tumble(p: Pose, h: number, dt: () => number, floor: number): Generator<void> {
  let v = -0.25; p.oh = true;
  while (p.y < floor + h * 1.4) { const d = dt(); v += 0.0022 * d; p.y += v * d; p.spin += 0.006 * d; p.arms = [-2.4 + Math.sin(p.y / 9), 2.4 - Math.sin(p.y / 9)]; yield; }
}
export const newPose = (): Pose => ({ x: 0, y: -999, lean: 0, spin: 0, arms: [-1, 1], feet: [-0.7, 0, 0.7, 0], crouch: 0, face: 1, oh: false });
