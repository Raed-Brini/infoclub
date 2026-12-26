// The handle of the scroll bar is flat where it touches the top or the bottom of the window, and round elsewhere.
// Its corners open as it leaves the edge: 1px away, 1px of radius, up to 9.
const ROUND = 9;
let last = '';
function shape() {
  const el = document.documentElement, view = el.clientHeight, all = el.scrollHeight, max = all - view;
  if (max <= 0) return;
  const free = view - Math.max(56, (view * view) / all), y = Math.min(max, Math.max(0, scrollY));
  const corner = (gone: number) => (gone < 1 ? 0 : Math.min(ROUND, Math.ceil((gone / max) * free)));
  const top = corner(y), end = corner(max - y);
  if (last === (last = `${top} ${end}`)) return;
  el.style.setProperty('--bar-top', `${top}px`); el.style.setProperty('--bar-end', `${end}px`);
}
export function watchScrollbar() {
  addEventListener('scroll', shape, { passive: true }); addEventListener('resize', shape);
  new ResizeObserver(shape).observe(document.body); // another page, or a lesson that has just loaded
  shape();
}
