// Bob in the browser tab. Browsers do not play animated icons, so the icon is redrawn while he moves.
// Search engines, and people who prefer less motion, keep the still picture from index.html.
import { drawGuy, MOVES, newPose } from './guy';
const SIZE = 64, H = 37, BALL = 11, STEP = 110, REST = [3500, 7000];

export function bobInTab() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || /bot|crawl|spider|slurp|preview/i.test(navigator.userAgent)) return;
  const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel=icon]')], link = icons[0], c = document.createElement('canvas'), g = c.getContext('2d');
  if (!link || !g) return;
  c.width = c.height = SIZE;
  icons.slice(1).forEach(x => x.remove()); link.type = 'image/png'; link.removeAttribute('sizes');
  const p = newPose(), top = (): [number, number] => [SIZE / 2 + dx, SIZE - 2 * BALL];
  let dx = 0, last = '', now = 0, before = 0, act: Generator<void> | null = null, until = 0, bag: string[] = [];
  const stage = { p, u: H / 10, top, push: (_: number, d: number) => { dx = d; }, during: function* (ms: number, f: (t: number) => void) { let t = 0; while (t < ms) { t += Math.min(STEP * 1.5, now - before); f(Math.min(1, t / ms)); yield; } }, reach: () => 3.5 };
  const stand = () => { dx = 0; Object.assign(p, { lean: 0, spin: 0, crouch: 0, oh: false, arms: [-1.75, 1.75], feet: [-0.75, 0, 0.75, 0] }); [p.x, p.y] = top(); };
  const sit = () => { stand(); Object.assign(p, { crouch: 2.45, arms: [-2.3, 2.3], feet: [2, -1.4, 2.6, -1.1], face: 1 }); };
  const paint = () => {
    g.clearRect(0, 0, SIZE, SIZE);
    g.fillStyle = '#ff4a1c'; g.beginPath(); g.arc(SIZE / 2 + dx, SIZE - BALL, BALL, 0, 7); g.fill();
    drawGuy(g, p, H);
    const url = c.toDataURL(); if (url !== last) link.href = last = url;
  };
  const start = (name: string) => { act = MOVES[name]({ ...stage, way: Math.random() < 0.5 ? -1 : 1 }, 0); };
  const tick = () => {
    before = now; now = performance.now();
    // Another tab is open: he sits down and waits. Browsers slow the page down anyway.
    if (document.hidden) { act = null; sit(); paint(); until = now + 600; return; }
    if (!act) {
      if (document.querySelector('dialog.search[open]')) start('run'); // he runs while someone is searching
      else if (now >= until) { if (!bag.length) bag = Object.keys(MOVES).filter(m => m !== 'run').sort(() => Math.random() - 0.5); start(bag.pop()!); }
      else { stand(); paint(); return; }
    }
    if (act!.next().done) { act = null; stand(); until = now + REST[0] + Math.random() * (REST[1] - REST[0]); }
    paint();
  };
  now = performance.now(); until = now + 1500;
  setInterval(tick, STEP); document.addEventListener('visibilitychange', tick);
}
