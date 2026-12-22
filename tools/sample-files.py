"""The picture and the sound of the API page's samples, made here: an amethyst of sixteen pixels and a small bell.

    py -3 tools/sample-files.py

Needs numpy and Pillow. Nothing of anybody else's goes into them.
"""
import math
import pathlib
import struct
import wave

import numpy as np
from PIL import Image

OUT = pathlib.Path(__file__).resolve().parent.parent / 'samples/gem'
OUT.mkdir(parents=True, exist_ok=True)

INKS = {'.': (0, 0, 0, 0), 'k': (26, 10, 46, 255), 'd': (76, 32, 132, 255), 'm': (128, 62, 205, 255), 'v': (176, 98, 250, 255), 'l': (214, 160, 255, 255), 'w': (250, 236, 255, 255)}
GEM = [
    '................',
    '......kkkk......',
    '....kklwllkk....',
    '...klwwlvvvmk...',
    '..klwlvvvvmmmk..',
    '.klwllvvvvmmddk.',
    '.kllllllllmmmmk.',
    '.kvvlvvvvmmmddk.',
    '..kvvlvvvmmddk..',
    '..kmvvlvvmmddk..',
    '...kmvvvvmddk...',
    '....kmvvmmdk....',
    '.....kmvmdk.....',
    '......kmdk......',
    '.......kk.......',
    '................',
]
pixels = np.array([[INKS[c] for c in row] for row in GEM], dtype='uint8')
Image.fromarray(pixels, 'RGBA').save(OUT / 'gem.png', optimize=True)

RATE = 22_050
t = np.arange(int(RATE * 0.5)) / RATE
bell = sum(a * np.sin(2 * math.pi * f * t) * np.exp(-t * d) for f, a, d in ((1318.5, 0.55, 9), (2637, 0.25, 13), (3951, 0.12, 20), (5274, 0.06, 28)))
bell *= np.minimum(1, t * 900) * np.minimum(1, (t[-1] - t) * 60)
with wave.open(str(OUT / 'ding.wav'), 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(RATE)
    w.writeframes(b''.join(struct.pack('<h', int(v * 26_000)) for v in bell))
for f in sorted(OUT.iterdir()):
    print(f.name, f.stat().st_size, 'bytes')
