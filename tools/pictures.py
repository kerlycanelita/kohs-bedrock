"""The client's own menu and the launcher's own pages, cut for the site. Nothing is drawn by hand: what the site shows is what the program draws.

    py -3 tools/pictures.py <folder with the menu's transparent pictures> <folder with the launcher's>, each with "en" and "es" in it
    py -3 tools/pictures.py samples <folder with what the samples draw>
    py -3 tools/pictures.py lessons <the client's folder> <the launcher's zyme.png>
    py -3 tools/pictures.py tour <folder with the launcher's film>, with "en" and "es" in it

The menu's come from the client's test `shots_of_the_windows` with `KOHS_SHOTS_ALPHA=1`, `KOHS_SHOTS_LANG=en` (and es), `KOHS_ICON=<a server's picture>`, and then its
`tools/shots.py`. Each of these on its own, into the same folder:
    KOHS_SHOTS_ONLY=none and KOHS_SHOTS_TREES=<the rows below>       each module's banner
    KOHS_SHOTS_ONLY=side,packs and KOHS_SHOTS_PACKS=<folder>         the servers, and the textures' tab: use packs made for it, never someone's
    KOHS_SHOTS_ONLY=none and KOHS_SHOTS_TIERS=9                      KoHs Tiers' card
    KOHS_SHOTS_ONLY=none and KOHS_SHOTS_BOARD=fullbright:0.75        the front with Zyme's board beside it, at KOHS_SHOTS_SIZE=2560x1440: at 1920 the clip
                                                                     is narrower than its frame
The others at 1920x1001, the window as it opens on a screen of 1920x1080.

The launcher's come from `kohs-launcher --shot <folder>/en --lang en --room 2560x1400@1`, and the same with es; its film, with `--film`; and `zyme.png`, with `--zyme`. That launcher
is the owner's kind (`cargo build --profile quick -p kohs-launcher`, with no KOHS_SERVER, on a PC with Minecraft 1.26.60 set up): the home page of the players' one says
that it is checking their access. It is opened from a copy, never from the folder of a release.

The samples' and the mods' pages come from the same test with `KOHS_SHOTS_MODS=<folder of mods>` (the samples are the ones `tools/check-api.mjs` writes). Needs numpy
and Pillow; the film, ffmpeg (`KOHS_FFMPEG`, or the one of kohs-trailers).
"""
import io
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageDraw

SITE = pathlib.Path(__file__).resolve().parent.parent
OUT = SITE / 'assets/img'


def save(im, name, quality=88):
    im.save(OUT / name, quality=quality, method=6, alpha_quality=88)
    print(name, im.size, f'{(OUT / name).stat().st_size // 1024} KB')


def runs(cols):
    """Columns that go together, from the first of each run to its last."""
    ends = np.where(np.diff(cols) > 8)[0]
    return list(zip(cols[np.r_[0, ends + 1]], cols[np.r_[ends, len(cols) - 1]]))


def cut(path, which=None):
    a = np.asarray(Image.open(path).convert('RGBA')).astype('float32')
    solid = a[..., 3] > 120
    # The banners: the columns that are covered a long way down (the rod they hang from is much wider, and thin).
    hung = runs(np.where(solid.sum(axis=0) > a.shape[0] * 0.12)[0])
    x0, x1 = (hung[0][0], hung[-1][1]) if which is None else hung[which]
    rows = np.where(solid[:, x0:x1 + 1].any(axis=1))[0]
    return a, x0, x1, rows[0], rows[-1]


def fade(a, left, right):
    """The rod goes on past what hangs from it and fades: it has no end in the picture."""
    for side, at in ((left, slice(0, left)), (right, slice(a.shape[1] - right, None))):
        if side:
            ramp = np.linspace(0, 1, side) ** 1.6
            a[:, at, 3] *= ramp if at.start == 0 else ramp[::-1]
    return a


def picture(a):
    return Image.fromarray(a.round().clip(0, 255).astype('uint8'), 'RGBA')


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
            _, x0, x1, y0, y1 = cut(path, 0)
            im = im.crop((x0, y0, x1 + 1, y1 + 1))
            if name.startswith('kohs-'):
                # Only the mod's own page, without the menu round it.
                im = im.crop([round(v) for v in (im.width * 0.016, im.height * 0.272, im.width * 0.984, im.height * 0.928)])
                im = im.resize((1350, round(im.height * 1350 / im.width)), Image.LANCZOS)
                save(im, f'mod-{name}.webp')
            else:
                save(im.resize((1500, round(im.height * 1500 / im.width)), Image.LANCZOS), f'sample-{name}.webp')
    sys.exit()

if sys.argv[1] == 'lessons':
    client, sheet = pathlib.Path(sys.argv[2]), Image.open(sys.argv[3]).convert('RGBA')
    # The clips the page has a part for (`js/modules.js`), as they are in the client.
    films = json.loads(subprocess.run(['node', '--input-type=module', '-e', f"import {{ FILMS }} from '{(SITE / 'js/modules.js').as_uri()}'; console.log(JSON.stringify(Object.keys(FILMS)))"], capture_output=True, text=True, check=True).stdout)
    (SITE / 'assets/lessons').mkdir(exist_ok=True)
    for name in films:
        shutil.copyfile(client / 'client/assets/lessons' / f'{name}.mp4', SITE / 'assets/lessons' / f'{name}.mp4')
    print(len(films), 'clips', sum(f.stat().st_size for f in (SITE / 'assets/lessons').glob('*.mp4')) // 1024, 'KB')
    # The teacher, with her stick up and down: twelve suits across, six looks down, on one colour.
    w, h = sheet.width // 12, sheet.height // 6
    looks = [np.asarray(sheet.crop((8 * w, row * h, 9 * w, (row + 1) * h))).copy() for row in (1, 2)]
    ground = np.asarray(sheet)[0, 0]
    for look in looks:
        look[(look == ground).all(axis=2)] = 0
    there = (looks[0][..., 3] > 0) | (looks[1][..., 3] > 0)
    ys, xs = np.where(there)
    looks = [look[ys.min():ys.max() + 1, xs.min():xs.max() + 1] for look in looks]
    Image.fromarray(np.concatenate(looks, axis=1), 'RGBA').save(SITE / 'assets/brand/zyme-teacher.png', optimize=True)
    print('zyme-teacher.png, each of its two:', looks[0].shape[1], 'x', looks[0].shape[0], 'dots')
    sys.exit()

if sys.argv[1] == 'tour':
    ffmpeg = os.environ.get('KOHS_FFMPEG') or str(SITE.parent / 'kohs-trailers/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe')
    # Windows' arrow, which is not in the launcher's own pictures.
    arrow = Image.new('RGBA', (112, 160))
    pen = ImageDraw.Draw(arrow)
    points = [(x * 4, y * 4) for x, y in ((2, 2), (2, 27), (8, 21.5), (12, 31), (16.2, 29.2), (12.2, 20), (20.5, 20))]
    pen.polygon(points, fill='white')
    pen.line(points + points[:2], fill='black', width=6, joint='curve')
    arrow = arrow.resize((28, 40), Image.LANCZOS)
    for tongue in ('en', 'es'):
        folder = pathlib.Path(sys.argv[2]) / tongue
        at = [[float(n) for n in line.split()] for line in (folder / 'pointer.txt').read_text().splitlines() if line]

        def moment(i):
            im = Image.open(folder / f'film-{i:04}.png').convert('RGB')
            im.paste(arrow, (round(at[i][0]) - 2, round(at[i][1]) - 2), arrow)
            return im.crop((0, 0, im.width // 2 * 2, im.height // 2 * 2))

        def bmp(i):
            out = io.BytesIO()
            moment(i).save(out, 'BMP')
            return out.getvalue()

        save(moment(8), f'launcher-tour-{tongue}.webp', 84)
        out = OUT / f'launcher-tour-{tongue}.mp4'
        run = subprocess.Popen([ffmpeg, '-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '25', '-c:v', 'bmp', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '28',
                                '-tune', 'animation', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(out)], stdin=subprocess.PIPE)
        with ThreadPoolExecutor(4) as pool:
            for one in pool.map(bmp, range(len(at))):
                run.stdin.write(one)
        run.stdin.close()
        assert run.wait() == 0, out
        print(out.name, len(at) / 25, 's', out.stat().st_size // 1024, 'KB')
    sys.exit()

menu, launcher = (pathlib.Path(p) for p in sys.argv[1:3])
# The modules of the menu's front page, by their row in the client's `ROW_LIST`.
ROWS = {35: 'feel', 49: 'placing', 48: 'crystal', 50: 'combat', 51: 'performance', 61: 'engine', 52: 'system', 56: 'debug', 53: 'hud', 54: 'visual', 65: 'distance', 59: 'servers', 46: 'recorder', 55: 'utilities'}


for tongue in ('en', 'es'):
    pages = {re.sub(r'-\d+x\d+$', '', p.stem): p for p in sorted((menu / tongue).glob('*.png'))}
    for row, name in ROWS.items():
        a, x0, x1, y0, y1 = cut(pages[f'tree-{row}'], 0)
        save(picture(fade(a[max(0, y0 - 4):y1 + 8, x0 - 74:x1 + 75], 74, 74)), f'menu-{name}-{tongue}.webp', 86)
    # The textures' tab, as large as the page can show it: the rod goes on to the servers' banner, 28 pixels away.
    a, x0, x1, y0, y1 = cut(pages['packs'], 0)
    solid = np.where((a[y0:y0 + 30, :, 3] > 90).any(axis=0))[0]
    save(picture(fade(a[max(0, y0 - 6):y1 + 8, max(0, solid[0] - 6):x1 + 24], 0, 22)), f'menu-packs-{tongue}.webp', 86)
    # The front, with Zyme's board where the servers were.
    a, x0, x1, y0, y1 = cut(pages['board'])
    im = picture(fade(a[max(0, y0 - 6):y1 + 14, max(0, x0 - 44):x1 + 10], 44, 0))
    save(im.resize((1912, round(im.height * 1912 / im.width)), Image.LANCZOS), f'menu-{tongue}.webp', 86)
    # The servers' banner twice: the list, and the form with a port found. As tall as the taller, for them to go side by side.
    halves = []
    for page in ('side-servers', 'side-found'):
        a, x0, x1, y0, y1 = cut(pages[page], 1)
        halves.append(a[max(0, y0 - 6):y1 + 8, x0 - 14:x1 + 15])
    tall = max(h.shape[0] for h in halves)
    for name, a in zip(('list', 'port'), halves):
        save(picture(fade(np.pad(a, ((0, tall - a.shape[0]), (0, 0), (0, 0))), 12, 12)), f'menu-{name}-{tongue}.webp', 86)
    # KoHs Tiers' card: from one edge of its gold to the other.
    im = Image.open(pages[next(k for k in pages if k.startswith('tiers-'))]).convert('RGB')
    a = np.asarray(im).astype(int)
    gold = (a[..., 0] > 190) & (a[..., 1] > 140) & (a[..., 2] < 110)
    ys, xs = np.where(gold.sum(axis=1) > im.width * 0.3)[0], np.where(gold.sum(axis=0) > im.height * 0.3)[0]
    save(im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)), f'menu-tiers-{tongue}.webp', 90)
    for page, name in (('launcher-1-home', 'launcher-home'), ('launcher-14-prepare', 'launcher-prepare'), ('launcher-65-mods-open', 'launcher-mods')):
        save(Image.open(launcher / tongue / f'{page}.png').convert('RGB'), f'{name}-{tongue}.webp', 86)
