import math
from PIL import Image, ImageDraw

def make_icon(size, path, padding_ratio=0.0):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    cx = cy = size / 2
    radius = size / 2 * (1 - padding_ratio)

    bg_radius = size / 2
    draw.ellipse([cx - bg_radius, cy - bg_radius, cx + bg_radius, cy + bg_radius], fill=(250, 248, 244, 255))

    steps = 720
    for i in range(steps):
        a0 = (i / steps) * 360
        a1 = ((i + 1) / steps) * 360
        hue = a0
        r, g, b = hsv_to_rgb(hue / 360, 0.65, 0.92)
        draw.pieslice(
            [cx - radius, cy - radius, cx + radius, cy + radius],
            a0 - 90,
            a1 - 90,
            fill=(int(r * 255), int(g * 255), int(b * 255), 255),
        )

    inner_r = radius * 0.42
    draw.ellipse([cx - inner_r, cy - inner_r, cx + inner_r, cy + inner_r], fill=(250, 248, 244, 255))

    img.save(path)

def hsv_to_rgb(h, s, v):
    i = int(h * 6)
    f = h * 6 - i
    p = v * (1 - s)
    q = v * (1 - f * s)
    t = v * (1 - (1 - f) * s)
    i = i % 6
    return [
        (v, t, p),
        (q, v, p),
        (p, v, t),
        (p, q, v),
        (t, p, v),
        (v, p, q),
    ][i]

import os
os.makedirs("public/icons", exist_ok=True)
make_icon(192, "public/icons/icon-192.png")
make_icon(512, "public/icons/icon-512.png")
make_icon(180, "public/icons/apple-touch-icon.png", padding_ratio=0.08)
print("done")
