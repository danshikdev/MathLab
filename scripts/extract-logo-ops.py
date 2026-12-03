"""Cut the M logo tile and operator tiles out of the opaque source sheet (white bg -> transparent)."""
import sys, os
from PIL import Image
import numpy as np
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
sheet = Image.open(src).convert('RGBA')
def cut(box, name):
    im = np.array(sheet.crop(box)).astype(int)
    rgb = im[:,:,:3]
    # whiteness: distance from pure white
    dist = (255 - rgb).max(axis=2)
    near_white = dist < 28
    lab, n = ndimage.label(near_white)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:,0], lab[:,-1]]))) - {0}
    bg = np.isin(lab, list(border))
    alpha = np.full(dist.shape, 255.0)
    alpha[bg] = 0
    # soft edge: pixels near bg get alpha from their distance to white (keeps soft shadow)
    ring = ndimage.binary_dilation(bg, iterations=3) & ~bg
    alpha[ring] = np.clip(dist[ring] * 255 / 60, 0, 255)
    res = im.copy(); res[:,:,3] = alpha
    img = Image.fromarray(res.astype(np.uint8))
    img = img.crop(img.getbbox())
    img.save(os.path.join(out, name), optimize=True); print(name, img.size)
cut((1298, 368, 1408, 466), 'logo-mark.png')
cut((1410, 378, 1474, 452), 'op-plus.png')
cut((1474, 378, 1536, 452), 'op-minus.png')
cut((1534, 378, 1598, 452), 'op-times.png')
cut((1594, 378, 1662, 452), 'op-divide.png')
