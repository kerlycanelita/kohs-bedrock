"""js/modules.js out of the client's own menu: which modules there are, in its columns, and what each one holds, in its order.

    py -3 tools/modules.py <the client's folder>

The names and the few words of each part are the menu's, in Spanish and in English (`client/src/menu/mod.rs`, `client/src/lang_en.rs`); a part the page
already tells of in longer words keeps them, wherever the menu has it now. What a module is for, its colours and the recorder's parts are written here.
A part with a film among Zyme's lessons (`client/src/menu/lessons.rs`) has it too, and what she says of it: the films themselves are `client/assets/lessons`,
brought by `tools/pictures.py lessons`. KoHs Tiers, in the middle of them all, is no module: it has a card and nothing to switch.
"""
import json
import pathlib
import re
import subprocess
import sys

SITE = pathlib.Path(__file__).resolve().parent.parent
CLIENT = pathlib.Path(sys.argv[1]) / 'client/src'
NUMBERS = {10: ('Ten', 'Diez'), 11: ('Eleven', 'Once'), 12: ('Twelve', 'Doce'), 13: ('Thirteen', 'Trece'), 14: ('Fourteen', 'Catorce'), 15: ('Fifteen', 'Quince'), 16: ('Sixteen', 'Dieciséis')}

# Each module by its row in the client's `ROW_LIST`: what the page calls it, its colours, and what it is for.
OWN = {
    48: ('crystal', ['#e24dff', '#7a2bb0', '#f0a6ff'], 'No click is lost in the middle of the explosions.', 'Que ningún clic se pierda entre explosiones.'),
    49: ('placing', ['#ffa83d', '#a8501c', '#ffd08a'], 'Your click leaves as you press and lands where you look.', 'Tu clic sale al pulsar y cae donde miras.'),
    35: ('feel', ['#b056ff', '#5b2fb8', '#cf9bff'], 'Your mouse and keys, taken as you press them.', 'Tu ratón y tus teclas, tal como los pulsas.'),
    50: ('combat', ['#ff4f70', '#8f1f45', '#ff9db0'], 'What happens in the fight, told as it happens.', 'Lo que pasa en la pelea, dicho en el momento.'),
    53: ('hud', ['#ffd23f', '#9a6a12', '#ffe894'], 'Drag each piece where you want it, at the size you want.', 'Arrastra cada pieza a su sitio, al tamaño que quieras.'),
    54: ('visual', ['#ff8a4c', '#a13b2a', '#ffc09a'], 'See better.', 'Ver mejor.'),
    59: ('servers', ['#7c8cff', '#3a3aa8', '#b9c2ff'], 'Getting in, staying in and knowing why you were thrown out.', 'Entrar, quedarte y saber por qué te sacaron.'),
    46: ('recorder', ['#ff4f6d', '#8f1d3f', '#ffb0bd'], 'Record a fight and walk around inside it afterwards.', 'Graba una pelea y luego paséate por dentro.'),
    51: ('performance', ['#4ade80', '#1c7a58', '#a3f5c0'], 'More frames, and all of them alike.', 'Más cuadros por segundo, y todos parejos.'),
    61: ('engine', ['#8fd14f', '#3f7a2a', '#cdf0a0'], 'The same picture with less work for the game.', 'La misma imagen con menos trabajo para el juego.'),
    52: ('system', ['#45c0fa', '#1d5fa6', '#9adfff'], 'Windows puts the game first, and you see how your connection does.', 'Windows pone el juego primero, y ves cómo va tu conexión.'),
    55: ('utilities', ['#4fe3cf', '#1b7a78', '#a8f7ea'], 'Small things you end up using every day.', 'Cosas pequeñas que acabas usando a diario.'),
    56: ('debug', ['#c9c3d6', '#5d5670', '#efeaf7'], 'Measures, to find out why something feels off.', 'Medidas, para saber por qué algo se siente raro.'),
    65: ('distance', ['#9fe0ff', '#2f6f92', '#d3f1ff'], 'What is far away, as far as you want to see it.', 'Lo que está lejos, hasta donde quieras verlo.'),
}
# Its place in the columns, and what its card says (`client/src/menu/tiers.rs`).
TIERS = 999
CARD = ('tiers', ['#ffcf3f', '#8a5a12', '#ffe9a3'], '$234 to the goal. I know I will make it.', '234 $ para el objetivo. Sé que lo lograré.', 'Very soon: a competitive system.', 'Muy pronto: sistema competitivo.')
# The lessons about an option inside a part: that part, and the option's own name.
INNER = {'instant_hand_swap': ('fast_inventory', 'Item in hand at once', 'Ítem en la mano al instante'), 'sprint_tweaks_steady_view': ('sprint_tweaks',)}
SHELVES = [('Game', 'Juego'), ('Screen', 'Pantalla'), ('FPS and PC', 'FPS y PC')]

menu = (CLIENT / 'menu/mod.rs').read_text(encoding='utf-8')
layout = (CLIENT / 'menu/layout.rs').read_text(encoding='utf-8').replace('super::TIERS', str(TIERS))
lessons = (CLIENT / 'menu/lessons.rs').read_text(encoding='utf-8')
config = (CLIENT / 'config.rs').read_text(encoding='utf-8')
quoted = r'"((?:[^"\\]|\\.)*)"'
plain = lambda s: s.replace('\\"', '"')
english = {plain(a): plain(b) for a, b in re.findall(r'\(\s*' + quoted + r',\s*' + quoted + r',?\s*\)', (CLIENT / 'lang_en.rs').read_text(encoding='utf-8'))}
keys = dict(re.findall(r'pub static (\w+): Setting = Setting::\w+\([^"]*"(\w+)"', config))
trying = set(re.findall(r'"(\w+)"', re.search(r'const EXPERIMENTAL: &\[&str\] = &\[(.*?)\n\];', menu, re.S)[1]))
rows = [(plain(name), setting) for name, setting in re.findall(r'Row \{ name: ' + quoted + r', setting: &config::(\w+),', menu)]
short = [plain(s) for s in re.findall(quoted, re.search(r'pub const SHORT: \[&str; ROWS\] = \[(.*?)\n\];', menu, re.S)[1])]
assert len(rows) == len(short), (len(rows), len(short))
groups = {}
for block in re.findall(r'\n    Group \{(.*?)\n    \},', re.search(r'pub static GROUPS: \[Group; \d+\] = \[(.*?)\n\];', menu, re.S)[1], re.S):
    row = int(re.search(r'row: (\d+)', block)[1])
    members = [int(n) for n in re.findall(r'\d+', re.search(r'members: &\[(.*?)\]', block, re.S)[1])]
    extras = [(setting, plain(a), plain(b)) for setting, a, b in re.findall(r'\(&config::(\w+), ' + quoted + r', ' + quoted + r'\)', block)]
    groups[row] = (members, extras)
# Each film, by the key of the setting it is of, and what she says of it.
films, looks = {}, {}
for of, en, es, film in re.findall(r'lesson\(&\[([^\]]*)\], [\d.]+, \w+, ' + quoted + r', ' + quoted + r'\)\.filmed\("(\w+)"\)', lessons):
    looks[film] = [plain(en), plain(es)]
    for key in re.findall(r'"(\w+)"', of):
        home, *named = INNER.get(key, (key,))
        films.setdefault(home, []).append(film)
        if named:
            looks[film] = [f'{named[0]}. {looks[film][0]}', f'{named[1]}. {looks[film][1]}']
columns = [[int(n) for n in re.findall(r'\d+', c)] for c in re.findall(r'&\[([\d, ]+)\]', re.search(r'pub const COLUMNS: [^=]*= \[(.*?)\];', layout, re.S)[1])]

# What the page says now, by the Spanish name of each part.
page = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ MODULES }} from '{(SITE / 'js/modules.js').as_uri()}'; console.log(JSON.stringify(MODULES))"], capture_output=True, text=True, encoding='utf-8', check=True).stdout)
told = {p['es'][0]: p for m in page.values() for p in m['parts']}


def part(setting, name, words):
    x = keys[setting] in trying
    film = (films.get(keys[setting]) or [''])[0]
    known = told.get(name)
    if known:
        return {**known, 'x': x, 'film': film}
    missing = [w for w in (name, words) if w not in english and not w.isascii()]
    assert not missing, ('no English for', missing)
    return {'en': [english.get(name, name), english.get(words, words)], 'es': [name, words], 'x': x, 'film': film}


js = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'") + "'" if '"' in s or "'" not in s else json.dumps(s, ensure_ascii=False)
count = sum(row != TIERS for c in columns for row in c)
out = [f'''/**
 * The {NUMBERS[count][0].lower()} modules of the client's menu and the parts each one holds, in its own order, in English and in the words the menu
 * itself uses in Spanish. `x` marks what is still experimental there (`EXPERIMENTAL` in the client's menu), and `film` the clip that shows a part before and
 * after. Written by `tools/modules.py`.
 */
const part = (en, does, es, hace, x, film) => ({{ en: [en, does], es: [es, hace], x: Boolean(x), film }});

/** What there is to see in each clip (`assets/lessons/<name>.mp4`): the game without it above, and with it below. */
export const FILMS = {{''']
out += [f"  {film}: {{ en: {js(en)}, es: {js(es)} }}," for film, (en, es) in looks.items()]
out += ['};', '', 'export const SHELVES = [']
for (en, es), column in zip(SHELVES, columns):
    out.append(f"  {{ en: {js(en)}, es: {js(es)}, holds: [{', '.join(js(CARD[0] if row == TIERS else OWN[row][0]) for row in column)}] }},")
out += ['];', '', 'export const MODULES = {']
for row in (r for c in columns for r in c):
    if row == TIERS:
        name_id, tone, en, es, en_more, es_more = CARD
        out.append(f"  {name_id}: {{\n    tone: [{', '.join(js(t) for t in tone)}],\n    en: ['KoHs Tiers', {js(en)}, {js(en_more)}], es: ['KoHs Tiers', {js(es)}, {js(es_more)}],\n    parts: [],\n  }},")
        continue
    name_id, tone, en, es = OWN[row]
    name = rows[row][0]
    if row in groups:
        members, extras = groups[row]
        parts = [part(s, a, b) for s, a, b in extras if row == 48] + [part(rows[m][1], rows[m][0], short[m]) for m in members] + [part(s, a, b) for s, a, b in extras if row != 48]
    else:
        parts = page[name_id]['parts']
    out.append(f"  {name_id}: {{\n    tone: [{', '.join(js(t) for t in tone)}],\n    en: [{js(english.get(name, name))}, {js(en)}], es: [{js(name)}, {js(es)}],\n    parts: [")
    out += [f"      part({js(p['en'][0])}, {js(p['en'][1])}, {js(p['es'][0])}, {js(p['es'][1])}{f', {int(p['x'])}, {js(p['film'])}' if p.get('film') else ', 1' if p['x'] else ''})," for p in parts]
    out += ['    ],', '  },']
out.append('};')
(SITE / 'js/modules.js').write_text('\n'.join(out) + '\n', encoding='utf-8', newline='\n')
for path, k in (('index.html', 0), ('js/i18n.js', 1)):
    p = SITE / path
    t = p.read_text(encoding='utf-8')
    said = '|'.join(v[k] for v in NUMBERS.values())
    t, n = re.subn(r'(?:' + said + r')(?=, (?:each with its own parts|cada uno con sus partes))', NUMBERS[count][k], t)
    assert n == 1, (path, n)
    p.write_text(t, encoding='utf-8', newline='\n')
names = [rows[m][0] for members, _ in groups.values() for m in members] + [a for _, extras in groups.values() for _, a, _ in extras]
print(count, 'modules;', len(names) + len(page['recorder']['parts']), 'parts; new here:', [n for n in names if n not in told], '; films:', len(looks), 'of parts:', sorted({f for k in films for f in films[k] if k in {keys[s] for _, s in rows} | {keys[s] for _, e in groups.values() for s, _, _ in e}}))
