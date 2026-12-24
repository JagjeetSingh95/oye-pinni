"""Draws the phulkari motifs in public/art. Run: python3 tools/make_art.py

Every shape is filled with straight "threads". Neighbouring halves run in different
directions, which is what gives real phulkari its silk shine.
"""
import colorsys, math, pathlib

OUT = pathlib.Path(__file__).resolve().parent.parent / 'public' / 'art'


def shade(hex_, k):
    r, g, b = (int(hex_[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return '#' + ''.join(f'{round(c * 255):02x}' for c in colorsys.hls_to_rgb(h, max(0, min(1, l * k)), s))


class Art:
    def __init__(self, ground, w=400, h=400):
        self.ground, self.w, self.h, self.body, self.threads = ground, w, h, [], {}

    def thread(self, colour, way):
        key = (colour, way)
        self.threads.setdefault(key, f't{len(self.threads)}')
        return f'url(#{self.threads[key]})'

    def poly(self, pts, colour, way, tf=''):
        d = 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in pts) + 'Z'
        self.body.append(f'<path d="{d}" fill="{self.thread(colour, way)}"' + (f' transform="{tf}"' if tf else '') + '/>')

    def leaf(self, x, y, rot, length, width, colour, belly=.5, colour2=None):
        """A folded leaf pointing up from (x, y): two halves, two thread directions."""
        m = -length * belly
        tf = f'translate({x:.1f} {y:.1f}) rotate({rot:.1f})'
        self.poly([(0, 0), (-width / 2, m), (0, -length)], colour, 'h', tf)
        self.poly([(0, 0), (width / 2, m), (0, -length)], colour2 or colour, 'v', tf)

    def diamond(self, x, y, r, colour, ry=None):
        ry = ry or r
        self.poly([(x, y - ry), (x + r, y), (x, y)], colour, 'v')
        self.poly([(x + r, y), (x, y + ry), (x, y)], colour, 'h')
        self.poly([(x, y + ry), (x - r, y), (x, y)], colour, 'v')
        self.poly([(x - r, y), (x, y - ry), (x, y)], colour, 'h')

    def stem(self, pts, colour, w=5):
        self.body.append(f'<path d="{pts}" fill="none" stroke="{colour}" stroke-width="{w}" stroke-linecap="round"/>')

    def ring(self, x, y, n, r, length, width, colour, off=0, belly=.5):
        for i in range(n):
            a = off + 360 * i / n
            self.leaf(x + r * math.sin(math.radians(a)), y - r * math.cos(math.radians(a)), a, length, width, colour, belly)

    def save(self, name):
        defs = ''
        for (c, way), i in self.threads.items():
            top = shade(c, 1.06 if way == 'h' else .93)
            line = '<path d="M0 2h5" ' if way == 'h' else '<path d="M2 0v5" '
            defs += f'<pattern id="{i}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0h5v5H0z" fill="{shade(c, .8)}"/>{line}stroke="{top}" stroke-width="3.7"/></pattern>'
        ground = f'<path d="M0 0h{self.w}v{self.h}H0z" fill="{self.ground}"/>' if self.ground else ''
        (OUT / f'{name}.svg').write_text(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" width="{self.w}" height="{self.h}">'
            f'<defs>{defs}</defs>{ground}{"".join(self.body)}</svg>')


WHITE, MARIGOLD, RANI, RED, GREEN = '#fff3dc', '#f6ab1c', '#d3155c', '#b3202c', '#2f6b3c'


def ear(a, x, y, rot, s, colour, husk):
    """One ear of wheat."""
    r = math.radians(rot)
    at = lambda d, side=0: (x + d * s * math.sin(r) + side * s * math.cos(r), y - d * s * math.cos(r) + side * s * math.sin(r))
    top = at(150)
    a.stem(f'M{x} {y}L{top[0]:.1f} {top[1]:.1f}', husk, 6 * s)
    for i in range(6):
        px, py = at(70 + i * 34)
        a.leaf(px, py, rot - 38, 66 * s, 30 * s, colour)
        a.leaf(px, py, rot + 38, 66 * s, 30 * s, colour)
    px, py = at(262)
    a.leaf(px, py, rot, 72 * s, 30 * s, colour)


def atta():
    a = Art('#f4a91f')
    ear(a, 200, 420, -27, .92, WHITE, '#7a3510')
    ear(a, 200, 420, 27, .92, WHITE, '#7a3510')
    ear(a, 200, 392, 0, 1.08, '#8c3d12', '#7a3510')
    a.save('atta')


def flax():
    a = Art('#2f56a6')
    for x, y in [(0, 0), (400, 0), (0, 400), (400, 400)]:
        a.ring(x, y, 10, 14, 74, 34, '#8fb4ee', 18)
        a.diamond(x, y, 16, MARIGOLD)
    a.ring(200, 200, 5, 30, 96, 26, '#8fb4ee', 36)
    a.ring(200, 200, 5, 14, 142, 104, WHITE, 0, .66)
    a.ring(200, 200, 5, 14, 66, 34, '#8fb4ee', 0, .6)
    a.ring(200, 200, 10, 0, 32, 14, MARIGOLD)
    a.save('flax')


def haldi():
    a = Art('#f8c62c')
    a.ring(200, 200, 16, 116, 62, 40, '#d9480f')
    a.ring(200, 200, 16, 88, 60, 30, WHITE, 11.25)
    a.ring(200, 200, 8, 26, 82, 50, '#ef7d10')
    a.ring(200, 200, 8, 20, 48, 24, WHITE, 22.5)
    a.diamond(200, 200, 26, RED)
    for x, y in [(0, 0), (400, 0), (0, 400), (400, 400)]:
        a.ring(x, y, 12, 26, 62, 32, '#d9480f', 15)
        a.diamond(x, y, 24, '#ef7d10')
    a.save('haldi')


def trefoil(a, x, y, rot, s, colour):
    for t in (-62, 62, 0):
        a.leaf(x, y, rot + t, 92 * s, 62 * s, colour, .62)


def methi():
    a = Art('#2f6b3c')
    a.stem('M200 410V150', '#cfe08a', 6)
    a.stem('M200 330L112 258M200 330L288 258', '#cfe08a', 6)
    trefoil(a, 112, 258, -34, .95, '#a9cf5a')
    trefoil(a, 288, 258, 34, .95, '#a9cf5a')
    trefoil(a, 200, 152, 0, 1.3, '#dcec9a')
    for x, y in [(42, 46), (358, 46), (42, 362), (358, 362)]:
        a.diamond(x, y, 15, MARIGOLD)
    a.save('methi')


def dates():
    a = Art('#5a1733')
    # Strings of dates hanging from one stalk.
    for x, top, n in [(-132, 96, 3), (-68, 74, 4), (0, 66, 4), (68, 74, 4), (132, 96, 3)]:
        bottom = top + n * 66
        a.stem(f'M200 -10C200 34 {200 + x} 20 {200 + x} {top}V{bottom}', '#e6a042', 5)
        for i in range(n):
            y = top + i * 66 + 12
            a.leaf(200 + x, y + 58, 0, 74, 46, '#e98a2b' if (i + x // 60) % 2 else '#f6b85e', .5)
    a.save('dates')


def ragi():
    a = Art('#a43a1e')
    # Finger millet: five curled fingers, packed with grain.
    a.stem('M200 410V262', '#f3c98b', 8)
    for side, reach, lift in [(-1, 150, 118), (1, 150, 118), (-1, 84, 196), (1, 84, 196), (0, 0, 226)]:
        for i in range(8):
            t = (i + .6) / 8
            bend = math.sin(t * math.pi * .62)
            x = 200 + side * reach * bend
            y = 268 - lift * t + (26 * t * t if side else 0)
            r = 19 - 5 * t
            a.diamond(x, y, r, '#ffd08a' if i % 2 else '#f09a35')
    a.leaf(200, 392, -40, 150, 26, '#d9b45a')
    a.leaf(200, 392, 40, 150, 26, '#d9b45a')
    a.save('ragi')


def panjeeri():
    a = Art('#b3124f')
    tones = [MARIGOLD, WHITE, '#f2719f', '#ef7d10']
    for r in range(-1, 9):
        for c in range(-1, 5):
            x, y = c * 100 + (50 if r % 2 else 0), r * 50
            k = (abs(x - 200) + abs(y - 200)) // 100
            a.diamond(x, y, 43, tones[int(k) % 4], 43)
            a.diamond(x, y, 14, '#8a0d3c')
    a.save('panjeeri')


def ghee():
    a = Art('#a50f42')
    gold, deep = '#f6b63a', '#d98a1c'
    # A brass pot, folded down the middle like the leaves.
    a.poly([(200, 150), (122, 150), (74, 236), (110, 326), (200, 340)], gold, 'h')
    a.poly([(200, 150), (278, 150), (326, 236), (290, 326), (200, 340)], deep, 'v')
    a.poly([(200, 118), (108, 118), (124, 150), (200, 150)], deep, 'v')
    a.poly([(200, 118), (292, 118), (276, 150), (200, 150)], gold, 'h')
    for x in (128, 176, 224, 272):
        a.diamond(x, 240, 20, WHITE)
        a.diamond(x, 240, 8, RED)
    a.leaf(200, 108, 0, 70, 44, '#ffe08a', .35)
    a.leaf(152, 108, -18, 46, 28, '#ffe08a', .35)
    a.leaf(248, 108, 18, 46, 28, '#ffe08a', .35)
    a.save('ghee')


def nuts():
    a = Art('#ead3a2')
    a.ring(200, 200, 6, 34, 140, 76, '#a4531c', 0, .42)
    a.ring(200, 200, 6, 40, 84, 34, '#e0a45c', 30, .5)
    a.diamond(200, 200, 24, RED)
    for x, y in [(0, 0), (400, 0), (0, 400), (400, 400)]:
        a.ring(x, y, 12, 20, 60, 30, '#a4531c', 15)
    a.save('nuts')


def border():
    a = Art(None, 96, 48)
    a.poly([(0, 0), (96, 0), (96, 48), (0, 48)], '#7a0c34', 'h')
    a.diamond(48, 24, 22, MARIGOLD)
    a.diamond(48, 24, 9, RANI)
    for x in (0, 96):
        a.diamond(x, 24, 22, WHITE)
        a.diamond(x, 24, 9, '#2f8a55')
    for x in (24, 72):
        a.leaf(x, 0, 180, 17, 17, '#f2719f', .45)
        a.leaf(x, 48, 0, 17, 17, '#f2719f', .45)
    a.save('border')


for draw in (atta, flax, haldi, methi, dates, ragi, panjeeri, ghee, nuts, border):
    draw()
