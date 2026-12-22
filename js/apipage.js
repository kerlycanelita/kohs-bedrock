/** The API page, made from `api.js`: in the language of the visitor and in the language of the code they chose. */
import { SECTIONS } from './api.js';
import { onTongue, paint, tongue, tongues } from './code.js';
import { geode, tint } from './geode.js';
import { dress, lang, say } from './i18n.js';
import { manifest, whole } from './pack.js';
import { shell } from './shell.js';

const $ = (s, r = document) => r.querySelector(s);
const make = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};
const words = (pair) => (Array.isArray(pair) ? pair[lang === 'es' ? 1 : 0] : pair);
const T = (en, es) => (lang === 'es' ? es : en);

geode($('#geode'));
tint('#b056ff', '#5b2fb8');

// ---------------------------------------------------------------------------------------------- a call

/** A signature in the language of the code: Luau calls with a colon, and ends a part with `finish`. */
const spoken = (sign) => (tongue === 'luau' ? sign.replace(/^(hud|ui)\.end\(/, '$1:finish(').replace(/^(hud|ui)\.(\w+)\(/, '$1:$2(') : sign);

/** Its pieces: who it is asked of, its name, what it needs and what it may be given. */
function signature(box, sign) {
  const [, whose = '', name, args] = spoken(sign).match(/^((?:hud|ui)[.:])?(\w+)(\(.*\))?$/);
  const kids = [make('i', { className: 'who', textContent: whose }), make('b', { textContent: name })];
  if (args) {
    // the optional ones, from the first bracket on, are dimmer
    const [must, may = ''] = args.slice(1, -1).split(/(?=\[)/s).reduce(([a, b = ''], x, i) => (i && x.startsWith('[') ? [a, b + x] : [a + x, b]), ['', '']);
    kids.push('(', make('i', { className: 'need', textContent: must }));
    if (may) kids.push(make('i', { className: 'may', textContent: may.replace(/[[\]]/g, '') }));
    kids.push(')');
  }
  box.replaceChildren(...kids);
}
const KINDS = { array: ['a list', 'una lista'], table: ['a table', 'una tabla'], value: ['a value', 'un valor'] };

const calls = [];
function call(f) {
  const sign = make('dt');
  const gives = make('small');
  const code = make('code');
  const does = make('dd');
  sign.append(code, gives);
  const row = make('div', { className: 'call' }, sign, does);
  const fill = () => {
    signature(code, f.sign);
    const kind = f.gives?.[tongue === 'luau' ? 1 : 0];
    gives.textContent = kind ? `${T('gives', 'da')} ${KINDS[kind] ? words(KINDS[kind]) : kind}` : '';
    does.innerHTML = lang === 'es' ? f.es : f.en;
  };
  say(fill);
  onTongue(fill);
  calls.push({ row, find: () => `${spoken(f.sign)} ${does.textContent}`.toLowerCase() });
  return row;
}

// ---------------------------------------------------------------------------------------------- the rest of a chapter

function copier(text) {
  const b = make('button', { type: 'button', className: 'take' });
  const rest = () => (b.textContent = T('Copy', 'Copiar'));
  say(rest);
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text());
      b.textContent = T('Copied', 'Copiado');
    } catch {
      b.textContent = T('Select it', 'Selecciónalo');
    }
    setTimeout(rest, 1600);
  });
  return b;
}
function file(name, text, kind) {
  const title = make('figcaption');
  const code = make('code');
  const fill = () => {
    title.replaceChildren(make('span', { textContent: name() }), copy);
    paint(code, text(), kind());
  };
  const copy = copier(text);
  onTongue(fill);
  return make('figure', { className: 'file' }, title, make('pre', {}, code));
}
/** A file of a sample's, from the site. */
const bring = async (path) => new Uint8Array(await (await fetch(path)).arrayBuffer());

const MAKE = {
  p: (p) => { const e = make('p'); say(() => (e.innerHTML = lang === 'es' ? p.es : p.en)); return e; },
  h: (h) => { const e = make('h3'); say(() => (e.textContent = words(h))); return e; },
  steps: (all) => { const e = make('ol', { className: 'order' }); say(() => e.replaceChildren(...all.map((s) => make('li', { innerHTML: words(s) })))); return e; },
  fns: (all) => make('dl', { className: 'calls' }, ...all.map(call)),
  head: (head, { rows }) => {
    const e = make('table');
    say(() => {
      const row = (cells, tag) => make('tr', {}, ...cells.map((c) => make(tag, { innerHTML: words(c) })));
      const empty = head.every((h, i) => i === 0 || words(h));
      e.replaceChildren(make('thead', {}, row(head, empty ? 'th' : 'td')), make('tbody', {}, ...rows.map((r) => row(r, 'td'))));
    });
    return make('div', { className: 'wide' }, e);
  },
  colors: (all) => make('ul', { className: 'inks' }, ...all.map(([name, hex]) => {
    const chip = make('i');
    chip.style.background = hex;
    return make('li', {}, chip, make('code', { textContent: `"${name}"` }), make('small', { textContent: hex.slice(0, 7) }));
  })),
  json: (text) => file(() => 'manifest.json', () => text, () => 'json'),
  shot: ([name, about]) => {
    const said = make('figcaption');
    say(() => (said.textContent = words(about)));
    return make('figure', { className: 'drew' }, make('img', { src: `assets/img/${name}.webp`, alt: '', loading: 'lazy' }), said);
  },
  sample: (s) => {
    const box = make('div', { className: 'try' });
    if (s.manifest) box.append(file(() => 'manifest.json', () => manifest(s, tongue), () => 'json'));
    box.append(file(() => `main.${tongue}`, () => s[tongue], () => tongue));
    const take = make('button', { type: 'button', className: 'whole' });
    say(() => (take.textContent = T('Download it as a mod', 'Descargarlo como mod')));
    take.addEventListener('click', async () => {
      const link = make('a', { href: URL.createObjectURL(await whole(s, tongue, bring)), download: `${s.file}.kohsmod` });
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    });
    const beside = make('p', { className: 'beside' }, take);
    for (const name of s.files ?? []) beside.append(' ', make('a', { href: `samples/${s.file}/${name}`, download: name, textContent: name }));
    box.append(beside);
    if (s.shows) {
      const said = make('figcaption');
      say(() => (said.textContent = T('What it draws, taken from the client itself', 'Lo que dibuja, sacado del propio cliente')));
      box.append(make('figure', { className: `drew ${s.shows}` }, make('img', { src: `assets/img/sample-${s.file}.webp`, alt: '', loading: 'lazy' }), said));
    }
    return box;
  },
};

// ---------------------------------------------------------------------------------------------- the chapters and their index

const book = $('.chapters');
const contents = $('.contents');
for (const s of SECTIONS) {
  const title = make('h2');
  const link = make('a', { href: `#${s.id}` });
  say(() => (title.textContent = link.textContent = lang === 'es' ? s.es : s.en));
  const chapter = make('section', { id: s.id }, title);
  for (const part of s.parts) {
    const [kind, value] = Object.entries(part)[0];
    chapter.append(MAKE[kind](value, part));
  }
  book.append(chapter);
  contents.append(link);
}
tongues($('.index .tongues'));

const links = [...contents.children];
shell();
// Which chapter is being read.
const chapters = [...book.children];
let now;
const read = () => {
  const line = innerHeight * 0.3;
  let here = chapters[0];
  for (const c of chapters) if (!c.hidden && c.getBoundingClientRect().top < line) here = c;
  if (here === now) return;
  now = here;
  for (const a of links) {
    const on = a.hash === `#${here.id}`;
    a.toggleAttribute('aria-current', on);
    if (on && contents.scrollWidth > contents.clientWidth) contents.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' });
  }
};
addEventListener('scroll', read, { passive: true });
read();

// ---------------------------------------------------------------------------------------------- finding a function

const none = make('p', { className: 'none', hidden: true });
book.append(none);
const box = $('.find input');
function sift() {
  const wanted = box.value.trim().toLowerCase();
  book.classList.toggle('sifted', Boolean(wanted));
  let left = 0;
  for (const c of calls) left += !(c.row.hidden = Boolean(wanted) && !c.find().includes(wanted));
  for (const c of chapters) c.hidden = Boolean(wanted) && ![...c.querySelectorAll('.call')].some((r) => !r.hidden);
  for (const d of book.querySelectorAll('.calls')) d.classList.toggle('gone', [...d.children].every((r) => r.hidden));
  links.forEach((a, i) => (a.hidden = chapters[i].hidden));
  none.hidden = !wanted || left > 0;
  none.textContent = T(`No function says “${box.value.trim()}”.`, `Ninguna función dice «${box.value.trim()}».`);
}
box.addEventListener('input', () => (sift(), scrollTo({ top: Math.min(scrollY, book.offsetTop - 110) })));
say(() => box.value && sift());
addEventListener('keydown', (e) => {
  if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) (e.preventDefault(), box.focus());
  if (e.key === 'Escape' && document.activeElement === box) ((box.value = ''), sift());
});

dress();
document.documentElement.classList.add('ready');
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
