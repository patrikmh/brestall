"""Finds every single ignition in a recording of an engine.

First the pitch over time, from ten harmonics at once and a path that glides
but seldom jumps. Then the phase of the firing note and its first harmonics,
which puts a mark on each ignition with an error of a few samples. The game
plays the engine from one mark to the next, see dist/cycles.js.
"""
import subprocess
import numpy as np

RATE = 44100


def read(path, rate=RATE, stereo=True):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(rate), '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    return x if stereo else x.mean(1)


def hann(n):
    w = np.hanning(n + 2)[1:-1]
    return w / w.sum()


def fold(x, w):
    """np.convolve(x, w, 'same'), but fast also when w is long."""
    n = len(x) + len(w) - 1
    size = 1 << int(np.ceil(np.log2(n)))
    r = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(w, size), size)[:n]
    return r[(len(w) - 1) // 2:(len(w) - 1) // 2 + len(x)]


def smooth(x, n, edge='edge'):
    n |= 1
    return fold(np.pad(x, n // 2, edge), hann(n))[n // 2:len(x) + n // 2]


def side(x, which):
    """M is both channels, L and R one of them."""
    return x.mean(1) if which == 'M' else x[:, 0 if which == 'L' else 1]


def pitch(x, n=8192, hop=1024, lo=22, hi=260, steps=420):
    """hi: the highest firing note there can be. A six fires half as often again
    as a four, so it needs more."""
    x = x.mean(1) if x.ndim > 1 else x
    w, frames, size = np.hanning(n), (len(x) - n) // hop + 1, 4 * n
    f0 = np.geomspace(lo, hi, steps)
    score = np.zeros((frames, steps))
    for t in range(frames):
        s = np.abs(np.fft.rfft(x[t * hop:t * hop + n] * w, size))
        level = np.log(s + 1e-6 * s.max() + 1e-12)
        level -= np.convolve(level, np.ones(121) / 121, 'same')
        for h in range(1, 11):
            i = f0 * h * size / RATE
            a = i.astype(int)
            score[t] += .86 ** (h - 1) * (level[a] * (1 - i + a) + level[a + 1] * (i - a))
    score /= sum(.86 ** h for h in range(10))
    best, back, r = score.copy(), np.zeros(score.shape, int), np.arange(steps)
    for t in range(1, frames):
        q = np.full((13, steps), -1e9)
        for d in range(-6, 7):
            j = r + d
            ok = (j >= 0) & (j < steps)
            q[d + 6, ok] = best[t - 1][j[ok]] - .018 * abs(d)
        a = q.argmax(0)
        best[t] = score[t] + q[a, r]
        back[t] = a - 6
    i = int(best[-1].argmax())
    path = [i]
    for t in range(frames - 1, 0, -1):
        i += back[t][i]
        path.append(i)
    return (np.arange(frames) * hop + n / 2) / RATE, f0[np.array(path[::-1])]


def follow(x, seed, n=8192, hop=512, lo=28, hi=420, steps=640):
    """The one note that goes through seed, a moment in seconds and its pitch.
    For a take where the search above changes its mind about which harmonic is
    the first: what glides on without a jump is still the same engine."""
    w, frames, f0 = np.hanning(n), (len(x) - n) // hop + 1, np.geomspace(lo, hi, steps)
    score = np.zeros((frames, steps))
    for t in range(frames):
        s = np.log(np.abs(np.fft.rfft(x[t * hop:t * hop + n] * w, 4 * n)) + 1e-9)
        i = f0 * 4 * n / RATE
        a = i.astype(int)
        v = s[a] * (1 - i + a) + s[a + 1] * (i - a)
        score[t] = np.clip(v - v.max(), -5, 0)
    start = min(frames - 1, max(0, int(round((seed[0] * RATE - n / 2) / hop))))
    near = np.abs(np.log(f0 / seed[1])) < .05
    path = np.zeros(frames, int)
    path[start] = np.flatnonzero(near)[score[start][near].argmax()]
    for way in (1, -1):
        order = range(start + way, frames if way > 0 else -1, way)
        best, back = np.full(steps, -1e9), []
        best[path[start]] = 0
        for t in order:
            q = np.stack([np.roll(best, d) - .16 * abs(d) for d in range(-5, 6)])
            for k, d in enumerate(range(-5, 6)):
                if d > 0:
                    q[k, :d] = -1e9
                elif d < 0:
                    q[k, d:] = -1e9
            a = q.argmax(0)
            best = score[t] + q[a, np.arange(steps)]
            back.append(a - 5)
        i = int(best.argmax()) if back else 0
        for t, b in zip(reversed(order), reversed(back)):
            path[t] = i
            i -= b[i]
    return (np.arange(frames) * hop + n / 2) / RATE, f0[path]


def lowpass(y, hz):
    w = hann(int(RATE / hz) | 1)
    n = len(y) + len(w) - 1
    size = 1 << int(np.ceil(np.log2(n)))
    r = np.fft.ifft(np.fft.fft(y, size) * np.fft.fft(w, size))[:n]
    return r[len(w) // 2:len(w) // 2 + len(y)]


def phase(x, f0, over=(1, 2, 3)):
    """Turns of the firing note at every sample. f0 is the first guess, over the
    harmonics that are trusted."""
    base = np.cumsum(f0) / RATE
    for _ in range(2):
        turn = weight = 0
        for h in over:
            y = lowpass(x * np.exp(-2j * np.pi * h * base), max(6, .22 * np.median(f0)))
            d = np.angle(y[1:] * np.conj(y[:-1])) * np.abs(y[1:]) * np.abs(y[:-1])
            turn = turn + np.r_[d[0], d] / h
            weight = weight + np.abs(y) ** 2 + 1e-12
        w = hann(int(.03 * RATE) | 1)
        f0 = np.clip(f0 + fold(turn, w) / np.maximum(fold(weight, w), 1e-15) * RATE / (2 * np.pi), 15, 420)
        base = np.cumsum(f0) / RATE
    y = lowpass(x * np.exp(-2j * np.pi * base), max(5, .18 * np.median(f0)))
    return base + smooth(np.unwrap(np.angle(y)) / (2 * np.pi), int(.045 * RATE))


def highpass(x, hz):
    f = np.fft.rfftfreq(len(x), 1 / RATE)
    return np.fft.irfft(np.fft.rfft(x) / (1 + (hz / np.maximum(f, 1e-3)) ** 6), len(x))


_known = {}


def ignitions(path, which, start, stop, times=1, hi=260, seed=None):
    """The sound, and where in it the engine fires between start and stop.

    times: ignitions to each turn of the note that was found. Cylinders that
    share a pipe three and three, or two and two, repeat themselves at half the
    firing note, and that is what the search for the pitch then finds.
    seed: a point on the note to follow instead, see above."""
    key = path, seed or hi
    if key not in _known:
        x = read(path)
        _known[key] = (x, *(follow(x.mean(1), seed) if seed else pitch(x, hi=hi, steps=420 if hi <= 260 else 520)))
    x, t, f0 = _known[key]
    y = highpass(side(x, which), 30)
    guess = smooth(np.interp(np.arange(len(y)) / RATE, t, f0), int(.09 * RATE))
    p = times * phase(y, guess, (1, 2)) if seed else phase(y, times * guess)
    a, b = int(start * RATE), int(stop * RATE)
    p = np.maximum.accumulate(p[a:b] + 1e-9 * np.arange(b - a))
    return y, np.interp(np.arange(np.ceil(p[0]), np.floor(p[-1]) + 1), p, np.arange(a, b))


def level(y, marks, span=9):
    """The same strength from the first ignition to the last. How loud the
    engine is belongs to the game."""
    e = np.array([np.sqrt((y[int(a):int(b)] ** 2).mean()) for a, b in zip(marks[:-1], marks[1:])])
    e = np.convolve(np.pad(e, span // 2, 'edge'), np.ones(span) / span, 'valid')
    return y * np.interp(np.arange(len(y)), (marks[:-1] + marks[1:]) / 2, 1 / np.maximum(e, .18 * np.median(e)))


BANDS = np.geomspace(60, 9000, 23)


def tone(y, marks, n=8192):
    """Strength in third octaves, in decibels."""
    s, count, w = 0, 0, np.hanning(n)
    for i in range(int(marks[0]), max(int(marks[0]) + 1, int(marks[-1]) - n), n // 2):
        s = s + np.abs(np.fft.rfft(y[i:i + n] * w)) ** 2
        count += 1
    f = np.fft.rfftfreq(n, 1 / RATE)
    return np.array([10 * np.log10(s[(f >= u / 1.17) & (f < u * 1.17)].mean() / count + 1e-15) for u in BANDS])


def equalise(y, gains, bands=BANDS):
    f = np.fft.rfftfreq(len(y), 1 / RATE)
    g = np.interp(np.log(np.maximum(f, 1)), np.log(bands), gains)
    return np.fft.irfft(np.fft.rfft(y) * 10 ** (g / 20), len(y))


def likeness(y, marks, cylinders, n=48):
    """How much one working cycle is like the next, from 0 to 1. Tells whether
    the marks follow the engine. Only the low end counts, which is what is laid
    on top of the calculated strokes in the game."""
    y = lowpass(y, 6.5 * np.median(RATE / np.diff(marks))).real
    rows = []
    for i in range(0, len(marks) - cylinders - 1, cylinders):
        at = np.interp(np.arange(cylinders * n) / n, np.arange(cylinders + 1), marks[i:i + cylinders + 1])
        v = np.interp(at, np.arange(len(y)), y)
        rows.append((v - v.mean()) / (v.std() + 1e-9))
    return float(np.mean([(a * b).mean() for a, b in zip(rows[:-1], rows[1:])])) if len(rows) > 1 else 0.


def cycle(y, marks, cylinders, n=32):
    """The mean of all working cycles, to tell which cylinder is which."""
    total = 0
    for i in range(0, len(marks) - cylinders - 1, cylinders):
        at = np.interp(np.arange(cylinders * n) / n, np.arange(cylinders + 1), marks[i:i + cylinders + 1])
        v = np.interp(at, np.arange(len(y)), y)
        total = total + v / (np.sqrt((v ** 2).mean()) + 1e-9)
    return total
