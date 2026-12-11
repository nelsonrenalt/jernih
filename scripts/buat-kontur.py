"""Membuat pola garis kontur (topografi) sebagai SVG statis untuk latar Jernih.
Medan dibuat dari jumlah beberapa bukit Gaussian, lalu diiris per ketinggian."""
import sys
import numpy as np
import contourpy

def medan(w, h, bukit, n=220):
    xs = np.linspace(0, w, n)
    ys = np.linspace(0, h * 1.0, int(n * h / w))
    X, Y = np.meshgrid(xs, ys)
    Z = np.zeros_like(X)
    for (cx, cy, sx, sy, amp) in bukit:
        Z += amp * np.exp(-(((X - cx) / sx) ** 2 + ((Y - cy) / sy) ** 2))
    Z += 0.04 * np.sin(X / 37.0) * np.cos(Y / 53.0)
    return X, Y, Z

def ke_path(garis, presisi=1):
    d = []
    for g in garis:
        if len(g) < 4:
            continue
        g = g[:: max(1, len(g) // 140)]
        tit = " ".join(f"{x:.{presisi}f} {y:.{presisi}f}" for x, y in g)
        d.append("M" + tit)
    return "".join(d)

def tulis(nama, w, h, bukit, tingkat=16, tebal_utama=5):
    X, Y, Z = medan(w, h, bukit)
    gen = contourpy.contour_generator(X, Y, Z)
    lv = np.linspace(Z.min() + 0.03, Z.max() - 0.01, tingkat)
    tipis, tebal = [], []
    for i, v in enumerate(lv):
        garis = gen.lines(v)
        (tebal if i % tebal_utama == 0 else tipis).extend(garis)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'
        f'<path stroke-width="0.8" d="{ke_path(tipis)}"/>'
        f'<path stroke-width="1.5" d="{ke_path(tebal)}"/>'
        "</svg>"
    )
    open(nama, "w").write(svg)
    print(nama, len(svg) // 1024, "KB")

out = sys.argv[1]
tulis(f"{out}/kontur-lebar.svg", 1600, 900, [
    (1180, 380, 260, 210, 1.0), (1420, 720, 200, 160, 0.7), (760, 760, 300, 180, 0.55),
    (300, 200, 240, 200, 0.45), (980, 120, 180, 140, 0.4), (1550, 120, 150, 150, 0.5),
], tingkat=22)
tulis(f"{out}/kontur-pita.svg", 1600, 360, [
    (1300, 160, 260, 160, 1.0), (500, 300, 280, 140, 0.6), (900, 40, 200, 120, 0.45), (120, 120, 180, 120, 0.4),
], tingkat=14, tebal_utama=4)
