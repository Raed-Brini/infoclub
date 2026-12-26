// One drawing per chapter, each made from what the chapter teaches. Colours come from the poster.
// Every shape has class "e" and a rank --i, so that the drawing can be replayed step by step.
export interface Look { bg: string; ink: string; mark: string }
const L: Record<string, Look> = {
  fire: { bg: '#ff4a1c', ink: '#14110f', mark: '#ffd9a8' }, pine: { bg: '#0f3d3a', ink: '#eafff6', mark: '#7fe3bd' }, sun: { bg: '#ffc83d', ink: '#14110f', mark: '#d63a10' },
  rose: { bg: '#f7b6cb', ink: '#14110f', mark: '#c4124c' }, sky: { bg: '#b9d3ff', ink: '#14110f', mark: '#1b46c9' }, coal: { bg: '#14110f', ink: '#ffffff', mark: '#ffc83d' }, mist: { bg: '#cfdbd7', ink: '#14110f', mark: '#d63a10' },
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
type Draw = (k: Look) => string;
const at = (i: number, kind = '') => `class="e ${kind}" style="--i:${i}"`;
const box = (x: number, y: number, w: number, h: number, fill: string, i: number, o = 1, kind = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity="${o}" ${at(i, kind)}/>`;
const line = (d: string, col: string, w: number, i: number, o = 1) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${o}" pathLength="1" ${at(i, 'draw')}/>`;
const word = (x: number, y: number, size: number, s: string, col: string, i: number, o = 1, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="880" fill="${col}" opacity="${o}" text-anchor="${anchor}" ${at(i)}>${s}</text>`;

const prime = (n: number) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

const DRAW: Record<string, [keyof typeof L, Draw]> = {
  // 2TI
  '2ti-info-c1': ['sky', k => [[7, 'a'], [2, 'b'], [9, 'c']].map(([v, n], i) => box(24 + i * 124, 62, 108, 108, i === 1 ? k.mark : k.ink, i * 3) + word(78 + i * 124, 141, 74, String(v), i === 1 ? '#fff' : k.bg, i * 3 + 1, 1, 'middle') + word(78 + i * 124, 204, 26, String(n), k.ink, i * 3 + 2, 1, 'middle')).join('')],
  '2ti-info-c2': ['mist', k => line('M200 -10V62', k.ink, 13, 0) + `<path d="M200 56L246 102L200 148L154 102Z" fill="${k.mark}" ${at(2)}/>` + line('M160 102H70V240', k.ink, 13, 4) + line('M240 102H330V240', k.ink, 13, 4, 0.28)],
  '2ti-info-c3': ['fire', k => { const q = (n: number) => { const a = (n / 12) * Math.PI * 2, r = 8 + n * 1.36; return `${(200 + Math.cos(a) * r).toFixed(1)} ${(113 + Math.sin(a) * r).toFixed(1)}`; }; return range(6).map(i => line('M' + range(13).map(j => q(i * 12 + j)).join('L'), i === 5 ? k.mark : k.ink, 9, i * 4)).join(''); }],
  '2ti-info-c4': ['sun', k => [12, 7, 15, 9, 18, 4].map((v, i) => box(-14 + i * 74, 78, 68, 68, i === 4 ? k.mark : k.ink, i) + word(20 + i * 74, 125, 34, String(v), i === 4 ? '#fff' : k.bg, i, 1, 'middle') + word(20 + i * 74, 178, 20, String(i), k.ink, i + 6, 0.6, 'middle')).join('')],
  '2ti-info-c5': ['rose', k => range(5).map(i => `<rect x="${60 + i * 28}" y="${24 + i * 22}" width="${360 - i * 56}" height="${230 - i * 44}" fill="none" stroke="${i === 4 ? k.mark : k.ink}" stroke-width="${i === 4 ? 14 : 9}" ${at(i * 2)}/>`).join('')],
  // 3SI algo
  '3si-algo-c1': ['pine', k => box(150, 18, 100, 52, k.mark, 0) + line('M200 70V104M70 140V104H330V140', k.ink, 8, 2) + range(3).map(i => line(`M${70 + i * 130} 104V140`, k.ink, 8, 3) + box(24 + i * 130, 140, 92, 96, i === 1 ? k.mark : k.ink, 4 + i * 2)).join('')],
  '3si-algo-c2': ['rose', k => [...'RADAR'].map((l, i) => word(18 + i * 74, 152, 106, l, k.mark, 2 - Math.abs(2 - i), [1, 0.72, 0.42, 0.72, 1][i])).join('')],
  '3si-algo-c3': ['fire', k => range(13).map(i => box(i * 31 - 2, 226 - (i * 14 + 26), 27, 260, i < 9 ? k.ink : k.mark, i, i < 9 ? 1 : 0.75, 'rise')).join('')],
  '3si-algo-c4': ['sky', k => [[0, 400], [200, 200], [200, 100], [250, 50], [250, 25]].map(([x, w], i) => box(x, 34 + i * 37, w, 29, i === 4 ? '#ff4a1c' : k.mark, i * 3, i === 4 ? 1 : 0.28 + i * 0.2)).join('')],
  '3si-algo-c5': ['coal', k => range(60).map(i => { const n = i + 2, p = prime(n); return word(20 + (i % 12) * 33, 40 + Math.floor(i / 12) * 40, 20, String(n), p ? k.mark : k.ink, i / 2, p ? 1 : 0.24, 'middle'); }).join('')],
  // 3SI STI
  '3si-sti-c1': ['sun', k => box(40, 28, 320, 42, '#fff', 0) + box(40, 28, 150, 42, k.ink, 2) + box(40, 86, 320, 42, '#fff', 4) + `<circle cx="61" cy="166" r="19" fill="#fff" ${at(6)}/><circle cx="61" cy="166" r="9" fill="${k.mark}" ${at(7)}/><circle cx="121" cy="166" r="19" fill="#fff" ${at(8)}/>` + box(210, 145, 150, 42, k.mark, 10)],
  '3si-sti-c2': ['coal', k => range(4).map(i => `<circle cx="180" cy="96" r="${28 + i * 34}" fill="none" stroke="${k.mark}" stroke-width="7" opacity="${1 - i * 0.22}" ${at(i * 2)}/>`).join('') + `<path d="M180 92L180 206L208 180L228 224L250 214L230 171L268 169Z" fill="#fff" stroke="${k.bg}" stroke-width="5" ${at(0)}/>`],
  '3si-sti-c3': ['mist', k => range(4).map(i => box(24, 40 + i * 42, 140, 34, k.ink, i, i ? 0.32 : 1) + box(236, 40 + i * 42, 140, 34, k.ink, i, i ? 0.32 : 1)).join('') + box(24, 124, 44, 34, k.mark, 5) + box(236, 82, 44, 34, k.mark, 7) + line('M68 141H200V99H236', k.mark, 8, 6)],
  // 4SI algo
  '4si-algo-c1': ['sun', k => range(60).map(i => { const r = Math.floor(i / 10), q = i % 10; return box(18 + q * 38, 6 + r * 38, 32, 32, q === r ? k.mark : k.ink, q === r ? 12 + r : q > r ? 6 : 0, q === r ? 1 : q > r ? 1 : 0.13); }).join('')],
  '4si-algo-c2': ['coal', k => range(8).map(i => box(70 + i * 13, 20 + i * 25, 330, 17, i === 5 ? '#ff4a1c' : k.mark, i * 2, i === 5 ? 1 : 1 - i * 0.09)).join('')],
  '4si-algo-c3': ['pine', k => { const f = (x: number, y: number, l: number, d: number, w: number, n: number): string => { const a = x + Math.cos(d) * l, b = y + Math.sin(d) * l; return line(`M${x.toFixed(1)} ${y.toFixed(1)}L${a.toFixed(1)} ${b.toFixed(1)}`, k.mark, w, n * 2) + (n < 7 ? f(a, b, l * 0.77, d - 0.44, w * 0.72, n + 1) + f(a, b, l * 0.77, d + 0.44, w * 0.72, n + 1) : ''); }; return f(200, 236, 54, -Math.PI / 2, 11, 0); }],
  '4si-algo-c4': ['sky', k => [[8], [4, 4], [2, 2, 2, 2], [1, 1, 1, 1, 1, 1, 1, 1]].map((row, r) => { let x = 0; return row.map((n, i) => { const s = box(x + 4, 26 + r * 52, n * 50 - 8, 40, r === 0 ? '#ff4a1c' : k.mark, (3 - r) * 4 + i, r === 0 ? 1 : 0.95 - r * 0.2); x += n * 50; return s; }).join(''); }).join('')],
  '4si-algo-c5': ['rose', k => { const y = (x: number) => 205 - Math.pow(x / 400, 2) * 180; return range(12).map(i => box(i * 34 + 2, y(i * 34 + 17), 30, 260, k.mark, i, 0.85, 'rise')).join('') + line('M0 205' + range(21).map(i => `L${i * 20} ${y(i * 20).toFixed(1)}`).join(''), k.ink, 9, 12); }],
  // 4SI STI
  '4si-sti-c1': ['mist', k => range(15).map(i => { const x = 36 + (i % 5) * 72, y = 28 + Math.floor(i / 5) * 66, bad = i === 7 || i === 13; return bad ? line(`M${x} ${y}l36 36m0-36l-36 36`, k.mark, 11, i) : line(`M${x} ${y + 20}l13 14l26-32`, k.ink, 11, i); }).join('')],
  '4si-sti-c2': ['sky', k => `<circle cx="145" cy="122" r="94" fill="${k.ink}" ${at(0)}/><circle cx="255" cy="122" r="94" fill="${k.mark}" ${at(2)}/><path d="M200 45.8A94 94 0 0 1 200 198.2A94 94 0 0 1 200 45.8Z" fill="#fff" ${at(5)}/>`],
  '4si-sti-c3': ['pine', k => box(20, 34, 118, 168, k.ink, 0) + box(262, 34, 118, 168, k.mark, 2) + line('M150 88H250m-24-22l24 22l-24 22', k.ink, 9, 4) + line('M250 154H150m24-22l-24 22l24 22', k.mark, 9, 7) + range(4).map(i => box(38, 58 + i * 34, i % 2 ? 54 : 82, 14, k.bg, 1)).join('')],
};
export const look = (id: string): Look => L[DRAW[id]?.[0] ?? 'coal'];
export const draw = (id: string): string => DRAW[id]?.[1](look(id)) ?? '';
/** Drawings made of words must stay whole; the others may run off the edge. */
export const whole = (id?: string) => id === '3si-algo-c5' || id === '3si-algo-c2';
/** Drawing for exams: the mark everyone aims for. */
export const twenty = `<text x="392" y="196" font-size="232" font-weight="880" fill="#ff4a1c" text-anchor="end" letter-spacing="-14" class="e" style="--i:0">/20</text>`;
