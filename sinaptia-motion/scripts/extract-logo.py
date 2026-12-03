"""Separa el logo original de SINAPTIA de su fondo azul (mate por color conocido).
No redibuja: cada píxel conserva su color; solo se calcula su opacidad respecto al fondo.
Uso: python3 scripts/extract-logo.py public/brand/sinaptia-logo-fondo-original.png public/brand/sinaptia-logo.png
"""
import sys
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
h, w, _ = im.shape
B = np.median(np.concatenate([im[:40, :40].reshape(-1, 3), im[-40:, -40:].reshape(-1, 3)]), axis=0)
diff = np.abs(im - B).sum(axis=2)
# colores de primer plano: los más saturados lejos del fondo
fg_mask = diff > 200
fgs = im[fg_mask]
white = np.array([255, 255, 255], np.float32)
cyan = np.median(fgs[(fgs[:, 0] < 160) & (fgs[:, 1] > 180)], axis=0)
alpha = np.zeros((h, w), np.float32)
color = np.zeros_like(im)
for F in (white, cyan):
    d = F - B
    a = np.clip(((im - B) * d).sum(axis=2) / (d * d).sum(), 0, 1)
    resid = np.abs(im - (B + a[..., None] * d)).sum(axis=2)
    if F is white:
        best_a, best_r, best_F = a, resid, np.broadcast_to(F, im.shape)
    else:
        sel = resid < best_r
        best_a = np.where(sel, a, best_a)
        best_F = np.where(sel[..., None], F, best_F)
        best_r = np.minimum(resid, best_r)
alpha, color = best_a, best_F.copy()
# sombra: píxeles más oscuros que el fondo → negro translúcido
lum = im.mean(axis=2); lb = B.mean()
shadow = np.clip(1 - lum / lb, 0, 1) * (alpha < 0.02)
color = np.where(shadow[..., None] > 0, 0, color)
alpha = np.maximum(alpha, shadow * 0.9)
alpha[alpha < 0.015] = 0
rgba = np.dstack([color, alpha * 255]).astype(np.uint8)
out = Image.fromarray(rgba, 'RGBA')
bb = out.getchannel('A').point(lambda v: 255 if v > 10 else 0).getbbox()
pad = int(0.02 * w)
bb = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(w, bb[2] + pad), min(h, bb[3] + pad))
out = out.crop(bb)
out = out.resize((1800, round(1800 * out.height / out.width)), Image.LANCZOS)
out.save(dst, optimize=True)
print('fondo', B, 'cian', cyan, 'salida', out.size)
