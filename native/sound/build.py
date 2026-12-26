"""Cuts, evens out and packs the sounds of the game.

python3 native/sound/build.py FOLDER    needs numpy and ffmpeg

FOLDER holds the takes from ElevenLabs as name-number.mp3. Which prompt each
of them was made from is in takes.json. Writes dist/art/*.mp3 and the table
dist/soundbank.js, which says where in the files everything is.
"""
import base64
import hashlib
import json
import os
import subprocess
import sys

import numpy as np

from cycles import BANDS, RATE, cycle, equalise, highpass, ignitions, level, read, side, smooth, tone

HERE = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.join(HERE, '..', '..', 'dist')
TAKES = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = 32000                     # samples per second in the files
SCALE = OUT / RATE
db = lambda v: 10 ** (v / 20)
take = lambda name: os.path.join(TAKES, name + '.mp3')

# ── The engines ──
# Take, channel, from and to in seconds, and in some cases how much faster to
# play it, to get to revs where nothing was recorded. The first one sets which
# cylinder is which. both: for the open and the closed throttle. caught: when it runs by itself after the starter. tone: the balance to aim for in third octaves from 60 Hz to 9 kHz.
ENGINES = {
    'b18': dict(
        file='b18', cylinders=4, start=('start-b18-1', .30, 2.9), caught=.60, idle=('b18-tomgang-1', 1.0, 4.4, 633, 170),
        load=[('b18-drag-1', 'M', .8, 7.1), ('b18-drag-2', 'R', 2.6, 6.7), ('b18-svep-2', 'M', 1.8, 2.8), ('b18-drag-3', 'M', .5, 1.5),
              ('lagvarv-drag-2', 'L', .25, 1.95), ('lagvarv-uppfor-2', 'M', 4.55, 6.05, 1.18), ('h-b230-topp-1', 'M', 6.15, 7.75, 1.20), ('hogvarv-ettan-2', 'L', 1.65, 4.25),
              ('m2-hogt-1', 'R', 4.4, 6.7, 1.22), ('b18-drag-2', 'R', 4.65, 6.65, 1.36)],
        coast=[('b18-broms-1', 'M', 1.4, 5.5), ('h-b18-slapp-2', 'L', 2.0, 4.95), ('rull-topp-2', 'L', 2.55, 4.55), ('rull-topp-1', 'L', 3.55, 5.15), ('jamn-motorbroms-1', 'R', 1.9, 4.6, .76),
               ('b18-broms-1', 'M', 2.6, 5.4, 1.42)],
        both=[('lagvarv-drag-2', 'L', .25, 1.95, .62), ('lagvarv-uppfor-2', 'M', 4.55, 6.05, .78)],
        load_tone=[-20, -6, -10, -11, -15, -17, -23, -30, -35, -41, -47, -54], coast_tone=[-20, -7, -12, -12, -18, -23, -29, -35, -40, -46, -51, -58]),
    'b230': dict(
        file='b230', cylinders=4, start=('start-b230-1', .28, 2.9), caught=.50, idle=(None, 1.0, 4.2, 788, 0),
        load=[('b230-drag-3', 'M', 1.0, 4.85), ('b230-drag-2', 'R', 3.45, 5.85), ('b230-drag-2', 'R', 1.05, 2.6), ('h-b230-drag-1', 'M', .95, 3.65), ('m2-hogt-1', 'R', .2, 3.0),
              ('lagvarv-uppfor-2', 'M', 4.55, 6.05), ('h-b230-topp-1', 'M', 6.15, 7.75), ('lagvarv-uppfor-2', 'M', 1.35, 2.65, .84),
              ('b230-drag-3', 'M', 2.45, 4.8, 1.38), ('m2-hogt-1', 'R', 3.2, 6.4, 1.30), ('buss-drag-2', 'M', 5.8, 7.4, .88), ('buss-drag-2', 'M', 5.8, 7.4)],
        coast=[('b230-broms-1', 'M', 1.8, 4.45), ('b230-broms-2', 'M', 3.9, 6.35), ('h-b230-drag-1', 'M', 3.8, 6.8), ('rull-topp-2', 'L', 2.55, 4.55), ('jamn-motorbroms-1', 'R', 4.7, 7.7),
               ('topp-slapp-1', 'R', 2.85, 6.6, 1.38), ('b230-broms-2', 'M', 3.9, 6.35, .72)],
        both=[('lagvarv-uppfor-2', 'M', 4.55, 6.05, .62), ('lagvarv-drag-2', 'L', .25, 1.95, .78)],
        load_tone=[-20, -6, -10, -12, -16, -19, -25, -31, -36, -42, -47, -53], coast_tone=[-20, -7, -12, -12, -18, -24, -30, -36, -41, -46, -51, -57]),
    'busbygge': dict(
        file='busbygge', cylinders=4, start=('start-buss-1', .55, 3.0), caught=.85, idle=('buss-tomgang-2', 1.0, 4.4, 670, 120),
        load=[('buss-drag-2', 'M', 1.5, 4.4), ('buss-drag-2', 'M', 4.8, 7.4), ('buss-drag-3', 'M', .2, 3.2), ('h-buss-topp-2', 'R', 1.1, 2.65), ('h-buss-drag-1', 'R', .3, 1.5),
              ('h-buss-drag-2', 'L', .2, 2.6), ('hogvarv-hall-2', 'M', 1.9, 6.6), ('buss-drag-3', 'M', .2, 3.2, .62), ('m2-hogt-1', 'R', .3, 3.3, 1.18), ('m2-hogt-1', 'R', 3.3, 6.6, 1.42)],
        coast=[('buss-broms-1', 'L', 3.55, 5.25), ('h-buss-topp-2', 'R', 4.95, 6.15), ('h-buss-topp-2', 'R', 6.95, 7.75), ('buss-broms-2', 'L', 3.45, 4.35), ('h-buss-slapp-2', 'M', 5.85, 6.65),
               ('rull-topp-2', 'L', 2.55, 4.55), ('topp-slapp-1', 'R', 2.85, 6.6, .80), ('topp-slapp-1', 'R', 2.85, 6.6, 1.30)],
        both=[('lagvarv-drag-2', 'L', .25, 1.95, .64), ('h-b230-topp-1', 'M', 6.15, 7.75, .74)],
        load_tone=[-20, -9, -8, -11, -13, -14, -19, -25, -29, -34, -40, -47], coast_tone=[-19, -7, -12, -12, -17, -20, -26, -31, -36, -41, -46, -52]),
    'femma': dict(
        file='femma', cylinders=5, start=('start-femma-1', .28, 2.8), caught=.55, idle=('femma-tomgang-1', 1.0, 4.4, 640, 170),
        load=[('femma-drag-3', 'M', .1, 3.8), ('femma-drag-3', 'M', 4.75, 7.65), ('h-femma-topp-2', 'R', 1.25, 2.4), ('h-femma-topp-1', 'M', 2.4, 3.35), ('femma-tomgang-3', 'M', 1.3, 4.2),
              ('jamn-femma-m-1', 'M', 2.95, 7.7), ('jamn-femma-m-1', 'M', 2.95, 5.6, .74), ('femma-drag-2', 'L', .2, 1.55), ('femma-drag-2', 'L', 3.7, 4.4), ('femma-drag-1', 'M', 5.45, 6.6), ('femma-drag-2', 'L', .2, 1.55, 1.34)],
        coast=[('h-femma-topp-2', 'R', 3.35, 6.6), ('h-femma-topp-1', 'M', 3.6, 6.5), ('h-femma-slapp-2', 'M', 4.2, 5.6), ('h-femma-slapp-2', 'M', 6.3, 7.4), ('jamn-femma-m-1', 'M', 4.2, 7.7, 1.48),
               ('femma-broms-3', 'L', 1.65, 3.25), ('h-femma-topp-2', 'R', 3.35, 4.9, 1.28)],
        load_tone=[-20, -8, -8, -12, -15, -16, -22, -28, -33, -37, -43, -50], coast_tone=[-20, -8, -10, -12, -18, -23, -28, -34, -39, -44, -50, -57]),
    'diesel': dict(
        file='diesel', cylinders=6, start=('diesel-start-2', .57, 3.3), caught=.70, idle=('diesel-tomgang-1', 1.0, 4.7, 740, 100),
        load=[('diesel-drag-2', 'L', 1.05, 4.65), ('diesel-drag-2', 'L', 4.75, 6.55), ('diesel-lag-2', 'L', 1.05, 2.65), ('diesel-lag-2', 'L', 3.15, 3.85), ('diesel-sex-1', 'M', 3.15, 4.05),
              ('diesel-drag-1', 'R', .2, 2.8), ('diesel-drag-2', 'L', 1.05, 4.65, 1.5), ('diesel-drag-2', 'L', 4.75, 6.55, 1.62)],
        coast=[('diesel-ner-2', 'L', 4.15, 5.25), ('diesel-rull-1', 'M', 5.25, 5.95), ('diesel-rull-1', 'M', 6.15, 6.75), ('diesel-lag-2', 'L', 1.05, 2.65, .92), ('diesel-hogt-2', 'L', 6.75, 7.65),
               ('diesel-ner-2', 'L', 4.15, 5.25, 1.45), ('diesel-drag-1', 'R', .2, 2.8, 1.5)],
        load_tone=[-20, -9, -9, -12, -14, -14, -17, -22, -26, -31, -37, -45], coast_tone=[-20, -9, -11, -13, -17, -19, -23, -28, -33, -38, -44, -52]),
}

# ── One-shots ──
# Take and where to look for it. The start is found by itself. More than one
# take means that the game picks a new one every time.
SHOTS = {
    # Car against car, wall and pole.
    'knock': [('plat-latt-1', .93, 1.40), ('plat-latt-2', .66, .92), ('plat-latt-3', .93, 1.40), ('stotfangare-1', .35, .60)],
    'metal': [('huv-1', .05, 1.15), ('container-1', .05, 1.15), ('vagnrad2-1', .05, .95), ('stotfangare-1', .35, 1.3)],
    'smash': [('krock-stor-1', .2, 2.4), ('plat-hard2-2', .05, 1.2), ('platstapel-1', .1, 1.2)],
    'scrape': [('plat-skrap-1', .15, 1.2), ('plat-skrap2-2', .3, 1.6)],
    'cart': [('vagn-1', .25, 1.5), ('vagn-2', .05, 1.4), ('vagn-3', .1, 1.2), ('cykel-1', 0, .8)],
    'glass': [('glas-1', .1, 1.6), ('glas-2', .1, 1.5), ('glas-3', 0, 1.5)],
    'lamp': [('lampa2-1', .3, .95), ('lampa2-2', .1, 1.0), ('glas2-1', 0, .9)],
    'wood': [('tra-1', .4, .9), ('tra-2', .2, .8), ('tra-3', .3, 1.0), ('tra2-2', .1, 1.0)],
    'tree': [('trad2-1', .35, .85), ('trad2-2', .15, .7)],
    'plastic': [('stotfangare-1', .75, 1.3), ('plast-1', 1.35, 1.9), ('grenar2-1', .2, .7)],
    'stone': [('sten2-1', .05, .6), ('sten2-2', .05, .6)],
    'twigs': [('ris-2', .4, 1.4), ('ris-3', .5, 1.4), ('grenar2-1', .15, .9)],
    'pole': [('stolpe2-1', .1, .9), ('stolpe2-2', .1, .9), ('container-1', .05, .8)],
    'sign': [('skylt-1', 0, 1.3), ('skylt-2', 0, 1.2), ('skylt-3', 0, 1.3)],
    'shed': [('skjul2-1', .3, 1.4), ('skjul2-2', .3, 1.4), ('kedja-1', 0, 1.3)],
    # Snow: a snowman that bursts, a bank, lumps in the wheel arches.
    'burst': [('spark-1', .15, 1.1), ('fall-1', .25, 1.0), ('klump-kross-1', .15, 1.2)],
    'bank': [('driva2-1', .45, 1.25), ('driva2-2', .5, 1.6), ('fall-1', .25, 1.0)],
    'clod': [('klump-1', .2, .65), ('klump-2', 1.15, 1.6), ('klump-3', 1.55, 2.0), ('gubbe3-1', .15, .6)],
    'spray': [('grusstank-1', .45, 1.35), ('grensno2-1', .15, 1.3), ('spade-1', .2, 1.3)],
    'soft': [('mjuk-1', .6, 1.0), ('mjuk-2', .9, 1.35), ('mjuk-3', .7, 1.1)],
    'stamp': [('stamp-1', 1.05, 1.6), ('klump-kross-1', .15, .5)],
    # The car itself.
    'bump': [('fjadring-1', .1, .6), ('fjadring-2', .4, .9), ('fjadring-3', .1, .6)],
    'pull': [('handbroms-1', .18, .85), ('handbroms-3', .28, .80)],
    'drop': [('handbroms-ner-1', .12, .5), ('handbroms-ner-2', .05, .6), ('handbroms-ner-3', .85, 1.5)],
    'gear': [('vaxel-1', .75, 1.3), ('vaxel-2', .7, 1.25), ('vaxel-3', .65, 1.3)],
    'tick': [('rele-1', .68, .80), ('rele-1', 1.36, 1.50)],
    'tock': [('rele-1', 1.00, 1.12), ('rele-1', 1.68, 1.80)],
    'switch': [('ljusknapp2-1', 1.70, 1.95), ('ljusknapp2-2', 1.68, 1.95)],
    'dump': [('luftbroms-1', 0, .75), ('ventil-1', .1, .45)],
    'flutter': [('fladder-1', .2, 1.25)],
    'bang': [('small-1', 0, .9), ('small-2', 0, .9), ('small-3', 0, .7), ('small2-2', .45, .9)],
    'bangs': [('small-rad-1', 0, 1.1), ('small-rad-2', 0, 1.0)],
    'note': [('klang-vib-1', .05, 2.2)],
}

# ── Things that go on ──
# Weave: the strong parts of the takes put together to an even texture without
# an end. The rest are cut where they are even enough as they are.
LOOPS = {
    'roll': dict(weave=[('grus-spinn-1', .4, 5.2), ('grus-spinn-2', .4, 6.0), ('plogblad-1', 1.2, 4.6)], length=3.6, grain=.42, low=70),
    'crunch': dict(weave=[('sno-langsam2-1', .2, 4.2), ('sno-knaster-1', .3, 6.5), ('steg-sno-1', .4, 7.4)], length=3.6, grain=.30, low=90),
    'studs': dict(weave=[('dubb-rull-1', 2.4, 7.2), ('dubb-rull-2', 1.2, 6.2)], over=('stenskott-2', 1.0, 6.0, -5), length=3.4, grain=.40, low=90),
    'slide': dict(weave=[('slade-1', 2.3, 6.4), ('skidor-1', .3, 5.2), ('slade-2', .3, 6.5)], length=3.8, grain=.36, low=90),
    'scratch': dict(weave=[('snowboard-2', .4, 6.8), ('isskrapa-2', .3, 7.0), ('skridsko-1', .4, 7.6)], length=3.6, grain=.24, low=150),
    'dig': dict(weave=[('grus-sladd-2', .3, 5.4), ('grus-sladd-1', .3, 5.6)], length=3.4, grain=.28, low=90),
    'whirr': dict(weave=[('pudersprut-1', 2.4, 4.9), ('is-slip-2', 1.0, 6.0)], length=3.2, grain=.34, low=160),
    'wind': dict(cut=('vind-fart-1', 1.8, 6.6), low=60),
    'turbo': dict(cut=('turbo-1', .3, 3.4), low=300),
    'horn': dict(cut=('larm-tut-1', 4.52, 5.50), low=150, seam=.05),
    'siren': dict(cut=('larm-siren-1', 1.0, 4.0), low=300, beat=3),
}
AROUND = {
    'town': dict(cut=('parkering-1', 1.8, 6.8), low=50),
    'shop': dict(cut=('butik-1', 1.6, 6.6), low=60),
    'pump': dict(cut=('mack-1', 1.7, 5.7), low=60),
    'forest': dict(cut=('skog2-2', 2.5, 7.5), low=50),
    'lake': dict(cut=('sjo-1', .2, 6.2), low=60),
    'storm': dict(weave=[('storm-1', 6.0, 7.9), ('storm-1', .1, 1.0), ('sjo-1', 3.5, 7.5)], length=5.0, grain=.9, low=90),
    'flags': dict(cut=('flaggor-1', 1.6, 6.8), low=90),
    'fire': dict(cut=('eld-1', 1.0, 6.4), low=40),
}
AROUND_SHOTS = {
    'halyard': [('flagg2-1', 1.75, 2.35), ('flagg2-1', 3.4, 4.2), ('flagg3-1', 1.05, 1.8)],
    'raven': [('korp-1', .05, 2.6, 'clean')], 'owl': [('uggla-1', .9, 3.4, 'clean')], 'dog': [('hund-1', .3, 3.4, 'clean')],
    'moose': [('alg-1', .65, 1.45), ('alg-1', 1.85, 2.5)], 'hoof': [('alg-spring-1', 1.72, 1.98), ('alg-spring-1', 2.08, 2.34), ('alg-spring-1', 1.58, 1.74)],
    'song': [('is-sang-1', .35, 2.6)], 'crack': [('is-brak-1', .95, 1.8), ('is-knak-1', .3, 1.2)],
    'giggle': [('tomte-1', 0, 1.65)], 'fish': [('fisk-1', .6, 2.0)], 'horse': [('hast-1', .3, 1.2)],
    'truck': [('lastbil-1', .3, 4.7)], 'whoosh': [('eldstart-1', .15, 1.9)],
}

# ── Large things that break ──
# In a file of its own, which is fetched last. Until it is there the short
# sounds above are used instead.
WRECK = {
    'grind': dict(weave=[('o-plat-1', 1.4, 7.9), ('o-plat-2', 1.4, 6.2), ('l-skrap-1', 2.6, 4.3)], length=4.2, grain=.40, low=110),
    'rattle': dict(weave=[('l-skrammel-3', 0, 7.8), ('l-skrammel-2', .9, 4.0)], length=4.4, grain=.50, low=110),
    'wet': dict(weave=[('o-vat-1', .3, 7.6), ('o-vat-2', .3, 7.6)], length=4.0, grain=.50, low=140),
    'squeal': dict(weave=[('o-skrik-2', 1.05, 2.15), ('o-skrik-1', 3.1, 4.6)], length=3.0, grain=.36, low=240),
    'cabin': dict(weave=[('l-kupe-1', .3, 7.6), ('l-kupe-2', .3, 7.6)], length=4.0, grain=.60, low=60),
}
WRECK_SHOTS = {
    # A whole shop window, and the bus shelter with all its panes.
    'pane': [('n-ruta-1', 0, 2.1), ('n-ruta-3', 0, 1.6), ('n-skarvor-2', .3, 2.0), ('n-skarvor-3', .4, 2.1)],
    'shelter': [('n-skjul-1', 0, 1.6), ('n-skjul-2', .1, 1.8), ('n-skjul-3', 0, 1.7)],
    # A steel post: it gives way, and then all of it lands.
    'creak': [('m-grind-1', .35, 2.1), ('m-grind-2', .65, 2.3)],
    'topple': [('m-stallning-1', .6, 1.8), ('m-stallning-2', 1.0, 2.2)],
    'boom': [('m-container-1', .6, 1.7), ('m-container-2', .7, 1.8)],
    'rail': [('n-racke-2', .6, 1.3), ('n-racke-3', .5, 1.1), ('m-container-1', .6, 1.1)],
    # A pole or a tree made of wood, and the wires on it.
    'splinter': [('m-stam-1', .8, 2.0), ('m-stam-2', .75, 1.9)],
    'trunk': [('m-trad-1', 1.35, 2.5), ('m-trad-2', 1.85, 3.0)],
    'arc': [('n-ljusbage-1', .35, 1.9), ('n-ljusbage-3', .25, 1.9)],
    'wire': [('m-vajer-1', 1.05, 1.8), ('m-vajer-2', .15, .9)],
    # Snow by the cubic metre, and straw.
    'plough': [('n-driva-1', .2, 1.2), ('n-driva-2', 1.45, 2.6), ('n-driva-3', .75, 2.0)],
    'straw': [('n-halm-1', .3, 1.9), ('n-halm-2', .35, 1.9), ('n-halm-3', .35, 1.9)],
    # The car itself, and what falls off it.
    'crumple': [('n-krock-1', 0, 1.7), ('n-krock-2', 0, 1.7), ('n-krock-3', .1, 1.9)],
    'dent': [('n-dorr-1', 1.7, 2.3), ('n-dorr-2', 1.9, 2.6), ('n-dorr-3', 1.65, 2.3)],
    'debris': [('n-skrot-1', .8, 2.1), ('n-skrot-2', .9, 2.2), ('m-skrot-1', .75, 2.1), ('n-fangare-2', .1, 1.0)],
    'pump': [('n-pump-1', .9, 2.3), ('n-pump-2', .85, 2.2)],
}


def onset(y, limit=-28):
    e = np.abs(y)
    k = int(.0015 * RATE)
    e = np.array([e[i:i + k].max() for i in range(0, len(e) - k, k)])
    return max(0, int(np.flatnonzero(e > e.max() * db(limit))[0]) * k - int(.002 * RATE))


def loudness(y, span=.08):
    """The strongest eightieth of a second above what a phone can play."""
    z = highpass(y, 160) ** 2
    k = int(span * RATE)
    if len(z) <= k:
        return np.sqrt(z.mean())
    c = np.cumsum(np.r_[0, z])
    return np.sqrt((c[k:] - c[:-k]).max() / k)


def rein(y, top=.93):
    """Rounds off the peaks that would not fit."""
    a = np.abs(y)
    knee = .72 * top
    over = a > knee
    y = y.copy()
    y[over] = np.sign(y[over]) * (knee + (top - knee) * np.tanh((a[over] - knee) / (top - knee)))
    return y


def mono(x):
    """Both sides together, unless they cancel each other out."""
    m = x.mean(1)
    l, r = x[:, 0], x[:, 1]
    if np.sqrt((m ** 2).mean()) < .74 * max(np.sqrt((l ** 2).mean()), np.sqrt((r ** 2).mean())):
        return l if (l ** 2).mean() > (r ** 2).mean() else r
    return m


def clean(y, n=2048):
    """Takes away the hiss behind a call in the distance."""
    w, h = np.sqrt(np.hanning(n + 1)[:-1]), n // 4
    z = np.pad(y, (n, n))
    s = np.array([np.fft.rfft(z[i:i + n] * w) for i in range(0, len(z) - n, h)])
    m = np.abs(s)
    floor = np.percentile(m, 30, 0)
    floor = np.convolve(np.pad(floor, 8, 'edge'), np.ones(17) / 17, 'valid')
    g = np.clip(1.25 * (1 - 2.3 * floor / np.maximum(m, 1e-9)), .03, 1)
    g = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 2, 'edge'), np.ones(5) / 5, 'valid'), 0, g)
    out = np.zeros(len(z))
    for k, i in enumerate(range(0, len(z) - n, h)):
        out[i:i + n] += np.fft.irfft(s[k] * g[k], n) * w
    return out[n:n + len(y)] / 2


def shot(name, a, b, *how, aim=.20, low=45, find=True):
    x = read(take(name))
    y = highpass(mono(x[int(max(0, a - .05) * RATE):int(b * RATE)]), low)
    if 'clean' in how:
        y = clean(y)
    if find:
        y = y[int(min(a, .05) * RATE):]
        y = y[onset(y):]
    # Let go of the tail once nothing is left in it.
    e = np.array([np.abs(y[i:i + 441]).max() for i in range(0, len(y), 441)])
    end = min(len(y), (int(np.flatnonzero(e > e.max() * db(-46))[-1]) + 2) * 441)
    y = y[:end]
    n = min(len(y) // 3, int(.12 * RATE))
    y[-n:] *= .5 + .5 * np.cos(np.pi * np.arange(n) / n)
    k = int(.0008 * RATE)
    y[:k] *= np.linspace(0, 1, k)
    return rein(y * aim / loudness(y))


def features(y, hop=.05):
    """Strength in eight bands, twenty times a second."""
    h = int(hop * RATE)
    w = np.hanning(2 * h)
    f = np.fft.rfftfreq(2 * h, 1 / RATE)
    edge = np.geomspace(110, 12000, 9)
    out = []
    for i in range(0, len(y) - 2 * h, h):
        s = np.abs(np.fft.rfft(y[i:i + 2 * h] * w)) ** 2
        out.append([10 * np.log10(s[(f >= a) & (f < b)].mean() + 1e-12) for a, b in zip(edge[:-1], edge[1:])])
    return np.array(out), h


def weave(parts, length, grain, low, seed=7):
    """Short pieces of the strong parts, laid over each other in a ring."""
    rng = np.random.default_rng(seed)
    pool = []
    for name, a, b in parts:
        y = highpass(mono(read(take(name)))[int(a * RATE):int(b * RATE)], low)
        f, h = features(y)
        g = max(1, int(round(grain * RATE / h)))
        loud = f.max(1)
        for i in range(0, len(f) - g):
            pool.append((y, i * h, f[i:i + g].mean(0), loud[i:i + g].min() - loud.max(), name))
    # Leave the pauses out, then aim for the middle of what remains.
    kept = [p for p in pool if p[3] > -17] or pool
    aim = {n: np.median([p[2] - p[2].mean() for p in kept if p[4] == n], 0) for n in {p[4] for p in kept}}
    goal = np.mean(list(aim.values()), 0)
    cost = np.array([np.abs((p[2] - p[2].mean()) - goal).mean() for p in kept])
    step = grain / 2
    count = int(round(length / step))
    n, total = int(step * RATE), int(step * RATE) * count
    out, last = np.zeros(total), []
    window = np.sin(np.pi * (np.arange(2 * n) + .5) / (2 * n))
    for k in range(count):
        c = cost + 1.6 * rng.random(len(cost))
        for name, at in last[-5:]:
            c = c + np.array([9 if p[4] == name and abs(p[1] - at) < 1.2 * grain * RATE else 0 for p in kept])
        y, at, *_ = kept[int(c.argmin())]
        last.append((kept[int(c.argmin())][4], at))
        s = y[at:at + 2 * n]
        s = np.pad(s, (0, 2 * n - len(s)))
        s = s / (np.sqrt((s ** 2).mean()) + 1e-9)
        out[(np.arange(2 * n) + k * n) % total] += s * window
    return out


def even(y, span=.5):
    """The slow swell taken out of a ring."""
    n = int(span * RATE) | 1
    w = np.hanning(n + 2)[1:-1]
    e = np.sqrt(np.convolve(np.pad(y ** 2, n // 2, 'wrap'), w / w.sum(), 'valid'))
    return y * np.clip(e.mean() / np.maximum(e, 1e-9), .4, 2.2)


def loop(spec, seed=7):
    low = spec.get('low', 60)
    if 'weave' in spec:
        y = weave(spec['weave'], spec['length'], spec['grain'], low, seed)
        if 'over' in spec:
            name, a, b, gain = spec['over']
            z = weave([(name, a, b)], len(y) / RATE, spec['grain'], low, seed + 1)
            z = np.resize(z, len(y))
            y = y / np.sqrt((y ** 2).mean()) + db(gain) * z / np.sqrt((z ** 2).mean())
    else:
        name, a, b = spec['cut']
        x = highpass(mono(read(take(name))), low)
        seam = spec.get('seam', .35)
        n, f = int((b - a) * RATE), int(seam * RATE)
        if 'beat' in spec:
            # A sound that repeats itself has to meet its own beat.
            y = x[int(a * RATE):]
            e = smooth(np.abs(np.diff(np.sign(y[:int(1.1 * n) + RATE]))), 1200)
            e = e - e.mean()
            lags = np.arange(int(.8 * n), int(1.05 * n), 7)
            n = int(lags[np.argmax([(e[:RATE] * e[l:l + RATE]).sum() for l in lags])])
        s = x[int(a * RATE):int(a * RATE) + n + f].copy()
        u = np.arange(f) / f
        y = s[:n].copy()
        y[:f] = s[:f] * np.sin(u * np.pi / 2) + s[n:n + f] * np.cos(u * np.pi / 2)
    if not spec.get('beat') and 'horn' not in str(spec):
        y = even(y)
    return rein(y * .17 / np.sqrt((y ** 2).mean()))


class File:
    """One sound file. A click at the start tells where it begins, since every
    browser leaves its own silence in front of an MP3."""
    CLICK = .10

    def __init__(self, name, rate):
        self.name, self.kbps = name, rate
        n = int(.35 * RATE)
        head = np.zeros(n)
        t = (np.arange(n) - int(self.CLICK * RATE)) / RATE
        head += .9 * np.sinc(t * 9000) * np.exp(-(t / .0006) ** 2)
        self.parts, self.length = [head], n

    def add(self, y, guard=.03, ring=False):
        g = int(guard * RATE)
        before, after = (y[-g:], y[:g]) if ring else (np.zeros(g), np.zeros(g))
        at = self.length + g
        self.parts += [before, y, after]
        self.length += len(y) + 2 * g
        return at

    def write(self):
        x = np.concatenate(self.parts).astype(np.float32)
        path = os.path.join(DIST, 'art', self.name + '.mp3')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-i', '-', '-af', 'aresample=resampler=swr:filter_size=64:cutoff=0.97',
                        '-ar', str(OUT), '-c:a', 'libmp3lame', '-b:a', f'{self.kbps}k', '-map_metadata', '-1', '-id3v2_version', '0', path], input=x.tobytes(), check=True)
        back = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-'], capture_output=True, check=True).stdout
        back = np.frombuffer(back, np.float32)
        click = int(np.abs(back[:int(.3 * OUT)]).argmax()) - int(self.CLICK * RATE) * SCALE
        print(f'{self.name + ".mp3":14s} {len(x) / RATE:5.1f} s {os.path.getsize(path) / 1024:5.0f} kB  click off by {click:.1f} samples, top {np.abs(back).max():.2f}')
        # The name carries the content, so that no browser puts a table together
        # with an older file.
        return f'{self.name}.mp3?{hashlib.sha1(open(path, "rb").read()).hexdigest()[:6]}'


def spot(at, n):
    return [round(at * SCALE, 2), round(n * SCALE, 2)]


def respeed(y, marks, ratio):
    """The stretch around the marks, played faster or slower. The tone is put
    right afterwards, so it sounds like the same engine at other revs."""
    g = int(.05 * RATE)
    a, b = max(0, int(marks[0]) - g), min(len(y), int(marks[-1]) + g)
    x = y[a:b]
    f = np.fft.rfft(x * np.r_[np.linspace(0, 1, 400), np.ones(len(x) - 800), np.linspace(1, 0, 400)])
    # Nothing above what still fits once it goes faster.
    f[np.fft.rfftfreq(len(x)) > .48 / max(1, ratio)] = 0
    fine = np.fft.irfft(np.r_[f, np.zeros(3 * (len(x) // 2))], 4 * len(x)) * 4
    n = int(len(x) / ratio)
    return np.interp(np.arange(n) * ratio * 4, np.arange(len(fine)), fine), (marks - a) / ratio


def curve(points):
    return np.interp(np.log(BANDS), np.log(BANDS[::2]), points)


def engine(spec):
    f = File(spec['file'], 88)
    out = dict(file=None, cylinders=spec['cylinders'])
    first = None
    for part in ('load', 'coast', 'both'):
        goal, rows = curve(spec['load_tone' if part == 'load' else 'coast_tone']), []
        for name, which, a, b, *ratio in spec.get(part, []):
            y, marks = ignitions(take(name), which, a, b)
            if ratio:
                y, marks = respeed(y, marks, *ratio)
            y = level(y, marks)
            t = tone(y, marks)
            t = t - 10 * np.log10((10 ** (t / 10)).sum())
            y = level(equalise(y, np.convolve(np.pad(np.clip(goal - t, -12, 14), 1, 'edge'), [.25, .5, .25], 'valid')), marks)
            c = cycle(y, marks, spec['cylinders'])
            first = c if first is None else first
            turn = int(np.argmax([(np.roll(c, j * 32) * first).sum() for j in range(spec['cylinders'])]))
            # A little more on both sides, for the interpolation.
            g = int(.012 * RATE)
            s = y[int(marks[0]) - g:int(marks[-1]) + g]
            s = rein(s * .16 / np.sqrt((s ** 2).mean()))
            at = f.add(s)
            m = (marks - int(marks[0]) + g + at) * SCALE
            steps = np.round(np.diff(np.round(m * 16))).astype('<u2')
            rows.append([round(m[0], 2), turn, base64.b64encode(steps.tobytes()).decode()])
            hz = OUT / np.diff(m)
            print(f'  {part:5s} {name:15s} {len(marks):4d} ignitions {np.percentile(hz, 2):4.0f}-{np.percentile(hz, 98):4.0f} Hz')
        out[part] = rows
    # At the lowest revs the pedal makes no difference to how it sounds.
    low = out.pop('both')
    out['load'] += low
    out['coast'] += low
    s = shot(*spec['start'], aim=.16)
    out['start'] = [*spot(f.add(s), len(s)), spec['caught']]
    name, a, b, rpm, low = spec['idle']
    if name:
        s = loop(dict(cut=(name, a, b), low=low))
    else:
        # The 240 that the game has had from the start, recorded for real.
        raw = np.frombuffer(open(os.path.join(HERE, 'volvo240-idle.pcm'), 'rb').read(), '<i2') / 32768
        n = int(len(raw) * RATE / 16000)
        s = np.interp(np.arange(n) * 16000 / RATE, np.arange(len(raw) + 1), np.r_[raw, raw[0]])
        s = rein(s * .17 / np.sqrt((s ** 2).mean()))
    out['idle'] = [*spot(f.add(s, ring=True), len(s)), rpm]
    out['file'] = f.write()
    return out


def collect(name, rate, loops, shots):
    f = File(name, rate)
    out = dict(file=None, loops={}, shots={})
    for k, spec in loops.items():
        y = loop(spec)
        out['loops'][k] = spot(f.add(y, ring=True), len(y))
    for k, takes in shots.items():
        out['shots'][k] = []
        for t in takes:
            y = shot(*t)
            out['shots'][k].append(spot(f.add(y), len(y)))
    out['file'] = f.write()
    return out


def main():
    # Naming parts after the folder builds only those, and keeps the rest.
    only, path = sys.argv[2:], os.path.join(DIST, 'soundbank.js')
    table = dict(engines={})
    if only and os.path.exists(path):
        rows = [r[13:].split('=', 1) for r in open(path) if r.startswith('export const ') and '={' in r]
        table = {name.strip(): json.loads(rest) for name, rest in rows}
    for name, spec in ENGINES.items():
        if not only or name in only:
            print(name)
            table['engines'][name] = engine(spec)
    if not only or 'vinter' in only:
        table['winter'] = collect('vinter', 88, LOOPS, SHOTS)
    if not only or 'trakten' in only:
        table['around'] = collect('trakten', 72, AROUND, AROUND_SHOTS)
    if not only or 'krasch' in only:
        table['wreck'] = collect('krasch', 72, WRECK, WRECK_SHOTS)
    with open(path, 'w') as f:
        f.write('// Made by native/sound/build.py from takes made with ElevenLabs, see\n// art/credits.txt. Where everything is in the sound files, in samples. For an\n'
                '// engine: the first ignition, which cylinder it is, and the way to the next\n// one in sixteenths of a sample.\n'
                f'export const RATE={OUT},CLICK={round(File.CLICK * OUT)}\n')
        for name in ('engines', 'winter', 'around', 'wreck'):
            f.write(f'export const {name}={json.dumps(table[name], separators=(",", ":"))}\n')


if __name__ == '__main__':
    main()
