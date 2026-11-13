# 🧸 Tsukuba Vocabulary Emoji Collection: draws the clay pictures in public/vocab/*.svg
# Run:  py scripts/vocab-art.py            (writes every picture)
#       py scripts/vocab-art.py baker vet  (only these keys)
# One shared "clay rig" keeps every picture consistent: the same light from the upper left (radial gradients),
# the same chibi proportions (head ≈ body), no ink outlines, a soft contact shadow, a transparent 160 × 160 box.
# The registry that links words to these files is src/arcade/data/vocabEmoji.ts (file = the name below).
import math, os, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'vocab')

# palette (friendly, high contrast at 48 px)
RED, ORANGE, YELLOW, GOLD = '#F0605D', '#F79A3E', '#FFD25A', '#F2B43C'
GREEN, TEAL, BLUE, NAVY = '#55C08A', '#3FB5B0', '#4E8EF0', '#34498F'
PURPLE, PINK, WHITE, CREAM = '#9A7BE6', '#F59BC0', '#F6F3EE', '#FFF4DC'
BROWN, WOOD, KHAKI, GRAY = '#A86B45', '#D9A066', '#C9B07A', '#B9C2D6'
STEEL, INK, HAIR, HAIR2 = '#8E9AB5', '#2B2140', '#4B352B', '#2E2A3A'
SKIN, SKIN2, SKIN3 = '#F7C9A3', '#E8B08A', '#C98A62'
MOUTH, BLUSH = '#8A2F3E', '#FF8FA3'


def mix(c, d, t):
    a = [int(c[i:i + 2], 16) for i in (1, 3, 5)]; b = [int(d[i:i + 2], 16) for i in (1, 3, 5)]
    return '#' + ''.join('%02X' % round(a[i] + (b[i] - a[i]) * t) for i in range(3))


class Art:
    def __init__(self):
        self.defs = {}; self.body = []

    def g(self, col):
        """clay fill: lit from the upper left, darker rim at the lower right"""
        gid = 'c' + col[1:]
        if gid not in self.defs:
            self.defs[gid] = (f'<radialGradient id="{gid}" cx=".36" cy=".3" r=".78">'
                              f'<stop offset="0" stop-color="{mix(col, "#FFFFFF", .42)}"/>'
                              f'<stop offset=".5" stop-color="{col}"/>'
                              f'<stop offset="1" stop-color="{mix(col, "#1A1430", .26)}"/></radialGradient>')
        return f'url(#{gid})'

    def add(self, s): self.body.append(s); return self

    def svg(self, title, view='0 0 160 160'):
        defs = ('<filter id="sb" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>'
                + ''.join(self.defs.values()))
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}" width="160" height="160">'
                f'<title>{title}</title><defs>{defs}</defs>' + ''.join(self.body) + '</svg>\n')


# ---------- primitives (all take an Art) ----------
def shadow(a, cx=80, cy=150, rx=46, ry=7):
    a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#1A2350" opacity=".16" filter="url(#sb)"/>')

def circ(a, cx, cy, r, col, shine=True):
    a.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{a.g(col)}"/>')
    if shine and r > 5: gloss(a, cx - r * .38, cy - r * .42, r * .32, r * .2)

def ell(a, cx, cy, rx, ry, col, shine=True, rot=0):
    tr = f' transform="rotate({rot} {cx} {cy})"' if rot else ''
    a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{a.g(col)}"{tr}/>')
    if shine and min(rx, ry) > 5 and not rot: gloss(a, cx - rx * .38, cy - ry * .45, rx * .3, ry * .18)

def rr(a, x, y, w, h, r, col, shine=True, rot=0, flat=False):
    tr = f' transform="rotate({rot} {x + w / 2} {y + h / 2})"' if rot else ''
    fill = col if flat else a.g(col)
    a.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"{tr}/>')
    if shine and not rot and w > 14 and h > 10: gloss(a, x + w * .3, y + h * .2, w * .18, min(h * .1, 4))

def path(a, d, col, flat=False, extra=''):
    a.add(f'<path d="{d}" fill="{col if flat else a.g(col)}"{extra}/>')

def line(a, x1, y1, x2, y2, col, w=8, hi=True):
    """a clay rod (arm, handle …): base colour + a thin lit ridge"""
    a.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{mix(col, "#1A1430", .12)}" stroke-width="{w}" stroke-linecap="round"/>')
    if hi and w >= 5:
        a.add(f'<line x1="{x1 - w * .12}" y1="{y1 - w * .14}" x2="{x2 - w * .12}" y2="{y2 - w * .14}" stroke="{mix(col, "#FFFFFF", .3)}" stroke-width="{w * .45}" stroke-linecap="round"/>')

def stroke(a, d, col, w=3, op=1, cap='round'):
    a.add(f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round" opacity="{op}"/>')

def gloss(a, cx, cy, rx, ry):
    a.add(f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#FFFFFF" opacity=".42" transform="rotate(-25 {cx:.1f} {cy:.1f})"/>')

def text(a, x, y, s, size, col, weight=900, anchor='middle'):
    a.add(f'<text x="{x}" y="{y}" font-family="Arial Rounded MT Bold, Nunito, Arial, sans-serif" font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}">{s}</text>')

def heart(a, cx, cy, s, col=RED):
    path(a, f'M{cx},{cy + s * .9} C{cx - s * 1.4},{cy} {cx - s * .9},{cy - s * 1.1} {cx},{cy - s * .35} C{cx + s * .9},{cy - s * 1.1} {cx + s * 1.4},{cy} {cx},{cy + s * .9}Z', col)

def star(a, cx, cy, r, col=YELLOW, pts=5, inner=.48):
    p = []
    for i in range(pts * 2):
        rad = r if i % 2 == 0 else r * inner; t = -math.pi / 2 + i * math.pi / pts
        p.append(f'{cx + rad * math.cos(t):.1f},{cy + rad * math.sin(t):.1f}')
    path(a, 'M' + ' L'.join(p) + 'Z', col)

def sparkle(a, cx, cy, r, col='#FFE37A'):
    path(a, f'M{cx},{cy - r} Q{cx + r * .18},{cy - r * .18} {cx + r},{cy} Q{cx + r * .18},{cy + r * .18} {cx},{cy + r} Q{cx - r * .18},{cy + r * .18} {cx - r},{cy} Q{cx - r * .18},{cy - r * .18} {cx},{cy - r}Z', col, flat=True)

def drop(a, cx, cy, s, col='#7CC8FF'):
    path(a, f'M{cx},{cy - s} C{cx + s * .2},{cy - s * .5} {cx + s * .75},{cy} {cx + s * .7},{cy + s * .4} A{s * .7},{s * .7} 0 1 1 {cx - s * .7},{cy + s * .4} C{cx - s * .75},{cy} {cx - s * .2},{cy - s * .5} {cx},{cy - s}Z', col)

def note(a, x, y, s=1, col=PURPLE):
    ell(a, x, y, 6 * s, 4.6 * s, col, shine=False, rot=-20)
    a.add(f'<line x1="{x + 5 * s}" y1="{y - 1 * s}" x2="{x + 5 * s}" y2="{y - 20 * s}" stroke="{col}" stroke-width="{2.6 * s}" stroke-linecap="round"/>')
    stroke(a, f'M{x + 5 * s},{y - 20 * s} q{6 * s},{2 * s} {7 * s},{8 * s}', col, 2.6 * s)


# ---------- the chibi character ----------
# Local frame: feet on y = 0, head centre (0, -64), head r = 28, shoulders (±20, -36). Placed with translate + scale.
class Kid:
    def __init__(self, x=80, y=146, s=1.12, shirt=BLUE, skin=SKIN, hair=HAIR, style='short', eyes='dot', mouth='smile',
                 brows=None, arms=((-26, -12), (26, -12)), legs='stand', pants=NAVY, flip=False, cheeks=True):
        self.__dict__.update(locals()); del self.__dict__['self']
        self.back, self.mid, self.front, self.top = [], [], [], []

    def draw(self, a):
        fx = -1 if self.flip else 1
        a.add(f'<g transform="translate({self.x} {self.y}) scale({self.s * fx} {self.s})">')
        for f in self.back: f(a)
        sk = self.skin
        # legs + shoes
        if self.legs == 'stand':
            line(a, -9, -14, -9, -4, self.pants, 9); line(a, 9, -14, 9, -4, self.pants, 9)
            ell(a, -10, -2, 9, 5, INK if self.pants != INK else '#5A4A6A', shine=False); ell(a, 10, -2, 9, 5, INK if self.pants != INK else '#5A4A6A', shine=False)
        elif self.legs == 'run':
            line(a, -6, -14, -20, -6, self.pants, 9); line(a, 8, -14, 14, -2, self.pants, 9)
            ell(a, -23, -6, 8, 5, INK, shine=False, rot=-20); ell(a, 16, -2, 8, 5, INK, shine=False)
        elif self.legs == 'sit':
            line(a, -8, -12, 10, -6, self.pants, 10); line(a, 8, -12, 26, -6, self.pants, 10)
            ell(a, 14, -6, 6, 8, INK, shine=False); ell(a, 30, -6, 6, 8, INK, shine=False)
        elif self.legs == 'wobble':
            line(a, -9, -14, -11, -4, self.pants, 9); line(a, 9, -14, 11, -4, self.pants, 9)
            ell(a, -12, -2, 9, 5, INK, shine=False); ell(a, 12, -2, 9, 5, INK, shine=False)
            for sx in (-1, 1):
                stroke(a, f'M{sx * 22},-16 q{sx * 3},3 0,6 q{sx * -3},3 0,6', '#6A7BA8', 2.2)
                stroke(a, f'M{sx * 27},-15 q{sx * 3},3 0,6 q{sx * -3},3 0,6', '#6A7BA8', 2.2, .6)
        # body
        path(a, 'M-22,-12 C-24,-30 -20,-40 0,-41 C20,-40 24,-30 22,-12 C18,-6 -18,-6 -22,-12Z', self.shirt)
        gloss(a, -10, -32, 6, 3.5)
        for f in self.mid: f(a)
        # arms (shoulder → hand)
        for (sx, (hx, hy)) in zip((-17, 17), self.arms):
            line(a, sx, -33, hx, hy, self.shirt, 10)
            circ(a, hx, hy, 6.2, sk, shine=False)
        # head
        if self.style in ('bob', 'long'):
            path(a, 'M-30,-64 C-32,-46 -28,-40 -20,-40 L20,-40 C28,-40 32,-46 30,-64Z', self.hair)
        circ(a, 0, -64, 28, sk)
        self.hairdo(a)
        self.face(a)
        for f in self.front: f(a)
        a.add('</g>')
        for f in self.top: f(a)

    def hairdo(self, a):
        h = self.hair; st = self.style
        if st == 'none': return
        path(a, 'M-29,-62 C-30,-86 -14,-95 0,-95 C16,-95 31,-86 29,-62 C26,-70 20,-76 12,-74 C6,-80 -4,-80 -8,-74 C-16,-78 -24,-72 -29,-62Z', h)
        gloss(a, -12, -86, 7, 3)
        if st == 'bun': circ(a, 0, -97, 10, h)
        if st == 'spiky':
            path(a, 'M-22,-84 L-18,-100 L-8,-90 L0,-104 L8,-90 L18,-100 L22,-84Z', h)

    def face(self, a):
        e, m = self.eyes, self.mouth
        for x in (-10, 10):
            if e == 'dot' or e == 'wide' or e == 'worry':
                ry = 5.6 if e == 'wide' else 4.6
                a.add(f'<ellipse cx="{x}" cy="-62" rx="3.7" ry="{ry}" fill="{INK}"/><circle cx="{x + 1.3}" cy="-64" r="1.5" fill="#fff"/>')
            elif e == 'happy':
                stroke(a, f'M{x - 4.5},-61 Q{x},-67 {x + 4.5},-61', INK, 2.8)
            elif e == 'closed':
                stroke(a, f'M{x - 4.5},-63 Q{x},-58 {x + 4.5},-63', INK, 2.8)
            elif e == 'sparkle':
                a.add(f'<ellipse cx="{x}" cy="-62" rx="4.6" ry="5.8" fill="{INK}"/>')
                sparkle(a, x + 1.2, -63.5, 3.2, '#FFFFFF')
            elif e == 'goggle':
                pass
        if self.brows == 'worry':
            stroke(a, 'M-15,-72 L-6,-75', INK, 2.4); stroke(a, 'M15,-72 L6,-75', INK, 2.4)
        elif self.brows == 'up':
            stroke(a, 'M-14,-74 Q-10,-77 -6,-74', INK, 2.2); stroke(a, 'M14,-74 Q10,-77 6,-74', INK, 2.2)
        if self.cheeks:
            a.add(f'<ellipse cx="-17" cy="-54" rx="5" ry="3.2" fill="{BLUSH}" opacity=".55"/><ellipse cx="17" cy="-54" rx="5" ry="3.2" fill="{BLUSH}" opacity=".55"/>')
        if m == 'smile': stroke(a, 'M-6,-53 Q0,-47 6,-53', INK, 2.6)
        elif m == 'open': path(a, 'M-6.5,-54 Q0,-43 6.5,-54Z', MOUTH, flat=True); path(a, 'M-3.5,-49 Q0,-46.5 3.5,-49 Q0,-51 -3.5,-49Z', '#FF8A8A', flat=True)
        elif m == 'laugh': path(a, 'M-8.5,-55 Q0,-40 8.5,-55Z', MOUTH, flat=True); path(a, 'M-4.5,-48.5 Q0,-45 4.5,-48.5 Q0,-51 -4.5,-48.5Z', '#FF8A8A', flat=True)
        elif m == 'wavy': stroke(a, 'M-7,-51 q1.75,-2.4 3.5,0 t3.5,0 t3.5,0 t3.5,0', INK, 2.4)
        elif m == 'o': a.add(f'<ellipse cx="0" cy="-51" rx="3.2" ry="3.8" fill="{MOUTH}"/>')
        elif m == 'tongue':
            path(a, 'M-6,-54 Q0,-46 6,-54Z', MOUTH, flat=True); path(a, 'M-3,-51 Q0,-41 3,-51Z', '#FF7F8F', flat=True)
        elif m == 'flat': stroke(a, 'M-5,-52 L5,-52', INK, 2.4)


def act(*fns):
    """turn a few drawing calls into one callable for Kid.back/mid/front/top"""
    return lambda a: [f(a) for f in fns]


# ---------- the 30 pictures ----------
P = {}
def pic(name):
    def reg(fn): P[name] = fn; return fn
    return reg


@pic('job-baker')
def _(a):
    shadow(a)
    k = Kid(shirt=WHITE, arms=((-30, -30), (30, -30)), eyes='happy')
    # chef hat
    k.front.append(lambda a: (rr(a, -20, -96, 40, 12, 5, WHITE), circ(a, -13, -104, 11, WHITE), circ(a, 0, -110, 13, WHITE), circ(a, 13, -104, 11, WHITE), rr(a, -20, -96, 40, 11, 5, '#ECE6DC', shine=False)))
    # apron strap + tray of bread in front
    def tray(a):
        rr(a, -42, -34, 84, 8, 4, WOOD)
        for (x, w) in ((-26, 14), (0, 15), (26, 14)):
            ell(a, x, -42, w, 9, '#E3A24A')
            for d in (-5, 1, 7): stroke(a, f'M{x + d - 3},-46 l5,6', '#B8722E', 1.8)
    k.front.append(tray)
    k.draw(a)


@pic('job-vet')
def _(a):
    shadow(a)
    k = Kid(shirt=TEAL, arms=((-16, -18), (16, -18)), skin=SKIN2, style='bun')
    def scope(a):
        stroke(a, 'M-11,-40 C-14,-28 -6,-24 0,-26 M11,-40 C14,-30 8,-26 4,-27', '#5B6787', 3)
    k.mid.append(scope)
    def puppy(a):
        ell(a, -16, -26, 6, 11, '#B9824E', shine=False, rot=20); ell(a, 16, -26, 6, 11, '#B9824E', shine=False, rot=-20)
        circ(a, 0, -26, 14, '#E6B884')
        ell(a, 0, -21, 7, 5, '#F6DDBA', shine=False)
        a.add(f'<circle cx="-5" cy="-29" r="2.3" fill="{INK}"/><circle cx="5" cy="-29" r="2.3" fill="{INK}"/><ellipse cx="0" cy="-23" rx="2.8" ry="2" fill="{INK}"/>')
        path(a, 'M-2,-19 Q0,-14 2,-19Z', '#FF7F8F', flat=True)
        circ(a, -16, -18, 6.2, SKIN2, shine=False); circ(a, 16, -18, 6.2, SKIN2, shine=False)
    k.front.append(puppy)
    k.draw(a)
    circ(a, 128, 40, 9, RED); a.add('<path d="M128,34 v12 M122,40 h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')


@pic('job-zookeeper')
def _(a):
    shadow(a, 84)
    # giraffe peeking in from the left
    path(a, 'M14,152 C16,120 22,92 30,70 L44,74 C38,96 34,124 34,152Z', '#F4C04E')
    for (x, y, r) in ((26, 122, 4), (30, 100, 3.5), (36, 84, 3), (22, 140, 3.5)): circ(a, x, y, r, '#B9772E', shine=False)
    ell(a, 40, 58, 17, 12, '#F4C04E', rot=-15)
    ell(a, 53, 64, 9, 7, '#F2D29A', shine=False)
    line(a, 32, 48, 30, 38, '#C08A3A', 4, hi=False); line(a, 41, 46, 42, 36, '#C08A3A', 4, hi=False)
    circ(a, 30, 37, 3.4, '#8A5A2B', shine=False); circ(a, 42, 35, 3.4, '#8A5A2B', shine=False)
    a.add(f'<circle cx="42" cy="55" r="2.6" fill="{INK}"/>'); ell(a, 27, 52, 6, 3.4, '#E8B040', shine=False, rot=-30)
    k = Kid(x=96, s=1.02, shirt=KHAKI, pants='#7C6A4A', arms=((-24, -28), (30, -12)), style='none')
    def hat(a):
        ell(a, 0, -84, 36, 7, '#B89A5E', shine=False); path(a, 'M-24,-84 C-24,-106 24,-106 24,-84Z', KHAKI); rr(a, -24, -88, 48, 5, 2, '#7C6A4A', shine=False)
    k.front.append(hat)
    def bucket(a):
        path(a, 'M20,-12 L44,-12 L41,10 L23,10Z', '#7FA6C9'); stroke(a, 'M20,-12 Q32,-30 44,-12', '#5B6787', 2.4)
        ell(a, 32, -12, 12, 3, '#5D86AA', shine=False)
        ell(a, 30, -16, 6, 3, '#F79A3E', shine=False, rot=-20)
    k.front.append(bucket)
    k.draw(a)


@pic('job-flight-attendant')
def _(a):
    shadow(a, 92, rx=60)
    # drinks cart
    rr(a, 100, 84, 50, 56, 6, '#C8D0E0'); rr(a, 104, 92, 42, 20, 3, '#AEB8CC', shine=False); rr(a, 104, 116, 42, 20, 3, '#AEB8CC', shine=False)
    circ(a, 108, 146, 5, INK, shine=False); circ(a, 142, 146, 5, INK, shine=False)
    rr(a, 108, 64, 9, 20, 3, '#5CC08A'); rr(a, 120, 70, 9, 14, 3, ORANGE); rr(a, 132, 60, 9, 24, 3, '#E9EEF6')
    rr(a, 132, 56, 9, 6, 2, RED, shine=False)
    k = Kid(x=62, s=1.02, shirt=NAVY, pants=NAVY, style='bob', arms=((-24, -14), (34, -38)), hair=HAIR2)
    k.front.append(lambda a: (rr(a, -16, -98, 32, 10, 5, NAVY), rr(a, -16, -92, 32, 3, 1.5, GOLD, shine=False)))
    k.mid.append(lambda a: (path(a, 'M-10,-40 L10,-40 L0,-26Z', RED), path(a, 'M2,-30 L10,-20 L14,-28Z', RED)))
    k.draw(a)


@pic('job-comedian')
def _(a):
    shadow(a)
    k = Kid(shirt=PURPLE, eyes='happy', mouth='laugh', arms=((-30, -40), (24, -50)), style='spiky')
    k.mid.append(lambda a: (path(a, 'M0,-38 L-10,-44 L-10,-32Z', RED), path(a, 'M0,-38 L10,-44 L10,-32Z', RED), circ(a, 0, -38, 3, RED, shine=False)))
    def mic(a):
        line(a, 22, -46, 17, -36, '#C7CEDD', 5); circ(a, 25, -51, 6.5, '#3A3550')
    k.front.append(mic)
    k.draw(a)
    # "HA!" bubble
    path(a, 'M104,14 h44 a8,8 0 0 1 8,8 v20 a8,8 0 0 1 -8,8 h-28 l-10,10 l2,-10 h-8 a8,8 0 0 1 -8,-8 v-20 a8,8 0 0 1 8,-8Z', YELLOW)
    text(a, 126, 41, 'HA!', 19, '#7A3A00')
    stroke(a, 'M18,40 l-8,-6 M14,54 l-10,0 M18,68 l-8,6', ORANGE, 3)


@pic('job-scientist')
def _(a):
    shadow(a)
    k = Kid(shirt='#EEF2F8', arms=((-24, -12), (30, -84)), eyes='sparkle', mouth='open', skin=SKIN3, hair=HAIR2, style='short')
    k.mid.append(lambda a: (path(a, 'M-8,-40 L0,-28 L8,-40Z', BLUE, flat=True), stroke(a, 'M0,-28 L0,-10', '#C5CDDC', 2)))
    def goggles(a):
        rr(a, -26, -86, 52, 6, 3, '#4E5A7A', shine=False)
        circ(a, -11, -84, 8, '#9ED8FF'); circ(a, 11, -84, 8, '#9ED8FF')
    k.front.append(goggles)
    def flask(a):
        path(a, 'M26,-96 L34,-96 L34,-86 L44,-66 Q46,-60 40,-60 L20,-60 Q14,-60 16,-66 L26,-86Z', '#DDF3FF')
        path(a, 'M21,-72 L39,-72 L43,-65 Q44,-62 40,-62 L20,-62 Q16,-62 17,-65Z', '#62D98A', flat=True)
        circ(a, 30, -60, 6.2, SKIN3, shine=False)
    k.front.append(flask)
    k.draw(a)
    for (x, y, r) in ((118, 22, 5), (128, 10, 3.6), (110, 8, 3)): circ(a, x, y, r, '#8DEBAA')


@pic('job-programmer')
def _(a):
    shadow(a, rx=56)
    k = Kid(y=114, s=1.0, shirt=ORANGE, style='short', hair=HAIR2, eyes='dot', mouth='smile', legs='none', arms=((-24, -8), (24, -8)))
    k.draw(a)
    # laptop (screen faces you)
    rr(a, 26, 80, 108, 58, 9, '#4A5372'); rr(a, 32, 86, 96, 46, 5, '#1E2540', shine=False)
    text(a, 80, 122, '&lt;/&gt;', 28, '#7DF9C0')
    rr(a, 16, 136, 128, 10, 5, '#C7CEDD')
    for (y, w, c) in ((93, 30, '#FFD25A'), (99, 46, '#7CC8FF')): rr(a, 40, y, w, 3, 1.5, c, shine=False, flat=True)


@pic('act-catch')
def _(a):
    shadow(a)
    k = Kid(y=150, s=1.05, shirt=RED, eyes='wide', mouth='open', arms=((-20, -100), (20, -100)), brows='up')
    k.draw(a)
    for d in (0, 1, 2): stroke(a, f'M{100 + d * 9},{26 - d * 2} q10,-4 18,-12', '#9AA7C7', 3, .8)
    circ(a, 80, 34, 15, WHITE)
    stroke(a, 'M69,26 Q75,34 69,43 M91,26 Q85,34 91,43', RED, 2.2)


@pic('act-help')
def _(a):
    shadow(a, rx=60)
    sitting = Kid(x=114, y=148, s=.86, shirt=YELLOW, legs='sit', eyes='dot', mouth='o', arms=((-30, -50), (22, -14)), style='bob', hair='#7A4A2B', flip=True)
    sitting.draw(a)
    helper = Kid(x=52, y=146, s=1.0, shirt=GREEN, arms=((-22, -14), (34, -40)), eyes='happy', mouth='smile', skin=SKIN2)
    helper.draw(a)
    heart(a, 84, 30, 9)


@pic('act-practice')
def _(a):
    shadow(a)
    k = Kid(shirt=BLUE, eyes='closed', mouth='none', arms=((4, -40), (10, -26)), style='bob', hair=HAIR2)
    def recorder(a):
        line(a, 0, -52, 14, -14, '#F3E6C8', 7); circ(a, 14, -13, 4.5, '#E2CFA3', shine=False)
        for t in (.35, .55, .75): a.add(f'<circle cx="{14 * t:.1f}" cy="{-52 + 38 * t:.1f}" r="1.3" fill="#8C7A55"/>')
    k.front.append(recorder)
    k.draw(a)
    note(a, 124, 54, 1.1, PURPLE); note(a, 138, 30, .85, PINK)
    # repeat arrows (again and again)
    stroke(a, 'M18,58 A22,22 0 0 1 56,34', GREEN, 6); path(a, 'M52,24 L64,36 L48,40Z', GREEN, flat=True)
    stroke(a, 'M54,70 A22,22 0 0 1 16,72', GREEN, 6, .55)


@pic('act-visit')
def _(a):
    shadow(a, rx=62)
    # house front with an open door
    path(a, 'M100,40 L156,40 L156,148 L100,148Z', '#F2D6B3'); path(a, 'M94,44 L128,18 L162,44Z', RED)
    rr(a, 110, 72, 36, 76, 4, '#8A5A3B'); path(a, 'M110,72 L124,78 L124,150 L110,148Z', '#B97A4E')
    circ(a, 120, 112, 2.6, GOLD, shine=False)
    rr(a, 104, 146, 48, 5, 2, '#5CC08A', shine=False)
    k = Kid(x=56, s=1.0, shirt=PINK, style='bun', hair='#7A4A2B', arms=((22, -36), (40, -36)), eyes='happy')
    def gift(a):
        rr(a, 18, -54, 30, 26, 4, RED); rr(a, 30, -54, 6, 26, 2, YELLOW, shine=False); rr(a, 18, -45, 30, 6, 2, YELLOW, shine=False)
        ell(a, 28, -57, 6, 4, YELLOW, shine=False, rot=-25); ell(a, 38, -57, 6, 4, YELLOW, shine=False, rot=25)
    k.front.append(gift)
    k.draw(a)


@pic('act-join')
def _(a):
    shadow(a, rx=66)
    Kid(x=112, y=140, s=.78, shirt=YELLOW, arms=((-26, -12), (26, -86)), eyes='happy', mouth='open', style='bun', hair='#7A4A2B').draw(a)
    Kid(x=144, y=146, s=.78, shirt=PURPLE, arms=((-26, -84), (24, -12)), eyes='happy', mouth='smile', skin=SKIN3, hair=HAIR2).draw(a)
    k = Kid(x=52, y=148, s=.92, shirt=GREEN, legs='run', arms=((-30, -24), (36, -50)), eyes='dot', mouth='open', skin=SKIN2)
    k.draw(a)
    for (y, w) in ((86, 18), (100, 24), (114, 16)): stroke(a, f'M{4},{y} h{w}', '#9AA7C7', 3, .8)
    circ(a, 94, 30, 10, '#5CC08A'); a.add('<path d="M94,24 v12 M88,30 h12" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>')


@pic('act-want')
def _(a):
    shadow(a, rx=62)
    # cake on a stand
    rr(a, 96, 128, 54, 6, 3, '#E5EAF3'); line(a, 123, 134, 123, 146, '#C7CEDD', 6); ell(a, 123, 147, 14, 3, '#C7CEDD', shine=False)
    rr(a, 102, 96, 42, 32, 8, CREAM); rr(a, 102, 108, 42, 7, 3, '#FF8FA3', shine=False)
    path(a, 'M100,98 Q104,88 112,94 Q118,86 124,94 Q130,86 136,94 Q142,88 146,98Z', WHITE)
    circ(a, 123, 84, 7.5, RED); path(a, 'M119,78 L123,74 L127,78Z', GREEN, flat=True)
    k = Kid(x=54, s=1.0, shirt=BLUE, eyes='sparkle', mouth='open', arms=((-6, -48), (38, -44)), style='bob', hair=HAIR)
    k.draw(a)
    heart(a, 90, 34, 6, PINK); heart(a, 104, 20, 4.5, PINK); sparkle(a, 76, 18, 6)


@pic('act-make')
def _(a):
    shadow(a, rx=62)
    # cardboard robot
    rr(a, 100, 92, 46, 52, 6, '#D8A76A'); rr(a, 106, 56, 34, 32, 6, '#D8A76A')
    line(a, 123, 56, 123, 44, '#8E9AB5', 3, hi=False); circ(a, 123, 42, 4, RED, shine=False)
    circ(a, 115, 70, 5, WHITE, shine=False); circ(a, 131, 70, 5, WHITE, shine=False)
    a.add(f'<circle cx="115" cy="70" r="2.4" fill="{INK}"/><circle cx="131" cy="70" r="2.4" fill="{INK}"/>')
    rr(a, 114, 79, 18, 3, 1.5, '#8A5A3B', shine=False, flat=True)
    rr(a, 108, 104, 30, 8, 2, '#C9CFDA', shine=False)
    rr(a, 112, 118, 8, 8, 2, BLUE, shine=False); rr(a, 126, 118, 8, 8, 2, YELLOW, shine=False)
    k = Kid(x=54, s=1.0, shirt=ORANGE, eyes='dot', mouth='smile', arms=((-22, -14), (40, -44)), brows='up', skin=SKIN3, hair=HAIR2)
    def crayon(a):
        line(a, 36, -42, 50, -54, BLUE, 6); path(a, 'M48,-58 L56,-62 L52,-52Z', '#2F5FB0', flat=True)
    k.front.append(crayon)
    k.draw(a)
    sparkle(a, 152, 52, 6)


@pic('feel-hungry')
def _(a):
    shadow(a)
    k = Kid(shirt=YELLOW, eyes='dot', mouth='wavy', brows='worry', arms=((-8, -22), (8, -22)))
    k.draw(a)
    for (x, y) in ((40, 120), (122, 118)): stroke(a, f'M{x},{y} q4,-5 8,0 t8,0', ORANGE, 3)
    # thought bubble with a rice ball
    circ(a, 116, 52, 3, '#DCEBFF', shine=False); circ(a, 124, 42, 5, '#DCEBFF', shine=False)
    ell(a, 134, 24, 25, 21, '#DCEBFF', shine=False)
    path(a, 'M134,8 C140,8 152,26 150,32 Q134,37 118,32 C116,26 128,8 134,8Z', WHITE)
    rr(a, 125, 24, 18, 11, 2, '#2F3B2F', shine=False, flat=True)


@pic('feel-thirsty')
def _(a):
    shadow(a, rx=56)
    k = Kid(x=66, shirt=ORANGE, eyes='closed', mouth='tongue', brows='worry', arms=((-24, -12), (42, -46)))
    k.draw(a)
    drop(a, 30, 50, 5, '#7CC8FF'); drop(a, 104, 34, 4, '#7CC8FF')
    # glass of water
    path(a, 'M120,62 L148,62 L144,108 L124,108Z', '#E4F4FF'); path(a, 'M122,78 L146,78 L144,106 L124,106Z', '#6CC0F5', flat=True)
    gloss(a, 127, 86, 2.5, 10)
    drop(a, 134, 50, 5, '#6CC0F5')


@pic('feel-busy')
def _(a):
    shadow(a)
    k = Kid(shirt=BLUE, eyes='wide', mouth='o', brows='worry', arms=((-28, -96), (28, -96)))
    k.draw(a)
    # book, phone, clock flying in an arc
    rr(a, 22, 22, 26, 20, 3, RED, rot=-20); rr(a, 26, 25, 3, 16, 1, '#FFFFFF', shine=False, rot=-20)
    rr(a, 72, 6, 16, 26, 4, '#3A3550'); rr(a, 75, 10, 10, 17, 2, '#7CC8FF', shine=False)
    circ(a, 132, 30, 14, WHITE); a.add(f'<path d="M132,22 V30 L138,34" stroke="{INK}" stroke-width="2.6" stroke-linecap="round" fill="none"/>')
    stroke(a, 'M44,14 Q80,-8 118,14', '#9AA7C7', 2.4, .6)
    drop(a, 112, 70, 4.5, '#7CC8FF')


@pic('feel-fine')
def _(a):
    shadow(a)
    k = Kid(shirt=GREEN, eyes='happy', mouth='smile', arms=((-24, -12), (32, -48)), skin=SKIN2, style='bob', hair=HAIR2)
    def thumb(a):
        rr(a, 24, -56, 17, 14, 6, SKIN2, shine=False)
        rr(a, 25, -72, 8, 20, 4, SKIN2, shine=False)
        for y in (-52, -47): stroke(a, f'M34,{y} h6', SKIN3, 1.6)
    k.front.append(thumb)
    k.draw(a)
    sparkle(a, 132, 34, 7); sparkle(a, 26, 52, 5)


@pic('feel-nervous')
def _(a):
    shadow(a)
    k = Kid(shirt=PURPLE, eyes='dot', mouth='wavy', brows='worry', legs='wobble', arms=((-16, -28), (16, -28)), style='bun', hair='#7A4A2B')
    def paper(a):
        rr(a, -20, -46, 40, 30, 3, WHITE, rot=-4)
        for y in (-38, -31, -24): rr(a, -14, y, 26, 2.4, 1, '#B9C2D6', shine=False, flat=True)
        circ(a, -16, -28, 6.2, SKIN, shine=False); circ(a, 16, -28, 6.2, SKIN, shine=False)
    k.front.append(paper)
    k.draw(a)
    drop(a, 112, 50, 5.5, '#7CC8FF'); drop(a, 122, 64, 3.6, '#7CC8FF')


@pic('obj-cream-puff')
def _(a):
    shadow(a, cy=138, rx=52)
    ell(a, 80, 124, 54, 12, '#E9EEF6')
    path(a, 'M36,108 C34,128 126,128 124,108 Q80,98 36,108Z', '#D9933E')
    path(a, 'M34,104 C40,90 120,90 126,104 C126,112 34,112 34,104Z', '#FFF8EC')
    for (x, y, r) in ((54, 70, 22), (80, 62, 26), (106, 70, 22), (66, 52, 16), (94, 52, 16)): circ(a, x, y, r, '#E8A24E')
    path(a, 'M34,96 C40,104 120,104 126,96 C120,88 40,88 34,96Z', '#FFF8EC', flat=True)
    for (x, y) in ((60, 46), (78, 40), (98, 46), (88, 56), (68, 58), (110, 60), (50, 62)): a.add(f'<circle cx="{x}" cy="{y}" r="2.2" fill="#FFFFFF" opacity=".95"/>')


@pic('obj-grilled-eel')
def _(a):
    shadow(a, cy=142, rx=62)
    rr(a, 20, 74, 120, 64, 10, '#2A2232')  # box
    rr(a, 20, 74, 120, 12, 6, '#C8312E', shine=False)
    rr(a, 28, 62, 104, 30, 8, '#FFFDF6', shine=False)  # rice
    for (x, w) in ((32, 30), (64, 30), (96, 32)):
        rr(a, x, 50, w, 28, 8, '#A9581F')
        for d in (7, 15, 23): stroke(a, f'M{x + d},{54} l-4,20', '#6B3210', 2.2, .8)
    gloss(a, 50, 56, 10, 3); gloss(a, 82, 56, 10, 3); gloss(a, 114, 56, 10, 3)
    line(a, 30, 40, 148, 30, '#C8312E', 5); line(a, 30, 46, 148, 40, '#C8312E', 5)


@pic('obj-beef-bowl')
def _(a):
    shadow(a, cy=142, rx=56)
    path(a, 'M20,82 C24,126 54,140 80,140 C106,140 136,126 140,82Z', '#F07A3A')
    rr(a, 56, 136, 48, 8, 4, '#C55A24', shine=False)
    path(a, 'M24,92 C40,98 120,98 136,92 L138,86 L22,86Z', '#2B2B33', flat=True)
    ell(a, 80, 82, 60, 14, '#FFFDF6', shine=False)
    for (x, y) in ((50, 72), (66, 66), (84, 70), (100, 64), (60, 80), (90, 80), (110, 76)):
        path(a, f'M{x - 12},{y} q6,-8 12,-2 t12,-2 l-2,8 q-6,6 -12,2 t-10,2Z', '#9A5A34')
    stroke(a, 'M58,70 q8,-6 16,0 M92,70 q8,-6 16,0', '#F4ECD6', 3)
    for (x, y) in ((118, 66), (124, 62), (122, 70)): ell(a, x, y, 7, 3.6, '#F06A8A', shine=False, rot=-30)


@pic('obj-soba')
def _(a):
    shadow(a, cy=142, rx=62)
    rr(a, 10, 66, 104, 72, 12, '#E8CFA0')  # bamboo tray
    for x in range(20, 112, 9): rr(a, x, 70, 2, 64, 1, '#C9A86E', shine=False, flat=True)
    for i in range(9):
        stroke(a, f'M{26 + i * 7},{92 + (i % 3) * 3} q10,-22 22,0 t20,4', '#8E7B6A', 4)
    ell(a, 60, 86, 34, 14, '#8E7B6A', shine=False)
    for i in range(7): stroke(a, f'M{30 + i * 9},{84 + (i % 2) * 6} q8,-10 16,0 t14,2', '#A8957F', 3.2)
    for (x, r) in ((46, -10), (60, 12), (72, -6)): rr(a, x, 70, 10, 3, 1, '#2F3B2F', shine=False, rot=r)
    # dipping cup
    path(a, 'M116,92 L152,92 L148,132 L120,132Z', '#F4F6FA'); rr(a, 118, 104, 32, 5, 2, '#4E8EF0', shine=False)
    ell(a, 134, 92, 18, 5, '#5A3A22', shine=False)
    line(a, 92, 40, 156, 70, '#C08A4A', 4, hi=False); line(a, 96, 34, 158, 62, '#C08A4A', 4, hi=False)


@pic('obj-uniform')
def _(a):
    shadow(a, cy=148, rx=42)
    stroke(a, 'M80,22 q0,-10 8,-10 q8,0 8,8 q0,6 -8,10', '#8E9AB5', 4)
    path(a, 'M80,30 L24,58 L132,58Z', '#C9A86E', flat=True); stroke(a, 'M80,30 L28,56 L132,56Z', '#B08A50', 4)
    path(a, 'M40,58 L120,58 L132,72 L128,144 L32,144 L28,72Z', NAVY)  # blazer
    path(a, 'M64,58 L96,58 L80,104Z', WHITE)  # shirt
    path(a, 'M76,62 L84,62 L86,96 L80,104 L74,96Z', RED)  # tie
    path(a, 'M64,58 L80,104 L70,108 L56,66Z', '#2A3A78', flat=True); path(a, 'M96,58 L80,104 L90,108 L104,66Z', '#2A3A78', flat=True)
    circ(a, 108, 88, 6, GOLD)
    for y in (114, 128): circ(a, 74, y, 3, GOLD, shine=False)
    line(a, 30, 72, 16, 130, NAVY, 12); line(a, 130, 72, 144, 130, NAVY, 12)


def calendar(a, ticks, badge, badge_col):
    shadow(a, cy=140, rx=64)
    rr(a, 14, 40, 132, 96, 14, '#D7DCE8', shine=False)  # thickness
    rr(a, 14, 34, 132, 96, 14, WHITE)
    path(a, 'M14,48 a14,14 0 0 1 14,-14 h104 a14,14 0 0 1 14,14 v12 h-132Z', RED)
    for x in (44, 116): rr(a, x - 4, 24, 8, 20, 4, '#8E9AB5')
    for i in range(7):
        x = 27 + i * 17.7; y = 92
        if i < ticks:
            circ(a, x, y, 7.6, '#3DB57A', shine=False)
            a.add(f'<path d="M{x - 3.6},{y} l2.6,2.8 l4.8,-5.4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')
        else:
            a.add(f'<circle cx="{x}" cy="{y}" r="6.6" fill="#EEF1F7" stroke="#C5CCDA" stroke-width="2"/>')
    circ(a, 134, 30, 18, badge_col)
    text(a, 134, 38, badge, 22, '#FFFFFF')


@pic('idea-always')
def _(a): calendar(a, 7, '7', '#3DB57A')
@pic('idea-usually')
def _(a): calendar(a, 5, '5', TEAL)
@pic('idea-sometimes')
def _(a): calendar(a, 2, '2', ORANGE)
@pic('idea-never')
def _(a): calendar(a, 0, '0', RED)


@pic('idea-future')
def _(a):
    shadow(a, cx=60, rx=44)
    # sunrise on a hill, a little rocket, stars
    path(a, 'M92,96 A34,34 0 0 1 160,96Z', '#FFC14D')
    for t in (-150, -120, -90, -60, -30):
        r = math.radians(t); a.add(f'<line x1="{126 + 42 * math.cos(r):.1f}" y1="{96 + 42 * math.sin(r):.1f}" x2="{126 + 52 * math.cos(r):.1f}" y2="{96 + 52 * math.sin(r):.1f}" stroke="#FFC14D" stroke-width="4" stroke-linecap="round"/>')
    path(a, 'M86,100 Q122,84 160,98 L160,112 L86,112Z', '#7FD3A0')
    star(a, 104, 30, 7); star(a, 146, 22, 5)
    k = Kid(x=52, s=.98, shirt=TEAL, eyes='dot', mouth='smile', arms=((14, -66), (30, -74)), skin=SKIN2, style='short')
    def scope(a):
        path(a, 'M10,-62 L52,-92 L58,-82 L16,-54Z', '#4E8EF0'); ell(a, 55, -88, 6, 8, '#2F5FB0', shine=False, rot=-35)
        rr(a, 26, -78, 10, 14, 2, GOLD, shine=False, rot=-35)
    k.front.append(scope)
    k.draw(a)


@pic('idea-popular')
def _(a):
    shadow(a, rx=70)
    Kid(x=30, y=144, s=.72, shirt=YELLOW, eyes='happy', mouth='open', arms=((-24, -12), (26, -86)), style='bun', hair='#7A4A2B').draw(a)
    Kid(x=130, y=144, s=.72, shirt=GREEN, eyes='happy', mouth='open', arms=((-26, -86), (24, -12)), skin=SKIN3, hair=HAIR2).draw(a)
    Kid(x=80, y=150, s=1.0, shirt=RED, eyes='happy', mouth='laugh', arms=((-30, -58), (30, -58)), skin=SKIN2, style='bob', hair=HAIR2).draw(a)
    heart(a, 50, 34, 7, PINK); heart(a, 112, 30, 8, RED); heart(a, 80, 14, 6, PINK); sparkle(a, 140, 54, 6); sparkle(a, 18, 60, 5)



# ======================= Batch 2 (2026-11) =======================
# Only NEW helpers and pictures below: nothing above this line changes, so Batch 1 files stay byte-identical.

def glasses(a, col=INK):
    for x in (-10, 10): a.add(f'<circle cx="{x}" cy="-62" r="8" fill="#FFFFFF" fill-opacity=".25" stroke="{col}" stroke-width="2.6"/>')
    stroke(a, 'M-2,-62 L2,-62', col, 2.4)

def lids(a, skin=SKIN):
    """half-closed (bored) eyes: skin-coloured lids over the top of dot eyes"""
    for x in (-10, 10):
        a.add(f'<rect x="{x - 5}" y="-69" width="10" height="7" fill="{skin}"/>')
        stroke(a, f'M{x - 5},-62 L{x + 5},-62', INK, 2.4)

def brows_set(a):
    stroke(a, 'M-15,-75 L-5,-71', INK, 2.6); stroke(a, 'M15,-75 L5,-71', INK, 2.6)

def cap(a, col=BLUE):
    path(a, 'M-28,-74 C-28,-100 28,-100 28,-74Z', col); ell(a, 22, -74, 18, 5, mix(col, '#1A1430', .2), shine=False)

def backpack(a, col=RED):
    rr(a, -30, -40, 20, 30, 7, col)

def clip(a, cid, shape):
    a.defs[cid] = f'<clipPath id="{cid}">{shape}</clipPath>'


@pic('job-singer')
def _(a):
    a.add('<path d="M58,0 L102,0 L136,150 L24,150Z" fill="#FFF3B0" opacity=".55"/>')  # spotlight
    rr(a, 14, 134, 132, 16, 8, '#C8574A')  # stage
    k = Kid(y=136, s=1.04, shirt=PINK, eyes='closed', mouth='open', arms=((-34, -44), (10, -46)), style='bob', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (line(a, 10, -44, 14, -36, '#C7CEDD', 5), circ(a, 13, -50, 6.5, '#3A3550')))
    k.draw(a)
    note(a, 122, 60, 1.1, PURPLE); note(a, 136, 34, .85, BLUE); note(a, 24, 46, .9, PINK)


@pic('job-writer')
def _(a):
    shadow(a, rx=62)
    k = Kid(y=116, s=1.0, shirt=TEAL, legs='none', style='bun', hair='#7A4A2B', eyes='dot', mouth='smile', arms=((-22, -6), (20, -2)))
    k.draw(a)
    rr(a, 10, 110, 140, 36, 8, WOOD)  # desk
    path(a, 'M40,96 Q60,90 80,98 Q100,90 120,96 L120,118 Q100,112 80,120 Q60,112 40,118Z', WHITE)  # open book
    stroke(a, 'M80,98 L80,120', '#D5DAE6', 2)
    for y in (102, 107, 112): stroke(a, f'M48,{y} q14,-3 26,0 M86,{y} q14,-3 26,0', '#AAB4C8', 1.8)
    line(a, 100, 112, 112, 90, BLUE, 5); path(a, 'M98,116 L100,110 L103,113Z', INK, flat=True)
    circ(a, 102, 112, 6, SKIN, shine=False)
    for i in range(3): rr(a, 126 + i, 92 - i * 5, 22, 18, 2, '#F4F1EA', shine=False)


@pic('job-researcher')
def _(a):
    shadow(a, rx=62)
    path(a, 'M6,150 Q80,128 154,150Z', '#7FD3A0')
    # a big leaf on a stem
    stroke(a, 'M128,150 Q126,120 122,96', '#3E9A62', 4)
    path(a, 'M122,96 C100,90 96,64 120,52 C142,62 144,88 122,96Z', '#5CC08A')
    stroke(a, 'M122,94 L120,58', '#3E9A62', 2)
    k = Kid(x=64, s=1.0, shirt='#6FA06A', pants='#5A4A3A', eyes='wide', mouth='o', arms=((-30, -24), (42, -54)), skin=SKIN3, hair=HAIR2)
    def tools(a):
        rr(a, -40, -34, 16, 20, 2, YELLOW, shine=False)  # notebook
        line(a, 42, -54, 50, -62, '#6A5A4A', 5)
        a.add(f'<circle cx="58" cy="-72" r="13" fill="#CFEFFF" fill-opacity=".7" stroke="#4E5A7A" stroke-width="4"/>')
        gloss(a, 53, -77, 4, 2.4)
    k.front.append(tools)
    k.draw(a)


@pic('job-artist')
def _(a):
    shadow(a, rx=62)
    # easel + canvas
    line(a, 112, 70, 98, 148, WOOD, 5, hi=False); line(a, 128, 70, 142, 148, WOOD, 5, hi=False); line(a, 120, 80, 120, 146, '#B8844E', 4, hi=False)
    rr(a, 92, 42, 56, 56, 4, WHITE)
    circ(a, 108, 58, 8, YELLOW, shine=False); path(a, 'M94,96 Q110,70 128,84 Q138,76 146,90 L146,96Z', GREEN, flat=True)
    k = Kid(x=56, s=1.0, shirt=BLUE, eyes='happy', mouth='smile', arms=((-26, -26), (40, -50)), style='short', hair=HAIR)
    k.front.append(lambda a: (ell(a, -2, -90, 26, 9, RED), circ(a, 2, -99, 3.2, '#B83A36', shine=False)))  # beret
    def palette(a):
        path(a, 'M-46,-34 C-46,-46 -20,-46 -18,-34 C-18,-26 -26,-24 -30,-28 C-34,-22 -46,-24 -46,-34Z', '#E8C48E')
        for (x, y, c) in ((-40, -38, RED), (-33, -41, YELLOW), (-26, -38, BLUE), (-38, -31, GREEN)): circ(a, x, y, 2.6, c, shine=False)
        line(a, 40, -50, 52, -62, '#8A5A3B', 3.6, hi=False); circ(a, 53, -63, 3, RED, shine=False)
    k.front.append(palette)
    k.draw(a)


@pic('job-baseball-player')
def _(a):
    shadow(a)
    k = Kid(x=74, shirt=WHITE, pants='#E6E9F0', eyes='dot', mouth='smile', arms=((14, -42), (22, -44)), brows='up')
    k.back.append(lambda a: line(a, 18, -42, 50, -100, WOOD, 8))  # bat over the shoulder
    k.front.append(lambda a: cap(a, NAVY))
    k.mid.append(lambda a: (stroke(a, 'M0,-38 L0,-12', '#C5CDDC', 2), text(a, -11, -18, '7', 11, NAVY)))
    k.draw(a)
    circ(a, 136, 48, 9, WHITE); stroke(a, 'M130,43 Q134,48 130,53 M142,43 Q138,48 142,53', RED, 1.6)
    for d in (0, 1, 2): stroke(a, f'M{146 + d * 4},{40 + d * 6} h8', '#9AA7C7', 2.6, .8)


@pic('act-come')
def _(a):
    shadow(a, cx=96, rx=52)
    # big arrow on the ground pointing TO the child
    path(a, 'M8,124 L60,124 L60,112 L84,132 L60,152 L60,140 L8,140Z', GREEN)
    k = Kid(x=110, s=1.02, shirt=ORANGE, eyes='happy', mouth='open', arms=((-30, -62), (24, -12)), skin=SKIN2, style='bob', hair='#7A4A2B')
    k.draw(a)
    for (r, op) in ((12, .9), (19, .55)): stroke(a, f'M{78 - r * .5},{70 - r} a{r},{r} 0 0 0 0,{r * 2}', '#9AA7C7', 3, op)


@pic('act-go')
def _(a):
    shadow(a, cx=60, rx=50)
    path(a, 'M0,150 Q80,138 160,128 L160,150Z', '#E6DCC8')  # road
    # school
    rr(a, 112, 70, 44, 60, 4, '#F2D6B3'); path(a, 'M106,72 L134,50 L162,72Z', RED); circ(a, 134, 86, 7, WHITE, shine=False)
    a.add(f'<path d="M134,82 V86 L137,88" stroke="{INK}" stroke-width="1.8" fill="none" stroke-linecap="round"/>')
    rr(a, 128, 108, 12, 22, 2, '#8A5A3B', shine=False)
    # arrow sign
    line(a, 92, 146, 92, 70, '#8E9AB5', 4, hi=False); path(a, 'M74,52 L100,52 L100,44 L114,60 L100,76 L100,68 L74,68Z', YELLOW)
    k = Kid(x=48, s=.98, shirt=BLUE, legs='run', eyes='dot', mouth='smile', arms=((-26, -16), (28, -22)), flip=True)
    k.back.append(lambda a: backpack(a, RED))
    k.draw(a)


@pic('act-get')
def _(a):
    shadow(a, rx=62)
    # red Japanese postbox
    rr(a, 102, 52, 44, 74, 14, '#E2463F'); rr(a, 110, 72, 28, 5, 2, '#5A1E1E', shine=False, flat=True)
    rr(a, 116, 126, 16, 22, 3, '#B8302B', shine=False); rr(a, 112, 90, 24, 14, 2, WHITE, shine=False)
    k = Kid(x=58, s=1.0, shirt=GREEN, eyes='sparkle', mouth='open', arms=((-24, -14), (40, -60)), skin=SKIN3, hair=HAIR2)
    def letter(a):
        rr(a, 36, -80, 30, 22, 3, WHITE, rot=-12); stroke(a, 'M37,-78 L51,-66 L65,-82', '#C5CDDC', 1.6)
        heart(a, 51, -70, 4, RED)
    k.front.append(letter)
    k.draw(a)
    sparkle(a, 34, 30, 6); sparkle(a, 98, 26, 5)


@pic('act-have')
def _(a):
    shadow(a)
    k = Kid(shirt=PURPLE, eyes='happy', mouth='open', arms=((-18, -26), (18, -26)), style='bun', hair=HAIR)
    def ball(a):
        circ(a, 0, -26, 17, '#4E8EF0')
        path(a, 'M-17,-26 A17,17 0 0 1 0,-43 L0,-26Z', YELLOW, flat=True); path(a, 'M17,-26 A17,17 0 0 1 0,-9 L0,-26Z', RED, flat=True)
        gloss(a, -6, -34, 5, 3)
        circ(a, -18, -26, 6.2, SKIN, shine=False); circ(a, 18, -26, 6.2, SKIN, shine=False)
    k.front.append(ball)
    k.draw(a)
    sparkle(a, 128, 52, 7); sparkle(a, 32, 60, 5); heart(a, 120, 28, 6, PINK)


@pic('act-buy')
def _(a):
    shadow(a, rx=66)
    Kid(x=124, y=120, s=.82, shirt=WHITE, legs='none', eyes='happy', mouth='smile', arms=((-34, -22), (22, -8)), hair=HAIR2, skin=SKIN2).draw(a)
    rr(a, 92, 108, 66, 40, 6, WOOD)  # counter
    path(a, 'M86,70 L104,70 L102,98 L88,98Z', '#D8A76A'); stroke(a, 'M90,72 Q95,62 100,72', '#8A5A3B', 2)  # paper bag
    k = Kid(x=50, s=1.0, shirt=YELLOW, eyes='dot', mouth='smile', arms=((-24, -14), (38, -46)), style='bob', hair='#7A4A2B')
    k.front.append(lambda a: (circ(a, 44, -54, 9, GOLD), text(a, 44, -50, '¥', 11, '#7A4A00')))
    k.draw(a)


@pic('act-save')
def _(a):
    # water
    path(a, 'M60,112 Q76,104 92,112 T124,112 T156,112 L156,152 L60,152Z', '#6CC0F5')
    stroke(a, 'M64,124 q8,-5 16,0 t16,0 M104,132 q8,-5 16,0 t16,0', '#FFFFFF', 2.4, .7)
    # kitten in a life ring
    a.add('<circle cx="112" cy="112" r="20" fill="none" stroke="#F0605D" stroke-width="10"/>')
    for t in (45, 135, 225, 315):
        r = math.radians(t); a.add(f'<line x1="{112 + 15 * math.cos(r):.1f}" y1="{112 + 15 * math.sin(r):.1f}" x2="{112 + 25 * math.cos(r):.1f}" y2="{112 + 25 * math.sin(r):.1f}" stroke="#FFFFFF" stroke-width="6"/>')
    path(a, 'M100,96 L104,84 L110,94Z', '#F2A65A'); path(a, 'M124,96 L120,84 L114,94Z', '#F2A65A')
    circ(a, 112, 100, 12, '#F2A65A')
    a.add(f'<circle cx="108" cy="99" r="1.8" fill="{INK}"/><circle cx="116" cy="99" r="1.8" fill="{INK}"/>'); path(a, 'M110,103 L114,103 L112,105Z', '#FF7F8F', flat=True)
    # rope to the child on the bank
    stroke(a, 'M58,82 Q80,96 94,104', '#C9A86E', 3)
    path(a, 'M0,150 L0,112 Q30,104 58,112 L62,150Z', '#9ED39A')
    shadow(a, cx=32, cy=114, rx=26, ry=4)
    Kid(x=32, y=114, s=.78, shirt=RED, eyes='wide', mouth='open', brows='up', arms=((26, -40), (32, -34)), style='short').draw(a)


@pic('act-work')
def _(a):
    shadow(a)
    k = Kid(shirt=ORANGE, pants='#4E5A7A', eyes='dot', mouth='smile', brows='up', arms=((-24, -30), (24, -30)), skin=SKIN2, hair=HAIR2, style='none')
    k.mid.append(lambda a: (rr(a, -20, -30, 40, 4, 2, '#FFE37A', shine=False, flat=True), rr(a, -20, -20, 40, 4, 2, '#FFE37A', shine=False, flat=True)))
    def hardhat(a):
        ell(a, 0, -80, 34, 6, '#E8B422', shine=False); path(a, 'M-26,-80 C-26,-106 26,-106 26,-80Z', YELLOW); rr(a, -3, -102, 6, 22, 3, '#F2C94C', shine=False)
    k.front.append(hardhat)
    def box(a):
        rr(a, -28, -44, 56, 34, 4, '#D8A76A'); rr(a, -28, -44, 56, 8, 3, '#C08A4A', shine=False); stroke(a, 'M0,-44 L0,-10', '#B07A40', 2)
        circ(a, -28, -30, 6.2, SKIN2, shine=False); circ(a, 28, -30, 6.2, SKIN2, shine=False)
    k.front.append(box)
    k.draw(a)
    drop(a, 118, 52, 5, '#7CC8FF')


@pic('act-live')
def _(a):
    shadow(a, rx=60)
    path(a, 'M28,70 L132,70 L132,148 L28,148Z', '#F2D6B3')  # walls
    rr(a, 108, 24, 14, 34, 2, '#B97A4E')  # chimney
    for (x, y, r) in ((118, 16, 6), (126, 6, 7.5), (138, -2, 9)): circ(a, x, y, r, '#E9EEF6', shine=False)
    path(a, 'M18,74 L80,28 L142,74Z', RED)
    rr(a, 92, 106, 26, 42, 3, '#8A5A3B')
    # window with the child inside, waving
    rr(a, 38, 82, 48, 46, 4, '#BFE6FF', flat=True)
    clip(a, 'win', '<rect x="38" y="82" width="48" height="46" rx="4"/>')
    a.add('<g clip-path="url(#win)">')
    Kid(x=62, y=156, s=.72, shirt=GREEN, eyes='happy', mouth='open', arms=((-30, -84), (22, -10)), skin=SKIN3, hair=HAIR2).draw(a)
    a.add('</g>')
    a.add('<rect x="38" y="82" width="48" height="46" rx="4" fill="none" stroke="#FFFFFF" stroke-width="5"/><line x1="38" y1="105" x2="86" y2="105" stroke="#FFFFFF" stroke-width="3" opacity=".7"/>')
    heart(a, 104, 92, 5, PINK)


@pic('feel-bored')
def _(a):
    shadow(a, rx=62)
    k = Kid(y=118, s=1.02, shirt=GRAY, legs='none', eyes='dot', mouth='flat', arms=((-14, -46), (24, -6)), hair=HAIR)
    k.front.append(lambda a: lids(a, SKIN))
    k.draw(a)
    rr(a, 10, 112, 140, 34, 8, WOOD)
    # "…" bubble and a slow clock
    path(a, 'M114,22 h30 a8,8 0 0 1 8,8 v12 a8,8 0 0 1 -8,8 h-18 l-8,8 l1,-8 h-5 a8,8 0 0 1 -8,-8 v-12 a8,8 0 0 1 8,-8Z', WHITE)
    for x in (120, 129, 138): circ(a, x, 37, 2.6, '#8E9AB5', shine=False)
    circ(a, 26, 32, 14, WHITE); a.add(f'<path d="M26,24 V32 L20,36" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>')


@pic('feel-excited')
def _(a):
    shadow(a, cy=150, rx=34)
    k = Kid(y=136, s=1.06, shirt=RED, legs='run', eyes='sparkle', mouth='laugh', arms=((-28, -96), (28, -96)), style='bob', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (circ(a, -28, -96, 8, SKIN2, shine=False), circ(a, 28, -96, 8, SKIN2, shine=False)))
    k.draw(a)
    for (x, y, c, r) in ((22, 40, YELLOW, 20), (138, 34, BLUE, -25), (30, 92, GREEN, 35), (132, 96, PINK, -15), (52, 18, PURPLE, 10), (110, 14, ORANGE, -30)):
        rr(a, x, y, 9, 5, 1.5, c, shine=False, rot=r)
    star(a, 14, 64, 7); star(a, 146, 66, 6)


@pic('idea-memory')
def _(a):
    shadow(a)
    k = Kid(shirt=TEAL, eyes='happy', mouth='smile', arms=((-30, -30), (30, -30)), style='bob', hair='#7A4A2B')
    def album(a):
        path(a, 'M-40,-48 Q-20,-52 0,-46 Q20,-52 40,-48 L40,-12 Q20,-16 0,-10 Q-20,-16 -40,-12Z', '#F59BC0')
        path(a, 'M-36,-45 Q-18,-48 -2,-43 L-2,-15 Q-18,-19 -36,-16Z', WHITE, flat=True); path(a, 'M36,-45 Q18,-48 2,-43 L2,-15 Q18,-19 36,-16Z', WHITE, flat=True)
        rr(a, -32, -42, 26, 20, 2, '#9ED8FF', shine=False, flat=True); circ(a, -14, -36, 3.5, YELLOW, shine=False); path(a, 'M-32,-22 Q-24,-32 -14,-26 L-6,-22Z', GREEN, flat=True)
        rr(a, 6, -42, 26, 20, 2, '#FFE2B8', shine=False, flat=True); rr(a, 16, -38, 2, 14, 1, '#8E9AB5', shine=False, flat=True); path(a, 'M18,-38 L28,-34 L18,-30Z', RED, flat=True)
        circ(a, -40, -30, 6.2, SKIN, shine=False); circ(a, 40, -30, 6.2, SKIN, shine=False)
    k.front.append(album)
    k.draw(a)
    heart(a, 128, 34, 8, RED); sparkle(a, 30, 40, 6); sparkle(a, 140, 66, 5)


@pic('idea-wish')
def _(a):
    shadow(a)
    circ(a, 124, 34, 28, '#34498F', shine=False)  # a small piece of night sky
    for (x, y, r) in ((110, 22, 2), (138, 46, 1.6), (116, 50, 1.4)): circ(a, x, y, r, WHITE, shine=False)
    stroke(a, 'M96,58 L132,26', '#FFE37A', 5, .6); star(a, 136, 22, 9)
    k = Kid(shirt=PURPLE, eyes='closed', mouth='smile', arms=((-5, -40), (5, -40)), style='bun', hair=HAIR2, skin=SKIN3)
    k.front.append(lambda a: circ(a, 0, -42, 7.5, SKIN3, shine=False))
    k.draw(a)
    sparkle(a, 30, 40, 5)


@pic('idea-volunteer-day')
def _(a):
    shadow(a, rx=68)
    for (x, y, c, r) in ((86, 140, '#C7CEDD', 20), (100, 146, '#9ED39A', -10)): rr(a, x, y, 10, 6, 2, c, shine=False, rot=r)
    a1 = Kid(x=50, y=146, s=.94, shirt=BLUE, eyes='dot', mouth='smile', arms=((-26, -14), (34, -20)), hair=HAIR)
    a1.mid.append(lambda a: rr(a, -24, -34, 9, 10, 2, GREEN, shine=False))  # armband
    a1.front.append(lambda a: (line(a, 34, -20, 46, 0, '#8E9AB5', 3.4, hi=False), rr(a, 42, -6, 12, 8, 2, '#E5383B', shine=False)))  # tongs + can
    a1.draw(a)
    a2 = Kid(x=118, y=146, s=.88, shirt=YELLOW, eyes='happy', mouth='open', arms=((-30, -18), (26, -14)), style='bun', hair='#7A4A2B', skin=SKIN2)
    a2.mid.append(lambda a: rr(a, 15, -34, 9, 10, 2, GREEN, shine=False))
    a2.front.append(lambda a: path(a, 'M-46,-24 Q-32,-34 -20,-24 L-18,4 Q-32,10 -48,4Z', '#5C6E8E'))  # bag
    a2.draw(a)
    sparkle(a, 82, 40, 6)


@pic('adj-kind')
def _(a):
    shadow(a, rx=64)
    for (x, y) in ((14, 30), (30, 60), (146, 40), (140, 76), (20, 96), (150, 110)): drop(a, x, y, 3.6, '#7CC8FF')
    Kid(x=108, y=146, s=.86, shirt=YELLOW, eyes='happy', mouth='smile', arms=((-24, -14), (24, -14)), style='bob', hair='#7A4A2B', skin=SKIN2).draw(a)
    k = Kid(x=54, y=146, s=.98, shirt=GREEN, eyes='happy', mouth='smile', arms=((-24, -14), (24, -60)), hair=HAIR2, skin=SKIN3)
    k.draw(a)
    line(a, 78, 86, 80, 22, '#5B6787', 3.6, hi=False)
    path(a, 'M24,30 Q80,-14 136,30 Q122,24 108,30 Q94,22 80,30 Q66,22 52,30 Q38,24 24,30Z', BLUE)
    circ(a, 80, 4, 3, '#5B6787', shine=False)


@pic('adj-shy')
def _(a):
    shadow(a, cx=104, rx=44)
    k = Kid(x=110, shirt=PINK, eyes='dot', mouth='wavy', arms=((-8, -36), (6, -36)), style='bob', hair=HAIR2)
    k.front.append(lambda a: (a.add(f'<ellipse cx="-17" cy="-54" rx="7" ry="4.5" fill="{BLUSH}" opacity=".85"/><ellipse cx="17" cy="-54" rx="7" ry="4.5" fill="{BLUSH}" opacity=".85"/>'),
                              stroke(a, 'M-20,-50 l3,-3 M-15,-50 l3,-3 M14,-50 l3,-3 M19,-50 l3,-3', '#E06A80', 1.6)))
    k.draw(a)
    # curtain covering the left half of the child
    path(a, 'M8,14 L92,14 C86,40 96,70 86,96 C80,120 90,140 84,150 L8,150Z', '#F79A3E')
    for x in (28, 50, 70): stroke(a, f'M{x},18 C{x - 4},60 {x + 4},100 {x},146', '#D9762A', 3, .6)
    rr(a, 4, 6, 150, 10, 5, '#A86B45')


@pic('adj-smart')
def _(a):
    shadow(a)
    k = Kid(shirt=BLUE, eyes='dot', mouth='smile', arms=((-24, -12), (30, -50)), style='short', hair=HAIR, skin=SKIN2)
    k.front.append(lambda a: glasses(a))
    def test(a):
        rr(a, 22, -88, 36, 44, 3, WHITE, rot=8)
        text(a, 41, -60, '100', 14, '#E5383B')
        a.add('<ellipse cx="41" cy="-65" rx="15" ry="9" fill="none" stroke="#E5383B" stroke-width="2.2" transform="rotate(8 41 -65)"/>')
        circ(a, 30, -50, 6.2, SKIN2, shine=False)
    k.front.append(test)
    k.draw(a)
    circ(a, 40, 30, 12, '#FFE37A'); rr(a, 35, 40, 10, 8, 2, '#B9C2D6', shine=False)
    for t in (-150, -110, -70, -30): r = math.radians(t); stroke(a, f'M{40 + 16 * math.cos(r):.1f},{30 + 16 * math.sin(r):.1f} l{6 * math.cos(r):.1f},{6 * math.sin(r):.1f}', '#FFC14D', 3)


@pic('adj-brave')
def _(a):
    shadow(a)
    k = Kid(shirt=BLUE, eyes='dot', mouth='smile', arms=((-26, -18), (26, -18)), style='spiky', hair=HAIR2)
    k.back.append(lambda a: path(a, 'M-20,-40 C-40,-30 -46,-6 -40,0 L40,0 C46,-6 40,-30 20,-40Z', RED))  # cape
    k.mid.append(lambda a: star(a, 0, -26, 8, YELLOW))
    k.front.append(lambda a: brows_set(a))
    k.draw(a)
    for (y, w) in ((60, 16), (74, 22), (88, 14)): stroke(a, f'M{150 - w},{y} h{w}', '#9AA7C7', 3, .7)
    sparkle(a, 24, 34, 6)


@pic('adj-famous')
def _(a):
    path(a, 'M54,96 L106,96 L150,152 L10,152Z', '#D6403A')  # red carpet
    shadow(a, cy=148, rx=36)
    for (x, y) in ((18, 50), (142, 46)):
        rr(a, x - 12, y - 6, 24, 16, 3, '#3A3550'); circ(a, x, y + 2, 5, '#9ED8FF', shine=False)
        sparkle(a, x + (10 if x < 80 else -10), y - 16, 9, '#FFFFFF'); sparkle(a, x + (10 if x < 80 else -10), y - 16, 5, '#FFE37A')
    k = Kid(shirt=PURPLE, eyes='happy', mouth='open', arms=((-30, -76), (24, -14)), style='bob', hair=HAIR, skin=SKIN2)
    k.draw(a)
    star(a, 80, 18, 12, GOLD)


@pic('adj-interesting')
def _(a):
    shadow(a)
    k = Kid(shirt=ORANGE, eyes='wide', mouth='o', brows='up', arms=((-28, -26), (28, -26)), hair=HAIR2, skin=SKIN3)
    def book(a):
        path(a, 'M-34,-38 Q-16,-44 0,-36 Q16,-44 34,-38 L34,-14 Q16,-20 0,-12 Q-16,-20 -34,-14Z', '#FFF6D6')
        path(a, 'M-34,-14 Q-16,-20 0,-12 Q16,-20 34,-14 L34,-10 Q16,-16 0,-8 Q-16,-16 -34,-10Z', BLUE, flat=True)
        circ(a, -30, -26, 6.2, SKIN3, shine=False); circ(a, 30, -26, 6.2, SKIN3, shine=False)
    k.front.append(book)
    k.draw(a)
    for t in (-165, -140, -40, -15):  # the book glows
        r = math.radians(t); stroke(a, f'M{80 + 44 * math.cos(r):.1f},{112 + 30 * math.sin(r):.1f} l{12 * math.cos(r):.1f},{12 * math.sin(r):.1f}', '#FFC14D', 4)
    rr(a, 120, 18, 22, 30, 11, YELLOW); text(a, 131, 42, '!', 24, '#7A3A00')


@pic('adj-international')
def _(a):
    shadow(a, rx=70)
    circ(a, 80, 98, 40, '#4E8EF0')
    path(a, 'M58,76 Q70,66 82,74 Q86,86 74,92 Q64,98 58,88Z', GREEN, flat=True)
    path(a, 'M90,96 Q104,90 112,100 Q110,116 96,120 Q88,110 90,96Z', GREEN, flat=True)
    path(a, 'M60,108 Q68,104 72,112 Q68,122 62,118Z', GREEN, flat=True)
    gloss(a, 66, 78, 10, 5)
    Kid(x=24, y=148, s=.66, shirt=RED, eyes='happy', mouth='open', arms=((-24, -12), (34, -34)), skin=SKIN, hair=HAIR).draw(a)
    Kid(x=136, y=148, s=.66, shirt=YELLOW, eyes='happy', mouth='open', arms=((-34, -34), (24, -12)), skin=SKIN3, hair=HAIR2, style='bun').draw(a)
    Kid(x=80, y=66, s=.6, shirt=GREEN, eyes='happy', mouth='smile', arms=((-36, -40), (36, -40)), skin=SKIN2, hair='#C98A3A', style='bob', legs='none').draw(a)


@pic('talk-youre-welcome')
def _(a):
    shadow(a, rx=66)
    Kid(x=48, y=146, s=.9, shirt=YELLOW, eyes='happy', mouth='open', arms=((-24, -14), (30, -34)), style='bob', hair='#7A4A2B').draw(a)
    # "thank you" heart bubble from the left child
    path(a, 'M14,14 h40 a8,8 0 0 1 8,8 v16 a8,8 0 0 1 -8,8 h-18 l-8,9 l1,-9 h-15 a8,8 0 0 1 -8,-8 v-16 a8,8 0 0 1 8,-8Z', '#FFE3EC')
    heart(a, 34, 30, 7, RED)
    k = Kid(x=114, y=146, s=.94, shirt=GREEN, eyes='happy', mouth='smile', arms=((-34, -30), (24, -14)), skin=SKIN3, hair=HAIR2)
    k.draw(a)
    sparkle(a, 140, 30, 7); sparkle(a, 120, 18, 4)


@pic('talk-excuse-me')
def _(a):
    shadow(a, rx=66)
    Kid(x=122, y=150, s=1.22, shirt=NAVY, pants='#2A3360', eyes='dot', mouth='smile', arms=((-26, -14), (24, -14)), hair=HAIR2, skin=SKIN2).draw(a)
    a.add('<g transform="rotate(-8 50 146)">')
    k = Kid(x=50, y=146, s=.86, shirt=TEAL, eyes='dot', mouth='o', arms=((-20, -98), (22, -14)), brows='up', style='bun', hair=HAIR)
    k.draw(a)
    a.add('</g>')
    rr(a, 8, 20, 22, 30, 11, '#FFE37A'); text(a, 19, 44, '?', 24, '#7A3A00')


@pic('talk-me-too')
def _(a):
    shadow(a, rx=68)
    def cone(x, y):
        return lambda a: (path(a, f'M{x - 9},{y} L{x + 9},{y} L{x},{y + 22}Z', '#E3A24A'), circ(a, x, y - 4, 11, PINK))
    k1 = Kid(x=48, y=146, s=.92, shirt=BLUE, eyes='happy', mouth='open', arms=((-30, -50), (8, -32)), hair=HAIR)
    k1.front.append(cone(-30, -58)); k1.draw(a)
    k2 = Kid(x=114, y=146, s=.92, shirt=ORANGE, eyes='happy', mouth='open', arms=((-8, -32), (30, -50)), style='bob', hair=HAIR2, skin=SKIN3)
    k2.front.append(cone(30, -58)); k2.draw(a)
    circ(a, 81, 28, 14, '#5CC08A'); a.add('<path d="M74,24 h14 M74,32 h14" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>')


@pic('talk-goodbye')
def _(a):
    path(a, 'M60,96 A40,40 0 0 1 140,96Z', '#FFB067')
    path(a, 'M0,150 Q80,92 160,96 L160,150Z', '#F2D6B3', flat=True)
    shadow(a, cx=70, cy=148, rx=34)
    k = Kid(x=70, y=148, s=.98, shirt=BLUE, legs='run', eyes='happy', mouth='open', arms=((-26, -16), (30, -92)), hair=HAIR, flip=True)
    k.back.append(lambda a: backpack(a, RED))
    k.draw(a)
    for (r, op) in ((12, .9), (19, .55)): stroke(a, f'M{36 - r * .5},{56 - r} a{r},{r} 0 0 0 0,{r * 2}', '#9AA7C7', 3, op)
    path(a, 'M104,14 h44 a8,8 0 0 1 8,8 v18 a8,8 0 0 1 -8,8 h-28 l-10,9 l2,-9 h-8 a8,8 0 0 1 -8,-8 v-18 a8,8 0 0 1 8,-8Z', WHITE)
    text(a, 126, 38, 'BYE!', 15, NAVY)


@pic('talk-friends')
def _(a):
    shadow(a, rx=64)
    Kid(x=56, y=146, s=.96, shirt=GREEN, eyes='happy', mouth='laugh', arms=((-24, -14), (40, -36)), hair=HAIR2).draw(a)
    Kid(x=104, y=146, s=.96, shirt=YELLOW, eyes='happy', mouth='laugh', arms=((-40, -36), (24, -14)), style='bob', hair='#7A4A2B', skin=SKIN3).draw(a)
    # each hand rests on the other's far shoulder (drawn last so it sits on top)
    circ(a, 94, 112, 6, SKIN, shine=False); circ(a, 66, 112, 6, SKIN3, shine=False)
    heart(a, 80, 30, 9, RED); sparkle(a, 120, 30, 5); sparkle(a, 40, 34, 5)



# ======================= Batch 3 (2026-11) =======================
# Only NEW helpers and pictures below: Batch 1 and 2 files stay byte-identical.
CAT, CATD = '#F7A04B', '#D9762A'

def cat(a, x, y, s=1.0, pose='sit'):
    """the one cat of the position set (feet on y)"""
    a.add(f'<g transform="translate({x} {y}) scale({s})">')
    if pose == 'sit':
        stroke(a, 'M14,-6 C30,-6 30,-24 22,-30', CATD, 6)
        ell(a, 0, -16, 16, 17, CAT)
        ell(a, 0, -12, 8, 10, '#FFE7CC', shine=False)
        ell(a, -7, -2, 6, 4, '#FFF4E6', shine=False); ell(a, 7, -2, 6, 4, '#FFF4E6', shine=False)
    elif pose == 'lie':
        stroke(a, 'M22,-8 C36,-6 38,-20 30,-22', CATD, 6)
        ell(a, 4, -10, 24, 11, CAT)
        ell(a, -12, -2, 6, 3.6, '#FFF4E6', shine=False); ell(a, 10, -2, 6, 3.6, '#FFF4E6', shine=False)
    hx, hy = (0, -40) if pose != 'lie' else (-20, -20)
    if pose == 'peek': hx, hy = 0, -14
    path(a, f'M{hx - 14},{hy - 4} L{hx - 10},{hy - 20} L{hx - 2},{hy - 10}Z', CAT); path(a, f'M{hx + 14},{hy - 4} L{hx + 10},{hy - 20} L{hx + 2},{hy - 10}Z', CAT)
    path(a, f'M{hx - 11},{hy - 7} L{hx - 9.5},{hy - 15} L{hx - 5},{hy - 10}Z', '#FFB3C1', flat=True); path(a, f'M{hx + 11},{hy - 7} L{hx + 9.5},{hy - 15} L{hx + 5},{hy - 10}Z', '#FFB3C1', flat=True)
    circ(a, hx, hy, 14, CAT)
    ell(a, hx, hy + 5, 7, 5, '#FFF4E6', shine=False)
    a.add(f'<ellipse cx="{hx - 5}" cy="{hy - 2}" rx="2.2" ry="3" fill="{INK}"/><ellipse cx="{hx + 5}" cy="{hy - 2}" rx="2.2" ry="3" fill="{INK}"/>')
    path(a, f'M{hx - 2},{hy + 2} L{hx + 2},{hy + 2} L{hx},{hy + 4.5}Z', '#FF7F8F', flat=True)
    stroke(a, f'M{hx - 8},{hy + 4} l-9,-2 M{hx - 8},{hy + 7} l-9,1 M{hx + 8},{hy + 4} l9,-2 M{hx + 8},{hy + 7} l9,1', '#B86A2A', 1.2, .7)
    if pose == 'peek':
        ell(a, hx - 9, 2, 6, 4, '#FFF4E6', shine=False); ell(a, hx + 9, 2, 6, 4, '#FFF4E6', shine=False)
    a.add('</g>')

def crate_back(a, x0=40, w=80, top=80):
    path(a, f'M{x0},{top} L{x0 + 10},{top - 10} L{x0 + w + 10},{top - 10} L{x0 + w},{top}Z', '#8A5A3B', flat=True)

def crate_front(a, x0=40, w=80, top=80):
    for lx in (x0 + 4, x0 + w - 12): rr(a, lx, top + 40, 8, 148 - (top + 40), 3, '#B07A48', shine=False)
    path(a, f'M{x0 + w},{top} L{x0 + w + 10},{top - 10} L{x0 + w + 10},{top + 30} L{x0 + w},{top + 40}Z', '#B9824E', flat=True)
    rr(a, x0, top, w, 42, 5, WOOD)
    for yy in (top + 14, top + 28): rr(a, x0 + 4, yy, w - 8, 2.4, 1, '#B98450', shine=False, flat=True)

def crate_top(a, x0=40, w=80, top=80):
    path(a, f'M{x0},{top} L{x0 + 10},{top - 10} L{x0 + w + 10},{top - 10} L{x0 + w},{top}Z', '#E8BC84')


@pic('pos-in')
def _(a):
    shadow(a, cy=150, rx=50)
    crate_back(a)
    cat(a, 84, 92, 1.45, 'peek')
    crate_front(a)

@pic('pos-on')
def _(a):
    shadow(a, cy=150, rx=50)
    crate_front(a); crate_top(a)
    cat(a, 84, 78, .95, 'sit')

@pic('pos-under')
def _(a):
    shadow(a, cy=150, rx=56)
    crate_front(a, top=58); crate_top(a, top=58)
    cat(a, 82, 148, .9, 'lie')

@pic('pos-by')
def _(a):
    shadow(a, cy=150, rx=64)
    crate_front(a, x0=14); crate_top(a, x0=14)
    cat(a, 128, 148, .95, 'sit')


# ---- body set: the same child (shorts, bare feet), the named part glows gold ----
GLOW = '#FFC93C'

# The body set uses its own child with real proportions (a visible neck, long legs with knees, toes), drawn once
# and shown as a close-up of each part, so the glowing part fills the frame. The chibi Kid has no neck and tiny legs,
# so a full-body picture made head/neck/knee/toe look the same at answer-card size.
# part: (centre y in the figure, zoom, frame y). Figure: feet on y=0, head centre y=-250.
BODY_ZOOM = {'head': (-246, 1.45, 84), 'neck': (-212, 2.2, 78), 'shoulder': (-192, 1.55, 82), 'knee': (-56, 1.75, 80), 'toe': (-12, 1.9, 86)}
BSHIRT, BSHORTS = '#7FB7C9', '#4E6A8A'

def body_figure(a, part, z):
    sw = 5 / z  # glow line about 5 px in the finished picture
    def ring(cx, cy, rx, ry):
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{GLOW}" opacity=".38"/><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{GLOW}" stroke-width="{sw:.2f}"/>')
    shadow(a, cx=0, cy=0, rx=48, ry=8)
    # legs, knees, feet with toes
    for sx in (-1, 1):
        line(a, sx * 16, -98, sx * 17, -16, SKIN, 17)
        ell(a, sx * 16.5, -56, 9, 7, mix(SKIN, '#C98A62', .25), shine=False)  # knee cap
        ell(a, sx * 20, -9, 17, 9, SKIN)
        for t in range(4): circ(a, sx * (10 + t * 6), -14, 3.4, mix(SKIN, '#C98A62', .2), shine=False)
    rr(a, -36, -128, 72, 34, 12, BSHORTS)
    # arms
    for sx in (-1, 1):
        line(a, sx * 34, -192, sx * 46, -148, BSHIRT, 16)
        line(a, sx * 46, -146, sx * 50, -112, SKIN, 13)
        circ(a, sx * 50, -108, 8, SKIN, shine=False)
    # neck + body
    rr(a, -10, -224, 20, 30, 6, mix(SKIN, '#C98A62', .12), shine=False)
    path(a, 'M-40,-120 C-44,-170 -42,-196 -26,-202 Q0,-208 26,-202 C42,-196 44,-170 40,-120Z', BSHIRT)
    path(a, 'M-10,-204 Q0,-196 10,-204', mix(SKIN, '#C98A62', .12), flat=True)
    gloss(a, -18, -176, 8, 4)
    # head
    circ(a, 0, -250, 34, SKIN)
    path(a, 'M-35,-248 C-36,-276 -18,-288 0,-288 C18,-288 36,-276 35,-248 C31,-258 24,-264 14,-262 C7,-268 -5,-268 -10,-262 C-19,-266 -29,-260 -35,-248Z', HAIR)
    a.add(f'<ellipse cx="-12" cy="-248" rx="4" ry="5" fill="{INK}"/><ellipse cx="12" cy="-248" rx="4" ry="5" fill="{INK}"/><circle cx="-10.5" cy="-250" r="1.6" fill="#fff"/><circle cx="13.5" cy="-250" r="1.6" fill="#fff"/>')
    a.add(f'<ellipse cx="-21" cy="-238" rx="6" ry="3.6" fill="{BLUSH}" opacity=".55"/><ellipse cx="21" cy="-238" rx="6" ry="3.6" fill="{BLUSH}" opacity=".55"/>')
    stroke(a, 'M-7,-236 Q0,-229 7,-236', INK, 2.6)
    # the glowing part
    if part == 'head': ring(0, -252, 42, 42)
    elif part == 'neck': ring(0, -212, 16, 12)
    elif part == 'shoulder': ring(-30, -196, 15, 12); ring(30, -196, 15, 12)
    elif part == 'knee': ring(-16.5, -56, 15, 13); ring(16.5, -56, 15, 13)
    elif part == 'toe': ring(-25, -14, 15, 8); ring(25, -14, 15, 8)

def body_kid(a, part):
    # a round magnifier: the close-up sits in a circle with a soft rim, so the corners stay transparent
    cy, z, fy = BODY_ZOOM[part]
    clip(a, 'lens', '<circle cx="80" cy="80" r="74"/>')
    a.add('<circle cx="80" cy="80" r="74" fill="#F4F8FF"/>')
    a.add(f'<g clip-path="url(#lens)"><g transform="translate(80 {fy}) scale({z}) translate(0 {-cy})">')
    body_figure(a, part, z)
    a.add('</g></g>')
    a.add('<circle cx="80" cy="80" r="74" fill="none" stroke="#BFD6F2" stroke-width="5"/>')
    gloss(a, 50, 34, 18, 7)

for _part in ('head', 'neck', 'shoulder', 'knee', 'toe'):
    P['body-' + _part] = (lambda pt: (lambda a: body_kid(a, pt)))(_part)


@pic('act-cook')
def _(a):
    shadow(a, rx=56)
    k = Kid(y=128, s=1.02, shirt=GREEN, legs='none', eyes='happy', mouth='smile', arms=((-30, -10), (14, -30)), style='bun', hair='#7A4A2B', skin=SKIN2)
    k.draw(a)
    # pot on a little stove
    rr(a, 30, 130, 100, 16, 5, '#8E9AB5')
    path(a, 'M40,104 L120,104 L114,134 L46,134Z', '#5D86AA'); ell(a, 80, 104, 40, 7, '#3E5E7E', shine=False)
    rr(a, 30, 102, 12, 6, 3, '#3E5E7E', shine=False); rr(a, 118, 102, 12, 6, 3, '#3E5E7E', shine=False)
    line(a, 96, 96, 84, 70, '#C08A4A', 4.5, hi=False); circ(a, 95, 96, 6.2, SKIN2, shine=False)
    for x in (34, 126, 140): stroke(a, f'M{x},{98} q-6,-7 0,-14 t0,-14', '#C5CDDC', 3.4, .8)


@pic('act-look')
def _(a):
    shadow(a, cx=66, rx=46)
    k = Kid(x=66, shirt=ORANGE, eyes='wide', mouth='o', arms=((-18, -78), (36, -54)), skin=SKIN3, hair=HAIR2)
    k.front.append(lambda a: rr(a, -26, -84, 32, 9, 4, SKIN3, shine=False, rot=-6))  # hand shading the eyes
    k.draw(a)
    # a bird up on the right, the child points at it
    ell(a, 132, 34, 13, 10, BLUE); circ(a, 142, 28, 7, BLUE, shine=False); path(a, 'M148,28 L155,30 L148,32Z', ORANGE, flat=True)
    a.add(f'<circle cx="144" cy="27" r="1.6" fill="{INK}"/>'); path(a, 'M126,30 Q132,16 140,28Z', '#2F5FB0', flat=True)
    stroke(a, 'M96,62 Q108,52 118,46', '#9AA7C7', 2.4, .7)


@pic('act-turn')
def _(a):
    # an L-shaped street: up from the bottom, then right
    path(a, 'M46,160 L46,66 Q46,46 66,46 L160,46 L160,92 L94,92 Q90,92 90,96 L90,160Z', '#C9CFDA', flat=True)
    stroke(a, 'M68,154 L68,82 Q68,70 80,70 L156,70', '#FFFFFF', 3, .8)
    k = Kid(x=68, y=150, s=.74, shirt=RED, eyes='dot', mouth='smile', arms=((-26, -14), (26, -14)), style='bob', hair=HAIR)
    shadow(a, cx=68, cy=150, rx=24, ry=5)
    k.draw(a)
    # big curved arrow: turn right
    stroke(a, 'M100,120 L100,82 Q100,62 120,62 L130,62', GREEN, 9)
    path(a, 'M128,48 L150,62 L128,76Z', GREEN)


@pic('act-jump')
def _(a):
    ell(a, 84, 146, 40, 8, '#7CC8FF', shine=False)  # puddle
    stroke(a, 'M56,144 q6,-3 12,0 M92,148 q6,-3 12,0', '#FFFFFF', 2, .7)
    shadow(a, cx=84, cy=146, rx=26, ry=5)
    k = Kid(x=84, y=112, s=.98, shirt=YELLOW, legs='run', eyes='happy', mouth='open', arms=((-30, -56), (32, -60)), style='short', hair=HAIR2, skin=SKIN2)
    k.draw(a)
    for x in (70, 84, 98): stroke(a, f'M{x},{126} l0,10', '#9AA7C7', 3, .8)
    stroke(a, 'M30,132 q8,-12 16,-2 M122,130 q8,-12 16,-2', '#7CC8FF', 2.4, .8)  # splash


@pic('adj-exciting')
def _(a):
    stroke(a, 'M0,132 C30,132 40,60 80,58 C120,56 128,110 160,104', '#E2463F', 6)  # track
    for x in (16, 44, 116, 146): line(a, x, 150, x, 120 if x in (16, 146) else 100, '#B9C2D6', 4, hi=False)
    a.add('<g transform="rotate(-6 80 74)">')
    for (x, sh, sk, hr) in ((64, BLUE, SKIN, HAIR), (96, PINK, SKIN3, HAIR2)):
        Kid(x=x, y=86, s=.62, shirt=sh, skin=sk, hair=hr, legs='none', eyes='happy', mouth='laugh', arms=((-22, -84), (22, -84))).draw(a)
    rr(a, 44, 70, 72, 24, 9, YELLOW); rr(a, 48, 74, 64, 5, 2, '#F2B43C', shine=False)
    circ(a, 56, 96, 6, INK, shine=False); circ(a, 104, 96, 6, INK, shine=False)
    a.add('</g>')
    star(a, 22, 30, 7); star(a, 142, 24, 6); sparkle(a, 132, 54, 6)


@pic('idea-fun')
def _(a):
    shadow(a, rx=66)
    # ladder + slide
    for x in (22, 40): line(a, x, 146, x, 44, '#4E8EF0', 5, hi=False)
    for y in (66, 86, 106, 126): line(a, 22, y, 40, y, '#4E8EF0', 4, hi=False)
    rr(a, 18, 40, 30, 8, 3, '#4E8EF0')
    path(a, 'M40,44 L52,40 C90,60 110,120 150,138 L146,148 C104,132 84,72 40,56Z', '#FFC14D')
    k = Kid(x=96, y=118, s=.78, shirt=RED, legs='sit', eyes='happy', mouth='laugh', arms=((-26, -84), (26, -84)), style='bob', hair='#7A4A2B')
    a.add('<g transform="rotate(28 96 100)">'); k.draw(a); a.add('</g>')
    sparkle(a, 130, 40, 7); sparkle(a, 70, 20, 5); heart(a, 146, 70, 5, PINK)


@pic('adj-old')
def _(a):
    shadow(a, cy=146, rx=44)
    TB = '#B5865A'
    circ(a, 58, 50, 12, TB); circ(a, 102, 50, 12, TB)
    ell(a, 80, 112, 34, 30, TB)
    ell(a, 46, 104, 11, 16, TB, rot=30); ell(a, 114, 104, 11, 16, TB, rot=-30)
    ell(a, 62, 138, 13, 9, TB); ell(a, 98, 138, 13, 9, TB)
    circ(a, 80, 66, 26, TB)
    ell(a, 80, 74, 11, 8, '#D9B68C', shine=False)
    a.add(f'<circle cx="70" cy="62" r="3" fill="{INK}"/>')
    stroke(a, 'M86,58 l7,7 M93,58 l-7,7', INK, 2.2)  # lost eye: stitches
    a.add(f'<ellipse cx="80" cy="71" rx="3.4" ry="2.4" fill="{INK}"/>')
    rr(a, 84, 100, 22, 20, 3, '#8FB6D9', shine=False, rot=8)  # patch
    stroke(a, 'M84,102 l4,-3 M90,103 l4,-3 M96,104 l4,-3 M86,120 l4,-3 M93,121 l4,-3', '#5A4A3A', 1.4)
    stroke(a, 'M58,122 l10,6 M60,128 l6,-8', '#7A5A3A', 1.6)  # a torn seam
    # cobweb in the corner
    stroke(a, 'M150,8 L120,8 M150,8 L150,38 M150,8 L126,32', '#AAB4C8', 1.6)
    stroke(a, 'M138,8 Q140,18 150,20 M128,8 Q132,26 150,30', '#AAB4C8', 1.4, .8)
    for (x, y) in ((30, 30), (40, 18), (122, 52)): circ(a, x, y, 1.8, '#C5CDDC', shine=False)


@pic('place-bookstore')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 14, 40, 132, 106, 6, '#F2D6B3')
    path(a, 'M10,40 L150,40 L156,62 L4,62Z', RED)
    for i in range(7): path(a, f'M{14 + i * 20},40 L{24 + i * 20},40 L{26 + i * 20},62 L{12 + i * 20},62Z', '#FFFFFF', flat=True)
    rr(a, 24, 72, 70, 50, 4, '#DDEFFF', flat=True)
    for (x, h, c) in ((30, 34, RED), (39, 40, BLUE), (48, 30, GREEN), (57, 38, YELLOW), (66, 32, PURPLE), (75, 36, ORANGE), (84, 28, TEAL)):
        rr(a, x, 118 - h, 8, h, 1.5, c, shine=False)
    rr(a, 22, 118, 74, 6, 2, WOOD, shine=False)
    rr(a, 104, 78, 30, 68, 3, '#8A5A3B'); circ(a, 110, 112, 2.4, GOLD, shine=False)
    # sign: an open book
    rr(a, 50, 14, 60, 24, 6, NAVY)
    path(a, 'M62,30 Q70,24 80,28 Q90,24 98,30 L98,20 Q90,16 80,20 Q70,16 62,20Z', WHITE, flat=True)


@pic('place-playground')
def _(a):
    ell(a, 80, 118, 76, 34, '#E9D3A7', shine=False)  # school ground
    a.add('<ellipse cx="80" cy="118" rx="58" ry="22" fill="none" stroke="#FFFFFF" stroke-width="3"/>')
    stroke(a, 'M80,96 L80,140', '#FFFFFF', 2.4, .8)
    # school building behind
    rr(a, 40, 34, 80, 44, 4, '#F4EDE2'); rr(a, 72, 18, 16, 18, 3, '#F4EDE2'); circ(a, 80, 27, 5.5, WHITE, shine=False)
    a.add(f'<path d="M80,24 V27 L82,29" stroke="{INK}" stroke-width="1.4" fill="none" stroke-linecap="round"/>')
    for x in (48, 62, 92, 106):
        for y in (44, 60): rr(a, x, y, 8, 8, 1.5, '#9ED8FF', shine=False, flat=True)
    # goal (left)
    a.add('<path d="M12,128 L12,98 L44,98 L44,128" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round"/>')
    for x in (20, 28, 36): stroke(a, f'M{x},100 L{x},126', '#DDE3EE', 1.4)
    circ(a, 58, 128, 6, WHITE)
    # climbing frame (right)
    for x in (112, 128, 144): line(a, x, 136, x, 100, RED, 4, hi=False)
    for y in (100, 112, 124): line(a, 112, y, 144, y, YELLOW, 4, hi=False)


@pic('play-swinging')
def _(a):
    shadow(a, rx=56)
    line(a, 30, 148, 50, 20, '#8E9AB5', 6, hi=False); line(a, 70, 148, 50, 20, '#8E9AB5', 6, hi=False)
    line(a, 90, 148, 110, 20, '#8E9AB5', 6, hi=False); line(a, 130, 148, 110, 20, '#8E9AB5', 6, hi=False)
    line(a, 46, 22, 114, 22, '#6A7690', 6, hi=False)
    a.add('<g transform="rotate(-18 80 22)">')
    stroke(a, 'M66,22 L66,104 M94,22 L94,104', '#5B6787', 2.4)
    Kid(x=80, y=112, s=.76, shirt=PURPLE, legs='sit', eyes='happy', mouth='open', arms=((-14, -46), (14, -46)), style='bun', hair=HAIR).draw(a)
    rr(a, 60, 102, 40, 6, 3, '#C08A4A')
    a.add('</g>')
    for (r, op) in ((0, .9), (10, .55)): stroke(a, f'M{118 + r},{96 + r} Q{130 + r},{116 + r} {126 + r},{136 + r}', '#9AA7C7', 3, op)


@pic('play-jump-rope')
def _(a):
    shadow(a, cy=150, rx=30)
    k = Kid(y=130, s=1.0, shirt=TEAL, legs='run', eyes='happy', mouth='open', arms=((-34, -26), (34, -26)), style='bob', hair=HAIR2, skin=SKIN2)
    k.back.append(lambda a: stroke(a, 'M-34,-26 C-46,-130 46,-130 34,-26', '#F0605D', 3.6))
    k.front.append(lambda a: (rr(a, -38, -34, 7, 13, 3, YELLOW, shine=False), rr(a, 31, -34, 7, 13, 3, YELLOW, shine=False)))
    k.draw(a)
    for x in (52, 108): stroke(a, f'M{x},148 l-6,-6 M{x + 10},148 l6,-6', '#9AA7C7', 2.4, .7)


@pic('school-entrance-ceremony')
def _(a):
    shadow(a, cx=96, rx=48)
    # cherry blossoms
    for (x, y, r) in ((20, 22, 18), (40, 12, 16), (140, 18, 18), (152, 40, 12), (12, 44, 12)): circ(a, x, y, r, '#FFC3D6')
    for (x, y) in ((30, 30), (44, 20), (136, 28), (146, 12), (18, 52)): sparkle(a, x, y, 3.4, '#FF8FB2')
    # gate pillar with the vertical sign
    rr(a, 14, 60, 30, 88, 3, '#C9CFDA'); rr(a, 18, 66, 22, 60, 2, WHITE, shine=False)
    for (i, ch) in enumerate('入学式'): text(a, 29, 84 + i * 18, ch, 15, INK, 700)
    # first-grader with a red randoseru
    k = Kid(x=98, s=1.02, shirt=NAVY, pants=NAVY, eyes='happy', mouth='open', arms=((-28, -14), (28, -14)), style='bob', hair=HAIR)
    k.back.append(lambda a: rr(a, -32, -46, 64, 40, 12, '#D6403A'))  # randoseru behind
    k.mid.append(lambda a: (rr(a, -20, -40, 6, 30, 3, '#B8302B', shine=False), rr(a, 14, -40, 6, 30, 3, '#B8302B', shine=False), circ(a, -8, -30, 5, '#FF8FB2', shine=False), circ(a, -8, -30, 2, YELLOW, shine=False)))
    k.draw(a)


@pic('school-evacuation-drill')
def _(a):
    shadow(a, rx=64)
    # desk
    rr(a, 14, 54, 132, 12, 4, WOOD)
    for x in (20, 132): rr(a, x, 66, 8, 82, 3, '#8E9AB5', shine=False)
    # child crouched under it, in a padded safety hood (bōsai zukin)
    k = Kid(x=80, y=146, s=.88, shirt=BLUE, legs='none', eyes='dot', mouth='flat', brows='up', arms=((-14, -16), (14, -16)), style='none', skin=SKIN)
    HOOD = '#3A4E8A'
    k.back.append(lambda a: path(a, 'M-38,-60 C-38,-108 38,-108 38,-60 L42,-22 L-42,-22Z', HOOD))
    k.front.append(lambda a: (path(a, 'M-32,-64 C-32,-104 32,-104 32,-64 C24,-84 -24,-84 -32,-64Z', HOOD),
                              stroke(a, 'M-20,-96 Q0,-84 20,-96 M-28,-80 Q0,-70 28,-80', '#2A3A6A', 2, .9),
                              stroke(a, 'M-33,-66 C-33,-104 33,-104 33,-66', '#E3E8F2', 3.4), rr(a, -38, -40, 76, 5, 2.5, '#E3E8F2', shine=False)))
    k.draw(a)
    rr(a, 132, 14, 22, 30, 11, RED); text(a, 143, 38, '!', 24, '#FFFFFF')


@pic('school-festival')
def _(a):
    shadow(a, rx=66)
    # bunting + paper chain
    stroke(a, 'M0,18 Q80,40 160,18', '#8E9AB5', 2)
    for (i, c) in enumerate((RED, YELLOW, BLUE, GREEN, PINK, ORANGE, PURPLE)):
        x = 10 + i * 22; y = 18 + 22 * math.sin(math.pi * (x / 160)) * .9
        path(a, f'M{x - 7},{y} L{x + 7},{y} L{x},{y + 14}Z', c, flat=True)
    for i in range(9): a.add(f'<ellipse cx="{10 + i * 17}" cy="52" rx="9" ry="5" fill="none" stroke="{(RED, YELLOW, GREEN, BLUE)[i % 4]}" stroke-width="3"/>')
    # balloons
    for (x, y, c) in ((18, 82, RED), (142, 80, BLUE)):
        circ(a, x, y, 11, c); stroke(a, f'M{x},{y + 11} q3,10 -2,24', '#8E9AB5', 1.4)
    k = Kid(x=80, y=126, s=.86, shirt=WHITE, legs='none', eyes='happy', mouth='open', arms=((-32, -60), (26, -8)), skin=SKIN2, hair=HAIR2)
    k.front.append(lambda a: rr(a, -29, -82, 58, 6, 3, RED, shine=False))  # headband
    k.draw(a)
    rr(a, 30, 118, 100, 30, 4, '#FFFFFF')
    for i in range(5): rr(a, 30 + i * 20, 118, 10, 30, 1, '#F0605D', shine=False, flat=True)
    rr(a, 56, 104, 48, 14, 4, YELLOW); text(a, 80, 115, '3-1', 11, '#7A3A00')


@pic('place-school-nurses-office')
def _(a):
    shadow(a, rx=68)
    # bed with a curtain
    rr(a, 8, 96, 70, 30, 6, WHITE); rr(a, 8, 120, 70, 8, 3, '#C9CFDA', shine=False)
    for x in (12, 72): rr(a, x, 126, 5, 22, 2, '#8E9AB5', shine=False)
    ell(a, 24, 96, 14, 7, '#EEF2F8')
    path(a, 'M6,20 L50,20 C46,46 52,70 46,92 L6,92Z', '#BFE3D2')
    rr(a, 4, 14, 60, 6, 3, '#8E9AB5', shine=False)
    # first-aid box on the wall
    rr(a, 70, 24, 34, 28, 5, WHITE); a.add('<path d="M87,30 v16 M79,38 h16" stroke="#E5383B" stroke-width="5" stroke-linecap="round"/>')
    # the school nurse, waving
    k = Kid(x=122, y=148, s=.92, shirt='#F4F6FA', eyes='happy', mouth='smile', arms=((-26, -14), (28, -80)), style='bob', hair='#7A4A2B', skin=SKIN2)
    k.mid.append(lambda a: rr(a, -6, -30, 12, 8, 2, PINK, shine=False))
    k.draw(a)


@pic('school-moral-education')
def _(a):
    shadow(a)
    k = Kid(y=148, s=1.0, shirt=TEAL, eyes='dot', mouth='smile', arms=((-28, -24), (28, -24)), style='bun', hair=HAIR2, skin=SKIN3)
    def book(a):
        path(a, 'M-32,-36 Q-16,-41 0,-34 Q16,-41 32,-36 L32,-14 Q16,-19 0,-12 Q-16,-19 -32,-14Z', WHITE)
        stroke(a, 'M0,-34 L0,-12', '#D5DAE6', 1.6)
        for y in (-30, -25, -20): stroke(a, f'M-26,{y} q10,-2 22,0 M4,{y} q10,-2 22,0', '#AAB4C8', 1.5)
        circ(a, -28, -24, 6.2, SKIN3, shine=False); circ(a, 28, -24, 6.2, SKIN3, shine=False)
    k.front.append(book)
    k.draw(a)
    # thought bubble: a heart and a tick ("what is right?")
    circ(a, 100, 52, 3.4, '#E8EEFF', shine=False); circ(a, 108, 42, 5, '#E8EEFF', shine=False)
    ell(a, 126, 24, 28, 19, '#E8EEFF', shine=False)
    heart(a, 116, 25, 7, RED)
    a.add('<path d="M130,24 l5,6 l10,-12" stroke="#3DB57A" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>')


@pic('school-integrated-studies')
def _(a):
    shadow(a, rx=68)
    # a local elder on a bench
    rr(a, 88, 118, 68, 8, 3, WOOD)
    for x in (94, 148): rr(a, x, 126, 5, 22, 2, '#8A5A3B', shine=False)
    Kid(x=122, y=126, s=.86, shirt='#A86B45', legs='none', eyes='happy', mouth='smile', arms=((-24, -10), (24, -10)), style='bun', hair='#D9DEE8', skin=SKIN2).draw(a)
    # the pupil: clipboard + microphone (an interview)
    k = Kid(x=48, s=.96, shirt=YELLOW, eyes='dot', mouth='o', arms=((-30, -30), (34, -46)), style='short', hair=HAIR)
    k.front.append(lambda a: (rr(a, -42, -46, 22, 28, 3, '#C08A4A'), rr(a, -39, -42, 16, 22, 2, WHITE, shine=False),
                              stroke(a, 'M-36,-36 h10 M-36,-31 h10 M-36,-26 h7', '#AAB4C8', 1.6),
                              line(a, 34, -46, 42, -54, '#C7CEDD', 4), circ(a, 45, -57, 5.5, '#3A3550')))
    k.draw(a)
    # map pin: out in our town
    path(a, 'M130,52 C118,40 118,22 130,18 C142,22 142,40 130,52Z', RED); circ(a, 130, 30, 4.5, WHITE, shine=False)


def leaf_badge(a):
    circ(a, 22, 22, 15, '#3DB57A')
    path(a, 'M14,30 C12,16 22,10 32,12 C32,24 26,30 14,30Z', '#FFFFFF', flat=True)
    stroke(a, 'M15,29 L27,17', '#3DB57A', 1.6)


@pic('eco-reduce')
def _(a):
    shadow(a, cy=146, rx=64)
    path(a, 'M14,140 C8,112 14,78 30,66 L40,58 L50,66 C68,80 72,114 66,140Z', '#5C6E8E')  # big bag
    path(a, 'M34,58 L40,46 L46,58Z', '#5C6E8E', flat=True)
    path(a, 'M76,96 L100,96 L100,86 L120,104 L100,122 L100,112 L76,112Z', '#3DB57A')
    path(a, 'M124,140 C120,126 124,112 132,106 L138,102 L144,106 C152,112 154,126 150,140Z', '#5C6E8E')  # small bag
    path(a, 'M134,102 L138,94 L142,102Z', '#5C6E8E', flat=True)
    leaf_badge(a)


@pic('eco-reuse')
def _(a):
    shadow(a)
    # tap with running water
    rr(a, 96, 30, 40, 12, 5, '#B9C2D6'); rr(a, 124, 16, 10, 22, 4, '#B9C2D6'); rr(a, 100, 42, 10, 12, 3, '#9AA7C7', shine=False)
    stroke(a, 'M105,56 L105,84', '#7CC8FF', 5)
    k = Kid(x=74, s=1.02, shirt=GREEN, eyes='happy', mouth='smile', arms=((-26, -14), (30, -46)), style='bob', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (rr(a, 22, -66, 16, 30, 6, BLUE), rr(a, 24, -70, 12, 6, 2, '#2F5FB0', shine=False), rr(a, 24, -56, 12, 8, 2, '#BFE6FF', shine=False, flat=True)))
    k.draw(a)
    leaf_badge(a)
    stroke(a, 'M136,104 A14,14 0 1 1 122,90', '#3DB57A', 3.6); path(a, 'M118,84 L126,90 L118,96Z', '#3DB57A', flat=True)


@pic('eco-refuse')
def _(a):
    shadow(a, rx=66)
    rr(a, 96, 104, 64, 44, 5, WOOD)  # counter
    # the clerk's hand offering a plastic bag
    rr(a, 132, 82, 30, 9, 4, '#F4F6FA', shine=False); circ(a, 128, 86, 6, SKIN2, shine=False)
    BAG = 'M100,104 L103,76 L106,62 L112,62 L112,76 L118,76 L118,62 L124,62 L127,76 L130,104Z'
    path(a, BAG, '#EEF4FF'); a.add(f'<path d="{BAG}" fill="none" stroke="#AEB8CC" stroke-width="1.8" stroke-linejoin="round"/>')
    stroke(a, 'M104,90 h22', '#C5CDDC', 1.4, .8)
    # the child: palm up "No, thank you", with their own eco bag
    k = Kid(x=52, s=1.0, shirt=ORANGE, eyes='happy', mouth='smile', arms=((-26, -14), (34, -56)), style='short', hair=HAIR, skin=SKIN3)
    k.back.append(lambda a: (path(a, 'M-40,-28 L-18,-28 L-20,-2 L-38,-2Z', '#3DB57A'), stroke(a, 'M-36,-28 Q-29,-46 -22,-28', '#2E8A5A', 2.4)))
    k.front.append(lambda a: rr(a, 28, -68, 14, 18, 6, SKIN3, shine=False))  # open palm
    k.draw(a)
    leaf_badge(a)


@pic('talk-pardon')
def _(a):
    shadow(a, cx=90, rx=46)
    a.add('<g transform="rotate(-8 90 146)">')
    k = Kid(x=90, s=1.04, shirt=BLUE, eyes='dot', mouth='o', brows='up', arms=((-26, -14), (30, -66)), style='short', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (ell(a, 29, -64, 6, 9, SKIN2, shine=False), rr(a, 30, -76, 10, 22, 5, SKIN2, shine=False)))
    k.draw(a)
    a.add('</g>')
    # sound coming in to the ear
    for (r, op) in ((10, .9), (18, .6), (26, .35)): stroke(a, f'M{150 - r * .2},{60 - r} a{r},{r} 0 0 1 0,{r * 2}', '#9AA7C7', 3, op)
    rr(a, 18, 18, 26, 34, 13, '#FFE37A'); text(a, 31, 46, '?', 28, '#7A3A00')


# ---------- 2026-11-10: school things and foods whose emoji showed something else ----------
@pic('obj-calculator')
def _(a):  # 🧮 is an abacus: a pocket calculator with a screen and keys
    shadow(a, cy=148, rx=40)
    rr(a, 38, 14, 84, 130, 16, '#4E5D86')
    rr(a, 48, 24, 64, 30, 6, '#CFE8C8', shine=False)
    text(a, 106, 47, '123', 20, '#2F4A34', anchor='end')
    keys = [('7', '8', '9'), ('4', '5', '6'), ('1', '2', '3')]
    for r, row in enumerate(keys):
        for c, k in enumerate(row):
            x, y = 48 + c * 18, 62 + r * 20
            rr(a, x, y, 14, 15, 4, '#F6F3EE', shine=False); text(a, x + 7, y + 12, k, 11, INK)
    for r, op in enumerate(('÷', '×', '+')):
        y = 62 + r * 20; rr(a, 102, y, 12, 15, 4, ORANGE, shine=False); text(a, 108, y + 12, op, 12, WHITE)
    rr(a, 48, 122, 32, 15, 4, '#F6F3EE', shine=False); text(a, 64, 134, '0', 11, INK)
    rr(a, 84, 122, 30, 15, 4, '#3DB57A', shine=False); text(a, 99, 134, '=', 13, WHITE)


@pic('obj-pencil-case')
def _(a):  # 👝 is a clutch bag: a zip pencil case with pencils peeking out
    shadow(a, cy=140, rx=60)
    for (x, col, rot) in ((50, YELLOW, -14), (72, RED, -4), (96, GREEN, 8)):
        a.add(f'<g transform="rotate({rot} {x} 80)">')
        rr(a, x - 6, 30, 12, 60, 2, col, shine=False)
        path(a, f'M{x - 6},30 L{x},16 L{x + 6},30Z', '#F2D2A0', flat=True)
        path(a, f'M{x - 2.2},21 L{x},16 L{x + 2.2},21Z', INK, flat=True)
        a.add('</g>')
    rr(a, 18, 66, 124, 70, 28, BLUE)
    rr(a, 24, 72, 112, 10, 5, '#3A6FC8', shine=False)
    for x in range(30, 132, 6): rr(a, x, 74, 3, 6, 1, '#C9D3E8', shine=False, flat=True)
    rr(a, 120, 70, 10, 22, 4, GRAY); circ(a, 125, 94, 4, GRAY, shine=False)
    star(a, 58, 108, 10, YELLOW)


@pic('obj-stapler')
def _(a):  # 📎📄 looked like a paper clip: a desk stapler with a sheet of paper
    shadow(a, cy=134, rx=64)
    path(a, 'M18,108 L120,116 L116,128 L14,120Z', WHITE, flat=True); stroke(a, 'M18,108 L120,116 L116,128 L14,120Z', '#C9D3E8', 2)
    rr(a, 22, 112, 126, 18, 9, '#3B3F52')
    path(a, 'M24,104 C24,70 60,58 104,62 L146,70 C152,72 152,86 146,90 L40,108 C30,110 24,108 24,104Z', RED)
    rr(a, 30, 96, 116, 10, 5, '#2B2F40', shine=False)
    circ(a, 34, 104, 8, GRAY)
    stroke(a, 'M58,74 C80,68 110,68 136,74', '#FFFFFF', 4, .45)


@pic('obj-eraser')
def _(a):  # 🧽✏️ was a sponge: a white eraser in its paper sleeve, with eraser crumbs
    shadow(a, cy=134, rx=58)
    a.add('<g transform="rotate(-12 80 90)">')
    rr(a, 22, 62, 116, 54, 10, '#F6F3EE')
    rr(a, 56, 58, 82, 62, 6, BLUE)
    rr(a, 56, 70, 82, 12, 0, WHITE, shine=False, flat=True)
    text(a, 97, 104, 'ERASER', 13, WHITE)
    a.add('</g>')
    for (x, y, r) in ((18, 126, 3.5), (30, 132, 2.6), (12, 136, 2.2), (42, 138, 3)): circ(a, x, y, r, '#D8D2C8', shine=False)


@pic('obj-mug')
def _(a):  # ☕ is the cup: a tall mug with a handle and a heart
    shadow(a, cy=146, rx=46)
    stroke(a, 'M62,30 q-8,-10 0,-20 M80,30 q-8,-10 0,-20 M98,30 q-8,-10 0,-20', '#B9C2D6', 4, .7)
    a.add(f'<path d="M110,64 C140,62 146,112 112,114" fill="none" stroke="{mix(TEAL, "#1A1430", .12)}" stroke-width="13" stroke-linecap="round"/>')
    path(a, 'M36,40 L114,40 L110,132 C110,140 40,140 40,132Z', TEAL)
    ell(a, 75, 40, 39, 9, '#2B8C88', shine=False); ell(a, 75, 42, 33, 6, '#6B3E26', shine=False)
    heart(a, 75, 86, 14, WHITE)


@pic('obj-glue')
def _(a):  # 🧴 is a lotion bottle: a glue stick with its cap off
    shadow(a, cy=146, rx=50)
    rr(a, 30, 52, 44, 92, 12, '#F6F3EE'); rr(a, 30, 78, 44, 40, 0, YELLOW, shine=False)
    text(a, 52, 104, 'GLUE', 12, '#7A3A00')
    rr(a, 36, 30, 32, 26, 6, '#FFFFFF'); ell(a, 52, 30, 16, 5, '#ECEFF5', shine=False)
    a.add('<g transform="rotate(18 112 90)">')
    rr(a, 92, 66, 40, 64, 12, PURPLE); ell(a, 112, 66, 20, 6, '#7B5CC9', shine=False)
    a.add('</g>')


@pic('obj-marker')
def _(a):  # 🖊️ is a pen: a fat marker with a colourful line
    shadow(a, cy=140, rx=58)
    stroke(a, 'M14,128 C40,112 64,138 92,122', '#F05AA0', 10, .9)
    a.add('<g transform="rotate(-40 92 80)">')
    rr(a, 52, 66, 92, 28, 10, '#F6F3EE')
    rr(a, 112, 64, 36, 32, 10, '#F05AA0')
    path(a, 'M52,70 L36,74 L36,86 L52,90Z', '#D9DEEA', flat=True)
    path(a, 'M36,76 L24,79 L24,81 L36,84Z', '#F05AA0', flat=True)
    rr(a, 64, 74, 40, 12, 4, '#F59BC0', shine=False)
    a.add('</g>')


@pic('obj-pencil-sharpener')
def _(a):  # ✏️🌀: a small sharpener, a pencil in it and a curly shaving
    shadow(a, cy=134, rx=56)
    rr(a, 54, 70, 58, 58, 12, ORANGE)
    circ(a, 70, 99, 11, '#2B2140', shine=False); rr(a, 92, 84, 14, 30, 3, GRAY)
    a.add('<g transform="rotate(-18 70 99)">')
    rr(a, 14, 92, 50, 14, 2, YELLOW, shine=False)
    path(a, 'M64,92 L76,99 L64,106Z', '#F2D2A0', flat=True)
    a.add('</g>')
    stroke(a, 'M118,70 c14,-6 22,8 10,14 c-10,5 -18,-6 -8,-10 c6,-2 8,4 4,6', '#D9A066', 5)


@pic('obj-tablet')
def _(a):  # 📲 is a phone with an arrow: a school tablet with an app grid
    shadow(a, cy=146, rx=58)
    rr(a, 18, 26, 124, 112, 14, '#3B3F52')
    rr(a, 28, 36, 104, 92, 6, '#9FD4FF', shine=False)
    cols = (RED, YELLOW, GREEN, PURPLE, ORANGE, TEAL)
    for i, c in enumerate(cols):
        x, y = 40 + (i % 3) * 30, 48 + (i // 3) * 34
        rr(a, x, y, 22, 22, 6, c, shine=False)
    circ(a, 80, 132, 2.6, '#6A6F86', shine=False)


@pic('obj-glass')
def _(a):  # 🥛 is milk: a clear glass of water
    shadow(a, cy=146, rx=40)
    path(a, 'M42,22 L118,22 L108,138 C108,144 52,144 52,138Z', '#DCEBFA', flat=True)
    path(a, 'M46,62 L114,62 L108,136 C106,140 54,140 52,136Z', '#7CC8FF')
    ell(a, 80, 62, 34, 6, '#A8DBFF', shine=False)
    stroke(a, 'M42,22 L52,138 M118,22 L108,138', '#B7CCE6', 3)
    ell(a, 80, 22, 38, 7, '#EEF6FF', shine=False); stroke(a, 'M42,22 a38,7 0 0 0 76,0 a38,7 0 0 0 -76,0', '#B7CCE6', 3)
    stroke(a, 'M58,34 L64,120', '#FFFFFF', 6, .7)
    for (x, y) in ((88, 100), (96, 84), (84, 118)): circ(a, x, y, 3, '#FFFFFF', shine=False)


@pic('obj-harmonica')
def _(a):  # 🎼 is sheet music: a harmonica with its little holes, and notes
    shadow(a, cy=124, rx=66)
    rr(a, 12, 70, 136, 46, 10, '#D9DEEA')
    rr(a, 12, 84, 136, 18, 0, '#F2B43C', shine=False)
    for i in range(10): rr(a, 18 + i * 13, 88, 8, 10, 2, '#3B2A10', shine=False, flat=True)
    stroke(a, 'M16,76 L144,76', '#FFFFFF', 3, .6)
    note(a, 52, 52, 1.1, PURPLE); note(a, 102, 46, 1.2, BLUE)


@pic('obj-dragonfly')
def _(a):  # 🪰 is a fly: a dragonfly with four long wings
    for (dx, dy, rot) in ((-1, -1, -20), (-1, 1, 14), (1, -1, 20), (1, 1, -14)):
        cx, cy = 80 + dx * 34, 62 + dy * 12
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="11" fill="#CFEFFF" opacity=".85" transform="rotate({rot * dx} {cx} {cy})"/>')
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="11" fill="none" stroke="#7FB8D8" stroke-width="2" transform="rotate({rot * dx} {cx} {cy})"/>')
    for i in range(8): ell(a, 80, 80 + i * 8, 5.5 - i * .25, 5, TEAL, shine=False)
    ell(a, 80, 64, 9, 11, '#2E8F8A')
    circ(a, 80, 46, 11, TEAL); circ(a, 73, 43, 6, '#3A4A9A'); circ(a, 87, 43, 6, '#3A4A9A')
    circ(a, 71, 41, 2, WHITE, shine=False); circ(a, 85, 41, 2, WHITE, shine=False)


@pic('obj-potato-chips')
def _(a):  # 🥔 is a potato: a bag of potato chips with chips spilling out
    shadow(a, cy=146, rx=56)
    path(a, 'M34,24 L118,24 L124,130 L28,130Z', RED)
    path(a, 'M30,20 L122,20 L124,30 L28,30Z', '#C8312E', flat=True); path(a, 'M28,124 L124,124 L126,134 L26,134Z', '#C8312E', flat=True)
    circ(a, 76, 70, 26, YELLOW); text(a, 76, 76, 'CHIPS', 13, '#B2481A')
    for (x, y, rot) in ((116, 128, 20), (136, 134, -10), (128, 116, 40), (100, 138, 5)):
        ell(a, x, y, 12, 8, '#F7C04A', rot=rot); stroke(a, f'M{x - 6},{y} q6,-4 12,0', '#D99A2A', 1.6, .8)


@pic('obj-sausage')
def _(a):  # 🌭 is a hot dog: two sausages on a fork
    shadow(a, cy=140, rx=56)
    ell(a, 80, 126, 64, 12, '#ECEFF5')
    for (cy, rot) in ((96, -8), (114, 6)):
        ell(a, 80, cy, 50, 12, '#C2552F', rot=rot)
        stroke(a, f'M{52},{cy - 4} l6,6 M{72},{cy - 6} l6,6 M{92},{cy - 6} l6,6', '#8E3A1C', 2.4, .9)
        gloss(a, 66, cy - 6, 12, 2.6)
    line(a, 126, 104, 154, 40, GRAY, 6)
    for dx in (-6, 0, 6): line(a, 120 + dx, 116, 124 + dx, 100, GRAY, 3, hi=False)


@pic('obj-lettuce')
def _(a):  # 🥗 is a salad: a whole head of lettuce with wavy leaves
    shadow(a, cy=140, rx=52)
    for (x, y, r, col) in ((48, 92, 34, '#7CCB5A'), (112, 92, 34, '#7CCB5A'), (80, 104, 40, '#8FD866'), (64, 70, 30, '#A5E07A'), (96, 70, 30, '#A5E07A'), (80, 60, 26, '#C3EE98')):
        circ(a, x, y, r, col)
    for d in ('M80,130 L80,72', 'M80,110 L56,84', 'M80,110 L104,84', 'M80,92 L66,74', 'M80,92 L94,74'):
        stroke(a, d, '#E8F7D0', 3, .9)
    stroke(a, 'M24,96 q8,-8 16,0 t16,0 M104,96 q8,-8 16,0 t16,0', '#5BAA3E', 3, .7)


@pic('obj-present')
def _(a):  # 🎁 stays for "gift": "present" is a child holding out a birthday present
    shadow(a)
    k = Kid(shirt=PINK, style='bob', hair=HAIR, eyes='happy', mouth='open', arms=((-20, -16), (20, -16)))
    k.draw(a)
    rr(a, 50, 104, 60, 40, 6, BLUE); rr(a, 76, 104, 8, 40, 0, YELLOW, shine=False, flat=True)
    rr(a, 48, 98, 64, 12, 4, '#3A6FC8'); rr(a, 76, 98, 8, 12, 0, YELLOW, shine=False, flat=True)
    ell(a, 70, 92, 10, 7, YELLOW, rot=-25); ell(a, 90, 92, 10, 7, YELLOW, rot=25); circ(a, 80, 95, 5, GOLD, shine=False)
    circ(a, 48, 122, 6.2, SKIN, shine=False); circ(a, 112, 122, 6.2, SKIN, shine=False)
    sparkle(a, 30, 40, 8); sparkle(a, 132, 34, 6); heart(a, 128, 66, 7, RED)


@pic('obj-bat')
def _(a):  # 🏏 is a cricket bat: a baseball bat and a ball
    shadow(a, cy=140, rx=60)
    a.add('<g transform="rotate(-38 80 80)">')
    path(a, 'M18,72 C40,68 112,70 146,72 C152,72 152,90 146,90 C112,92 40,94 18,88Z', WOOD)
    rr(a, 6, 74, 14, 12, 4, '#8A5A30'); rr(a, 18, 72, 26, 16, 6, '#3B3F52', shine=False)
    a.add('</g>')
    circ(a, 122, 116, 16, WHITE)
    stroke(a, 'M110,106 q6,10 0,20 M134,106 q-6,10 0,20', RED, 2.2)


@pic('obj-racket')
def _(a):  # 🏸 is badminton: a tennis racket with strings and a yellow ball
    shadow(a, cy=146, rx=50)
    a.add('<g transform="rotate(-30 80 80)">')
    line(a, 80, 96, 80, 150, '#3B3F52', 12)
    path(a, 'M72,92 L80,104 L88,92Z', BLUE, flat=True)
    a.add('<ellipse cx="80" cy="56" rx="34" ry="44" fill="#F6F3EE" opacity=".6"/>')
    for d in range(-24, 30, 8): a.add(f'<line x1="{80 + d}" y1="16" x2="{80 + d}" y2="96" stroke="#9AA7C7" stroke-width="1.6"/>')
    for d in range(-32, 40, 8): a.add(f'<line x1="44" y1="{56 + d}" x2="116" y2="{56 + d}" stroke="#9AA7C7" stroke-width="1.6"/>')
    a.add(f'<ellipse cx="80" cy="56" rx="38" ry="48" fill="none" stroke="{BLUE}" stroke-width="9"/>')
    a.add('<ellipse cx="80" cy="56" rx="62" ry="80" fill="none" stroke="none"/>')
    a.add('</g>')
    circ(a, 128, 124, 13, '#D8EA3A'); stroke(a, 'M118,116 q10,8 20,0', WHITE, 2.4)


# ---------- 2026-11-11: Ship or Sheep words that only had their Japanese meaning ----------
@pic('obj-ankle')
def _(a):  # 🦶 is a whole foot: a leg and foot with the ankle circled
    shadow(a, cy=146, rx=50)
    path(a, 'M58,14 L92,14 L94,96 C96,108 102,116 120,120 C140,124 146,132 144,140 C142,146 60,146 54,140 C50,132 56,108 58,96Z', SKIN)
    ell(a, 126, 140, 20, 6, SKIN2, shine=False)
    rr(a, 54, 8, 42, 22, 8, BLUE)
    circ(a, 92, 104, 13, '#FFFFFF', shine=False); a.add(f'<circle cx="92" cy="104" r="17" fill="none" stroke="{RED}" stroke-width="5" stroke-dasharray="7 5"/>')
    circ(a, 92, 104, 7, SKIN2, shine=False)
    a.add(f'<path d="M126,72 L104,92" stroke="{RED}" stroke-width="5" stroke-linecap="round"/><path d="M104,92 l2,-11 M104,92 l11,-2" stroke="{RED}" stroke-width="5" stroke-linecap="round"/>')


@pic('obj-coal')
def _(a):  # 🪨 is any rock: black lumps of coal glowing in a little stove
    shadow(a, cy=146, rx=58)
    rr(a, 22, 92, 116, 50, 10, '#5A6378')
    rr(a, 28, 98, 104, 10, 4, '#3E4558', shine=False)
    for (x, y, r) in ((48, 84, 18), (80, 78, 22), (112, 84, 18), (64, 64, 16), (96, 62, 17), (80, 46, 14)):
        circ(a, x, y, r, '#2E3140')
    for (x, y) in ((56, 92), (88, 90), (74, 70), (104, 74)):
        circ(a, x, y, 5, ORANGE, shine=False); circ(a, x, y, 2.5, YELLOW, shine=False)
    for (x, h) in ((60, 18), (84, 24), (104, 16)):
        path(a, f'M{x - 7},38 Q{x},{38 - h} {x + 7},38 Q{x},30 {x - 7},38Z', ORANGE, flat=True)


@pic('obj-drone')
def _(a):  # 🚁 is a helicopter: a small drone with four propellers and a camera
    shadow(a, cy=146, rx=50)
    for (x, y) in ((28, 52), (132, 52), (40, 88), (120, 88)):
        line(a, 80, 74, x, y, '#5A6378', 7)
        ell(a, x, y - 8, 22, 4, '#C9D3E8', shine=False); circ(a, x, y - 6, 5, '#3E4558', shine=False)
    rr(a, 56, 60, 48, 30, 12, WHITE)
    circ(a, 80, 98, 10, '#3E4558'); circ(a, 80, 98, 5, '#7CC8FF', shine=False)
    circ(a, 68, 70, 3, RED, shine=False); circ(a, 92, 70, 3, GREEN, shine=False)
    for x in (66, 94): line(a, x, 90, x - (8 if x < 80 else -8), 112, '#5A6378', 4, hi=False)


@pic('obj-fig')
def _(a):  # (no fig emoji) a whole purple fig and a half showing the pink inside
    shadow(a, cy=146, rx=56)
    path(a, 'M54,30 C70,40 92,76 92,104 C92,132 74,142 54,142 C34,142 16,132 16,104 C16,76 38,40 54,30Z', '#7E4A8C')
    line(a, 54, 32, 58, 18, '#6C8F3A', 6, hi=False)
    path(a, 'M112,52 C126,60 144,88 144,110 C144,132 130,142 112,142 C94,142 80,132 80,110 C80,88 98,60 112,52Z', '#8B5A9A')
    path(a, 'M112,62 C123,70 136,92 136,110 C136,128 125,134 112,134 C99,134 88,128 88,110 C88,92 101,70 112,62Z', '#F59BB0', flat=True)
    path(a, 'M112,76 C119,82 126,96 126,110 C126,122 120,126 112,126 C104,126 98,122 98,110 C98,96 105,82 112,76Z', '#E85A7A', flat=True)
    for (x, y) in ((106, 96), (118, 100), (110, 110), (120, 114), (104, 118), (114, 120), (112, 88)):
        ell(a, x, y, 1.6, 2.4, CREAM, shine=False)


@pic('obj-lily')
def _(a):  # 🪷 is a lotus: a white-and-pink lily with six wide petals on a green stem
    shadow(a, cy=148, rx=34)
    line(a, 80, 146, 80, 90, '#55A85A', 7)
    ell(a, 60, 126, 20, 7, '#6CC070', rot=-30); ell(a, 100, 118, 20, 7, '#6CC070', rot=30)
    for ang in range(30, 390, 60):
        a.add(f'<g transform="rotate({ang} 80 64)">')
        path(a, 'M80,64 C64,52 64,26 80,8 C96,26 96,52 80,64Z', '#FFD3E4')
        path(a, 'M80,60 C72,50 72,32 80,18 C88,32 88,50 80,60Z', '#FFFFFF', flat=True)
        a.add('</g>')
    for ang in (0, 60, 120, 180, 240, 300):
        x = 80 + 13 * math.cos(math.radians(ang)); y = 64 + 13 * math.sin(math.radians(ang))
        line(a, 80, 64, x, y, '#6CA04A', 2, hi=False); ell(a, x, y, 3.4, 2.2, ORANGE, shine=False)
    circ(a, 80, 64, 5, '#C6E07A', shine=False)


@pic('obj-liver')
def _(a):  # 🫀 is the heart: a big smiling liver (the organ, レバー)
    shadow(a, cy=136, rx=58)
    path(a, 'M14,74 C20,48 72,40 120,50 C146,56 154,74 140,94 C120,124 72,124 44,114 C22,106 10,92 14,74Z', '#A23E3E')
    stroke(a, 'M86,52 C88,76 92,100 98,118', '#7A2B2B', 3, .8)
    for x in (52, 72): a.add(f'<ellipse cx="{x}" cy="80" rx="3.4" ry="4.4" fill="{INK}"/><circle cx="{x + 1.2}" cy="78.5" r="1.3" fill="#fff"/>')
    stroke(a, 'M54,92 Q62,99 70,92', INK, 2.6)
    a.add(f'<ellipse cx="44" cy="90" rx="5" ry="3" fill="{BLUSH}" opacity=".6"/><ellipse cx="80" cy="90" rx="5" ry="3" fill="{BLUSH}" opacity=".6"/>')


@pic('obj-lighter')
def _(a):  # 🔥 is fire: a lighter with its little flame
    shadow(a, cy=146, rx=34)
    rr(a, 54, 66, 52, 78, 10, BLUE)
    rr(a, 58, 44, 44, 26, 4, GRAY)
    rr(a, 62, 50, 12, 14, 3, '#5A6378', shine=False)
    circ(a, 92, 56, 8, '#6A7590'); stroke(a, 'M86,52 L98,60 M86,58 L98,52', '#4A5470', 1.4)
    path(a, 'M68,44 C56,32 64,18 70,6 C74,18 84,22 80,34 C78,40 74,44 68,44Z', ORANGE)
    path(a, 'M69,42 C64,34 68,26 71,20 C74,28 78,32 74,38 C73,40 71,42 69,42Z', YELLOW, flat=True)
    gloss(a, 66, 84, 4, 14)


@pic('obj-boss')
def _(a):  # 👔 is a tie: a boss in a suit with a tie, pointing and smiling
    shadow(a)
    k = Kid(shirt='#3E4558', hair=HAIR2, eyes='dot', mouth='smile', brows='up', arms=((-24, -14), (34, -46)))
    k.mid.append(lambda a: (path(a, 'M-8,-41 L0,-30 L8,-41Z', WHITE, flat=True), path(a, 'M-3,-38 L3,-38 L5,-18 L0,-12 L-5,-18Z', RED)))
    k.draw(a)
    sparkle(a, 132, 26, 6)


@pic('obj-pound')
def _(a):  # 💷 is a banknote: a British one-pound coin with £1
    shadow(a, cy=146, rx=48)
    circ(a, 80, 80, 58, GOLD)
    circ(a, 80, 80, 48, '#F7CF63', shine=False)
    a.add(f'<circle cx="80" cy="80" r="52" fill="none" stroke="#C9922A" stroke-width="3" stroke-dasharray="4 4"/>')
    text(a, 80, 100, '£1', 50, '#9A6A16')
    gloss(a, 56, 44, 14, 6)


@pic('obj-itch')
def _(a):  # 🦟 is a mosquito: a child scratching an itchy red bite
    shadow(a)
    k = Kid(shirt=GREEN, eyes='closed', mouth='wavy', brows='worry', arms=((-24, -14), (14, -30)))
    k.draw(a)
    circ(a, 92, 106, 6, '#F27A7A', shine=False)
    for (x, y) in ((104, 92), (110, 104), (104, 116)): stroke(a, f'M{x},{y} l8,-3', RED, 2.4)
    a.add(f'<g transform="translate(130 34)"><ellipse cx="0" cy="0" rx="6" ry="3" fill="{INK}"/><ellipse cx="-3" cy="-5" rx="5" ry="2.4" fill="#CFEFFF" transform="rotate(-30 -3 -5)"/><ellipse cx="3" cy="-5" rx="5" ry="2.4" fill="#CFEFFF" transform="rotate(30 3 -5)"/><line x1="6" y1="1" x2="13" y2="5" stroke="{INK}" stroke-width="1.4"/></g>')


# ======================= Batch 3 (2026-11-13): clearer pictures for ambiguous words =======================
# Only NEW pictures below: nothing above changes. Past-tense rows (ate|eat, saw|see …) use the verb's picture
# through PAST_FORMS in src/arcade/data/vocabEmoji.ts; north/south/east/west each get a compass with ONE bright needle
# (before this, the text "N" borrowed the alphabet's nose, "S" the sun, "E" the elephant, "W" the whale).

@pic('act-eat')
def _(a):
    shadow(a, rx=56)
    rr(a, 30, 112, 100, 12, 5, WOOD)  # table
    k = Kid(x=80, y=118, s=1.0, shirt=ORANGE, legs='none', eyes='happy', mouth='open', arms=((-22, -30), (24, -34)), style='bob', hair='#7A4A2B')
    def bowl_sticks(a):
        path(a, 'M-26,-26 Q-26,-6 -6,-6 L4,-6 Q22,-6 22,-26Z', WHITE)          # rice bowl held up
        path(a, 'M-26,-26 Q-2,-34 22,-26 Q-2,-20 -26,-26Z', '#FFFFFF', flat=True)
        for (x, y) in ((-16, -29), (-8, -31), (0, -31), (8, -30), (14, -28), (-12, -27), (4, -28)): ell(a, x, y, 3, 2.1, '#FFFFFF', shine=False)
        rr(a, -24, -18, 44, 4, 2, RED, shine=False, flat=True)
        line(a, 22, -36, 2, -56, WOOD, 3.2, hi=False); line(a, 26, -34, 6, -55, WOOD, 3.2, hi=False)  # chopsticks to the mouth
        ell(a, 4, -55, 3.4, 2.4, '#FFFFFF', shine=False)
    k.front.append(bowl_sticks)
    k.draw(a)
    for (x, y, s) in ((126, 54, 6), (36, 46, 5)): sparkle(a, x, y, s)


@pic('act-see')
def _(a):
    shadow(a, cx=58, rx=44)
    # a rainbow far away (what the child sees)
    for (r, c) in ((44, RED), (37, ORANGE), (30, YELLOW), (23, GREEN), (16, BLUE)):
        stroke(a, f'M{110 - r},{70} A{r},{r} 0 0 1 {110 + r},{70}', c, 7)
    ell(a, 72, 72, 11, 7, WHITE, shine=False); ell(a, 148, 72, 10, 7, WHITE, shine=False)
    k = Kid(x=52, s=1.0, shirt=TEAL, eyes='wide', mouth='o', arms=((-24, -12), (30, -66)), brows='up')
    k.draw(a)
    # sight lines from the eyes to the rainbow
    for (dy, op) in ((-6, .9), (6, .6)): stroke(a, f'M70,{80 + dy} L86,{76 + dy * 1.4}', '#9AA7C7', 2.6, op)


@pic('act-enjoy')
def _(a):
    shadow(a, rx=50)
    k = Kid(shirt=PINK, eyes='happy', mouth='laugh', arms=((-34, -66), (34, -66)), style='spiky', hair=HAIR2, legs='stand')
    k.draw(a)
    for (x, y, c, r) in ((30, 30, YELLOW, 6), (130, 26, GREEN, 5), (22, 70, BLUE, 4), (140, 64, RED, 5), (54, 16, PURPLE, 4), (110, 12, ORANGE, 4)):
        rr(a, x - r, y - r / 2, r * 2, r, 1.5, c, shine=False, rot=(x * 7) % 60 - 30)
    note(a, 124, 98, .9, PURPLE); note(a, 30, 104, .8, TEAL)
    sparkle(a, 80, 8, 7)


@pic('act-play')
def _(a):
    shadow(a, cx=72, rx=58)
    k = Kid(x=66, s=1.0, shirt=GREEN, legs='run', eyes='dot', mouth='open', arms=((-30, -28), (28, -20)), brows='up')
    k.draw(a)
    # a soccer ball flying away from the foot
    circ(a, 128, 112, 15, WHITE)
    path(a, 'M128,104 L134,108 L132,115 L124,115 L122,108Z', INK, flat=True)
    for (x1, y1, x2, y2) in ((128, 104, 128, 97), (134, 108, 142, 106), (132, 115, 137, 122), (124, 115, 119, 122), (122, 108, 114, 106)):
        stroke(a, f'M{x1},{y1} L{x2},{y2}', INK, 1.8)
    for (r, op) in ((22, .7), (30, .4)): stroke(a, f'M{128 - r},{100} q-6,10 0,22', '#9AA7C7', 2.6, op)


@pic('act-watch')
def _(a):
    shadow(a, cx=84, rx=66)
    # a TV with a show on it
    rr(a, 90, 34, 64, 50, 7, NAVY); rr(a, 96, 40, 52, 38, 4, '#7FD0FF', shine=False, flat=True)
    circ(a, 112, 66, 7, YELLOW, shine=False); path(a, 'M120,78 L132,56 L144,78Z', GREEN, flat=True)
    rr(a, 114, 84, 16, 8, 2, STEEL, shine=False); rr(a, 104, 92, 36, 5, 2, STEEL)
    k = Kid(x=52, y=146, s=.98, shirt=RED, legs='sit', eyes='wide', mouth='smile', arms=((-14, -10), (26, -26)), style='bun')
    def snack(a):
        path(a, 'M18,-36 L34,-36 L31,-20 L21,-20Z', '#FFFFFF')
        for x in (21, 26, 31): ell(a, x, -38, 3.4, 2.6, '#FFE3A3', shine=False)
    k.front.append(snack)
    k.draw(a)
    for (dy, op) in ((-4, .9), (6, .6)): stroke(a, f'M70,{70 + dy} L88,{62 + dy}', '#9AA7C7', 2.6, op)


def building(a, x, y, w, h, wall, roof):
    rr(a, x, y, w, h, 5, wall)
    rr(a, x - 4, y - 10, w + 8, 14, 4, roof)


@pic('place-police-station')
def _(a):
    shadow(a, cy=148, rx=66)
    building(a, 18, 48, 124, 98, '#E9EEF8', NAVY)
    # big police badge sign + red lamp
    rr(a, 52, 18, 56, 24, 6, NAVY); star(a, 80, 30, 9, GOLD, pts=5)
    circ(a, 80, 8, 6, RED)
    for x in (30, 60, 100, 130):
        if x in (30, 130): rr(a, x - 8, 66, 18, 18, 3, '#9FD3FF', shine=False, flat=True)
    rr(a, 62, 98, 36, 48, 3, '#3B4F8F')  # door
    rr(a, 30, 102, 22, 18, 3, '#9FD3FF', shine=False, flat=True); rr(a, 108, 102, 22, 18, 3, '#9FD3FF', shine=False, flat=True)
    rr(a, 50, 56, 60, 26, 4, WHITE, shine=False); text(a, 80, 74, 'POLICE', 13, NAVY)


@pic('place-police-box')
def _(a):
    shadow(a, cy=148, rx=50)
    # a small Japanese koban: one room, a red lamp on top, a pointed roof
    path(a, 'M30,64 L80,40 L130,64Z', '#5C6F9E')
    rr(a, 38, 62, 84, 84, 5, '#F2E6D2')
    circ(a, 80, 34, 8, RED)
    rr(a, 54, 72, 52, 18, 4, NAVY, shine=False); star(a, 80, 81, 6, GOLD)
    rr(a, 62, 98, 36, 48, 3, '#7A5A3B'); rr(a, 66, 104, 28, 18, 2, '#9FD3FF', shine=False, flat=True)
    Kid(x=134, y=148, s=.62, shirt=NAVY, eyes='happy', mouth='smile', arms=((-24, -20), (22, -48)), style='short', hair=HAIR2,
        pants=NAVY).draw(a)


@pic('place-fire-station')
def _(a):
    shadow(a, cy=148, rx=68)
    building(a, 14, 44, 132, 102, '#F6E3DA', RED)
    # siren light + bell sign
    rr(a, 56, 16, 48, 22, 6, RED); circ(a, 80, 27, 7, GOLD)
    # two garage doors, one open with a fire truck nose
    rr(a, 24, 74, 50, 72, 4, '#E7E1DA', shine=False)
    for i in range(5): rr(a, 26, 78 + i * 13, 46, 3, 1, '#C9C1B8', shine=False, flat=True)
    rr(a, 86, 74, 50, 72, 4, '#3A2E40', shine=False, flat=True)
    rr(a, 90, 96, 42, 46, 6, RED); rr(a, 96, 102, 30, 14, 3, '#9FD3FF', shine=False, flat=True)
    circ(a, 98, 140, 7, INK, shine=False); circ(a, 124, 140, 7, INK, shine=False)
    rr(a, 92, 92, 38, 5, 2, '#C8CFE0', shine=False)  # ladder on top
    circ(a, 104, 90, 3, '#7FC4FF', shine=False)


@pic('place-temple')
def _(a):
    shadow(a, cy=150, rx=70)
    # a Japanese temple hall: stone base, wooden pillars, big curved tiled roof
    rr(a, 14, 128, 132, 18, 3, '#C9C2B6')
    rr(a, 26, 76, 108, 54, 3, '#E9D9BE')
    for x in (32, 56, 98, 122): rr(a, x, 76, 6, 52, 2, '#8A3B2B', shine=False)
    rr(a, 66, 92, 28, 36, 2, '#7A5A3B', shine=False)
    path(a, 'M4,82 Q20,74 30,58 L130,58 Q140,74 156,82 Q80,72 4,82Z', '#4A4F63')
    path(a, 'M30,58 Q48,50 54,36 L106,36 Q112,50 130,58Z', '#5A6075')
    path(a, 'M54,36 Q66,30 70,22 L90,22 Q94,30 106,36Z', '#4A4F63')
    circ(a, 80, 16, 5, GOLD)
    # incense smoke
    stroke(a, 'M80,140 q-6,-6 0,-12 q6,-6 0,-12', '#B9C2D6', 2.4, .7)


@pic('obj-fried-noodles')
def _(a):
    shadow(a, cy=140, rx=64)
    ell(a, 80, 118, 66, 20, WHITE)                       # plate
    ell(a, 80, 112, 52, 16, '#C9853F', shine=False)      # sauce-brown noodles
    for i in range(9):
        x = 38 + i * 10
        stroke(a, f'M{x},{100 + (i % 3) * 3} q6,8 2,16 q-4,6 4,10', '#A9662B', 3.2)
    for (x, y) in ((56, 104), (98, 100), (78, 114)): ell(a, x, y, 7, 4, GREEN, shine=False)       # cabbage
    for (x, y) in ((70, 98), (104, 112)): rr(a, x, y, 10, 5, 2, PINK, shine=False)                # pork
    for (x, y) in ((86, 96), (64, 116)): rr(a, x, y, 7, 3, 1.5, RED, shine=False, flat=True)      # pickled ginger
    line(a, 116, 60, 70, 104, WOOD, 4, hi=False); line(a, 124, 64, 78, 106, WOOD, 4, hi=False)  # chopsticks
    for (x, op) in ((62, .8), (84, .6), (102, .7)): stroke(a, f'M{x},86 q-6,-8 0,-16 q6,-8 0,-16', '#C5CDDC', 2.4, op)


@pic('obj-salmon')
def _(a):
    shadow(a, cy=136, rx=62)
    # a whole salmon: silver-pink body, salmon-pink belly, a tail
    path(a, 'M18,86 Q50,50 112,64 Q132,70 140,82 Q132,96 112,100 Q50,116 18,86Z', '#F28C6B')
    path(a, 'M22,88 Q54,108 112,98 Q130,94 138,84 Q120,92 100,92 Q50,96 22,88Z', '#FBC0A6', flat=True)
    path(a, 'M136,82 L156,62 L152,84 L156,104Z', '#E2765A')
    for i in range(5): stroke(a, f'M{46 + i * 14},74 q4,6 0,12', '#FFFFFF', 1.8, .5)
    circ(a, 36, 80, 6, WHITE, shine=False); circ(a, 37, 80, 3.4, INK, shine=False)
    stroke(a, 'M24,92 q6,4 12,2', MOUTH, 2.2)
    path(a, 'M70,62 L84,46 L92,64Z', '#E2765A'); path(a, 'M74,102 L84,116 L92,100Z', '#E2765A')
    # a cut slice beside it, so it reads as the food too
    path(a, 'M100,118 Q120,108 142,118 Q120,132 100,118Z', '#FF8F6B')
    for i in range(4): stroke(a, f'M{108 + i * 9},113 q3,5 0,10', '#FFFFFF', 1.8, .8)


@pic('obj-grilled-fish')
def _(a):
    shadow(a, cy=136, rx=66)
    rr(a, 12, 100, 136, 30, 8, '#4A5A8A')                # long Japanese plate
    path(a, 'M24,98 Q52,70 104,80 Q120,84 126,94 Q120,104 104,106 Q52,116 24,98Z', '#C98A4F')
    path(a, 'M124,94 L144,78 L140,96 L144,112Z', '#A86B3A')
    for i in range(5): stroke(a, f'M{48 + i * 13},84 L{42 + i * 13},104', '#6B3A1E', 3, .8)   # grill marks
    circ(a, 40, 92, 5, WHITE, shine=False); circ(a, 41, 92, 2.6, INK, shine=False)
    ell(a, 30, 112, 8, 5, '#FFFFFF', shine=False); ell(a, 32, 110, 3, 2, '#F6E27A', shine=False)  # grated radish + lemon
    for (x, op) in ((60, .8), (84, .6), (106, .7)): stroke(a, f'M{x},70 q-6,-8 0,-16 q6,-8 0,-16', '#C5CDDC', 2.4, op)


@pic('obj-desk')
def _(a):
    shadow(a, cy=150, rx=60)
    # a Japanese school desk: wooden top, metal frame, a pencil and a notebook on it
    path(a, 'M26,64 L134,64 L146,80 L14,80Z', WOOD)
    rr(a, 14, 80, 132, 8, 2, '#B98450', shine=False)
    rr(a, 30, 88, 100, 18, 3, '#9AA6BF')                 # drawer box
    for x in (22, 134): line(a, x, 88, x, 146, STEEL, 6)
    for x in (34, 122): line(a, x, 104, x, 140, STEEL, 5)
    line(a, 22, 132, 134, 132, STEEL, 4)
    path(a, 'M48,60 L86,60 L92,72 L42,72Z', '#FFFFFF')  # notebook
    stroke(a, 'M52,64 L84,64 M50,68 L86,68', '#B9C8E6', 1.6)
    line(a, 98, 70, 124, 62, YELLOW, 5, hi=False); path(a, 'M124,62 L130,60 L126,65Z', INK, flat=True)


def compass(a, d):
    shadow(a, cy=150, rx=56)
    circ(a, 80, 84, 62, '#E9EEF8')
    circ(a, 80, 84, 52, WHITE, shine=False)
    # letter centres 37 from the middle (outside the needle), baselines nudged by size so each letter sits centred
    pts = {'N': (80, 47), 'E': (117, 84), 'S': (80, 121), 'W': (43, 84)}
    for k, (x, y) in pts.items():
        on = k == d; size = 22 if on else 14
        text(a, x, y + size * .36, k, size, RED if on else '#9AA3BC')
    ang = {'N': 0, 'E': 90, 'S': 180, 'W': 270}[d]
    a.add(f'<g transform="rotate({ang} 80 84)">')
    path(a, 'M80,58 L89,84 L80,89 L71,84Z', RED)          # the bright needle points to the direction (stops before the letter)
    path(a, 'M80,110 L89,84 L80,79 L71,84Z', '#C7CEDF')    # the other end stays pale
    a.add('</g>')
    circ(a, 80, 84, 7, GOLD)


@pic('pos-north')
def _(a): compass(a, 'N')
@pic('pos-south')
def _(a): compass(a, 'S')
@pic('pos-east')
def _(a): compass(a, 'E')
@pic('pos-west')
def _(a): compass(a, 'W')


# ---------- fitted frames (trim the empty margin) ----------
# Each picture's visible drawing bounds (x0, y0, x1, y1) in the 160 box, measured from the rendered pixels
# (strokes and the soft shadow included). The frame (viewBox) becomes the smallest square around them plus PAD,
# so a picture fills its card like a 3D emoji does. Members of a SET share one frame, so they stay the same size.
# A picture missing here keeps the full 0 0 160 160 frame (safe). After changing a drawing, re-measure it:
# open the SVG in a browser, draw it on a canvas and take the bounds of the pixels with alpha > 10.
FIT = {
    'obj-ankle': (30, 7, 146, 153),
    'obj-coal': (22, 18, 138, 153),
    'obj-drone': (6, 30, 154, 153),
    'obj-fig': (16, 18, 144, 153),
    'obj-lily': (24, 8, 136, 155),
    'obj-liver': (13, 46, 147, 143),
    'obj-lighter': (46, 6, 114, 153),
    'obj-boss': (46, 20, 138, 157),
    'obj-pound': (22, 22, 138, 153),
    'obj-itch': (46, 24.5, 143, 157),
    'act-buy': (14.5, 42, 158, 159),
    'act-catch': (34, 8, 138, 159),
    'act-come': (8, 49, 147.5, 159),
    'act-cook': (24.5, 18.5, 145, 159),
    'act-get': (18.5, 21, 146, 159),
    'act-go': (0, 44, 160, 159),
    'act-have': (27, 24, 135, 159),
    'act-help': (20.5, 24.5, 145.5, 159),
    'act-join': (2.5, 20, 160, 159),
    'act-jump': (28.5, 18.5, 139.5, 154),
    'act-live': (18, 0, 147, 159),
    'act-look': (20, 21, 155, 159),
    'act-make': (18.5, 38, 158, 159),
    'act-practice': (11.5, 11.5, 149.5, 159),
    'act-save': (0, 39.5, 156, 152),
    'act-turn': (44, 46, 160, 160),
    'act-visit': (18.5, 18, 160, 159),
    'act-want': (18.5, 12, 150, 159),
    'act-work': (34, 31.5, 126, 159),
    'adj-brave': (18, 28, 151.5, 159),
    'adj-exciting': (0, 18, 160, 152),
    'adj-famous': (6, 6, 154, 157),
    'adj-interesting': (23.5, 18, 142, 159),
    'adj-international': (4, 9, 156, 159),
    'adj-kind': (11, 1, 152.5, 159),
    'adj-old': (28, 7, 151, 155),
    'adj-shy': (4, 6, 154, 159),
    'adj-smart': (19, 7.5, 148, 159),
    'body-head': (3.5, 3.5, 156.5, 156.5),
    'body-knee': (3.5, 3.5, 156.5, 156.5),
    'body-neck': (3.5, 3.5, 156.5, 156.5),
    'body-shoulder': (3.5, 3.5, 156.5, 156.5),
    'body-toe': (3.5, 3.5, 156.5, 156.5),
    'eco-reduce': (7, 7, 152, 155),
    'eco-refuse': (7, 7, 160, 159),
    'eco-reuse': (7, 7, 138, 159),
    'feel-bored': (10, 18, 152, 159),
    'feel-busy': (20, 1.5, 146, 159),
    'feel-excited': (7, 12.5, 152, 159),
    'feel-fine': (21, 27, 139, 159),
    'feel-hungry': (34, 3, 159, 159),
    'feel-nervous': (34, 26, 126, 159),
    'feel-thirsty': (24.5, 30, 148, 159),
    'idea-always': (14, 12, 152, 149),
    'idea-fun': (14.5, 15, 150.5, 159),
    'idea-future': (16, 17, 160, 159),
    'idea-memory': (24, 29, 145, 159),
    'idea-never': (14, 12, 152, 149),
    'idea-popular': (8, 10, 152, 159),
    'idea-sometimes': (14, 12, 152, 149),
    'idea-usually': (14, 12, 152, 149),
    'idea-volunteer-day': (12.5, 34, 147.5, 159),
    'idea-wish': (25, 6, 152, 159),
    'job-artist': (10, 42, 148, 159),
    'job-baker': (32.5, 8, 127.5, 159),
    'job-baseball-player': (34, 29.5, 160, 159),
    'job-comedian': (2.5, 14, 156, 159),
    'job-flight-attendant': (30.5, 46, 151.5, 159),
    'job-programmer': (16, 19, 144, 159),
    'job-researcher': (6, 51, 154, 159),
    'job-scientist': (34, 5, 132, 159),
    'job-singer': (14, 0, 147.5, 150),
    'job-vet': (34, 26, 137, 159),
    'job-writer': (10, 9, 150, 159),
    'job-zookeeper': (14, 31.5, 142.5, 159),
    'obj-beef-bowl': (19.5, 57, 140, 151),
    'obj-cream-puff': (25.5, 36, 134, 147),
    'obj-grilled-eel': (18.5, 27.5, 150.5, 151),
    'obj-soba': (10, 31.5, 160, 151),
    'obj-uniform': (10, 10, 150, 157),
    'obj-calculator': (38.0, 14.0, 122.0, 157.0),
    'obj-pencil-case': (18.0, 16.0, 142.0, 149.0),
    'obj-stapler': (13.0, 61.0, 150.5, 143.0),
    'obj-eraser': (10.0, 48.0, 142.0, 143.0),
    'obj-mug': (34.0, 8.0, 142.0, 155.0),
    'obj-glue': (30.0, 25.0, 139.0, 155.0),
    'obj-marker': (9.0, 36.0, 141.0, 149.0),
    'obj-pencil-sharpener': (15.0, 66.0, 136.5, 143.0),
    'obj-tablet': (18.0, 26.0, 142.0, 155.0),
    'obj-glass': (40.0, 13.5, 120.0, 155.0),
    'obj-harmonica': (12.0, 20.0, 148.0, 133.0),
    'obj-dragonfly': (12.0, 33.0, 148.0, 141.0),
    'obj-potato-chips': (24.5, 20.0, 148.0, 155.0),
    'obj-sausage': (16.0, 37.0, 157.0, 149.0),
    'obj-lettuce': (14.0, 34.0, 146.0, 149.0),
    'obj-present': (22.0, 28.0, 138.0, 159.0),
    'obj-bat': (19.5, 32.0, 139.5, 149.0),
    'obj-racket': (20.0, 9.0, 141.0, 155.0),
    'place-bookstore': (4, 13.5, 156, 157),
    'place-playground': (4, 18, 156, 152),
    'place-school-nurses-office': (4, 14, 153.5, 159),
    'play-jump-rope': (39.5, 24, 125.5, 159),
    'play-swinging': (24.5, 16.5, 138.5, 159),
    'pos-by': (14, 70, 157, 159),
    'pos-in': (30, 42.5, 130, 159),
    'pos-on': (30, 21, 130, 159),
    'pos-under': (24.5, 48, 135.5, 159),
    'school-entrance-ceremony': (0, 0, 160, 159),
    'school-evacuation-drill': (14, 14, 154, 159),
    'school-festival': (0, 17, 160, 159),
    'school-integrated-studies': (7.5, 18, 156, 159),
    'school-moral-education': (34, 5, 154, 159),
    'talk-excuse-me': (8, 20, 159, 159),
    'talk-friends': (16.5, 24.5, 143.5, 159),
    'talk-goodbye': (0, 14, 160, 157),
    'talk-me-too': (10, 14, 152, 159),
    'talk-pardon': (18, 18, 160, 159),
    'talk-youre-welcome': (6, 14, 147, 159),
    # Batch 3 (2026-11-13), measured the same way
    'act-eat': (24.5, 23, 135.5, 159),
    'act-see': (14.5, 22.5, 158, 159),
    'act-enjoy': (18, 1, 145.5, 159),
    'act-play': (14.5, 51, 143, 159),
    'act-watch': (19, 34, 154, 159),
    'place-police-station': (14, 2, 146, 157),
    'place-police-box': (30, 26, 152.5, 157),
    'place-fire-station': (10, 16, 150, 157),
    'place-temple': (4, 11, 156, 159),
    'obj-fried-noodles': (14, 53, 146, 149),
    'obj-salmon': (18, 46, 156, 145),
    'obj-grilled-fish': (12, 37, 148, 145),
    'obj-desk': (14, 59.5, 146, 159),
    'pos-north': (18, 22, 142, 159),
    'pos-south': (18, 22, 142, 159),
    'pos-east': (18, 22, 142, 159),
    'pos-west': (18, 22, 142, 159),
}
FIT_SETS = [
    ('pos-in', 'pos-on', 'pos-under', 'pos-by'),
    ('idea-always', 'idea-usually', 'idea-sometimes', 'idea-never'),
    ('body-head', 'body-neck', 'body-shoulder', 'body-knee', 'body-toe'),
    ('eco-reduce', 'eco-reuse', 'eco-refuse'),
    ('pos-north', 'pos-south', 'pos-east', 'pos-west'),
]
PAD = 3

def fitted_view(name):
    group = next((g for g in FIT_SETS if name in g), (name,))
    bs = [FIT[n] for n in group if n in FIT]
    if not bs: return '0 0 160 160'
    x0 = min(b[0] for b in bs); y0 = min(b[1] for b in bs); x1 = max(b[2] for b in bs); y1 = max(b[3] for b in bs)
    side = min(160, max(x1 - x0, y1 - y0) + 2 * PAD)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return f'{cx - side / 2:.1f} {cy - side / 2:.1f} {side:.1f} {side:.1f}'


TITLES = {}
if __name__ == '__main__':
    want = set(sys.argv[1:])
    os.makedirs(OUT, exist_ok=True)
    n = 0
    for name, fn in P.items():
        if want and not any(name.endswith(w) or name == w for w in want): continue
        a = Art(); fn(a)
        open(os.path.join(OUT, name + '.svg'), 'w', encoding='utf-8', newline='\n').write(a.svg(name.split('-', 1)[1].replace('-', ' '), fitted_view(name)))
        n += 1
    print(f'wrote {n} pictures to {os.path.normpath(OUT)}')
