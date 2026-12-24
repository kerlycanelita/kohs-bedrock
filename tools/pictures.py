"""The client's own menu and the launcher's own pages, cut for the site.

    py -3 tools/pictures.py <folder with the menu's transparent pictures> <folder with the launcher's>, each with "en" and "es" in it
    py -3 tools/pictures.py samples <folder with what the samples draw>

The menu's come from the client's test `shots_of_the_windows` with `KOHS_SHOTS_ALPHA=1`, `KOHS_SHOTS_LANG=en` (and es) and its `tools/shots.py`; the
launcher's from `"KoHs Bedrock.exe" --shot <folder>/en --lang en`, and the same with es. That launcher is the owner's kind (`cargo build --profile quick -p kohs-launcher`, with no
KOHS_SERVER, on a PC with Minecraft 1.26.60 set up): the home page of the players' one says that it is checking their access. The textures' tab, `packs-*.png`, comes from that same test with
`KOHS_SHOTS_ONLY=packs` and `KOHS_SHOTS_PACKS=<folder of packs>`: use packs made for it, never someone's. Nothing is drawn by hand: what the site shows is what the program draws.
The samples' and the mods' pages come from the same test with `KOHS_SHOTS_MODS=<folder of mods>` (the samples are the ones
`tools/check-api.mjs` writes). Needs numpy and Pillow.
"""
import pathlib
import re
import sys

import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets/img'


def save(im, name, quality=88):
    im.save(OUT / name, quality=quality, method=6, alpha_quality=88)
    print(name, im.size, f'{(OUT / name).stat().st_size // 1024} KB')


def cut(path, alone=False):
    a = np.asarray(Image.open(path).convert('RGBA')).astype('float32')
    solid = a[..., 3] > 120
    # The banner: the columns that are covered a long way down (the rod it hangs from is much wider, and thin).
    cols = np.where(solid.sum(axis=0) > a.shape[0] * 0.12)[0]
    if alone:
        # The first of them: the servers hang from the same rod, to its right.
        gaps = np.where(np.diff(cols) > 8)[0]
        cols = cols[:gaps[0] + 1] if len(gaps) else cols
    rows = np.where(solid[:, cols[0]:cols[-1] + 1].any(axis=1))[0]
    return a, cols[0], cols[-1], rows[0], rows[-1]


if sys.argv[1] == 'samples':
    for path in sorted(pathlib.Path(sys.argv[2]).glob('*.png')):
        name, kind = path.stem.rsplit('-', 2)[0].removesuffix('-rhai'), path.stem.rsplit('-', 2)[1]
        im = Image.open(path).convert('RGBA')
        if kind == 'hud':
            if name.startswith('kohs-'):
                continue  # what a mod draws on the HUD with nothing open says little of it
            x0, y0, x1, y1 = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox()
            save(im.crop((x0 - 4, y0 - 4, x1 + 4, y1 + 4)), f'sample-{name}.webp', 92)
        else:
            # The banner of the menu, without the rest of the picture (nor the servers' one, beside it).
            _, x0, x1, y0, y1 = cut(path, alone=True)
            im = im.crop((x0, y0, x1 + 1, y1 + 1))
            if name.startswith('kohs-'):
                # Only the mod's own page, without the menu round it.
                im = im.crop([round(v) for v in (im.width * 0.016, im.height * 0.272, im.width * 0.984, im.height * 0.928)])
                im = im.resize((1350, round(im.height * 1350 / im.width)), Image.LANCZOS)
                save(im, f'mod-{name}.webp')
            else:
                save(im.resize((1500, round(im.height * 1500 / im.width)), Image.LANCZOS), f'sample-{name}.webp')
    sys.exit()

menu, launcher = (pathlib.Path(p) for p in sys.argv[1:3])
# The modules of the menu's front page, by their row in the client's `ROW_LIST`.
ROWS = {35: 'feel', 49: 'placing', 48: 'crystal', 50: 'combat', 51: 'performance', 61: 'engine', 52: 'system', 56: 'debug', 53: 'hud', 54: 'visual', 59: 'servers', 46: 'recorder', 55: 'utilities'}


for path in sorted(menu.rglob('*.png')):
    row = path.stem.split('-')[1]
    tongue = path.relative_to(menu).parts[0]
    packs = re.fullmatch(r'packs-\d+x\d+', path.stem)
    if path.stem.startswith('tree-') and int(row) in ROWS:
        a, x0, x1, y0, y1 = cut(path, alone=True)
        side = 74
        a = a[max(0, y0 - 4):y1 + 8, x0 - side:x1 + side + 1]
        # The rod goes on past the banner and fades: it has no end in the picture.
        ramp = np.ones(a.shape[1])
        ramp[:side] = np.linspace(0, 1, side) ** 1.6
        ramp[-side:] = np.linspace(1, 0, side) ** 1.6
        a[..., 3] *= ramp
        name = f'menu-{ROWS[int(row)]}-{tongue}.webp'
    elif packs or path.stem.startswith('front-'):
        # The modules alone (or the textures' tab), as large as the page can show them: the rod goes on to the servers' banner, 28 pixels away.
        a, x0, x1, y0, y1 = cut(path, alone=True)
        solid = np.where((a[y0:y0 + 30, :, 3] > 90).any(axis=0))[0]
        a = a[max(0, y0 - 6):y1 + 8, max(0, solid[0] - 6):x1 + 24]
        a[:, -22:, 3] *= np.linspace(1, 0, 22)
        name = f'menu-packs-{tongue}.webp' if packs else f'menu-{tongue}.webp'
    else:
        continue
    im = Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA')
    im.save(OUT / name, quality=86, method=6, alpha_quality=85)
    print(name, im.size, f'{(OUT / name).stat().st_size // 1024} KB')

for tongue in ('en', 'es'):
    for page, name in (('launcher-1-home', 'launcher-home'), ('launcher-14-prepare', 'launcher-prepare')):
        im = Image.open(launcher / tongue / f'{page}.png').convert('RGB')
        im.save(OUT / f'{name}-{tongue}.webp', quality=86, method=6)
        print(name, tongue, im.size, f'{(OUT / f"{name}-{tongue}.webp").stat().st_size // 1024} KB')
