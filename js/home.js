/** The front page: the crystal and its colour, the walk through the installation, the modules' cabinet, the mods and the rest. */
import { crystal } from './crystal.js';
import { onTongue, paint, tongue, tongues } from './code.js';
import { figure } from './figure.js';
import { geode, tint, wave } from './geode.js';
import { dress, lang, pick, say } from './i18n.js';
import { FILMS, MODULES, SHELVES } from './modules.js';
import { shell } from './shell.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
const make = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

// ---------------------------------------------------------------------------------------------- one colour at a time

/** A hue, a saturation and a light (0 to 1) as #RRGGBB. */
function hex(h, s, l) {
  const f = (n) => {
    const k = (n + (((h % 360) + 360) % 360) / 30) % 12;
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return `#${[f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('')}`.toUpperCase();
}
const crystalTone = { tone: ['#b056ff', '#5b2fb8', '#cf9bff'] };
let moduleTone = MODULES.feel.tone;
let where = 'home';

/** The whole page takes the colour of what is being looked at: the crystal's, or the module's. */
function dye() {
  const [a, b, light] = where === 'modules' ? moduleTone : crystalTone.tone;
  tint(a, b);
  const root = document.documentElement.style;
  root.setProperty('--acc', [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)).join(' '));
  root.setProperty('--glow', light);
}

/** A film without sound that plays while it is looked at; still and with its controls for whoever asked for less motion. */
function rolls(film) {
  Object.assign(film, { muted: true, loop: true, playsInline: true, controls: still.matches });
  if (still.matches) return;
  let seen = false;
  const play = () => seen && film.play().catch((e) => e.name === 'NotAllowedError' && (film.controls = true));
  new IntersectionObserver((e) => ((seen = e.at(-1).isIntersecting) ? play() : film.pause()), { threshold: 0.3 }).observe(film);
  // In the other language it is another film.
  film.addEventListener('emptied', () => setTimeout(play));
}
rolls($('.tour video'));

geode($('#geode'));
shell((section) => {
  where = section;
  dye();
});

// ---------------------------------------------------------------------------------------------- the crystal

const canvas = $('.crystal');
const gem = crystal(canvas, 'assets/items/crystal-sheet.png', {
  onBlast() {
    const r = canvas.getBoundingClientRect();
    wave(r.left + r.width / 2, r.top + r.height * 0.45, 1.5);
  },
});
const hue = $('#hue');
const line = $('.paint code');
let layers = [];
function brush(first) {
  const h = Number(hue.value);
  // the colours KoHs Crystal Tweaks starts with, until somebody moves the bar
  layers = first ? ['#C74EBD', '#8932B8', '#F9FFFE'] : [hex(h, 0.72, 0.6), hex(h - 24, 0.62, 0.45), hex(h, 0.7, 0.95)];
  if (!first) crystalTone.tone = [hex(h, 0.92, 0.66), hex(h - 24, 0.66, 0.42), hex(h, 1, 0.82)];
  hue.style.setProperty('--at', first ? '#b056ff' : hex(h, 0.85, 0.62));
  gem.paint(...layers);
  write();
  dye();
}
const write = () => paint(line, `crystal_colors(${layers.map((c) => `"${c}"`).join(', ')})${tongue === 'rhai' ? ';' : ''}`, tongue);
hue.addEventListener('input', () => brush(false));
brush(true);
onTongue(write);

// ---------------------------------------------------------------------------------------------- the walk

const steps = $$('.step');
const shots = $$('.screen .shot');
function show(name) {
  for (const s of steps) s.classList.toggle('now', s.dataset.shot === name);
  for (const s of shots) s.classList.toggle('on', s.dataset.shot === name);
}
// On a phone each step brings its picture with it.
for (const s of steps) {
  const shot = shots.find((x) => x.dataset.shot === s.dataset.shot).cloneNode(true);
  shot.classList.add('inline', 'on');
  shot.setAttribute('aria-hidden', 'true');
  s.append(shot);
}
// Whoever downloads it needs these steps next.
for (const a of $$('a[href$=".zip"]')) a.addEventListener('click', () => setTimeout(() => $('#install').scrollIntoView(), 400));
const nearest = () => {
  const middle = innerHeight * 0.46;
  let best = steps[0];
  for (const s of steps) if (s.getBoundingClientRect().top < middle) best = s;
  if (!best.classList.contains('now')) show(best.dataset.shot);
};
addEventListener('scroll', nearest, { passive: true });
addEventListener('resize', nearest);
nearest();

// A link to a question opens it, from a step or from a chat (`#stopped`), and puts it under the bar. What is above it grows as the pictures
// come: it is held there for three seconds, unless the reader moves the page.
let hold;
const free = () => hold?.disconnect();
const asked = () => {
  const question = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (!question || !question.matches('details')) return;
  question.open = true;
  free();
  hold = new ResizeObserver(() => question.scrollIntoView({ behavior: 'instant' }));
  hold.observe($('main'));
  setTimeout(free, 3000);
};
for (const hand of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(hand, free, { passive: true });
addEventListener('hashchange', asked);
document.addEventListener('click', (e) => e.target.closest?.('a[href^="#"]') && setTimeout(asked));
asked();

// ---------------------------------------------------------------------------------------------- the cabinet

const shelf = $('.shelf');
const banner = $('.banner');
const inside = $('.inside');
const tabs = new Map();
let open = 'feel';
for (const group of SHELVES) {
  const title = make('h3');
  say(() => (title.textContent = pick(group)));
  const list = make('div', { className: 'names' });
  for (const id of group.holds) {
    const tab = make('button', { type: 'button', id: `tab-${id}` });
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', 'inside');
    tab.style.setProperty('--own', MODULES[id].tone[2]);
    if (!MODULES[id].parts.length) tab.classList.add('gold');
    say(() => (tab.textContent = pick(MODULES[id])[0]));
    tab.addEventListener('click', () => pull(id, true));
    list.append(tab);
    tabs.set(id, tab);
  }
  shelf.append(make('div', { className: 'group' }, title, list));
}
inside.id = 'inside';
shelf.addEventListener('keydown', (e) => {
  const order = [...tabs.keys()];
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const next = order[(order.indexOf(open) + step + order.length) % order.length];
  pull(next, true);
  tabs.get(next).focus();
});

/** The clip of a part, as Zyme shows it in the K menu: the game without it, and under it the game with it. */
function lesson(name) {
  const film = make('video', { src: `assets/lessons/${name}.mp4`, width: 448, height: 384 });
  const zyme = make('i', { className: 'teacher' });
  zyme.setAttribute('aria-hidden', 'true');
  rolls(film);
  return make('div', { className: 'lesson' }, make('p', { textContent: pick(FILMS[name]) }), zyme,
    make('div', { className: 'halves' }, film, make('b', { textContent: lang === 'es' ? 'Antes' : 'Before' }), make('b', { textContent: lang === 'es' ? 'Después' : 'After' })));
}
/** Which clip is open, for the page to have it in the other language too; one at a time. */
let shown = '';
/** What a module holds, in the page's language. */
function fill() {
  const m = MODULES[open];
  const [name, ...about] = pick(m);
  const list = make('dl');
  for (const p of m.parts) {
    const [what, does] = pick(p);
    const dt = make('dt', {}, what);
    if (p.x) dt.append(make('em', { textContent: 'experimental' }));
    const row = make('div', {}, dt, make('dd', { textContent: does }));
    if (p.film) {
      const see = make('button', { type: 'button', className: 'see', textContent: lang === 'es' ? 'Antes y después' : 'Before and after' });
      const place = make('div', { className: 'place' });
      const set = (on) => {
        see.setAttribute('aria-expanded', on);
        place.replaceChildren(...(on ? [lesson(p.film)] : []));
      };
      see.setAttribute('aria-label', `${see.textContent}: ${what}`);
      see.addEventListener('click', () => {
        const on = see.getAttribute('aria-expanded') !== 'true';
        for (const other of $$('.see[aria-expanded=true]', inside)) if (other !== see) other.click();
        shown = on ? p.film : '';
        set(on);
      });
      row.append(see, place);
      set(shown === p.film);
    }
    list.append(row);
  }
  inside.replaceChildren(make('h3', { textContent: name }), ...about.map((words) => make('p', { textContent: words })), ...(m.parts.length ? [list] : []));
}
/** Takes a module's banner down: the one there goes up as the client's own do, and the new one drops in. */
function pull(id, moved) {
  const first = !banner.dataset.id;
  if (id === banner.dataset.id) return;
  [open, shown] = [id, ''];
  banner.dataset.id = id;
  moduleTone = MODULES[id].tone;
  for (const [key, tab] of tabs) {
    tab.setAttribute('aria-selected', key === id);
    tab.tabIndex = key === id ? 0 : -1;
  }
  inside.setAttribute('aria-labelledby', `tab-${id}`);
  $('.cabinet').classList.toggle('card', !MODULES[id].parts.length);
  const next = make('img', { src: `assets/img/menu-${id}-${lang}.webp`, alt: '', decoding: 'async' });
  const old = $$('img', banner);
  // On a phone the words are under it: it is as tall as its own picture.
  const shape = () => banner.dataset.id === id && banner.style.setProperty('--shape', `${next.naturalWidth} / ${next.naturalHeight}`);
  next.decode().then(shape, () => {});
  banner.append(next);
  if (still.matches || first) old.forEach((o) => o.remove());
  else {
    old.forEach((o) => o.animate([{ transform: getComputedStyle(o).transform }, { transform: 'translateY(-104%)' }], { duration: 260, easing: 'cubic-bezier(.5, 0, .9, .4)', fill: 'forwards' }).finished.then(() => o.remove(), () => o.remove()));
    next.animate([{ transform: 'translateY(-104%)' }, { transform: 'translateY(1.6%)', offset: 0.72 }, { transform: 'none' }], { duration: 620, delay: 120, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
    inside.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 160, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
  }
  fill();
  dye();
  if (moved) {
    const r = tabs.get(id).getBoundingClientRect();
    wave(r.left + r.width / 2, r.top + r.height / 2, 0.8);
  }
}
pull('feel');
say(fill);
// The banner that hangs there, in the language chosen; and the others', once the page has nothing better to do.
say(() => {
  const there = $$('img', banner).at(-1);
  const src = `assets/img/menu-${open}-${lang}.webp`;
  if (there && there.getAttribute('src') !== src) there.src = src;
  (window.requestIdleCallback ?? ((f) => setTimeout(f, 1500)))(() => Object.keys(MODULES).forEach((id) => (new Image().src = `assets/img/menu-${id}-${lang}.webp`)));
});

// ---------------------------------------------------------------------------------------------- the mods

/** The mods' own website. It is on the same address as this one, and its list says each one's version. */
const HUB = 'https://kerlycanelita.github.io/kohs-bedrock-mod-hub/';
const MODS = [
  { file: 'kohs-crystal-tweaks', page: [1350, 763], name: 'KoHs Crystal Tweaks',
    en: 'The end crystal your way: its three layers painted over the texture or solid, how fast it spins and floats, and the sound of its explosion.',
    es: 'El cristal del End a tu gusto: sus tres capas pintadas sobre la textura o sólidas, cómo gira y flota, y el sonido de su explosión.' },
  { file: 'kohs-death-effects', film: 'ragdoll', page: [960, 540], name: 'KoHs Death Effects',
    en: 'Whoever dies leaves a loose body that flies the way they were hit, with their skin and their armour. Only you see it. Experimental.',
    es: 'Quien muere deja un cuerpo suelto que vuela según el golpe, con su skin y su armadura. Lo ves solo tú. Experimental.' },
  { file: 'kohs-inventory-tweaks', page: [1350, 763], name: 'KoHs Inventory Tweaks',
    en: 'The inventory and the containers at the size and in the colour you want. The items look as always.',
    es: 'El inventario y los contenedores al tamaño y del color que quieras. Los objetos se ven como siempre.' },
  { file: 'fps-totems', icon: 'totem_of_undying', name: 'FPS & Totems',
    en: 'An FPS counter and your totems in a corner. It is also the example to learn from: forty lines.',
    es: 'Un contador de FPS y tus tótems en una esquina. También es el ejemplo para aprender: cuarenta líneas.' },
];
const weight = (n) => (n < 100000 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace('.', lang === 'es' ? ',' : '.')} MB`);
const shop = $('.shop');
/** Of each mod, what the list says today; nothing while it has not come, or when it cannot. */
const listed = new Map();
for (const m of MODS) {
  const about = make('p');
  const size = make('small');
  const get = make('a', { className: 'quiet', href: `${HUB}m/${m.file}/` });
  // The ones with a page of their own in the K menu show it, or a clip of a game; the rest, one of the game's items.
  const [width, height] = m.page ?? [80, 80];
  const picture = m.film
    ? make('video', { src: `assets/img/${m.film}.mp4`, poster: `assets/img/${m.film}.jpg`, width, height, preload: 'none' })
    : make('img', { src: m.page ? `assets/img/mod-${m.file}.webp` : `assets/items/${m.icon}.png`, width, height, alt: '', loading: 'lazy' });
  if (m.film) rolls(picture);
  say(() => {
    about.textContent = pick(m);
    const now = listed.get(m.file);
    size.textContent = now ? `${now.version} · ${weight(now.size)}` : '';
    get.textContent = lang === 'es' ? 'Ver y descargar' : 'See and download';
    get.setAttribute('aria-label', `${get.textContent}: ${m.name}`);
    if (m.film) picture.setAttribute('aria-label', lang === 'es' ? 'Un jugador cae y su cuerpo rueda por el suelo' : 'A player falls and their body rolls on the ground');
    else if (m.page) picture.alt = lang === 'es' ? `La página de ${m.name} en el menú K` : `The page of ${m.name} in the K menu`;
  });
  shop.append(make('li', { className: m.page ? 'rise wide' : 'rise' }, picture, make('div', {}, make('h3', { textContent: m.name }), about), size, get));
}

fetch(`${HUB}index.json`)
  .then((r) => (r.ok ? r.json() : { mods: [] }))
  .then(({ mods }) => (mods.forEach((m) => listed.set(m.source.replace('mods/', ''), m)), dress()))
  .catch(() => {});

const SAMPLE = {
  rhai: `// main.rhai: your frames, in a corner.
fn on_draw(hud) {
    hud.rect(12, 12, 150, 40, "glass");
    hud.frame(12, 12, 150, 40, "violet", 2);
    hud.text(24, 17, \`\${fps().to_int()} FPS\`);
}`,
  luau: `-- main.luau: your frames, in a corner.
function on_draw(hud)
    hud:rect(12, 12, 150, 40, "glass")
    hud:frame(12, 12, 150, 40, "violet", 2)
    hud:text(24, 17, math.floor(fps()) .. " FPS")
end`,
};
tongues($('.sample .tongues'));
onTongue(() => paint($('.sample code'), SAMPLE[tongue], tongue));

// What that mod would draw, with the frames of this very page.
{
  const box = $('.result');
  const number = $('b', box);
  let [count, since] = [0, 0];
  let running = false;
  const tick = (ms) => {
    if (!running) return;
    count++;
    if (!since) [since, count] = [ms, 0];
    if (ms - since > 500) {
      number.textContent = Math.round((count * 1000) / (ms - since));
      [since, count] = [ms, 0];
    }
    requestAnimationFrame(tick);
  };
  number.textContent = '60';
  new IntersectionObserver((e) => {
    const now = e[0].isIntersecting && !still.matches;
    if (now && !running) ((running = true), (since = 0), requestAnimationFrame(tick));
    running = now;
  }).observe(box);
}

// ---------------------------------------------------------------------------------------------- the coffee

const zyme = figure($('.zyme'), { skin: 'assets/brand/zyme-skin.png', slim: true, pose: 'idle', rim: '#b056ff', zoom: 1, follow: true, drag: true });
new IntersectionObserver((e) => e[0].isIntersecting && zyme.play('wave', 2600), { threshold: 0.5 }).observe($('.zyme'));
const copied = $('.copied');
$('.copy').addEventListener('click', async (e) => {
  const mail = e.currentTarget.dataset.copy;
  try {
    await navigator.clipboard.writeText(mail);
    copied.textContent = lang === 'es' ? 'Copiado: pégalo en PayPal, en «Enviar».' : 'Copied: paste it in PayPal, under Send.';
  } catch {
    copied.textContent = mail;
  }
  zyme.play('win', 1800);
});

dress();
document.documentElement.classList.add('ready');

