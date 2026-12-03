"""Extract individual transparent objects from the MATHLAB asset sheets.
usage: python3 -I extract.py <assets_dir> <out_dir>"""
import sys, os
from PIL import Image
import numpy as np
from scipy import ndimage
SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def load(name): return Image.open(os.path.join(SRC, name)).convert('RGBA')

def clean(im, dil=3, margin=12, near=40, min_area=30, erase=()):
    a = np.array(im)
    for (x0,y0,x1,y1) in erase: a[y0:y1, x0:x1, 3] = 0
    alpha = a[:,:,3]
    mask = alpha > 12
    lab, n = ndimage.label(ndimage.binary_dilation(mask, iterations=dil))
    lab = lab * mask
    if n == 0: return Image.fromarray(a)
    areas = ndimage.sum(mask, lab, range(1, n+1))
    main = int(np.argmax(areas)) + 1
    sl = ndimage.find_objects(lab)
    my0, my1, mx0, mx1 = sl[main-1][0].start, sl[main-1][0].stop, sl[main-1][1].start, sl[main-1][1].stop
    H, W = alpha.shape
    keep = np.zeros(n+1, bool); keep[main] = True
    for i, s in enumerate(sl, start=1):
        if s is None or i == main or areas[i-1] < min_area: continue
        y0,y1,x0,x1 = s[0].start, s[0].stop, s[1].start, s[1].stop
        touches = x0 < margin or y0 < margin or x1 > W-margin or y1 > H-margin
        cx, cy = (x0+x1)/2, (y0+y1)/2
        inside = mx0-near < cx < mx1+near and my0-near < cy < my1+near
        if not touches and inside: keep[i] = True
    a[:,:,3] = np.where(keep[lab], alpha, 0).astype(np.uint8)
    out = Image.fromarray(a)
    bb = out.getbbox()
    out = out.crop(bb)
    pad = 6
    canvas = Image.new('RGBA', (out.width+2*pad, out.height+2*pad), (0,0,0,0))
    canvas.paste(out, (pad,pad))
    return canvas

def crop(name, box, **kw):
    return clean(load(name).crop(box), **kw)

def save(im, name):
    im.save(os.path.join(OUT, name), optimize=True); print(name, im.size)

def circle_icon(name, cx, cy, r):
    im = load(name).crop((cx-r, cy-r, cx+r, cy+r))
    a = np.array(im)
    yy, xx = np.mgrid[0:2*r, 0:2*r]
    d = np.sqrt((xx-r+0.5)**2 + (yy-r+0.5)**2)
    m = np.clip(r - d, 0, 1)  # anti-aliased circular mask
    a[:,:,3] = (a[:,:,3] * m).astype(np.uint8)
    return Image.fromarray(a)

def strip_tile_bg(im, thr=26):
    """Flood-fill the light lavender tile background from the edges and make it transparent."""
    a = np.array(im).astype(int)
    rgb = a[:,:,:3]
    H, W = rgb.shape[:2]
    lum = rgb.mean(axis=2)
    sat = rgb.max(axis=2) - rgb.min(axis=2)
    bgish = (lum > 205) & (sat < 60)
    lab, n = ndimage.label(bgish)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
    bg = np.isin(lab, list(border))
    # soften: partial alpha for pixels adjacent to background, based on lightness
    edge = ndimage.binary_dilation(bg, iterations=2) & ~bg
    alpha = np.where(bg, 0, 255).astype(float)
    soft = np.clip((235 - lum) / (235 - 150), 0, 1) * 255
    alpha = np.where(edge, np.minimum(255, soft + 40), alpha)
    out = a.copy(); out[:,:,3] = np.minimum(a[:,:,3], alpha).astype(int)
    return Image.fromarray(out.astype(np.uint8))

# ---- mascots & logo art (already individual files, remove neighbour fragments)
save(clean(load('mascot-main.png')), 'mascot-main.png')
save(clean(load('mascot-study.png')), 'mascot-study.png')
save(clean(load('mascot-celebrating.png'), near=60), 'mascot-celebrating.png')

# ---- topic glyphs (icon part of each tile, text label removed, tile bg stripped)
tiles = {'arithmetic':(6,29,214,204),'fractions':(221,29,421,204),'equations':(428,29,628,204),
         'geometry':(634,29,831,204),'functions':(837,29,1025,204)}
for k,(x0,y0,x1,y1) in tiles.items():
    t = load('topic-icons.png').crop((x0+8, y0+6, x1-8, y0+112))
    save(clean(strip_tile_bg(t), dil=6, margin=2, near=200), f'topic-{k}.png')

# ---- achievements
ach = 'achievement-icons.png'
save(crop(ach, (30,30,148,190)), 'medal-bronze.png')
save(crop(ach, (148,30,265,190)), 'medal-silver.png')
save(crop(ach, (265,30,390,190)), 'medal-gold.png')
save(crop(ach, (390,22,640,225), dil=8, near=60), 'trophy-laurel.png')

# ---- feedback icons (round check / cross cut out of the badges) + full badges
save(clean(load('feedback-states.png').crop((0,0,276,128)), margin=2), 'feedback-correct-badge.png')
save(clean(load('feedback-states.png').crop((276,0,544,128)), margin=2), 'feedback-wrong-badge.png')

# ---- results illustrations
ri = 'results-illustrations.png'
save(crop(ri, (370,20,515,160)), 'stats-bars.png')
save(crop(ri, (520,0,686,177)), 'target.png')
save(crop(ri, (686,0,880,177)), 'calendar.png')
save(crop(ri, (880,0,1104,177)), 'books-stack.png')

# ---- math objects
mo = 'math-objects.png'
save(crop(mo, (55,60,203,205), margin=1), 'books-pencil.png')
save(crop(mo, (200,0,470,215), dil=2), 'open-book.png')
save(clean(load(mo), dil=1, margin=0, near=0, erase=((0,0,605,215),(318,0,605,398),(362,0,605,468),(0,0,45,468),(45,412,72,468))), 'laptop.png')
save(clean(load(mo), dil=1, margin=0, near=0, erase=((0,0,605,203),(0,0,365,212),(445,0,605,212),(0,0,318,468),(318,380,358,468),(565,0,605,468))), 'clipboard.png')

# ---- banner (kept whole, it's a background strip)
load('decorative-banner.png').save(os.path.join(OUT,'decorative-banner.png'), optimize=True)
