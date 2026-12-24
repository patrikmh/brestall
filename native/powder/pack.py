# Packs the four clouds from puff.c into one picture for the game: light from
# the right, above and in front, light from the left, below and behind, and how
# much the cloud covers.
#   for k in 0 1 2 3; do ./puff $k puff$k.raw; done; python3 pack.py ../../dist/art/powder.webp
import cv2
import numpy as np
import sys

S = 128
sheets = np.zeros((3, 8 * S, 8 * S, 3), np.uint8)
for v in range(4):
    frames = np.fromfile(f'puff{v}.raw', np.uint8).reshape(16, S, S, 7)
    for f, t in enumerate(frames):
        n = v * 16 + f
        x, y = n % 8 * S, n // 8 * S
        cover = t[:, :, 6].astype(np.float32) / 255
        light = t[:, :, :6].astype(np.float32)
        # Spread the light into the empty air, so that compression and
        # smaller copies of the texture do not mix in anything dark.
        weight = cover + 1e-3
        solid = np.clip(cover * 12, 0, 1)
        for k in range(6):
            around = cv2.GaussianBlur(light[:, :, k] * weight, (0, 0), 6) / cv2.GaussianBlur(weight, (0, 0), 6)
            light[:, :, k] = light[:, :, k] * solid + around * (1 - solid)
        light = np.clip(light, 0, 255).astype(np.uint8)
        # OpenCV keeps blue first.
        sheets[0, y:y + S, x:x + S] = light[:, :, [4, 2, 0]]
        sheets[1, y:y + S, x:x + S] = light[:, :, [5, 3, 1]]
        sheets[2, y:y + S, x:x + S] = t[:, :, 6:7]
cv2.imwrite(sys.argv[1], np.vstack(list(sheets)), [cv2.IMWRITE_WEBP_QUALITY, 82])
