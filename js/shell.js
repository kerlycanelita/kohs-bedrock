/** What both pages share: the bar, the phone's menu, the language button and things that come in as they are reached. */
import { dress, swap } from './i18n.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/** `seen(id)` hears which section is being read. */
export function shell(seen) {
  const root = document.documentElement;
  const bar = $('.bar');
  const menu = $('.menu');
  const places = $('#places');
  const fold = (open) => {
    menu.setAttribute('aria-expanded', open);
    bar.classList.toggle('open', open);
    root.classList.toggle('still', open);
  };
  menu.addEventListener('click', () => fold(menu.getAttribute('aria-expanded') !== 'true'));
  places.addEventListener('click', (e) => e.target.closest('a') && fold(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && bar.classList.contains('open') && (fold(false), menu.focus()));
  matchMedia('(min-width: 1001px)').addEventListener('change', () => fold(false));
  for (const b of $$('.lang')) b.addEventListener('click', swap);

  const sections = $$('main > section[id]');
  const links = $$('a[href^="#"]', places);
  let last = '';
  const read = () => {
    root.classList.toggle('down', scrollY > 24);
    const line = innerHeight * 0.42;
    let now = sections[0]?.id ?? '';
    for (const s of sections) if (s.getBoundingClientRect().top < line) now = s.id;
    if (now === last) return;
    last = now;
    for (const a of links) a.toggleAttribute('aria-current', a.hash === `#${now}`);
    seen?.(now);
  };
  addEventListener('scroll', read, { passive: true });
  addEventListener('resize', read);
  read();

  const come = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), come.unobserve(e.target))), { rootMargin: '0px 0px -8% 0px' });
  const watch = () => $$('.rise:not(.in)').forEach((e) => come.observe(e));
  requestAnimationFrame(watch);
  return { watch, dress };
}
