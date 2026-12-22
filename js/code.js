/** Colours for the two languages of the mods: just enough to read them by. */
const WORDS = {
  rhai: /^(fn|let|const|if|else|for|in|while|loop|do|until|return|break|continue|throw|try|catch|switch|this|true|false)$/,
  luau: /^(function|local|if|then|elseif|else|end|for|in|while|do|repeat|until|return|break|continue|and|or|not|this|true|false|nil)$/,
  json: /^(true|false|null)$/,
};
const TOKENS = {
  rhai: /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g,
  luau: /(--[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g,
  json: /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*")|(-?\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g,
};

/** `text` in `tongue` ("rhai", "luau", "json") as coloured pieces inside `box`. */
export function paint(box, text, tongue) {
  const out = document.createDocumentFragment();
  let plain = '';
  const flush = () => plain && (out.append(plain), (plain = ''));
  const put = (kind, words) => {
    flush();
    const e = document.createElement('i');
    e.className = kind;
    e.textContent = words;
    out.append(e);
  };
  const rule = TOKENS[tongue];
  if (!rule) return void (box.textContent = text);
  rule.lastIndex = 0;
  for (let m; (m = rule.exec(text)); ) {
    const [all, comment, string, number, word] = m;
    if (comment) put('c', all);
    else if (string) put(tongue === 'json' && /^\s*:/.test(text.slice(rule.lastIndex)) ? 'k' : 's', all);
    else if (number) put('n', all);
    else if (word && WORDS[tongue].test(all)) put('w', all);
    else if (word && /^\s*\(/.test(text.slice(rule.lastIndex))) put('f', all);
    else plain += all;
  }
  flush();
  box.replaceChildren(out);
}

/** The language of the code the visitor reads, kept from page to page. */
let store = null;
try {
  store = localStorage;
} catch {
  // no storage here: Rhai each time
}
export let tongue = store?.getItem('tongue') === 'luau' ? 'luau' : 'rhai';
const told = new Set();
export const onTongue = (f) => (told.add(f), f());
export function choose(t) {
  tongue = t === 'luau' ? 'luau' : 'rhai';
  store?.setItem('tongue', tongue);
  told.forEach((f) => f());
}

/** Two buttons, one of them chosen: arrows move between them as in any pair of choices. */
export function tongues(box) {
  const all = [...box.querySelectorAll('[data-tongue]')];
  onTongue(() => all.forEach((b) => (b.setAttribute('aria-checked', b.dataset.tongue === tongue), (b.tabIndex = b.dataset.tongue === tongue ? 0 : -1))));
  box.addEventListener('click', (e) => e.target.dataset.tongue && choose(e.target.dataset.tongue));
  box.addEventListener('keydown', (e) => {
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    choose(tongue === 'rhai' ? 'luau' : 'rhai');
    all.find((b) => b.dataset.tongue === tongue).focus();
  });
}
