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
        elif self.legs == 'walk':  # Batch 9: a calm step (between 'stand' and 'run')
            line(a, -6, -14, -13, -4, self.pants, 9); line(a, 7, -14, 11, -3, self.pants, 9)
            ell(a, -16, -3, 8.5, 5, INK, shine=False, rot=-8); ell(a, 13, -2, 8.5, 5, INK, shine=False)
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
            elif e == 'tired':  # Batch 6: heavy half-closed eyes with little shadows under them
                path(a, f'M{x - 4.6},-63 Q{x},-64.5 {x + 4.6},-63 Q{x},-58 {x - 4.6},-63Z', INK, flat=True)
                stroke(a, f'M{x - 5.5},-64 L{x + 5.5},-64', INK, 2.6)
                stroke(a, f'M{x - 4},-56.5 Q{x},-55 {x + 4},-56.5', '#B9A3C9', 1.8)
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
        # Batch 6 (feelings set, 2026-11-15): new mouths and brows only; the ones above are unchanged
        elif m == 'frown': stroke(a, 'M-6,-49 Q0,-55 6,-49', INK, 2.6)
        elif m == 'yawn': a.add(f'<ellipse cx="0" cy="-50" rx="4.6" ry="6" fill="{MOUTH}"/>'); path(a, 'M-2.6,-46 Q0,-44.6 2.6,-46 Q0,-48 -2.6,-46Z', '#FF8A8A', flat=True)
        elif m == 'teeth':
            a.add('<rect x="-8" y="-55" width="16" height="7" rx="2.4" fill="#FFFFFF"/>')
            stroke(a, 'M-8,-55 h16 v7 h-16Z M-2.7,-55 v7 M2.7,-55 v7', INK, 1.6)
        elif m == 'big-o': a.add(f'<ellipse cx="0" cy="-50" rx="5" ry="6.4" fill="{MOUTH}"/>')
        if self.brows == 'angry':
            stroke(a, 'M-16,-76 L-5,-71', INK, 2.8); stroke(a, 'M16,-76 L5,-71', INK, 2.8)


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
    # mirrored wings (Dec 2026 fix: the right pair used to tilt the same way as the left pair)
    for (dx, dy, ang) in ((-1, -1, 20), (-1, 1, -14), (1, -1, 20), (1, 1, -14)):
        cx, cy = 80 + dx * 34, 62 + dy * 12
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="11" fill="#CFEFFF" opacity=".85" transform="rotate({ang * -dx} {cx} {cy})"/>')
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="34" ry="11" fill="none" stroke="#7FB8D8" stroke-width="2" transform="rotate({ang * -dx} {cx} {cy})"/>')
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


# ---------- 2026-11-14: Renjith's list — daily routine, town, seasons, Japan, the world ----------
# 🕒 the daily routine set: the same little clock in the top-right corner of every routine (white face = day,
#    navy face = evening), so the set reads as "my day" and the time is something to talk about.
def clock_badge(a, cx, cy, r, hh, mm=0, night=False):
    face = '#2E3B73' if night else '#FFFFFF'; ink = '#FFFFFF' if night else INK
    circ(a, cx, cy, r + 3, ORANGE if not night else PURPLE, shine=False)
    a.add(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{face}"/>')
    for i in range(12):
        t = math.radians(i * 30); a.add(f'<circle cx="{cx + (r - 3) * math.sin(t):.1f}" cy="{cy - (r - 3) * math.cos(t):.1f}" r="{1.3 if i % 3 else 1.9}" fill="{ink}" opacity=".7"/>')
    ha = math.radians((hh % 12 + mm / 60) * 30); ma = math.radians(mm * 6)
    a.add(f'<path d="M{cx},{cy} L{cx + r * .5 * math.sin(ha):.1f},{cy - r * .5 * math.cos(ha):.1f}" stroke="{ink}" stroke-width="2.8" stroke-linecap="round"/>')
    a.add(f'<path d="M{cx},{cy} L{cx + r * .78 * math.sin(ma):.1f},{cy - r * .78 * math.cos(ma):.1f}" stroke="{ink}" stroke-width="2" stroke-linecap="round"/>')
    a.add(f'<circle cx="{cx}" cy="{cy}" r="2" fill="{RED}"/>')
    if night: path(a, f'M{cx - r - 8},{cy - r + 2} a7,7 0 1 0 8,9 a5.5,5.5 0 1 1 -8,-9Z', '#FFE37A', flat=True)

def table_top(a, y=118, x0=18, x1=142):
    rr(a, x0, y, x1 - x0, 12, 5, WOOD)
    rr(a, x0 + 8, y + 10, 8, 26, 2, mix(WOOD, '#1A1430', .2), shine=False); rr(a, x1 - 16, y + 10, 8, 26, 2, mix(WOOD, '#1A1430', .2), shine=False)

def bed(a, top=104):
    rr(a, 10, top - 40, 14, 74, 5, WOOD)                       # headboard
    rr(a, 10, top, 140, 22, 7, '#F4F1FA')                      # mattress
    rr(a, 14, top + 20, 8, 18, 2, mix(WOOD, '#1A1430', .2), shine=False); rr(a, 138, top + 20, 8, 18, 2, mix(WOOD, '#1A1430', .2), shine=False)

def blanket(a, x, y, w, h, col=BLUE):
    rr(a, x, y, w, h, 12, col)
    for i in range(1, 4): stroke(a, f'M{x + 6},{y + i * h / 4} L{x + w - 6},{y + i * h / 4}', mix(col, '#FFFFFF', .35), 2, .55)

def dog(a, x, y, s=1.0, col='#C98A55', walk=True):
    """a small friendly dog seen from the side, facing right (feet on y)"""
    a.add(f'<g transform="translate({x} {y}) scale({s})">')
    stroke(a, 'M-22,-26 q-10,-8 -6,-18', mix(col, '#1A1430', .15), 5)                     # tail up
    for (lx, d) in ((-14, -3), (-6, 3), (8, -3), (16, 3)):
        line(a, lx, -14, lx + (d if walk else 0), -1, mix(col, '#1A1430', .1), 6, hi=False)
    ell(a, -2, -20, 24, 12, col)
    circ(a, 22, -34, 12, col)
    ell(a, 31, -30, 7, 5, mix(col, '#FFFFFF', .45), shine=False)
    a.add(f'<ellipse cx="36" cy="-32" rx="2.8" ry="2.2" fill="{INK}"/><circle cx="24" cy="-37" r="2.2" fill="{INK}"/>')
    ell(a, 14, -38, 5, 10, mix(col, '#1A1430', .25), shine=False, rot=20)                 # ear
    path(a, 'M30,-26 Q33,-20 36,-26Z', '#FF7F8F', flat=True)                                # tongue
    rr(a, 10, -27, 12, 4, 2, RED, shine=False, flat=True)                                    # collar
    a.add('</g>')


@pic('act-get-up')
def _(a):
    shadow(a, rx=70)
    bed(a, 106)
    k = Kid(x=78, y=134, s=.98, shirt=YELLOW, legs='none', eyes='closed', mouth='o', arms=((-32, -84), (32, -84)), style='spiky', hair=HAIR)
    k.draw(a)
    blanket(a, 34, 96, 112, 34, BLUE)
    for (x, y) in ((40, 54), (118, 54)): stroke(a, f'M{x},{y} q4,-6 0,-12', '#9AA7C7', 2.4, .8)   # big stretch
    # the alarm clock ringing
    clock_badge(a, 134, 26, 15, 6, 0)
    for (dx, op) in ((22, .9), (28, .5)): stroke(a, f'M{134 + dx},{14} q4,12 0,24', '#F79A3E', 2.4, op)


@pic('act-wash-my-face')
def _(a):
    shadow(a, rx=56)
    k = Kid(x=80, y=132, s=1.0, shirt=TEAL, legs='none', eyes='closed', mouth='smile', arms=((-22, -54), (22, -54)), style='short', hair=HAIR2)
    k.draw(a)
    # the sink in front, the tap running
    rr(a, 22, 108, 116, 16, 7, '#EEF3FA'); path(a, 'M30,118 Q80,150 130,118Z', '#DCE6F2')
    rr(a, 102, 92, 8, 18, 3, STEEL); rr(a, 92, 88, 22, 7, 3, STEEL)
    stroke(a, 'M95,96 q-2,8 1,16', '#8FD0FF', 3)
    for (x, y, s) in ((52, 66, 5), (110, 62, 4.5), (60, 46, 3.6), (104, 44, 4), (80, 30, 3.4)): drop(a, x, y, s)
    for (x, y, r) in ((44, 84, 5), (118, 82, 6), (124, 96, 4)): a.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFFFFF" fill-opacity=".7" stroke="#BFE3FF" stroke-width="1.6"/>')
    clock_badge(a, 134, 26, 15, 6, 15)


@pic('act-brush-my-teeth')
def _(a):
    shadow(a, rx=50)
    k = Kid(x=74, y=146, s=1.06, shirt=GREEN, eyes='happy', mouth='open', arms=((-26, -12), (22, -50)), style='bob', hair='#7A4A2B')
    def brush(a):
        line(a, 22, -50, 2, -52, BLUE, 5)                     # handle from the hand to the mouth
        rr(a, -4, -56, 9, 6, 2, WHITE, shine=False)            # bristles
        for (x, y, r) in ((-8, -46, 3.2), (-12, -51, 2.4), (-3, -44, 2.2)): a.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFFFFF" stroke="#BFE3FF" stroke-width="1"/>')
    k.front.append(brush)
    k.draw(a)
    # a cup on the left
    rr(a, 14, 108, 22, 30, 6, '#9AD7F5'); ell(a, 25, 108, 11, 3.4, '#6FBDE6', shine=False)
    for (x, y, r) in ((112, 70, 5), (122, 82, 3.6), (106, 54, 3)): a.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFFFFF" fill-opacity=".8" stroke="#BFE3FF" stroke-width="1.4"/>')
    clock_badge(a, 134, 26, 15, 6, 30)


@pic('act-eat-breakfast')
def _(a):
    shadow(a, rx=66)
    k = Kid(x=80, y=124, s=.98, shirt=ORANGE, legs='none', eyes='happy', mouth='open', arms=((-30, -16), (26, -40)), style='short')
    k.front.append(lambda a: (line(a, 26, -40, 18, -58, STEEL, 3, hi=False), path(a, 'M14,-62 l2,-8 l2,8 l2,-8 l2,8Z', STEEL, flat=True)))   # fork
    k.draw(a)
    table_top(a, 116)
    # plate: toast + fried egg; a glass of milk
    ell(a, 64, 114, 30, 8, WHITE)
    rr(a, 40, 100, 24, 16, 6, '#E3A24A'); rr(a, 43, 103, 18, 11, 4, '#F7D28A', shine=False)
    ell(a, 78, 108, 13, 8, WHITE); circ(a, 78, 107, 5, YELLOW)
    rr(a, 108, 90, 18, 28, 4, '#FFFFFF'); rr(a, 109, 100, 16, 17, 3, '#F4F6FB', shine=False, flat=True)
    clock_badge(a, 134, 26, 15, 7, 0)
    sparkle(a, 22, 34, 6)


@pic('act-go-to-school')
def _(a):
    shadow(a, rx=72)
    # the school on the right
    rr(a, 100, 66, 56, 62, 4, '#F4EDE2'); rr(a, 120, 50, 16, 18, 3, '#F4EDE2'); circ(a, 128, 58, 5, WHITE, shine=False)
    for x in (106, 120, 138):
        for y in (76, 94): rr(a, x, y, 10, 9, 2, '#9ED8FF', shine=False, flat=True)
    rr(a, 120, 108, 16, 20, 2, '#7A5A3B', shine=False)
    k = Kid(x=56, y=146, s=.98, shirt=BLUE, legs='run', eyes='dot', mouth='smile', arms=((-26, -20), (28, -22)), style='short', pants=NAVY)
    k.back.append(lambda a: (rr(a, -34, -44, 22, 32, 8, RED), rr(a, -32, -30, 18, 6, 3, mix(RED, '#1A1430', .25), shine=False)))   # randoseru
    k.front.append(lambda a: cap(a, YELLOW))
    k.draw(a)
    for (y, op) in ((112, .8), (124, .5)): stroke(a, f'M10,{y} L24,{y}', '#9AA7C7', 2.6, op)
    clock_badge(a, 30, 26, 15, 8, 0)


@pic('act-eat-lunch')
def _(a):
    shadow(a, rx=64)
    k = Kid(x=80, y=124, s=.98, shirt=PINK, legs='none', eyes='happy', mouth='open', arms=((-26, -20), (24, -42)), style='bun', hair=HAIR2)
    k.front.append(lambda a: (line(a, 24, -42, 4, -60, WOOD, 3, hi=False), line(a, 28, -40, 8, -59, WOOD, 3, hi=False)))
    k.draw(a)
    table_top(a, 116)
    # an open bento box: rice, egg roll, sausage, broccoli
    rr(a, 44, 92, 72, 26, 6, RED); rr(a, 48, 96, 64, 18, 3, '#FFFFFF', shine=False)
    for (x, y) in ((54, 101), (60, 106), (52, 109), (64, 100)): ell(a, x, y, 3, 2, '#F2F2F2', shine=False)
    circ(a, 58, 104, 3, RED, shine=False)                                              # umeboshi
    rr(a, 70, 99, 14, 10, 3, YELLOW); rr(a, 86, 100, 12, 8, 4, '#E8735A')
    for (x, y) in ((104, 100), (108, 104), (102, 106)): circ(a, x, y, 3.6, GREEN, shine=False)
    clock_badge(a, 134, 26, 15, 12, 0)


@pic('act-go-home')
def _(a):
    shadow(a, rx=72)
    circ(a, 122, 64, 26, '#FFB067', shine=False)                                    # the low afternoon sun
    # home
    path(a, 'M92,82 L124,58 L156,82Z', RED); rr(a, 98, 80, 52, 48, 4, '#FBE7CF')
    rr(a, 116, 100, 16, 28, 2, '#8A5A3B'); rr(a, 102, 88, 12, 12, 2, '#9ED8FF', shine=False, flat=True)
    heart(a, 141, 94, 4.5, PINK)
    k = Kid(x=54, y=146, s=.98, shirt=GREEN, legs='run', eyes='happy', mouth='smile', arms=((-28, -24), (30, -60)), style='bob', hair='#7A4A2B')
    k.back.append(lambda a: rr(a, -34, -44, 22, 32, 8, NAVY))
    k.draw(a)
    clock_badge(a, 30, 26, 15, 3, 30)


@pic('act-do-my-homework')
def _(a):
    shadow(a, rx=70)
    k = Kid(x=74, y=124, s=.98, shirt=PURPLE, legs='none', eyes='dot', mouth='flat', arms=((-24, -14), (18, -6)), style='short', hair=HAIR2, brows='up')
    k.draw(a)
    table_top(a, 116)
    # notebook with lines + the pencil writing
    path(a, 'M40,112 L74,104 L110,112 L76,118Z', WHITE)
    for i in range(3): stroke(a, f'M{50 + i * 4},{111 - i * 2} L{70 + i * 1},{106 - i * 1.4}', '#9DB4E0', 1.4)
    line(a, 94, 100, 84, 112, YELLOW, 4.5, hi=False); path(a, 'M82,110 L84,116 L87,111Z', '#F7D28A', flat=True)
    # books + a desk lamp
    rr(a, 116, 100, 26, 7, 2, BLUE); rr(a, 118, 93, 22, 7, 2, RED); rr(a, 117, 86, 24, 7, 2, GREEN)
    line(a, 30, 116, 30, 86, STEEL, 4, hi=False); path(a, 'M20,88 L40,88 L34,76 L26,76Z', YELLOW)
    a.add('<path d="M20,88 L40,88 L46,112 L14,112Z" fill="#FFF3B0" opacity=".35"/>')
    clock_badge(a, 134, 26, 15, 5, 0)


@pic('act-eat-dinner')
def _(a):
    shadow(a, rx=66)
    k = Kid(x=80, y=124, s=.98, shirt=BLUE, legs='none', eyes='happy', mouth='open', arms=((-30, -22), (24, -42)), style='short', hair='#7A4A2B')
    k.front.append(lambda a: (line(a, 24, -42, 4, -60, WOOD, 3, hi=False), line(a, 28, -40, 8, -59, WOOD, 3, hi=False)))
    k.draw(a)
    table_top(a, 116)
    # rice, miso soup, grilled fish
    path(a, 'M40,104 Q40,118 54,118 Q68,118 68,104Z', WHITE); ell(a, 54, 104, 14, 4, '#FFFFFF', shine=False)
    path(a, 'M72,104 Q72,118 86,118 Q100,118 100,104Z', '#B5432F'); ell(a, 86, 104, 14, 4, '#C9864A', shine=False)
    rr(a, 104, 108, 36, 8, 3, WHITE)
    path(a, 'M108,110 Q120,100 132,108 L138,104 L138,114 L132,112 Q120,118 108,112Z', '#9AA7C7')
    clock_badge(a, 134, 26, 15, 7, 0, night=True)


@pic('act-take-a-bath')
def _(a):
    shadow(a, rx=66)
    k = Kid(x=74, y=126, s=1.0, shirt=SKIN, legs='none', eyes='closed', mouth='smile', arms=((-30, -50), (30, -50)), style='none', cheeks=True)
    k.front.append(lambda a: (rr(a, -22, -98, 44, 12, 6, '#FFFFFF'), rr(a, -18, -102, 36, 8, 4, '#FFFFFF')))   # a towel on the head
    k.draw(a)
    # tub + bubbles + a duck
    rr(a, 14, 100, 132, 34, 14, '#9AD7F5'); rr(a, 10, 96, 140, 10, 5, '#E9F6FF')
    for (x, y, r) in ((26, 96, 9), (40, 90, 11), (58, 94, 8), (96, 92, 10), (112, 96, 8), (128, 92, 10), (136, 98, 7)):
        circ(a, x, y, r, '#FFFFFF')
    ell(a, 118, 84, 10, 7, YELLOW); circ(a, 124, 76, 6, YELLOW); path(a, 'M129,76 l6,1 l-6,3Z', ORANGE, flat=True)
    a.add(f'<circle cx="125" cy="74.5" r="1.4" fill="{INK}"/>')
    for (x, y) in ((24, 70), (36, 58), (128, 54)): stroke(a, f'M{x},{y} q-4,-5 0,-10 q4,-5 0,-10', '#B9C8E0', 2.2, .7)  # steam
    clock_badge(a, 134, 26, 15, 8, 0, night=True)


@pic('act-watch-tv')
def _(a):
    shadow(a, rx=70)
    # the TV on the left
    rr(a, 6, 50, 62, 46, 7, NAVY); rr(a, 11, 55, 52, 36, 4, '#7FD0FF', shine=False, flat=True)
    circ(a, 26, 76, 6, YELLOW, shine=False); path(a, 'M34,90 L46,68 L58,90Z', GREEN, flat=True)
    rr(a, 30, 96, 14, 8, 2, STEEL, shine=False); rr(a, 20, 104, 34, 5, 2, STEEL)
    # sofa + child with the remote
    rr(a, 76, 84, 80, 30, 12, '#E8735A'); rr(a, 70, 104, 92, 30, 12, '#F08A6E')
    k = Kid(x=112, y=136, s=.88, shirt=TEAL, legs='sit', eyes='wide', mouth='smile', arms=((-26, -22), (-34, -38)), style='bob', hair=HAIR2, flip=True)
    k.front.append(lambda a: (rr(a, -42, -46, 8, 16, 3, INK, shine=False), circ(a, -38, -44, 1.6, RED, shine=False)))
    k.draw(a)
    for (dy, op) in ((-4, .9), (6, .6)): stroke(a, f'M70,{68 + dy} L82,{64 + dy}', '#9AA7C7', 2.6, op)
    clock_badge(a, 134, 26, 15, 6, 0, night=True)


@pic('act-go-to-bed')
def _(a):
    shadow(a, rx=70)
    bed(a, 106)
    ell(a, 46, 98, 22, 10, WHITE)                                                       # pillow
    # a sleeping head on the pillow
    circ(a, 52, 84, 20, SKIN)
    path(a, 'M32,82 C30,64 44,58 54,60 C66,60 74,68 72,80 C66,74 58,72 52,74 C44,72 36,76 32,82Z', HAIR)
    stroke(a, 'M42,88 Q46,92 50,88', INK, 2.4); stroke(a, 'M56,88 Q60,92 64,88', INK, 2.4)
    a.add(f'<ellipse cx="40" cy="95" rx="4" ry="2.6" fill="{BLUSH}" opacity=".55"/><ellipse cx="66" cy="95" rx="4" ry="2.6" fill="{BLUSH}" opacity=".55"/>')
    blanket(a, 66, 94, 82, 30, PURPLE)
    text(a, 92, 62, 'Z', 16, '#6A7BA8'); text(a, 106, 48, 'z', 13, '#6A7BA8'); text(a, 118, 38, 'z', 10, '#6A7BA8')
    clock_badge(a, 134, 26, 15, 9, 0, night=True)


@pic('act-clean-the-room')
def _(a):
    shadow(a, rx=60)
    k = Kid(x=62, y=146, s=1.0, shirt=YELLOW, eyes='happy', mouth='smile', arms=((30, -26), (40, -54)), style='bun', hair=HAIR2)
    k.top.append(lambda a: (line(a, 112, 40, 96, 128, WOOD, 5),                        # broom handle, held in both hands
                            path(a, 'M84,126 L108,126 L118,150 L78,150Z', '#E9C46A'),
                            *[stroke(a, f'M{86 + i * 5},{130} L{82 + i * 8},{149}', '#C9A24A', 1.4) for i in range(5)],
                            circ(a, 102, 92, 6.2, SKIN, shine=False), circ(a, 92, 120, 6.2, SKIN, shine=False)))
    k.draw(a)
    for (x, y, r) in ((128, 144, 6), (138, 148, 4), (132, 136, 3)): circ(a, x, y, r, '#D9D2C5', shine=False)   # dust
    for (x, y, s) in ((26, 40, 7), (30, 78, 5), (110, 70, 5)): sparkle(a, x, y, s)
    clock_badge(a, 134, 26, 15, 4, 0)


@pic('act-walk-the-dog')
def _(a):
    shadow(a, cx=76, rx=70)
    k = Kid(x=50, y=146, s=.98, shirt=RED, legs='run', eyes='happy', mouth='smile', arms=((-26, -24), (30, -30)), style='short', hair='#7A4A2B')
    k.draw(a)
    dog(a, 112, 148, 1.0)
    stroke(a, 'M80,118 Q98,128 120,118', RED, 2.6)                                      # the lead
    clock_badge(a, 134, 26, 15, 5, 0)


@pic('act-read-a-book')
def _(a):
    shadow(a, rx=60)
    k = Kid(x=80, y=146, s=1.02, shirt=BLUE, legs='sit', eyes='closed', mouth='smile', arms=((-20, -24), (20, -24)), style='bob', hair='#7A4A2B')
    def book(a):
        path(a, 'M-30,-36 Q-14,-44 0,-36 L0,-12 Q-14,-20 -30,-12Z', WHITE); path(a, 'M30,-36 Q14,-44 0,-36 L0,-12 Q14,-20 30,-12Z', '#F4F1FA')
        path(a, 'M-32,-34 L-32,-10 Q-14,-18 0,-10 Q14,-18 32,-10 L32,-34 L30,-12 Q14,-20 0,-12 Q-14,-20 -30,-12Z', RED)
        for i in range(3): stroke(a, f'M{-26},{-31 + i * 6} Q-14,{-36 + i * 6} -4,{-31 + i * 6}', '#B9C2D6', 1.4); stroke(a, f'M{4},{-31 + i * 6} Q14,{-36 + i * 6} 26,{-31 + i * 6}', '#B9C2D6', 1.4)
        circ(a, -20, -16, 6.2, SKIN, shine=False); circ(a, 20, -16, 6.2, SKIN, shine=False)
    k.front.append(book)
    k.draw(a)
    for (x, y, s) in ((30, 44, 6), (128, 52, 5)): sparkle(a, x, y, s)
    clock_badge(a, 134, 26, 15, 8, 30, night=True)


@pic('act-play-games')
def _(a):
    shadow(a, rx=66)
    # a game on the screen behind
    rr(a, 30, 6, 100, 60, 8, NAVY); rr(a, 36, 12, 88, 48, 5, '#2B2140', shine=False, flat=True)
    for (x, y, c) in ((50, 42, GREEN), (58, 42, GREEN), (66, 42, GREEN), (90, 32, YELLOW), (98, 32, YELLOW), (106, 50, RED)): rr(a, x, y, 7, 7, 1, c, shine=False, flat=True)
    star(a, 112, 24, 6, YELLOW)
    k = Kid(x=80, y=156, s=.86, shirt=GREEN, legs='none', eyes='wide', mouth='open', arms=((-14, -16), (14, -16)), style='spiky', hair=HAIR2)
    def pad(a):
        rr(a, -26, -26, 52, 18, 9, '#5C5F78')
        a.add('<path d="M-17,-17 h8 M-13,-21 v8" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>')
        circ(a, 12, -20, 2.8, RED, shine=False); circ(a, 18, -15, 2.8, BLUE, shine=False)
    k.front.append(pad)
    k.draw(a)
    clock_badge(a, 140, 104, 13, 5, 30)


# 🏃 tag: one child is "it" and chases the other
@pic('play-tag')
def _(a):
    shadow(a, rx=72)
    run = Kid(x=114, y=146, s=.86, shirt=YELLOW, legs='run', eyes='happy', mouth='laugh', arms=((-30, -50), (28, -14)), style='bob', hair='#7A4A2B', flip=True)
    run.draw(a)
    it = Kid(x=46, y=146, s=.9, shirt=RED, legs='run', eyes='sparkle', mouth='open', arms=((-26, -18), (40, -46)), style='spiky', hair=HAIR2, flip=True)
    it.front.append(lambda a: cap(a, RED))
    it.draw(a)
    for (y, op) in ((92, .8), (106, .55), (120, .35)): stroke(a, f'M6,{y} L18,{y}', '#9AA7C7', 2.6, op)
    for (y, op) in ((84, .8), (98, .55)): stroke(a, f'M76,{y} L86,{y}', '#9AA7C7', 2.4, op)
    text(a, 88, 40, '!', 22, ORANGE)


# 🏪 town places
@pic('place-bakery')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 14, 40, 132, 106, 6, '#FBE7CF')
    path(a, 'M10,40 L150,40 L156,62 L4,62Z', '#C27A3A')
    for i in range(7): path(a, f'M{14 + i * 20},40 L{24 + i * 20},40 L{26 + i * 20},62 L{12 + i * 20},62Z', '#FFF1D6', flat=True)
    rr(a, 22, 72, 74, 50, 4, '#FFF6E8', flat=True); rr(a, 22, 112, 74, 10, 2, WOOD, shine=False)
    # bread in the window: a baguette, a round loaf, a croissant
    rr(a, 26, 96, 40, 10, 5, '#D9944A', rot=-12); [stroke(a, f'M{34 + i * 9},{100 - i * 2} l5,-3', '#A86B2E', 1.6) for i in range(3)]
    ell(a, 78, 102, 12, 9, '#E3A24A'); stroke(a, 'M72,98 l12,0 M73,104 l10,0', '#B8722E', 1.4)
    path(a, 'M30,114 Q46,98 62,114 Q46,108 30,114Z', '#E7A65A')
    rr(a, 104, 78, 30, 68, 3, '#8A5A3B'); circ(a, 110, 112, 2.4, GOLD, shine=False)
    rr(a, 48, 12, 64, 26, 7, '#8A5A3B')                                                  # sign with a croissant
    path(a, 'M60,30 Q80,10 100,30 Q90,24 80,26 Q70,24 60,30Z', '#F2B95E'); stroke(a, 'M72,22 l3,6 M80,19 l0,7 M88,22 l-3,6', '#B8722E', 1.6)


@pic('place-restaurant')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 14, 44, 132, 102, 6, '#F6EEE6')
    path(a, 'M10,44 L150,44 L156,64 L4,64Z', '#3E9C6A')
    for i in range(7): path(a, f'M{14 + i * 20},44 L{24 + i * 20},44 L{26 + i * 20},64 L{12 + i * 20},64Z', '#FFFFFF', flat=True)
    # window: a table for two with a candle
    rr(a, 22, 74, 76, 48, 4, '#FFE9B8', flat=True)
    rr(a, 34, 104, 52, 6, 2, '#C9864A', shine=False); line(a, 60, 110, 60, 122, '#8A5A3B', 4, hi=False)
    ell(a, 46, 102, 8, 2.6, WHITE, shine=False); ell(a, 74, 102, 8, 2.6, WHITE, shine=False)
    rr(a, 58, 92, 4, 10, 1, WHITE, shine=False); ell(a, 60, 89, 2.4, 4, ORANGE, shine=False)
    rr(a, 106, 80, 30, 66, 3, '#7A3B2B'); circ(a, 112, 114, 2.4, GOLD, shine=False)
    # sign: fork, plate, knife
    rr(a, 44, 10, 72, 30, 8, NAVY)
    circ(a, 80, 25, 10, WHITE); circ(a, 80, 25, 6, '#E6ECF6', shine=False)
    line(a, 62, 16, 62, 34, WHITE, 3, hi=False); stroke(a, 'M58,16 v6 M62,16 v6 M66,16 v6', WHITE, 1.8)
    path(a, 'M98,16 Q104,22 100,28 L100,34 L97,34 L97,16Z', WHITE, flat=True)


@pic('place-park')
def _(a):
    ell(a, 80, 122, 76, 30, '#9BD77E', shine=False); ell(a, 80, 118, 70, 24, '#A8E08A', shine=False)
    ell(a, 112, 126, 22, 8, '#8FD0FF', shine=False)                                       # pond
    # two trees
    for (x, s) in ((34, 1.0), (124, .8)):
        rr(a, x - 4 * s, 76, 8 * s, 40 * s, 3, BROWN)
        circ(a, x, 66, 24 * s, GREEN); circ(a, x - 14 * s, 78, 14 * s, '#4CB37C'); circ(a, x + 14 * s, 76, 15 * s, '#5BC58C')
    # slide
    line(a, 70, 118, 70, 74, RED, 4, hi=False); line(a, 82, 118, 82, 74, RED, 4, hi=False)
    for y in (86, 98, 110): line(a, 70, y, 82, y, YELLOW, 3, hi=False)
    path(a, 'M82,74 L112,112 L106,116 L80,82Z', BLUE)
    # bench
    rr(a, 26, 120, 36, 5, 2, WOOD); rr(a, 26, 112, 36, 5, 2, WOOD)
    line(a, 30, 124, 30, 132, '#5C5F78', 3, hi=False); line(a, 58, 124, 58, 132, '#5C5F78', 3, hi=False)
    for (x, y, c) in ((92, 134, PINK), (98, 138, YELLOW), (60, 140, RED)): circ(a, x, y, 3.2, c, shine=False)
    circ(a, 140, 26, 9, YELLOW, shine=False)


# 🤼 sumo: two wrestlers pushing in the ring
def sumo_man(a, x, s=1.0, belt=NAVY, flip=False):
    fx = -1 if flip else 1
    a.add(f'<g transform="translate({x} 140) scale({s * fx} {s})">')
    line(a, -12, -16, -16, -2, SKIN2, 12, hi=False); line(a, 12, -16, 18, -2, SKIN2, 12, hi=False)
    ell(a, -16, 0, 9, 4.5, SKIN3, shine=False); ell(a, 18, 0, 9, 4.5, SKIN3, shine=False)
    ell(a, 0, -42, 30, 30, SKIN2)                                                         # big round body
    rr(a, -28, -30, 56, 14, 6, belt); path(a, 'M-6,-18 L6,-18 L4,-4 L-4,-4Z', belt)        # mawashi
    line(a, 18, -54, 44, -50, SKIN2, 11)                                                  # arm pushing forward
    circ(a, 46, -50, 7, SKIN2, shine=False)
    circ(a, 6, -80, 15, SKIN2)
    path(a, 'M-8,-86 C-8,-98 18,-98 18,-86 C12,-92 0,-92 -8,-86Z', HAIR2)                  # hair + topknot
    ell(a, 6, -98, 6, 4, HAIR2, shine=False)
    a.add(f'<ellipse cx="12" cy="-81" rx="2.2" ry="2.8" fill="{INK}"/>')
    stroke(a, 'M6,-88 L15,-86', INK, 2.2)                                                 # determined brow
    stroke(a, 'M10,-73 L17,-73', INK, 2.2)
    a.add(f'<ellipse cx="2" cy="-74" rx="3.4" ry="2.2" fill="{BLUSH}" opacity=".55"/>')
    a.add('</g>')

@pic('play-sumo')
def _(a):
    ell(a, 80, 140, 76, 16, '#D9C08A', shine=False); ell(a, 80, 138, 66, 12, '#E8D3A2', shine=False)
    a.add('<ellipse cx="80" cy="138" rx="58" ry="9" fill="none" stroke="#B89A5E" stroke-width="3"/>')   # the rope ring
    sumo_man(a, 46, .92, NAVY)
    sumo_man(a, 114, .92, PURPLE, flip=True)
    for (x, y, s) in ((80, 40, 7), (70, 26, 4), (92, 28, 4)): sparkle(a, x, y, s)


# 🔔 New Year's Eve (大みそか): the temple bell rung at midnight
@pic('idea-new-years-eve')
def _(a):
    for (x, y, s) in ((20, 22, 4), (44, 12, 3), (150, 46, 3.5), (128, 14, 3)): sparkle(a, x, y, s, '#FFE9A0')
    shadow(a, rx=64)
    path(a, 'M26,40 L80,20 L134,40 L128,48 L32,48Z', '#4A4F63')                           # little bell-tower roof
    rr(a, 38, 46, 8, 100, 3, '#8A3B2B'); rr(a, 114, 46, 8, 100, 3, '#8A3B2B')
    rr(a, 30, 140, 100, 8, 3, '#C9C2B6')
    line(a, 80, 48, 80, 58, '#5C5F78', 3, hi=False)
    path(a, 'M62,62 Q62,56 80,56 Q98,56 98,62 L102,112 Q80,120 58,112Z', '#B78A3E')       # the bronze bell
    rr(a, 56, 106, 48, 8, 4, '#9C7333'); circ(a, 80, 96, 5, '#D9AE5A', shine=False)
    for y in (70, 80): stroke(a, f'M62,{y} L98,{y}', '#9C7333', 1.6)
    # the striking log on ropes
    stroke(a, 'M112,52 L118,82 M140,52 L134,82', '#8A6A4A', 1.6)
    rr(a, 104, 80, 40, 10, 5, WOOD)
    stroke(a, 'M106,76 l6,-7 M106,94 l6,7 M110,85 l8,0', '#F2B43C', 2.4)               # dong!
    clock_badge(a, 22, 82, 13, 11, 59, night=True)


# 📏 long: a long snake with an arrow that shows how long
@pic('adj-long')
def _(a):
    shadow(a, cy=132, rx=72)
    stroke(a, 'M18,112 C40,92 60,132 82,112 C104,92 124,132 140,112', '#4CB37C', 16)
    stroke(a, 'M18,108 C40,88 60,128 82,108 C104,88 124,128 140,108', '#7FD6A6', 5, .7)
    for x in (34, 58, 82, 106, 128): circ(a, x, 112 + (8 if x in (58, 106) else -6 if x in (34, 82, 128) else 0), 3, '#3E9C6A', shine=False)
    circ(a, 146, 108, 12, '#4CB37C'); a.add(f'<circle cx="150" cy="104" r="2.6" fill="{INK}"/>')
    path(a, 'M157,110 l6,2 l-6,2', RED, flat=True)
    path(a, 'M8,116 L22,112 L18,120Z', '#4CB37C')
    # the measuring arrow
    a.add(f'<path d="M14,64 L146,64" stroke="{ORANGE}" stroke-width="4" stroke-linecap="round"/>')
    path(a, 'M10,64 L22,56 L22,72Z', ORANGE, flat=True); path(a, 'M150,64 L138,56 L138,72Z', ORANGE, flat=True)
    for x in (14, 146): stroke(a, f'M{x},{56} L{x},{90}', '#C9B07A', 2, .7)


# ⬇️ low: the limbo bar is low, the cat just fits under it
@pic('adj-low')
def _(a):
    shadow(a, rx=64)
    rr(a, 22, 52, 8, 96, 3, '#8E9AB5'); rr(a, 130, 52, 8, 96, 3, '#8E9AB5')
    rr(a, 18, 146, 16, 4, 2, '#5C5F78', shine=False); rr(a, 126, 146, 16, 4, 2, '#5C5F78', shine=False)
    rr(a, 22, 112, 116, 7, 3, RED)                                                        # the low bar
    for i in range(6): rr(a, 30 + i * 18, 112, 9, 7, 0, WHITE, shine=False, flat=True)
    cat(a, 82, 148, .82, 'lie')
    # a big arrow down
    a.add(f'<path d="M80,24 L80,70" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>')
    path(a, 'M66,64 L94,64 L80,84Z', BLUE)


# ✨ wonderful / 🌹 beautiful
@pic('adj-wonderful')
def _(a):
    shadow(a, rx=50)
    for (r, op) in ((70, .18), (54, .22)): a.add(f'<circle cx="80" cy="76" r="{r}" fill="#FFE37A" opacity="{op}"/>')
    k = Kid(shirt=PURPLE, eyes='sparkle', mouth='laugh', arms=((-36, -70), (36, -70)), style='bun', hair=HAIR2, legs='stand')
    k.draw(a)
    for (x, y, r, c) in ((22, 34, 9, YELLOW), (140, 30, 8, PINK), (16, 88, 6, BLUE), (146, 84, 7, GREEN)): star(a, x, y, r, c)
    for (x, y, s) in ((50, 14, 7), (114, 12, 6), (132, 120, 5), (26, 124, 5)): sparkle(a, x, y, s)

@pic('adj-beautiful')
def _(a):
    for (r, c) in ((62, RED), (54, ORANGE), (46, YELLOW), (38, GREEN), (30, BLUE), (22, PURPLE)):
        stroke(a, f'M{80 - r},{104} A{r},{r} 0 0 1 {80 + r},{104}', c, 7, .9)
    ell(a, 80, 132, 74, 22, '#9BD77E', shine=False)
    for (x, y, c, s) in ((30, 126, PINK, 1), (54, 136, RED, 1.15), (80, 124, YELLOW, 1), (104, 138, PURPLE, 1.1), (128, 126, PINK, 1), (68, 146, ORANGE, .9), (96, 150, RED, .9)):
        line(a, x, y + 4 * s, x, y + 14 * s, '#3E9C6A', 2.6, hi=False)
        for i in range(5):
            t = math.radians(i * 72 - 90); circ(a, x + 5 * s * math.cos(t), y + 5 * s * math.sin(t), 4.2 * s, c, shine=False)
        circ(a, x, y, 3 * s, '#FFF2A8', shine=False)
    ell(a, 30, 102, 12, 7, WHITE, shine=False); ell(a, 130, 102, 12, 7, WHITE, shine=False)
    for (x, y, s) in ((24, 30, 7), (136, 34, 6), (80, 22, 6)): sparkle(a, x, y, s)
    # a butterfly
    ell(a, 118, 66, 7, 5, PINK, shine=False, rot=-30); ell(a, 126, 64, 7, 5, PINK, shine=False, rot=30); line(a, 122, 60, 122, 70, INK, 2, hi=False)


@pic('act-drink')
def _(a):
    shadow(a, rx=50)
    k = Kid(shirt=TEAL, eyes='closed', mouth='o', arms=((-14, -40), (14, -40)), style='short', hair='#7A4A2B')
    def glass(a):
        path(a, 'M-14,-48 L14,-48 L11,-16 L-11,-16Z', '#DDF2FF')
        path(a, 'M-12.5,-38 L12.5,-38 L11,-16 L-11,-16Z', ORANGE)                         # orange juice
        line(a, 6, -48, 2, -58, RED, 2.6, hi=False); line(a, 2, -58, 0, -52, RED, 2.6, hi=False)  # straw to the mouth
        circ(a, -14, -36, 6.2, SKIN, shine=False); circ(a, 14, -36, 6.2, SKIN, shine=False)
    k.front.append(glass)
    k.draw(a)
    for (x, y, s) in ((30, 40, 6), (128, 48, 5)): sparkle(a, x, y, s)
    for (x, y, r) in ((118, 70, 3), (124, 60, 2.4), (130, 50, 1.8)): a.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFFFFF" stroke="#BFE3FF" stroke-width="1.2"/>')


# 🌸 the four seasons: ONE tree through the year (same tree, same hill, same frame)
def season_tree(a, crown, ground):
    ell(a, 80, 136, 70, 16, ground, shine=False)
    path(a, 'M72,138 L74,96 Q64,86 54,82 L58,78 Q70,82 77,90 L78,70 L84,70 L84,90 Q92,80 104,78 L106,82 Q94,88 88,98 L88,138Z', BROWN)
    if crown:
        for (x, y, r) in ((80, 58, 30), (54, 70, 20), (106, 70, 20), (66, 44, 18), (96, 44, 18)): circ(a, x, y, r, crown)

@pic('idea-spring')
def _(a):
    season_tree(a, '#F7B2CC', '#A8E08A')
    for (x, y) in ((70, 50), (92, 60), (60, 72), (100, 46), (82, 40), (110, 74)):
        for i in range(5):
            t = math.radians(i * 72 - 90); circ(a, x + 3.4 * math.cos(t), y + 3.4 * math.sin(t), 2.6, '#FFFFFF', shine=False)
    for (x, y, rot) in ((28, 96, 20), (132, 104, -30), (120, 124, 10), (40, 120, 40)): ell(a, x, y, 4, 2.6, '#F7B2CC', shine=False, rot=rot)
    for (x, c) in ((30, RED), (44, YELLOW), (118, PINK), (132, RED)):
        line(a, x, 146, x, 132, '#3E9C6A', 2.6, hi=False); path(a, f'M{x - 5},{126} L{x - 5},{134} Q{x},{138} {x + 5},{134} L{x + 5},{126} L{x + 2},{130} L{x},{125} L{x - 2},{130}Z', c)

@pic('idea-summer')
def _(a):
    circ(a, 136, 24, 13, YELLOW)
    for i in range(8):
        t = math.radians(i * 45); stroke(a, f'M{136 + 18 * math.cos(t):.1f},{24 + 18 * math.sin(t):.1f} L{136 + 25 * math.cos(t):.1f},{24 + 25 * math.sin(t):.1f}', GOLD, 3)
    season_tree(a, '#3FAE6A', '#7DCB6A')
    for (x, y) in ((68, 52), (96, 62), (84, 38)): circ(a, x, y, 6, '#5CCB86', shine=False)
    # a sunflower
    line(a, 132, 146, 132, 104, '#3E9C6A', 3.4, hi=False); ell(a, 140, 124, 7, 3.6, '#3E9C6A', shine=False, rot=-30)
    for i in range(10):
        t = math.radians(i * 36); ell(a, 132 + 9 * math.cos(t), 98 + 9 * math.sin(t), 5, 2.8, YELLOW, shine=False, rot=i * 36)
    circ(a, 132, 98, 6, BROWN, shine=False)

@pic('idea-fall')
def _(a):
    season_tree(a, '#F08A3C', '#D9B26A')
    for (x, y, c) in ((66, 48, '#E8573A'), (96, 58, YELLOW), (56, 70, '#E8573A'), (104, 44, '#F2B43C'), (84, 34, RED)): circ(a, x, y, 7, c, shine=False)
    def leaf(x, y, c, rot):
        a.add(f'<g transform="rotate({rot} {x} {y})">'); path(a, f'M{x},{y - 7} L{x + 3},{y - 2} L{x + 7},{y - 3} L{x + 4},{y + 1} L{x + 5},{y + 5} L{x},{y + 3} L{x - 5},{y + 5} L{x - 4},{y + 1} L{x - 7},{y - 3} L{x - 3},{y - 2}Z', c, flat=True); a.add('</g>')
    for (x, y, c, r) in ((26, 96, '#E8573A', 20), (138, 92, YELLOW, -30), (120, 120, '#F08A3C', 50), (34, 128, RED, -10), (54, 140, YELLOW, 30), (106, 142, '#E8573A', 0)): leaf(x, y, c, r)
    ell(a, 128, 140, 5, 6, BROWN); path(a, 'M122,136 Q128,128 134,136Z', '#7A4A2B')     # acorn

@pic('idea-winter')
def _(a):
    for (x, y, s) in ((20, 24, 5), (44, 12, 4), (120, 16, 4.5), (146, 40, 5), (24, 70, 4), (140, 82, 3.6)): sparkle(a, x, y, s, '#FFFFFF')
    for (x, y) in ((20, 24), (44, 12), (120, 16), (146, 40), (24, 70), (140, 82)): a.add(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#9FC3EA"/>')
    season_tree(a, None, '#F4F7FC')
    for d in ('M77,90 Q66,74 58,60', 'M84,88 Q96,72 106,62', 'M80,72 Q78,56 80,44', 'M62,66 L52,58', 'M100,66 L112,60'): stroke(a, d, BROWN, 5)
    for (x, y, rx) in ((58, 58, 7), (106, 60, 7), (80, 42, 6), (52, 56, 4), (112, 58, 4)): ell(a, x, y, rx, 3.2, '#FFFFFF', shine=False)
    # a little snowman
    circ(a, 128, 128, 12, '#FFFFFF'); circ(a, 128, 110, 8.5, '#FFFFFF')
    a.add(f'<circle cx="125" cy="108" r="1.4" fill="{INK}"/><circle cx="131" cy="108" r="1.4" fill="{INK}"/>')
    path(a, 'M128,111 l7,2 l-7,1.5Z', ORANGE, flat=True); rr(a, 119, 98, 18, 4, 2, RED, shine=False); rr(a, 122, 92, 12, 7, 2, RED, shine=False)


# 🗾 Japan places: the same little map of Japan, a gold pin on the place, and what it is famous for in a badge
JP_HONSHU = 'M116,56 C122,68 120,88 110,100 C98,110 80,112 56,124'
def japan_map(a):
    a.add('<ellipse cx="96" cy="96" rx="64" ry="62" fill="#E6F4FF"/>')                # the sea (flat: not a ball)
    def land(d, col='#7CCB8A'):
        path(a, d, col)
    land('M106,32 Q114,18 128,22 Q144,20 148,32 Q140,40 132,44 Q124,52 114,46 Q106,40 106,32Z')   # Hokkaido
    a.add(f'<path d="{JP_HONSHU}" fill="none" stroke="#5DB872" stroke-width="16" stroke-linecap="round"/>')
    a.add(f'<path d="{JP_HONSHU}" fill="none" stroke="#7CCB8A" stroke-width="12" stroke-linecap="round"/>')
    a.add('<path d="M114,58 C119,68 118,86 108,96 C97,106 80,108 58,119" fill="none" stroke="#A6E0AE" stroke-width="3" stroke-linecap="round" opacity=".7"/>')
    ell(a, 74, 132, 11, 6, '#7CCB8A', shine=False, rot=-12)                                 # Shikoku
    land('M36,128 Q44,120 54,126 Q56,136 50,146 Q42,150 36,142 Q32,134 36,128Z')              # Kyushu
    for (x, y, r) in ((24, 152, 3.4), (18, 156, 2.4), (30, 148, 2)): circ(a, x, y, r, '#7CCB8A', shine=False)  # Okinawa

def jp_place(a, px, py, badge):
    japan_map(a)
    a.add(f'<path d="M{px},{py} Q{(px + 40) / 2 - 6},{(py + 40) / 2 + 12} 52,52" fill="none" stroke="#F2B43C" stroke-width="2.4" stroke-dasharray="3 4" stroke-linecap="round"/>')
    circ(a, 40, 40, 32, '#FFFFFF')
    a.add('<circle cx="40" cy="40" r="32" fill="none" stroke="#F2B43C" stroke-width="3"/>')
    a.add('<g transform="translate(40 40)">'); badge(a); a.add('</g>')
    # the pin
    ell(a, px, py + 1, 5, 2, '#1A2350', shine=False)
    path(a, f'M{px},{py} C{px - 3},{py - 6} {px - 9},{py - 10} {px - 9},{py - 17} A9,9 0 1 1 {px + 9},{py - 17} C{px + 9},{py - 10} {px + 3},{py - 6} {px},{py}Z', RED)
    circ(a, px, py - 17, 3.6, '#FFFFFF', shine=False)

@pic('place-hokkaido')
def _(a):
    def crab(a):
        ell(a, 0, 4, 16, 11, '#E8573A')
        for sx in (-1, 1):
            for i in range(3): stroke(a, f'M{sx * 12},{8 + i * 3} l{sx * 9},{3 + i * 2}', '#C9442E', 2.6)
            line(a, sx * 13, -2, sx * 18, -12, '#E8573A', 4, hi=False); circ(a, sx * 19, -15, 5, '#E8573A', shine=False)
            path(a, f'M{sx * 19},{-15} l{sx * 3},-6 l{sx * 2},5Z', '#FFFFFF', flat=True)
            line(a, sx * 5, -4, sx * 6, -12, '#C9442E', 2, hi=False); circ(a, sx * 6, -13, 2.6, '#FFFFFF', shine=False); circ(a, sx * 6, -13, 1.3, INK, shine=False)
        stroke(a, 'M-4,8 Q0,11 4,8', INK, 1.8)
        for (x, y) in ((-20, 18), (20, 20), (0, -22)): sparkle(a, x, y, 3, '#9FD3FF')
    jp_place(a, 127, 36, crab)

@pic('place-tokyo')
def _(a):
    def tower(a):
        path(a, 'M-14,24 L-3,-26 L3,-26 L14,24 L8,24 L1,-10 L-1,-10 L-8,24Z', '#E8573A')
        for (y, w) in ((10, 11), (-4, 7)): rr(a, -w, y, w * 2, 4, 1, '#FFFFFF', shine=False, flat=True)
        rr(a, -8, 2, 16, 5, 2, '#E8573A'); rr(a, -5, -14, 10, 4, 2, '#E8573A')
        line(a, 0, -26, 0, -30, '#E8573A', 2, hi=False)
    jp_place(a, 111, 99, tower)

@pic('place-kyoto')
def _(a):
    def torii(a):
        path(a, 'M-24,-18 Q0,-26 24,-18 L22,-12 Q0,-18 -22,-12Z', '#E8573A')
        rr(a, -18, -8, 36, 4, 1, '#E8573A', shine=False)
        rr(a, -15, -12, 5, 34, 2, '#E8573A'); rr(a, 10, -12, 5, 34, 2, '#E8573A')
        rr(a, -2, -14, 4, 8, 1, '#C9442E', shine=False)
        path(a, 'M14,10 L17,15 L22,14 L19,18 L21,22 L16,20 L13,24 L12,19 L7,18 L11,15Z', ORANGE, flat=True)   # a maple leaf
    jp_place(a, 90, 110, torii)

@pic('place-nara')
def _(a):
    def deer(a):
        ell(a, -2, 8, 15, 9, '#C98A55')
        for x in (-12, -6, 6, 11): line(a, x, 12, x, 24, '#B5763F', 3.4, hi=False)
        for (x, y) in ((-8, 6), (0, 10), (6, 5)): circ(a, x, y, 1.6, '#FBE7CF', shine=False)
        line(a, 9, 2, 14, -8, '#C98A55', 6, hi=False)
        ell(a, 17, -11, 7, 5.5, '#C98A55', rot=-10)
        ell(a, 11, -16, 3, 5, '#B5763F', shine=False, rot=-40)
        stroke(a, 'M16,-15 L12,-26 M13,-22 L8,-25 M19,-15 L22,-26 M21,-22 L26,-24', '#8A5A3B', 2)
        circ(a, 18, -12, 1.4, INK, shine=False); circ(a, 23, -9, 1.6, INK, shine=False)
    jp_place(a, 92, 113, deer)

@pic('place-osaka')
def _(a):
    def castle(a):
        rr(a, -20, 14, 40, 10, 2, '#C9C2B6')
        rr(a, -15, 0, 30, 14, 2, '#FFFFFF'); path(a, 'M-22,2 L0,-6 L22,2Z', '#3E9C6A')
        rr(a, -10, -12, 20, 10, 2, '#FFFFFF'); path(a, 'M-16,-10 L0,-17 L16,-10Z', '#3E9C6A')
        rr(a, -6, -21, 12, 7, 2, '#FFFFFF'); path(a, 'M-11,-19 L0,-26 L11,-19Z', '#3E9C6A')
        for x in (-8, 0, 8): rr(a, x - 2, 4, 4, 5, 1, NAVY, shine=False, flat=True)
        circ(a, -11, -26, 2, GOLD, shine=False); circ(a, 11, -26, 2, GOLD, shine=False)
    jp_place(a, 85, 113, castle)

@pic('place-hiroshima')
def _(a):
    def dove(a):
        path(a, 'M-20,6 Q-8,-4 6,0 Q14,-10 22,-6 Q18,0 12,4 Q4,14 -12,12 L-22,16 L-18,8Z', '#FFFFFF')
        path(a, 'M-6,2 Q2,-20 14,-22 Q8,-8 2,4Z', '#F2F4FA')
        circ(a, 14, -4, 1.6, INK, shine=False); path(a, 'M21,-6 l5,1 l-5,2Z', ORANGE, flat=True)
        stroke(a, 'M24,-2 Q30,6 26,14', '#3E9C6A', 2)
        for (x, y, r) in ((28, 2, 30), (29, 8, 20), (27, 12, -10)): ell(a, x, y, 3, 1.6, '#4CB37C', shine=False, rot=r)
        a.add('<path d="M-20,6 Q-8,-4 6,0 Q14,-10 22,-6" fill="none" stroke="#C9D2E6" stroke-width="1.2"/>')
    jp_place(a, 70, 118, dove)

@pic('place-okinawa')
def _(a):
    def hibiscus(a):
        for i in range(5):
            t = math.radians(i * 72 - 90); circ(a, 9 * math.cos(t), 9 * math.sin(t), 10, '#E8436A')
        circ(a, 0, 0, 5, '#B5274A', shine=False)
        line(a, 0, 0, 10, -14, YELLOW, 2.2, hi=False); circ(a, 11, -15, 2.2, YELLOW, shine=False)
        ell(a, -16, 18, 8, 4, '#3E9C6A', shine=False, rot=30)
        a.add('<path d="M-26,24 q6,-4 12,0 t12,0 t12,0 t12,0" fill="none" stroke="#5EC2E8" stroke-width="2.4" stroke-linecap="round"/>')
    jp_place(a, 24, 150, hibiscus)

@pic('place-hirosaki')
def _(a):
    def sakura(a):
        rr(a, -14, 6, 28, 16, 2, '#FFFFFF'); path(a, 'M-19,8 L0,-2 L19,8Z', '#5A6075')       # a small white castle
        rr(a, -8, -6, 16, 8, 2, '#FFFFFF'); path(a, 'M-12,-4 L0,-12 L12,-4Z', '#5A6075')
        for (x, y, s) in ((-16, -14, 1.0), (16, -16, .9), (-20, 18, .8), (20, 16, .85)):
            for i in range(5):
                t = math.radians(i * 72 - 90); circ(a, x + 4.2 * s * math.cos(t), y + 4.2 * s * math.sin(t), 3.6 * s, '#F7B2CC', shine=False)
            circ(a, x, y, 1.8 * s, '#E8436A', shine=False)
    jp_place(a, 117, 60, sakura)

@pic('place-tsukuba')
def _(a):
    def mount(a):
        path(a, 'M-26,20 L-10,-8 L-4,-2 L4,-12 L26,20Z', '#9A7BE6')                        # the two peaks of Mt. Tsukuba
        path(a, 'M-14,-1 L-10,-8 L-6,-3Z', '#FFFFFF', flat=True); path(a, 'M0,-6 L4,-12 L8,-6Z', '#FFFFFF', flat=True)
        # a rocket (JAXA Tsukuba Space Center)
        path(a, 'M14,-12 Q18,-26 22,-12 L22,0 L14,0Z', '#FFFFFF')
        circ(a, 18, -12, 2, BLUE, shine=False)
        path(a, 'M14,-4 L10,2 L14,0Z', RED, flat=True); path(a, 'M22,-4 L26,2 L22,0Z', RED, flat=True)
        path(a, 'M15,0 L18,8 L21,0Z', ORANGE, flat=True)
    jp_place(a, 115, 94, mount)


# 🌍 world landmarks
@pic('place-great-wall')
def _(a):
    ell(a, 60, 140, 70, 26, '#7DCB6A', shine=False); ell(a, 120, 132, 50, 30, '#5DB872', shine=False)
    ell(a, 40, 112, 46, 30, '#9BD77E', shine=False)
    # the wall winding over the hills
    W = 'M6,132 C24,100 44,96 62,112 C78,126 96,92 112,84 C128,76 140,90 156,74'
    a.add(f'<path d="{W}" fill="none" stroke="#B39A78" stroke-width="16" stroke-linecap="round"/>')
    a.add(f'<path d="{W}" fill="none" stroke="#D9C29F" stroke-width="10" stroke-linecap="round"/>')
    a.add(f'<path d="{W}" fill="none" stroke="#B39A78" stroke-width="5" stroke-dasharray="4 4" transform="translate(0 -9)"/>')
    for (x, y) in ((58, 100), (112, 72)):
        rr(a, x - 10, y - 20, 20, 24, 2, '#C9AE86'); path(a, f'M{x - 13},{y - 20} L{x},{y - 30} L{x + 13},{y - 20}Z', '#8A5A3B')
        rr(a, x - 3, y - 12, 6, 8, 2, '#6A5240', shine=False, flat=True)
    circ(a, 30, 30, 10, YELLOW, shine=False)
    ell(a, 128, 30, 14, 7, WHITE, shine=False); ell(a, 140, 26, 9, 6, WHITE, shine=False)

@pic('place-pyramids')
def _(a):
    circ(a, 128, 32, 14, '#FFB547', shine=False)
    ell(a, 80, 140, 78, 14, '#F2D49B', shine=False)
    for (cx, w, h) in ((54, 48, 70), (108, 36, 52), (140, 22, 32)):
        path(a, f'M{cx - w},{140} L{cx},{140 - h} L{cx + w},{140}Z', '#E8C27A')
        path(a, f'M{cx},{140 - h} L{cx + w},{140} L{cx + w * .25},{140}Z', '#C99A54', flat=True)   # the shaded side
        for i in range(1, 5): stroke(a, f'M{cx - w + w * i / 5 * 0.2},{140 - h * i / 5} L{cx + w - w * i / 5},{140 - h * i / 5}', '#D4AE6A', 1.2, .6)
    # a little camel
    a.add('<g transform="translate(22 136) scale(.8)">')
    ell(a, 0, -16, 12, 7, '#C98A55'); circ(a, -2, -24, 6, '#C98A55', shine=False)
    for x in (-8, -3, 4, 9): line(a, x, -12, x, 0, '#B5763F', 2.6, hi=False)
    line(a, 10, -18, 15, -28, '#C98A55', 4, hi=False); ell(a, 18, -29, 5, 3, '#C98A55', shine=False)
    a.add('</g>')

@pic('place-big-ben')
def _(a):
    shadow(a, cy=150, rx=40)
    rr(a, 56, 70, 48, 78, 3, '#D9B77E')                                                  # the tower
    for x in (62, 74, 86, 98): rr(a, x - 3, 100, 5, 44, 2, '#C29A5E', shine=False)
    rr(a, 52, 40, 56, 34, 3, '#E2C08A')
    circ(a, 80, 57, 14, '#FFFFFF'); a.add('<circle cx="80" cy="57" r="14" fill="none" stroke="#B88B3E" stroke-width="2.6"/>')
    a.add(f'<path d="M80,57 L80,47 M80,57 L87,60" stroke="{INK}" stroke-width="2.2" stroke-linecap="round"/>')
    path(a, 'M52,40 L80,8 L108,40Z', '#5A6075')                                          # the pointed roof
    line(a, 80, 8, 80, 0, GOLD, 3, hi=False)
    for (x, y) in ((24, 30), (136, 36)): ell(a, x, y, 12, 6, WHITE, shine=False)
    rr(a, 26, 132, 30, 16, 3, '#E8573A'); rr(a, 30, 124, 22, 10, 3, '#E8573A')         # a red London bus
    rr(a, 30, 128, 22, 4, 1, '#9ED8FF', shine=False, flat=True); circ(a, 32, 148, 3.4, INK, shine=False); circ(a, 50, 148, 3.4, INK, shine=False)


# 🎒 free-time activities (the "fun and play" words)
@pic('play-hiking')
def _(a):
    path(a, 'M0,128 L54,40 L86,92 L106,66 L160,128Z', '#9A7BE6'); path(a, 'M44,56 L54,40 L64,56 L58,52 L54,58 L50,52Z', '#FFFFFF', flat=True)
    ell(a, 80, 138, 78, 16, '#9BD77E', shine=False)
    stroke(a, 'M60,150 Q70,128 98,120 Q118,114 130,100', '#E8D3A2', 6)                  # the trail
    k = Kid(x=72, y=148, s=.92, shirt=ORANGE, legs='run', eyes='happy', mouth='smile', arms=((-26, -28), (30, -20)), style='short', pants=KHAKI)
    k.back.append(lambda a: (rr(a, -36, -48, 24, 36, 8, GREEN), rr(a, -34, -24, 20, 8, 3, mix(GREEN, '#1A1430', .25), shine=False)))
    k.front.append(lambda a: (path(a, 'M-32,-80 C-30,-104 30,-104 32,-80 L40,-78 L-40,-78Z', KHAKI)))   # sun hat
    k.top.append(lambda a: line(a, 100, 112, 110, 150, WOOD, 3.4, hi=False))           # walking stick
    k.draw(a)
    circ(a, 136, 26, 10, YELLOW, shine=False)

@pic('play-reading')
def _(a):
    shadow(a, rx=64)
    ell(a, 74, 128, 50, 22, '#F59BC0'); ell(a, 74, 120, 40, 18, '#F7B2CC', shine=False)   # a beanbag
    k = Kid(x=74, y=136, s=.92, shirt=GREEN, legs='sit', eyes='closed', mouth='smile', arms=((-20, -22), (20, -22)), style='bob', hair=HAIR2)
    def book(a):
        path(a, 'M-28,-34 Q-13,-42 0,-34 L0,-12 Q-13,-20 -28,-12Z', WHITE); path(a, 'M28,-34 Q13,-42 0,-34 L0,-12 Q13,-20 28,-12Z', '#F4F1FA')
        path(a, 'M-30,-32 L-30,-10 Q-13,-18 0,-10 Q13,-18 30,-10 L30,-32 L28,-12 Q13,-20 0,-12 Q-13,-20 -28,-12Z', BLUE)
        circ(a, -20, -16, 6.2, SKIN, shine=False); circ(a, 20, -16, 6.2, SKIN, shine=False)
    k.front.append(book)
    k.draw(a)
    # a pile of books + a cup of cocoa
    for (y, c, w) in ((140, RED, 34), (132, YELLOW, 30), (124, PURPLE, 32)): rr(a, 124 - w / 2, y, w, 8, 2, c)
    heart(a, 120, 40, 6, PINK); heart(a, 136, 58, 4.5, RED)
    note(a, 24, 50, .8, PURPLE)

@pic('play-drawing')
def _(a):
    shadow(a, rx=68)
    k = Kid(x=80, y=122, s=.94, shirt=YELLOW, legs='none', eyes='happy', mouth='smile', arms=((-26, -10), (22, -2)), style='bun', hair='#7A4A2B')
    k.draw(a)
    table_top(a, 116)
    # paper with a drawing (sun, house) + crayons
    path(a, 'M34,114 L42,90 L104,90 L112,114Z', WHITE)
    circ(a, 52, 98, 5, YELLOW, shine=False); path(a, 'M76,110 L76,100 L84,94 L92,100 L92,110Z', RED, flat=True); path(a, 'M60,112 Q66,104 72,112', GREEN, flat=True)
    line(a, 102, 96, 96, 108, BLUE, 4.5, hi=False)
    for (x, c) in ((118, RED), (126, GREEN), (134, PURPLE)): rr(a, x, 104, 6, 14, 2, c, rot=-15)
    for (x, y, s) in ((24, 40, 6), (134, 42, 5)): sparkle(a, x, y, s)

@pic('play-camping')
def _(a):
    for (x, y, s) in ((20, 20, 4), (60, 12, 3), (140, 18, 4), (104, 30, 3)): sparkle(a, x, y, s, '#FFE9A0')
    path(a, 'M146,24 a10,10 0 1 0 6,14 a8,8 0 1 1 -6,-14Z', '#FFE37A', flat=True)        # the moon
    ell(a, 80, 136, 76, 16, '#7DCB6A', shine=False)
    path(a, 'M20,136 L60,58 L100,136Z', ORANGE); path(a, 'M60,58 L68,136 L52,136Z', '#C96A2A', flat=True)   # tent
    path(a, 'M52,136 L60,96 L68,136Z', '#7A3B1A', flat=True)
    line(a, 60, 58, 60, 48, BROWN, 2.4, hi=False); path(a, 'M60,48 L72,52 L60,56Z', RED, flat=True)
    # a campfire
    for (x1, x2) in ((106, 132), (132, 106)): line(a, x1, 140, x2, 130, BROWN, 6, hi=False)
    path(a, 'M108,130 Q106,112 118,100 Q118,112 124,114 Q128,104 126,96 Q140,110 132,130Z', '#FF8A3D')
    path(a, 'M114,130 Q114,118 120,112 Q122,120 126,122 Q130,118 128,112 Q134,122 128,130Z', YELLOW, flat=True)
    for (x, y) in ((122, 88), (130, 80), (116, 78)): circ(a, x, y, 1.8, ORANGE, shine=False)

@pic('play-fishing')
def _(a):
    shadow(a, cx=56, rx=50)
    ell(a, 116, 140, 46, 14, '#8FD0FF', shine=False); ell(a, 116, 138, 38, 9, '#B6E2FF', shine=False)
    k = Kid(x=48, y=146, s=.94, shirt=BLUE, legs='stand', eyes='sparkle', mouth='open', arms=((-20, -24), (28, -44)), style='short', hair='#7A4A2B')
    k.front.append(lambda a: cap(a, ORANGE))
    k.draw(a)
    line(a, 78, 102, 138, 34, WOOD, 3.4, hi=False)                                      # the rod
    stroke(a, 'M138,34 Q142,70 128,92', '#9AA7C7', 1.4)
    # the fish jumping on the line
    a.add('<g transform="rotate(-30 124 104)">')
    ell(a, 124, 104, 16, 8, '#5E9BEB'); path(a, 'M108,104 L98,96 L100,104 L98,112Z', '#5E9BEB')
    a.add(f'<circle cx="132" cy="102" r="1.8" fill="{INK}"/>'); a.add('</g>')
    for (x, y) in ((104, 126), (142, 124), (110, 118)): drop(a, x, y, 3)

@pic('play-jogging')
def _(a):
    ell(a, 80, 140, 76, 14, '#E8D3A2', shine=False)                                      # a path in the park
    for (x, s) in ((140, .7), (20, .6)):
        rr(a, x - 3, 88, 6, 46, 2, BROWN); circ(a, x, 80, 18 * s + 6, GREEN)
    k = Kid(x=80, y=142, s=1.0, shirt=RED, legs='run', eyes='happy', mouth='open', arms=((-30, -18), (28, -40)), style='short', hair=HAIR2, pants=NAVY)
    k.front.append(lambda a: rr(a, -28, -82, 56, 7, 3, YELLOW))                           # sweatband
    k.draw(a)
    for (x, y) in ((118, 56), (122, 70)): drop(a, x, y, 3.6)
    for (y, op) in ((96, .8), (110, .5)): stroke(a, f'M26,{y} L40,{y}', '#9AA7C7', 2.6, op)


# ---------- fitted frames (trim the empty margin) ----------

# ======================= Batch 6: the FEELINGS SET (2026-11-15) =======================
# ONE child for every feeling: the 'fine' child (feel-fine.svg, the style reference) with the same clothes, hair, skin,
# size and frame. Only the face, the pose and small props change. Every file in this set uses feel-fine's frame
# (FEEL_VIEW), so the child is the same size in all 14 pictures. feel-fine.svg itself is not redrawn.
# Old feel-hungry.svg / feel-thirsty.svg (different children) stay on disk; the set uses feel-hungry-v2 / feel-thirsty-v2.
FEEL_KID = dict(shirt=GREEN, skin=SKIN2, style='bob', hair=HAIR2)
FEEL_SET = ['feel-happy', 'feel-sad', 'feel-angry', 'feel-sleepy', 'feel-hungry-v2', 'feel-thirsty-v2', 'feel-tired',
            'feel-sick', 'feel-great', 'feel-hot', 'feel-cold', 'feel-scared', 'feel-surprised',
            # Batch 6c: the other feelings words (good, nervous, busy, bored, excited) join the same child
            'feel-good', 'feel-nervous-v2', 'feel-busy-v2', 'feel-bored-v2', 'feel-excited-v2',
            # Batch 7: "How was it?" (感想・様子) words that had only Fluent faces: the same child reacts
            'adj-bad', 'adj-nice', 'adj-amazing', 'adj-fantastic', 'adj-cool', 'adj-cute', 'adj-favorite', 'adj-colorful',
            'adj-wonderful-v2', 'adj-beautiful-v2', 'adj-interesting-v2', 'adj-exciting-v2', 'adj-famous-v2', 'idea-popular-v2',
            'adj-international-v2', 'idea-fun-v2']

def fkid(**kw):
    d = dict(FEEL_KID); d.update(kw); return Kid(**d)

def zz(a, x, y, s=1):
    stroke(a, f'M{x},{y} h{9 * s} l{-9 * s},{9 * s} h{9 * s}', '#6A7BA8', 2.6 * s)

def anger_mark(a, x, y, s=1):
    for (sx, sy) in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        stroke(a, f'M{x + sx * 9 * s},{y + sy * 2 * s} Q{x + sx * 2 * s},{y + sy * 2 * s} {x + sx * 2 * s},{y + sy * 9 * s}', RED, 3 * s)

def flush(a, col='#FF6B6B', op=.5):
    a.add(f'<ellipse cx="-17" cy="-54" rx="6.5" ry="4" fill="{col}" opacity="{op}"/><ellipse cx="17" cy="-54" rx="6.5" ry="4" fill="{col}" opacity="{op}"/>')

@pic('feel-happy')
def _(a):
    shadow(a)
    fkid(eyes='happy', mouth='laugh', arms=((-32, -18), (32, -18))).draw(a)
    sparkle(a, 132, 34, 7); sparkle(a, 28, 50, 5); sparkle(a, 142, 62, 4)

@pic('feel-sad')
def _(a):
    shadow(a)
    k = fkid(y=149, eyes='dot', mouth='frown', brows='worry', arms=((-20, -8), (20, -8)), cheeks=False)
    k.front.append(lambda a: drop(a, -13, -52, 4.2, '#7CC8FF'))
    k.draw(a)
    # a small rain cloud
    for (x, r) in ((112, 10), (124, 13), (136, 9)): circ(a, x, 46, r, '#B9C2D6', shine=False)
    for x in (114, 126, 138): drop(a, x, 66, 3.2, '#7CC8FF')

@pic('feel-angry')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='frown', brows='angry', arms=((-30, -26), (30, -26)))
    k.front.append(lambda a: flush(a, '#FF5A5A', .45))
    k.front.append(lambda a: (circ(a, -30, -26, 7.6, SKIN2, shine=False), circ(a, 30, -26, 7.6, SKIN2, shine=False)))
    k.draw(a)
    anger_mark(a, 128, 44, 1.2)
    for (x, y) in ((30, 44), (40, 34)): circ(a, x, y, 5, '#E4E8F2', shine=False)

@pic('feel-sleepy')
def _(a):
    shadow(a)
    k = fkid(eyes='closed', mouth='yawn', arms=((-24, -12), (9, -47)))
    k.draw(a)
    zz(a, 122, 34, 1.1); zz(a, 140, 54, .8)

@pic('feel-hungry-v2')
def _(a):
    shadow(a)
    fkid(eyes='dot', mouth='wavy', brows='worry', arms=((-9, -20), (9, -20))).draw(a)
    for (x, y) in ((38, 122), (124, 120)): stroke(a, f'M{x},{y} q4,-5 8,0 t8,0', ORANGE, 3)
    # thought bubble with a rice ball (same props as before)
    circ(a, 112, 66, 3, '#DCEBFF', shine=False); circ(a, 118, 57, 4.6, '#DCEBFF', shine=False)
    ell(a, 130, 44, 17, 14, '#DCEBFF', shine=False)
    path(a, 'M130,33 C134,33 141,44 140,48 Q130,51 120,48 C119,44 126,33 130,33Z', WHITE)
    rr(a, 124, 43, 12, 7, 1.5, '#2F3B2F', shine=False, flat=True)

@pic('feel-thirsty-v2')
def _(a):
    shadow(a, rx=50)
    k = fkid(x=74, eyes='closed', mouth='tongue', brows='worry', arms=((-24, -12), (38, -44)))
    k.draw(a)
    drop(a, 34, 58, 4.6, '#7CC8FF')
    path(a, 'M120,74 L144,74 L141,112 L123,112Z', '#E4F4FF'); path(a, 'M122,88 L142,88 L141,110 L123,110Z', '#6CC0F5', flat=True)
    gloss(a, 127, 94, 2.2, 8)

@pic('feel-tired')
def _(a):
    shadow(a)
    k = fkid(y=150, eyes='tired', mouth='wavy', arms=((-21, -6), (21, -6)), cheeks=False)
    k.draw(a)
    drop(a, 120, 50, 5, '#7CC8FF'); drop(a, 130, 64, 3.4, '#7CC8FF')
    stroke(a, 'M32,48 q6,6 0,12', '#9AA7C7', 2.4, .8)

@pic('feel-sick')
def _(a):
    shadow(a)
    k = fkid(eyes='closed', mouth='flat', brows='worry', arms=((-24, -12), (24, -12)))
    k.front.append(lambda a: flush(a, '#FF6B6B', .5))
    # ice bag on the head and a thermometer in the mouth
    k.front.append(lambda a: (ell(a, 0, -90, 20, 8, '#8FD0FF'), rr(a, 14, -54, 22, 4, 2, WHITE, shine=False), circ(a, 37, -52, 3, RED, shine=False)))
    k.draw(a)
    stroke(a, 'M128,46 q6,6 0,12 q-6,6 0,12', '#9AA7C7', 2.4, .8)

@pic('feel-great')
def _(a):
    shadow(a)
    k = fkid(eyes='sparkle', mouth='laugh', arms=((-30, -94), (30, -94)))
    k.front.append(lambda a: (circ(a, -30, -94, 7.6, SKIN2, shine=False), circ(a, 30, -94, 7.6, SKIN2, shine=False)))
    k.draw(a)
    star(a, 24, 56, 8); star(a, 138, 60, 7); sparkle(a, 30, 90, 5); sparkle(a, 134, 94, 5)

@pic('feel-hot')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='tongue', brows='worry', arms=((-24, -12), (34, -60)))
    k.front.append(lambda a: flush(a, '#FF5A5A', .55))
    def fan(a):
        path(a, 'M34,-60 L22,-86 Q34,-94 48,-84Z', ORANGE); stroke(a, 'M34,-60 L28,-88 M34,-60 L36,-90 M34,-60 L43,-86', mix(ORANGE, '#1A1430', .25), 1.4)
    k.front.append(fan)
    k.draw(a)
    circ(a, 136, 40, 10, YELLOW)
    drop(a, 38, 62, 4.6, '#7CC8FF'); drop(a, 52, 48, 3.4, '#7CC8FF')

@pic('feel-cold')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='teeth', brows='worry', legs='wobble', arms=((-6, -26), (6, -26)), cheeks=False)
    k.front.append(lambda a: a.add('<ellipse cx="-17" cy="-54" rx="5" ry="3.2" fill="#9EC8FF" opacity=".6"/><ellipse cx="17" cy="-54" rx="5" ry="3.2" fill="#9EC8FF" opacity=".6"/>'))
    k.mid.append(lambda a: (path(a, 'M-20,-40 Q0,-30 20,-40 L22,-34 Q0,-24 -22,-34Z', BLUE), rr(a, 6, -34, 9, 22, 4, BLUE)))
    k.draw(a)
    for (x, y) in ((28, 50), (136, 46)):
        for r in (0, 60, 120):
            a.add(f'<line x1="{x}" y1="{y - 8}" x2="{x}" y2="{y + 8}" stroke="#8FC6F5" stroke-width="2.6" stroke-linecap="round" transform="rotate({r} {x} {y})"/>')

@pic('feel-scared')
def _(a):
    shadow(a)
    k = fkid(eyes='wide', mouth='big-o', brows='up', legs='wobble', arms=((-30, -56), (30, -56)), cheeks=False)
    k.draw(a)
    drop(a, 120, 54, 4.6, '#7CC8FF')
    for sx in (1, -1):
        x = 80 + sx * 56
        stroke(a, f'M{x},70 q{sx * 5},6 0,12 q{sx * -5},6 0,12', '#9AA7C7', 2.4)

@pic('feel-surprised')
def _(a):
    shadow(a)
    fkid(eyes='wide', mouth='big-o', brows='up', arms=((-34, -40), (34, -40))).draw(a)
    rr(a, 128, 30, 8, 26, 4, YELLOW); circ(a, 132, 64, 4.6, YELLOW, shine=False)
    for (x1, y1, x2, y2) in ((30, 44, 38, 54), (22, 60, 34, 62)): stroke(a, f'M{x1},{y1} L{x2},{y2}', '#9AA7C7', 2.6)


# ======================= Batch 6b: last 3D gaps (2026-11-15) =======================
# The three words that had no 3D picture at all (3D mode showed a hand drawing): rectangle, xylophone, keyboard harmonica.

@pic('obj-rectangle')
def _(a):
    shadow(a, cy=124, rx=56)
    rr(a, 22, 58, 116, 62, 14, '#F2B43C')

@pic('obj-xylophone')
def _(a):
    shadow(a, cy=134, rx=60)
    path(a, 'M20,64 L140,84 L134,104 L26,80Z', WOOD); path(a, 'M24,104 L136,124 L132,134 L22,114Z', WOOD)
    cols = [RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE]
    for i, cl in enumerate(cols):
        x = 30 + i * 15.5; h = 62 - i * 4.4
        rr(a, x, 60 + i * 2.6 + (62 - h) / 2, 12, h, 4, cl)
    line(a, 104, 22, 70, 52, WOOD, 5); circ(a, 70, 54, 7, RED, shine=True)
    line(a, 136, 30, 112, 58, WOOD, 5); circ(a, 111, 60, 7, BLUE, shine=True)

@pic('obj-keyboard-harmonica')
def _(a):
    shadow(a, cy=130, rx=62)
    rr(a, 18, 62, 124, 56, 16, '#6FA8F5')
    rr(a, 28, 74, 104, 34, 6, WHITE, shine=False)
    for i in range(1, 10): a.add(f'<line x1="{28 + i * 10.4:.1f}" y1="74" x2="{28 + i * 10.4:.1f}" y2="108" stroke="#C9D2E6" stroke-width="1.6"/>')
    for i in (0, 1, 3, 4, 5, 7, 8): rr(a, 34 + i * 10.4, 74, 6.5, 20, 2, INK, shine=False, flat=True)
    # the mouthpiece tube
    stroke(a, 'M20,80 C4,74 10,40 34,40 L56,40', '#E8EEF8', 7)
    rr(a, 54, 33, 20, 14, 6, '#F6F3EE')


# ======================= Batch 6c: the rest of the feelings words, same child (2026-11-15) =======================
@pic('feel-good')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='open', arms=((-36, -40), (36, -40)))
    def thumbs(a):
        for sx in (-1, 1):
            rr(a, sx * 36 - 8.5, -47, 17, 14, 6, SKIN2, shine=False)
            rr(a, sx * 36 - 4 + sx * 2, -63, 8, 20, 4, SKIN2, shine=False)
            for y in (-43, -38): stroke(a, f'M{sx * 36 - 3},{y} h6', SKIN3, 1.6)
    k.front.append(thumbs)
    k.draw(a)
    star(a, 26, 48, 7); sparkle(a, 134, 40, 6)

@pic('feel-nervous-v2')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='wavy', brows='worry', legs='wobble', arms=((-16, -28), (16, -28)), cheeks=False)
    def paper(a):
        rr(a, -20, -46, 40, 30, 3, WHITE, rot=-4)
        for y in (-38, -31, -24): rr(a, -14, y, 26, 2.4, 1, '#B9C2D6', shine=False, flat=True)
        circ(a, -16, -28, 6.2, SKIN2, shine=False); circ(a, 16, -28, 6.2, SKIN2, shine=False)
    k.front.append(paper)
    k.draw(a)
    drop(a, 118, 52, 5, '#7CC8FF'); drop(a, 128, 66, 3.4, '#7CC8FF')

@pic('feel-busy-v2')
def _(a):
    shadow(a)
    fkid(eyes='wide', mouth='o', brows='worry', arms=((-28, -90), (28, -90))).draw(a)
    rr(a, 24, 34, 22, 17, 3, RED, rot=-20)
    rr(a, 70, 24, 14, 22, 4, '#3A3550'); rr(a, 72.5, 27.5, 9, 14, 2, '#7CC8FF', shine=False)
    circ(a, 128, 40, 12, WHITE); a.add(f'<path d="M128,33 V40 L133,43" stroke="{INK}" stroke-width="2.4" stroke-linecap="round" fill="none"/>')
    drop(a, 116, 76, 4.2, '#7CC8FF')

@pic('feel-bored-v2')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='flat', arms=((-22, -10), (12, -50)), cheeks=False)
    k.front.append(lambda a: lids(a, SKIN2))
    k.draw(a)
    path(a, 'M108,36 h28 a7,7 0 0 1 7,7 v10 a7,7 0 0 1 -7,7 h-16 l-7,7 l1,-7 h-6 a7,7 0 0 1 -7,-7 v-10 a7,7 0 0 1 7,-7Z', WHITE)
    for x in (113, 121, 129): circ(a, x, 48, 2.4, '#8E9AB5', shine=False)

@pic('feel-excited-v2')
def _(a):
    shadow(a, rx=36)
    k = fkid(y=138, eyes='sparkle', mouth='laugh', legs='run', arms=((-28, -94), (28, -94)))
    k.front.append(lambda a: (circ(a, -28, -94, 7.6, SKIN2, shine=False), circ(a, 28, -94, 7.6, SKIN2, shine=False)))
    k.draw(a)
    for (x, y, c, r) in ((22, 60, YELLOW, 20), (136, 56, BLUE, -25), (28, 100, GREEN, 35), (132, 104, PINK, -15)):
        rr(a, x, y, 9, 5, 1.5, c, shine=False, rot=r)


# ======================= Batch 7: "How was it?" (感想・様子), 2026-11-15 =======================
# The 8 words of the group that showed Microsoft's emoji faces in 3D mode. The feelings child reacts to something,
# like the group's other clay pictures (wonderful, beautiful, interesting, exciting, famous, popular, international, fun).

@pic('adj-bad')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='frown', brows='worry', arms=((-24, -12), (32, -40)), cheeks=False)
    def thumb_down(a):
        rr(a, 24, -46, 17, 14, 6, SKIN2, shine=False)
        rr(a, 25, -36, 8, 20, 4, SKIN2, shine=False)
    k.front.append(thumb_down)
    k.draw(a)
    for (x, r) in ((34, 9), (44, 11), (54, 8)): circ(a, x, 46, r, '#B9C2D6', shine=False)

@pic('adj-nice')
def _(a):
    shadow(a, rx=58)
    k = fkid(x=68, eyes='happy', mouth='smile', arms=((-24, -12), (40, -40)))
    def flower(a):
        line(a, 40, -40, 46, -70, '#55A86A', 3.6, hi=False)
        for ang in range(0, 360, 72):
            import math as _m
            circ(a, 46 + 6 * _m.cos(_m.radians(ang)), -76 + 6 * _m.sin(_m.radians(ang)), 5, PINK, shine=False)
        circ(a, 46, -76, 4, YELLOW, shine=False)
        circ(a, 40, -40, 6.2, SKIN2, shine=False)
    k.front.append(flower)
    k.draw(a)
    heart(a, 136, 62, 7, PINK); heart(a, 26, 56, 5, PINK)

@pic('adj-amazing')
def _(a):
    shadow(a)
    k = fkid(eyes='sparkle', mouth='big-o', brows='up', arms=((-30, -58), (30, -58)))
    k.draw(a)
    # a firework burst above
    for ang in range(0, 360, 30):
        import math as _m
        x1, y1 = 120 + 7 * _m.cos(_m.radians(ang)), 44 + 7 * _m.sin(_m.radians(ang))
        x2, y2 = 120 + 17 * _m.cos(_m.radians(ang)), 44 + 17 * _m.sin(_m.radians(ang))
        stroke(a, f'M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}', [YELLOW, ORANGE, PINK][ang // 30 % 3], 3)
    sparkle(a, 30, 44, 7); sparkle(a, 40, 66, 4)

@pic('adj-fantastic')
def _(a):
    shadow(a, rx=60)
    k = fkid(x=62, eyes='sparkle', mouth='laugh', arms=((-30, -50), (30, -50)))
    k.draw(a)
    # an open treasure chest full of gold
    rr(a, 104, 116, 42, 28, 5, BROWN)
    path(a, 'M104,116 Q125,98 146,116Z', mix(BROWN, '#FFFFFF', .1))
    for (x, y) in ((114, 112), (124, 108), (134, 112), (119, 104), (129, 103)): circ(a, x, y, 5, GOLD)
    rr(a, 121, 122, 8, 10, 2, GOLD, shine=False)
    sparkle(a, 112, 88, 6); sparkle(a, 140, 92, 4.5)

@pic('adj-cool')
def _(a):
    shadow(a)
    k = fkid(eyes='dot', mouth='smile', arms=((-24, -12), (24, -60)))
    def shades(a):
        a.add(f'<path d="M-19,-68 h15 a2,2 0 0 1 2,2 v3 a6,6 0 0 1 -6,6 h-5 a7,7 0 0 1 -7,-7 v-2 a2,2 0 0 1 1,-2Z" fill="#2B2140"/>')
        a.add(f'<path d="M4,-68 h15 a2,2 0 0 1 1,2 v2 a7,7 0 0 1 -7,7 h-5 a6,6 0 0 1 -6,-6 v-3 a2,2 0 0 1 2,-2Z" fill="#2B2140"/>')
        stroke(a, 'M-2,-66 L4,-66', '#2B2140', 2.4)
        a.add('<path d="M-15,-66 l4,0" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><path d="M8,-66 l4,0" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>')
    k.front.append(shades)
    k.draw(a)
    sparkle(a, 128, 40, 7)

@pic('adj-cute')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='smile', arms=((-14, -22), (14, -22)))
    def kitten(a):
        a.add('<g transform="translate(0 9)">')
        ell(a, 0, -30, 15, 11, '#B8C0D4')
        circ(a, 0, -44, 12, '#B8C0D4')
        path(a, 'M-11,-50 L-9,-62 L-2,-54Z', '#B8C0D4'); path(a, 'M11,-50 L9,-62 L2,-54Z', '#B8C0D4')
        a.add('<path d="M-11,-52 L-9,-60 L-5,-55Z" fill="#F59BC0"/><path d="M11,-52 L9,-60 L5,-55Z" fill="#F59BC0"/><circle cx="-4.5" cy="-45" r="1.8" fill="#2B2140"/><circle cx="4.5" cy="-45" r="1.8" fill="#2B2140"/>')
        stroke(a, 'M-2,-40 Q0,-38 2,-40', '#2B2140', 1.4)
        a.add('</g>')
        circ(a, -14, -22, 6.2, SKIN2, shine=False); circ(a, 14, -22, 6.2, SKIN2, shine=False)
    k.front.append(kitten)
    k.draw(a)
    heart(a, 128, 46, 8, PINK); heart(a, 138, 70, 5, PINK)

@pic('adj-favorite')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='open', arms=((-14, -30), (14, -30)))
    def book(a):
        rr(a, -15, -50, 30, 36, 3, BLUE)
        rr(a, -15, -50, 5, 36, 2, NAVY, shine=False)
        heart(a, 2, -34, 5, '#FFFFFF')
        circ(a, -14, -30, 6.2, SKIN2, shine=False); circ(a, 14, -30, 6.2, SKIN2, shine=False)
    k.front.append(book)
    k.draw(a)
    heart(a, 128, 44, 9, RED); sparkle(a, 140, 70, 5)

@pic('adj-colorful')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='laugh', arms=((-24, -12), (28, -64)))
    k.draw(a)
    # a bunch of balloons in every colour
    for (x, y, c) in ((108, 46, RED), (124, 36, YELLOW), (140, 48, GREEN), (116, 62, BLUE), (134, 64, PURPLE)):
        stroke(a, f'M{x},{y + 9} Q{(x + 112) / 2},{(y + 92) / 2} 112,84', '#9AA7C7', 1.4)
    for (x, y, c) in ((108, 46, RED), (124, 36, YELLOW), (140, 48, GREEN), (116, 62, BLUE), (134, 64, PURPLE)):
        ell(a, x, y, 8, 10, c)


# Batch 7b: the other 8 words of the group, redrawn with the same child (the old files stay on disk unchanged)
@pic('adj-wonderful-v2')
def _(a):
    shadow(a)
    fkid(eyes='sparkle', mouth='laugh', arms=((-36, -50), (36, -50))).draw(a)
    sparkle(a, 28, 40, 9); sparkle(a, 134, 36, 9); sparkle(a, 40, 70, 5); sparkle(a, 124, 68, 5); star(a, 80, 30, 6)

@pic('adj-beautiful-v2')
def _(a):
    shadow(a)
    k = fkid(eyes='closed', mouth='smile', arms=((-30, -58), (24, -12)))
    def rose(a):
        line(a, -30, -58, -32, -84, '#55A86A', 3.4, hi=False)
        ell(a, -40, -76, 6, 3.4, '#55A86A', shine=False, rot=-30)
        circ(a, -32, -92, 9, RED)
        stroke(a, 'M-36,-93 Q-32,-99 -28,-93 M-34,-89 Q-32,-92 -30,-89', mix(RED, '#1A1430', .3), 1.6)
        circ(a, -30, -58, 6.2, SKIN2, shine=False)
    k.front.append(rose)
    k.draw(a)
    sparkle(a, 120, 40, 7); sparkle(a, 134, 64, 4.5); sparkle(a, 22, 92, 4)

@pic('adj-interesting-v2')
def _(a):
    shadow(a, rx=56)
    k = fkid(x=70, eyes='wide', mouth='o', brows='up', arms=((-24, -12), (36, -46)))
    def glass(a):
        line(a, 36, -46, 46, -60, '#8E6B4A', 5, hi=False)
        a.add('<circle cx="54" cy="-70" r="12" fill="#E4F4FF" fill-opacity=".7" stroke="#8E9AB5" stroke-width="4"/>')
        circ(a, 36, -46, 6.2, SKIN2, shine=False)
    k.front.append(glass)
    k.draw(a)
    # a ladybird to look at, and an idea
    ell(a, 137, 118, 7, 6, RED); a.add('<circle cx="135" cy="116" r="1.4" fill="#2B2140"/><circle cx="139" cy="120" r="1.4" fill="#2B2140"/>')
    circ(a, 28, 42, 10, YELLOW); rr(a, 24, 51, 8, 6, 2, GRAY, shine=False)

@pic('adj-exciting-v2')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='laugh', arms=((-30, -94), (30, -80)))
    def popper(a):
        path(a, 'M26,-74 L42,-104 L50,-90Z', ORANGE)
        circ(a, 30, -80, 6.2, SKIN2, shine=False); circ(a, -30, -94, 7.6, SKIN2, shine=False)
    k.front.append(popper)
    k.draw(a)
    for (x, y, c, r) in ((124, 28, RED, 20), (140, 44, BLUE, -25), (118, 50, GREEN, 35), (138, 66, PINK, -15), (24, 50, YELLOW, 10), (34, 74, PURPLE, -30)):
        rr(a, x, y, 9, 5, 1.5, c, shine=False, rot=r)

@pic('adj-famous-v2')
def _(a):
    shadow(a)
    fkid(eyes='happy', mouth='open', arms=((-24, -12), (34, -64))).draw(a)
    star(a, 80, 34, 10, GOLD)
    for (x, y) in ((26, 54), (126, 90)):
        rr(a, x - 9, y - 6, 18, 13, 3, '#3A3550'); circ(a, x, y, 3.6, '#9ED8FF', shine=False)
        stroke(a, f'M{x - 12},{y - 10} l-5,-5 M{x + 12},{y - 10} l5,-5', YELLOW, 2.4)

@pic('idea-popular-v2')
def _(a):
    shadow(a, rx=64)
    fkid(x=34, y=148, s=.78, shirt=ORANGE, skin=SKIN, style='short', hair=HAIR, eyes='happy', mouth='smile', arms=((-24, -12), (26, -12))).draw(a)
    fkid(x=126, y=148, s=.78, shirt=BLUE, skin=SKIN3, style='bun', hair=HAIR, eyes='happy', mouth='smile', arms=((-24, -12), (24, -12))).draw(a)
    fkid(eyes='happy', mouth='laugh', arms=((-30, -18), (30, -18))).draw(a)
    heart(a, 34, 46, 7, PINK); heart(a, 130, 42, 7, RED)

@pic('adj-international-v2')
def _(a):
    shadow(a)
    k = fkid(eyes='happy', mouth='open', arms=((-14, -26), (14, -26)))
    def globe(a):
        circ(a, 0, -26, 17, BLUE)
        path(a, 'M-12,-34 Q-4,-40 2,-32 Q-2,-24 -10,-26Z M4,-20 Q12,-26 14,-16 Q8,-10 4,-14Z', GREEN, flat=True)
        circ(a, -14, -26, 6.2, SKIN2, shine=False); circ(a, 14, -26, 6.2, SKIN2, shine=False)
    k.front.append(globe)
    k.draw(a)
    stroke(a, 'M14,34 Q80,20 146,34', '#9AA7C7', 1.6)
    for (x, c) in ((32, WHITE), (60, RED), (100, YELLOW), (128, GREEN)):
        path(a, f'M{x - 7},{28 + abs(80 - x) * .12} L{x + 7},{28 + abs(80 - x) * .12} L{x},{42 + abs(80 - x) * .12}Z', c)
    circ(a, 32, 33, 2.6, RED, shine=False)

@pic('idea-fun-v2')
def _(a):
    shadow(a, rx=60)
    k = fkid(x=88, eyes='happy', mouth='laugh', arms=((-30, -94), (30, -94)))
    k.front.append(lambda a: (circ(a, -30, -94, 7.6, SKIN2, shine=False), circ(a, 30, -94, 7.6, SKIN2, shine=False)))
    # a little slide behind on the left
    for x in (16, 30): line(a, x, 60, x, 146, STEEL, 4, hi=False)
    for y in (76, 94, 112, 130): line(a, 16, y, 30, y, STEEL, 3, hi=False)
    path(a, 'M30,58 Q44,58 50,90 Q56,130 66,146 L56,146 Q46,132 40,94 Q36,68 30,68Z', RED)
    k.draw(a)


# ======================= Batch 8: JOBS (2026-11-15) =======================
# The 11 jobs that showed Microsoft's 3D emoji people. Same rig as the other 12 job pictures: a chibi person dressed
# for the job with ONE clear prop. Different people (skin, hair) like a real class book, the same proportions and light.

def stetho(a):
    stroke(a, 'M-11,-40 C-14,-28 -6,-24 0,-26 M11,-40 C14,-30 8,-26 4,-27', '#5B6787', 3); circ(a, 2, -25, 3.4, STEEL, shine=False)

@pic('job-doctor')
def _(a):
    shadow(a)
    k = Kid(shirt=WHITE, skin=SKIN3, style='short', hair=HAIR2, arms=((-24, -12), (26, -24)), eyes='happy')
    k.mid.append(stetho)
    def clipboard(a):
        rr(a, 18, -40, 22, 28, 3, WOOD); rr(a, 21, -36, 16, 22, 2, WHITE, shine=False); rr(a, 24, -42, 10, 5, 2, STEEL, shine=False)
        for y in (-30, -25, -20): rr(a, 24, y, 10, 1.8, 1, '#B9C2D6', shine=False, flat=True)
        circ(a, 26, -24, 6.2, SKIN3, shine=False)
    k.front.append(clipboard)
    k.draw(a)

@pic('job-nurse')
def _(a):
    shadow(a)
    k = Kid(shirt='#9FD3F0', skin=SKIN, style='bob', hair='#7A4A2B', arms=((-24, -12), (24, -12)))
    def cap(a):
        path(a, 'M-18,-88 L18,-88 L14,-100 L-14,-100Z', WHITE)
        a.add(f'<path d="M0,-98 v8 M-4,-94 h8" stroke="{RED}" stroke-width="2.6" stroke-linecap="round"/>')
    k.front.append(cap)
    k.draw(a)
    rr(a, 112, 104, 30, 24, 4, WHITE); a.add(f'<path d="M127,109 v14 M120,116 h14" stroke="{RED}" stroke-width="4" stroke-linecap="round"/>')

@pic('job-cook')
def _(a):
    shadow(a)
    k = Kid(shirt=WHITE, skin=SKIN2, style='none', arms=((-24, -12), (30, -30)), eyes='happy', mouth='open')
    k.front.append(lambda a: (rr(a, -20, -96, 40, 12, 5, WHITE), circ(a, -13, -104, 11, WHITE), circ(a, 0, -110, 13, WHITE), circ(a, 13, -104, 11, WHITE), rr(a, -20, -96, 40, 11, 5, '#ECE6DC', shine=False)))
    k.mid.append(lambda a: (path(a, 'M-8,-40 L8,-40 L0,-32Z', RED)))
    def pan(a):
        line(a, 30, -30, 40, -40, '#3A3550', 5, hi=False)
        ell(a, 52, -46, 15, 5.5, '#4A4560', shine=False); ell(a, 52, -48, 8, 3.6, WHITE, shine=False); circ(a, 53, -48, 2.8, YELLOW, shine=False)
        circ(a, 30, -30, 6.2, SKIN2, shine=False)
    k.front.append(pan)
    k.draw(a)

@pic('job-farmer')
def _(a):
    shadow(a)
    k = Kid(shirt=RED, pants=BLUE, skin=SKIN2, style='short', hair=HAIR, arms=((-24, -12), (30, -26)))
    k.mid.append(lambda a: (rr(a, -14, -34, 28, 22, 4, BLUE), line(a, -10, -34, -12, -40, BLUE, 4, hi=False), line(a, 10, -34, 12, -40, BLUE, 4, hi=False)))
    k.front.append(lambda a: (ell(a, 0, -86, 38, 8, '#E9C46A'), path(a, 'M-22,-86 C-22,-108 22,-108 22,-86Z', '#E9C46A'), rr(a, -22, -90, 44, 5, 2, RED, shine=False)))
    def carrots(a):
        for (dx, r) in ((-6, -20), (0, 0), (6, 20)):
            a.add(f'<g transform="rotate({r} 30 -26)">'); path(a, f'M{26 + dx},-30 L{34 + dx},-30 L{30 + dx},-6Z', ORANGE); stroke(a, f'M{30 + dx},-30 l-3,-8 M{30 + dx},-30 l3,-8', GREEN, 2.6); a.add('</g>')
        circ(a, 30, -26, 6.2, SKIN2, shine=False)
    k.front.append(carrots)
    k.draw(a)

@pic('job-police-officer')
def _(a):
    shadow(a)
    k = Kid(shirt='#3E5BA9', pants=NAVY, skin=SKIN, style='short', hair=HAIR2, arms=((-24, -12), (14, -70)))
    def cap(a):
        path(a, 'M-26,-82 C-26,-104 26,-104 26,-82Z', NAVY); ell(a, 0, -82, 30, 5, '#1E2A55', shine=False); star(a, 0, -92, 5, GOLD)
    k.front.append(cap)
    k.mid.append(lambda a: star(a, -10, -30, 4, GOLD))
    k.draw(a)

@pic('job-fire-fighter')
def _(a):
    shadow(a, rx=56)
    k = Kid(x=72, shirt='#E8833A', pants='#B8642A', skin=SKIN3, style='none', arms=((-24, -12), (30, -30)))
    k.mid.append(lambda a: (rr(a, -20, -26, 40, 4, 2, YELLOW, shine=False)))
    k.front.append(lambda a: (path(a, 'M-30,-80 C-30,-106 30,-106 30,-80Z', YELLOW), ell(a, 0, -80, 34, 6, '#E2B33A', shine=False), rr(a, -6, -100, 12, 12, 3, RED, shine=False)))
    def hose(a):
        stroke(a, 'M30,-30 Q46,-30 52,-46', '#4A4560', 6); rr(a, 48, -54, 10, 10, 3, STEEL, shine=False)
        circ(a, 30, -30, 6.2, SKIN3, shine=False)
    k.front.append(hose)
    k.draw(a)
    for (x, y) in ((140, 40), (146, 56), (134, 54), (142, 72)): drop(a, x, y, 4, '#7CC8FF')

@pic('job-pilot')
def _(a):
    shadow(a)
    k = Kid(shirt=NAVY, pants=NAVY, skin=SKIN2, style='short', hair=HAIR, arms=((-24, -12), (24, -12)), eyes='happy')
    k.mid.append(lambda a: (path(a, 'M-6,-40 L6,-40 L0,-28Z', WHITE), rr(a, -22, -36, 8, 3, 1, GOLD, shine=False), rr(a, 14, -36, 8, 3, 1, GOLD, shine=False)))
    k.front.append(lambda a: (path(a, 'M-26,-82 C-26,-104 26,-104 26,-82Z', NAVY), ell(a, 0, -82, 30, 5, '#1E2A55', shine=False), rr(a, -8, -94, 16, 5, 2, GOLD, shine=False)))
    k.draw(a)
    # a little plane in the sky
    path(a, 'M112,46 L148,40 L150,44 L114,52Z', WHITE); path(a, 'M128,44 L120,30 L126,30 L138,42Z', '#B9C2D6'); path(a, 'M126,48 L120,60 L126,60 L136,48Z', '#B9C2D6')

@pic('job-office-worker')
def _(a):
    shadow(a)
    k = Kid(shirt='#5A6582', pants='#3B4560', skin=SKIN, style='short', hair=HAIR2, arms=((-24, -12), (28, -10)))
    k.mid.append(lambda a: (path(a, 'M-7,-40 L7,-40 L0,-30Z', WHITE), path(a, 'M-2,-34 L2,-34 L3,-16 L0,-12 L-3,-16Z', RED)))
    def case(a):
        rr(a, 18, -12, 30, 22, 4, BROWN); stroke(a, 'M26,-12 v-5 h14 v5', mix(BROWN, '#1A1430', .3), 2.6); circ(a, 28, -10, 6.2, SKIN, shine=False)
    k.front.append(case)
    k.draw(a)

@pic('job-astronaut')
def _(a):
    shadow(a)
    k = Kid(shirt=WHITE, pants='#DADFEA', skin=SKIN2, style='bob', hair=HAIR2, arms=((-26, -14), (26, -14)), eyes='happy', mouth='open')
    k.back.append(lambda a: rr(a, -26, -44, 52, 34, 8, '#C8D0E0'))
    k.mid.append(lambda a: (rr(a, -12, -32, 24, 12, 3, '#9FB3D9', shine=False), circ(a, -6, -26, 2, RED, shine=False), circ(a, 2, -26, 2, GREEN, shine=False)))
    k.top.append(lambda a: a.add('<circle cx="80" cy="74" r="36" fill="#DDEFFF" fill-opacity=".28" stroke="#B9C2D6" stroke-width="5"/><ellipse cx="66" cy="56" rx="9" ry="5" fill="#fff" opacity=".6" transform="rotate(-30 66 56)"/>'))
    k.draw(a)
    star(a, 26, 40, 6); star(a, 138, 52, 5); sparkle(a, 140, 30, 4)

@pic('job-teacher')
def _(a):
    shadow(a, rx=58)
    rr(a, 92, 40, 54, 40, 4, '#2F5D46'); rr(a, 92, 40, 54, 40, 4, '#2F5D46', shine=False)
    text(a, 119, 67, 'ABC', 15, '#F6F3EE')
    rr(a, 92, 80, 54, 4, 2, WOOD, shine=False)
    k = Kid(x=66, shirt=PURPLE, skin=SKIN2, style='bun', hair=HAIR, arms=((-24, -12), (34, -44)), eyes='happy', mouth='open')
    k.front.append(lambda a: glasses(a))
    k.front.append(lambda a: (line(a, 34, -44, 58, -66, WOOD, 3.4, hi=False), circ(a, 34, -44, 6.2, SKIN2, shine=False)))
    k.draw(a)

@pic('job-mountaineer')
def _(a):
    shadow(a, rx=60)
    path(a, 'M86,130 L118,52 L150,130Z', '#8E9AB5'); path(a, 'M108,76 L118,52 L128,76 L122,72 L118,78 L113,72Z', WHITE)
    k = Kid(x=66, shirt=GREEN, pants='#7C6A4A', skin=SKIN3, style='none', arms=((-26, -14), (28, -40)))
    k.back.append(lambda a: rr(a, -26, -44, 18, 32, 6, ORANGE))
    k.front.append(lambda a: (path(a, 'M-28,-80 C-28,-104 28,-104 28,-80Z', RED), ell(a, 0, -80, 30, 5, '#B8423F', shine=False)))
    k.front.append(lambda a: (line(a, 28, -40, 34, -80, STEEL, 3, hi=False), path(a, 'M28,-80 L42,-82 L40,-77Z', STEEL), circ(a, 28, -40, 6.2, SKIN3, shine=False)))
    k.draw(a)


# ======================= Batch 9: ACTION WORDS (2026-11-15) =======================
# The 16 action words of Grades 5–6 that showed Microsoft's 3D emoji (an ear, a heart, a speech bubble …):
# a child DOING the action, like the group's other 23 clay pictures (act-catch, act-help, act-practice …).

@pic('act-spell')
def _(a):
    shadow(a)
    k = Kid(shirt=ORANGE, eyes='happy', mouth='open', arms=((-30, -34), (30, -34)), style='bob', hair=HAIR2, skin=SKIN2)
    def blocks(a):
        for (x, ch, c) in ((-26, 'A', RED), (0, 'B', BLUE), (26, 'C', GREEN)):
            rr(a, x - 12, -46, 24, 24, 5, c); text(a, x, -27, ch, 17, '#FFFFFF')
        circ(a, -38, -34, 6.2, SKIN2, shine=False); circ(a, 38, -34, 6.2, SKIN2, shine=False)
    k.front.append(blocks)
    k.draw(a)

@pic('act-like')
def _(a):
    shadow(a)
    k = Kid(shirt=PINK, eyes='happy', mouth='smile', arms=((-14, -30), (14, -30)), skin=SKIN3, style='short')
    k.front.append(lambda a: (heart(a, 0, -34, 18, RED), circ(a, -16, -30, 6.2, SKIN3, shine=False), circ(a, 16, -30, 6.2, SKIN3, shine=False)))
    k.draw(a)
    heart(a, 128, 44, 7, PINK); heart(a, 34, 52, 5, PINK)

@pic('act-listen')
def _(a):
    shadow(a)
    k = Kid(x=74, shirt=TEAL, eyes='closed', mouth='smile', arms=((-24, -12), (-28, -62)), style='bun', hair='#7A4A2B')
    k.draw(a)
    for (r, op) in ((10, 1), (17, .7), (24, .45)): stroke(a, f'M{30 - r * .5},{60 - r} Q{30 - r},{72} {30 - r * .5},{84 + r * .2}', '#8FA6D8', 3, op)
    note(a, 26, 56, .8, PURPLE)

@pic('act-walk')
def _(a):
    shadow(a)
    Kid(shirt=GREEN, legs='walk', eyes='happy', mouth='smile', arms=((-26, -20), (24, -10)), skin=SKIN, style='short').draw(a)
    for (x, y) in ((26, 140), (40, 146)): ell(a, x, y, 5, 2.6, '#C9CFD8', shine=False)

@pic('act-run')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=RED, legs='run', eyes='dot', mouth='open', brows='up', arms=((-30, -26), (28, -46)), skin=SKIN2, style='short', hair=HAIR2).draw(a)
    for (y, l) in ((76, 18), (92, 26), (108, 16)): stroke(a, f'M{30 - l},{y} h{l}', '#9AA7C7', 3, .8)

@pic('act-dance')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=PURPLE, legs='run', eyes='happy', mouth='laugh', arms=((-32, -92), (34, -40)), style='bob', hair='#7A4A2B').draw(a)
    note(a, 128, 46, 1, PINK); note(a, 30, 70, .85, BLUE); sparkle(a, 140, 82, 5)

@pic('act-swim')
def _(a):
    k = Kid(y=170, shirt=BLUE, eyes='happy', mouth='open', arms=((-36, -84), (34, -50)), style='short', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (rr(a, -20, -70, 40, 10, 5, '#3FB5B0', shine=False), circ(a, -10, -66, 6, '#BDE8F6', shine=False), circ(a, 10, -66, 6, '#BDE8F6', shine=False)))
    k.draw(a)
    path(a, 'M10,118 Q24,108 38,118 T66,118 T94,118 T122,118 T150,118 L150,160 L10,160Z', '#6CC0F5')
    path(a, 'M10,124 Q24,114 38,124 T66,124 T94,124 T122,124 T150,124', '#FFFFFF', flat=True, extra=' opacity=".35"')
    for (x, y) in ((38, 98), (126, 104)): circ(a, x, y, 4, '#BDE8F6', shine=False)

@pic('act-fly')
def _(a):
    for (x, y, r) in ((40, 120, 12), (54, 116, 15), (68, 122, 10)): circ(a, x, y, r, WHITE, shine=False)
    ell(a, 84, 76, 30, 20, '#F6F3EE')
    path(a, 'M76,70 Q60,26 30,30 Q52,56 66,82Z', '#E8EEF8')
    path(a, 'M92,70 Q114,30 140,36 Q120,58 100,82Z', '#E8EEF8')
    circ(a, 112, 66, 14, '#F6F3EE'); path(a, 'M124,64 L138,68 L124,72Z', ORANGE)
    a.add(f'<circle cx="116" cy="62" r="2.6" fill="{INK}"/>')
    path(a, 'M56,80 L40,74 L44,86Z', '#E8EEF8')
    shadow(a, cx=84, cy=146, rx=28)

@pic('act-sing')
def _(a):
    shadow(a)
    k = Kid(shirt=PINK, eyes='closed', mouth='laugh', arms=((-24, -12), (22, -36)), style='bob', hair=HAIR2, skin=SKIN3)
    k.front.append(lambda a: (line(a, 22, -36, 18, -46, '#5B6170', 5, hi=False), circ(a, 16, -50, 6, '#3A3550'), circ(a, 22, -36, 6.2, SKIN3, shine=False)))
    k.draw(a)
    note(a, 126, 48, 1.1, PURPLE); note(a, 32, 56, .9, BLUE)

@pic('act-speak')
def _(a):
    shadow(a)
    Kid(x=70, shirt=BLUE, eyes='dot', mouth='open', arms=((-24, -12), (32, -50)), style='short', skin=SKIN2).draw(a)
    for (r, op) in ((8, 1), (15, .7), (22, .45)): stroke(a, f'M{108 + r * .4},{88 - r} Q{108 + r},{96} {108 + r * .4},{104 + r * .2}', '#8FA6D8', 3, op)

@pic('act-wear')
def _(a):
    shadow(a)
    k = Kid(shirt=YELLOW, eyes='happy', mouth='open', arms=((-24, -88), (24, -88)), style='short', skin=SKIN)
    k.front.append(lambda a: (path(a, 'M-28,-80 C-28,-104 28,-104 28,-80Z', RED), ell(a, 20, -80, 18, 5, mix(RED, '#1A1430', .2), shine=False),
                              circ(a, -24, -88, 6.2, SKIN, shine=False), circ(a, 24, -88, 6.2, SKIN, shine=False)))
    k.draw(a)
    sparkle(a, 132, 44, 6)

@pic('act-talk')
def _(a):
    shadow(a, rx=64)
    Kid(x=50, s=.92, shirt=GREEN, eyes='happy', mouth='open', arms=((-22, -12), (26, -30)), style='bob', hair=HAIR2, skin=SKIN2).draw(a)
    Kid(x=114, s=.92, shirt=ORANGE, eyes='happy', mouth='smile', arms=((-26, -30), (22, -12)), style='short', skin=SKIN3, flip=True).draw(a)
    for (x, y, c) in ((40, 32, WHITE), (110, 26, '#FFF4DC')):
        path(a, f'M{x - 18},{y - 12} h36 a8,8 0 0 1 8,8 v12 a8,8 0 0 1 -8,8 h-22 l-8,8 l2,-8 h-8 a8,8 0 0 1 -8,-8 v-12 a8,8 0 0 1 8,-8Z', c)
        for dx in (-8, 0, 8): circ(a, x + dx, y + 2, 2.4, '#8E9AB5', shine=False)

@pic('act-read')
def _(a):
    shadow(a)
    k = Kid(shirt=TEAL, eyes='closed', mouth='smile', arms=((-20, -36), (20, -36)), style='bob', hair='#7A4A2B', skin=SKIN)
    def book(a):
        path(a, 'M0,-34 L-30,-40 L-30,-16 L0,-10Z', WHITE); path(a, 'M0,-34 L30,-40 L30,-16 L0,-10Z', '#F6F3EE')
        stroke(a, 'M-24,-33 L-6,-30 M-24,-27 L-6,-24 M6,-30 L24,-33 M6,-24 L24,-27', '#B9C2D6', 1.8)
        path(a, 'M-30,-16 L0,-10 L30,-16 L30,-12 L0,-6 L-30,-12Z', BLUE)
        circ(a, -26, -34, 6.2, SKIN, shine=False); circ(a, 26, -34, 6.2, SKIN, shine=False)
    k.front.append(book)
    k.draw(a)

@pic('act-clean')
def _(a):
    shadow(a, rx=56)
    k = Kid(x=70, shirt=GREEN, eyes='happy', mouth='smile', arms=((-6, -40), (14, -28)), style='bun', hair=HAIR, skin=SKIN2)
    def broom(a):
        line(a, -14, -60, 34, 4, WOOD, 4.5, hi=False)
        path(a, 'M26,-4 L46,-8 L58,10 L32,16Z', '#E9C46A')
        for d in (0, 6, 12): stroke(a, f'M{34 + d},{-2} L{38 + d * 1.2},{14}', '#C9A040', 1.6)
        circ(a, -6, -40, 6.2, SKIN2, shine=False); circ(a, 14, -28, 6.2, SKIN2, shine=False)
    k.front.append(broom)
    k.draw(a)
    for (x, y, r) in ((132, 140, 6), (142, 132, 4.5), (124, 132, 3.5)): circ(a, x, y, r, '#D8D2C4', shine=False)
    sparkle(a, 36, 120, 5)

@pic('act-ride')
def _(a):
    shadow(a, rx=60)
    for x in (44, 116):
        a.add(f'<circle cx="{x}" cy="124" r="20" fill="none" stroke="#3A3550" stroke-width="5"/><circle cx="{x}" cy="124" r="3" fill="#8E9AB5"/>')
    stroke(a, 'M44,124 L72,96 L104,96 L116,124 M72,96 L82,124 L104,96 M100,86 L104,96', RED, 5)
    stroke(a, 'M96,82 L110,80', '#3A3550', 4)
    Kid(x=80, y=126, s=.86, shirt=BLUE, legs='sit', eyes='happy', mouth='laugh', arms=((24, -40), (30, -40)), style='short', hair=HAIR2, skin=SKIN3).draw(a)

@pic('act-study')
def _(a):
    shadow(a, rx=60)
    k = Kid(shirt=PURPLE, eyes='dot', mouth='smile', brows='up', arms=((-20, -22), (22, -24)), style='bob', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: glasses(a))
    def desk(a):
        rr(a, -48, -18, 96, 10, 4, WOOD)
        for (y, c) in ((-30, RED), (-40, BLUE), (-50, GREEN)): rr(a, -44, y, 30, 10, 3, c)
        path(a, 'M2,-22 L34,-24 L36,-18 L4,-16Z', WHITE)
        line(a, 22, -24, 36, -46, YELLOW, 4, hi=False)
        circ(a, -20, -22, 6.2, SKIN2, shine=False); circ(a, 22, -24, 6.2, SKIN2, shine=False)
    k.front.append(desk)
    k.draw(a)
    circ(a, 134, 40, 10, YELLOW); rr(a, 130, 49, 8, 6, 2, GRAY, shine=False)


# ======================= Batch 10: MY THINGS (Grade 5) and PLACES (Grade 4), 2026-11-15 =======================
# The words of the two groups that showed Microsoft's 3D emoji. Objects: one clay object, centred, lit from the
# upper left. Places: the clay shop-front style of place-bakery / place-fire-station (building() + a sign that says
# what the place is).

@pic('obj-bag')
def _(a):
    shadow(a, cy=146, rx=50)
    stroke(a, 'M56,62 C56,30 104,30 104,62', mix(RED, '#1A1430', .25), 8)
    path(a, 'M34,62 L126,62 L134,140 L26,140Z', RED)
    rr(a, 30, 62, 100, 10, 4, mix(RED, '#1A1430', .15), shine=False)
    circ(a, 80, 98, 9, GOLD)

@pic('obj-glove')
def _(a):
    shadow(a, cy=146, rx=52)
    path(a, 'M40,132 C24,104 26,58 44,40 C52,32 62,38 60,50 C66,30 80,28 84,44 C90,30 104,34 102,50 C112,44 122,52 116,66 L110,108 C108,128 92,140 72,140 C58,140 46,138 40,132Z', '#B9772E')
    for d in ('M60,50 L64,92', 'M84,44 L84,92', 'M102,52 L98,94'): stroke(a, d, '#8A5420', 2.4)
    stroke(a, 'M44,120 Q72,128 104,114', '#E8C48A', 3)
    circ(a, 120, 112, 16, WHITE); stroke(a, 'M110,100 Q118,112 110,124 M130,100 Q122,112 130,124', RED, 2)

@pic('obj-soccer-shoes')
def _(a):
    shadow(a, cy=136, rx=62)
    path(a, 'M20,118 C20,96 30,78 52,74 L76,70 C88,68 92,58 102,58 L118,60 C124,72 134,90 142,104 C146,114 140,122 128,122 L28,124 C22,124 20,122 20,118Z', BLUE)
    path(a, 'M20,118 L142,112 C144,120 140,126 128,126 L28,128 C22,128 20,124 20,118Z', WHITE)
    for x in (34, 54, 78, 102, 124): rr(a, x - 4, 126, 8, 8, 2, '#3A3550', shine=False)
    stroke(a, 'M80,74 L96,82 M86,70 L102,78 M92,66 L106,74', WHITE, 2.6)
    path(a, 'M108,92 L132,92 L136,100 L112,102Z', YELLOW, flat=True)

@pic('obj-comic-book')
def _(a):
    shadow(a, cy=146, rx=48)
    rr(a, 32, 22, 96, 118, 6, RED); rr(a, 32, 22, 12, 118, 4, mix(RED, '#1A1430', .25), shine=False)
    star(a, 86, 72, 34, YELLOW, pts=10, inner=.62)
    text(a, 86, 80, 'POW!', 20, RED)
    rr(a, 52, 116, 64, 14, 4, WHITE, shine=False)

@pic('obj-dictionary')
def _(a):
    shadow(a, cy=146, rx=52)
    rr(a, 28, 28, 104, 112, 8, ORANGE)
    rr(a, 120, 34, 14, 100, 4, '#FFF4DC', shine=False)
    for y in (46, 52, 120, 126): rr(a, 28, y, 92, 3, 1, mix(ORANGE, '#1A1430', .2), shine=False, flat=True)
    text(a, 74, 86, 'ABC', 22, WHITE); text(a, 74, 108, 'あいう', 16, WHITE)

@pic('obj-treasure')
def _(a):
    shadow(a, cy=146, rx=60)
    rr(a, 24, 82, 112, 60, 8, BROWN)
    path(a, 'M24,84 Q80,34 136,84Z', mix(BROWN, '#FFFFFF', .12))
    for (x, y, c) in ((50, 80, GOLD), (66, 70, GOLD), (82, 66, GOLD), (98, 70, GOLD), (112, 80, GOLD), (74, 78, RED), (94, 80, BLUE)): circ(a, x, y, 8, c)
    path(a, 'M80,52 L90,62 L80,74 L70,62Z', '#7CE0F0')
    rr(a, 24, 98, 112, 8, 3, GOLD, shine=False); rr(a, 72, 96, 16, 20, 3, GOLD)
    sparkle(a, 120, 46, 8); sparkle(a, 34, 56, 5)

@pic('obj-sticker')
def _(a):
    shadow(a, cy=140, rx=48)
    star(a, 80, 82, 54, YELLOW, pts=5, inner=.5)
    a.add('<path d="M104,108 L122,126 L104,126Z" fill="#FFFFFF"/>')
    stroke(a, 'M104,108 L122,126', mix(YELLOW, '#1A1430', .3), 2)
    a.add(f'<circle cx="70" cy="80" r="3.6" fill="{INK}"/><circle cx="90" cy="80" r="3.6" fill="{INK}"/>'); stroke(a, 'M72,92 Q80,98 88,92', INK, 2.6)

@pic('obj-ticket')
def _(a):
    shadow(a, cy=134, rx=60)
    a.add('<g transform="rotate(-12 80 86)">')
    path(a, 'M18,56 L142,56 L142,74 A10,10 0 0 0 142,98 L142,116 L18,116 L18,98 A10,10 0 0 0 18,74Z', ORANGE)
    for y in range(60, 114, 8): rr(a, 104, y, 3, 4, 1.5, '#FFFFFF', shine=False, flat=True)
    star(a, 60, 86, 14, YELLOW); text(a, 124, 92, '1', 18, WHITE)
    a.add('</g>')

@pic('obj-watch')
def _(a):
    shadow(a, cy=146, rx=36)
    rr(a, 64, 14, 32, 132, 12, TEAL)
    circ(a, 80, 80, 34, GRAY); circ(a, 80, 80, 27, WHITE)
    a.add(f'<path d="M80,80 V62 M80,80 L92,86" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/><circle cx="80" cy="80" r="3" fill="{INK}"/>')
    for (x, y) in ((80, 58), (102, 80), (80, 102), (58, 80)): circ(a, x, y, 2, '#8E9AB5', shine=False)
    rr(a, 112, 74, 8, 12, 3, GRAY, shine=False)

@pic('obj-tv')
def _(a):
    shadow(a, cy=146, rx=56)
    stroke(a, 'M64,20 L80,36 L96,16', '#8E9AB5', 3)
    rr(a, 16, 36, 128, 90, 12, '#3A3550')
    rr(a, 26, 46, 108, 70, 6, '#7CC8FF', shine=False)
    path(a, 'M26,100 Q60,84 90,96 Q112,104 134,92 L134,110 Q134,116 128,116 L32,116 Q26,116 26,110Z', GREEN, flat=True)
    circ(a, 108, 66, 9, YELLOW, shine=False)
    rr(a, 50, 128, 60, 10, 4, '#5A5470')

@pic('obj-computer')
def _(a):
    shadow(a, cy=140, rx=64)
    rr(a, 30, 26, 100, 72, 8, '#5A6582'); rr(a, 38, 34, 84, 56, 4, '#2B3A5C', shine=False)
    text(a, 80, 70, '&lt;/&gt;', 22, '#7CE0A0')
    path(a, 'M16,104 L144,104 L136,124 L24,124Z', '#B9C2D6')
    rr(a, 66, 108, 28, 6, 3, '#9AA4BC', shine=False)

@pic('obj-smartphone')
def _(a):
    shadow(a, cy=146, rx=40)
    rr(a, 46, 14, 68, 130, 14, '#3A3550'); rr(a, 52, 26, 56, 104, 6, '#E8F1FF', shine=False)
    for (i, c) in enumerate((RED, YELLOW, GREEN, BLUE, PURPLE, ORANGE)):
        rr(a, 58 + (i % 3) * 16, 36 + (i // 3) * 18, 12, 12, 3, c, shine=False)
    rr(a, 70, 136, 20, 4, 2, '#8E9AB5', shine=False)

@pic('obj-bed')
def _(a):
    shadow(a, cy=146, rx=66)
    rr(a, 14, 50, 14, 92, 5, WOOD); rr(a, 132, 82, 14, 60, 5, WOOD)
    rr(a, 20, 92, 120, 26, 6, WHITE)
    rr(a, 28, 76, 34, 20, 9, '#DCEBFF')
    path(a, 'M52,90 L140,90 L140,118 L52,118Z', BLUE)
    for x in (70, 92, 114): circ(a, x, 104, 3, '#9FC4FF', shine=False)
    stroke(a, 'M118,40 h10 l-10,10 h10', '#9AA7C7', 2.6); stroke(a, 'M132,26 h7 l-7,7 h7', '#9AA7C7', 2.2)

# --- places ---
def windows(a, xs, ys, w=16, h=14):
    for x in xs:
        for y in ys: rr(a, x, y, w, h, 3, '#9FD3FF', shine=False, flat=True)

@pic('place-school')
def _(a):
    shadow(a, cy=148, rx=68)
    building(a, 12, 64, 136, 82, '#FFF1D6', '#C2503F')
    rr(a, 62, 28, 36, 42, 5, '#FFF1D6'); path(a, 'M56,30 L80,14 L104,30Z', '#C2503F')
    circ(a, 80, 46, 11, WHITE); a.add(f'<path d="M80,46 V39 M80,46 L85,49" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>')
    windows(a, (22, 44, 104, 126), (78, 104))
    rr(a, 66, 98, 28, 48, 3, '#8A5A3B')

@pic('place-library')
def _(a):
    shadow(a, cy=148, rx=66)
    building(a, 14, 56, 132, 90, '#E6ECF8', NAVY)
    path(a, 'M80,40 L54,30 L54,52 L80,60Z', WHITE); path(a, 'M80,40 L106,30 L106,52 L80,60Z', '#F6F3EE')
    rr(a, 22, 74, 40, 44, 3, '#9FD3FF', shine=False, flat=True); rr(a, 98, 74, 40, 44, 3, '#9FD3FF', shine=False, flat=True)
    for (x, c) in ((26, RED), (32, GREEN), (38, YELLOW), (44, BLUE), (50, PURPLE), (102, ORANGE), (108, TEAL), (114, RED), (120, BLUE), (126, GREEN)): rr(a, x, 96, 5, 22, 1.5, c, shine=False)
    rr(a, 66, 96, 28, 50, 3, '#5B4A7A')

@pic('place-hospital')
def _(a):
    shadow(a, cy=148, rx=66)
    building(a, 18, 40, 124, 106, WHITE, '#7CC8FF')
    rr(a, 62, 50, 36, 36, 6, RED); a.add('<path d="M80,56 v24 M68,68 h24" stroke="#fff" stroke-width="7" stroke-linecap="round"/>')
    windows(a, (28, 114), (52, 76)); windows(a, (28, 52, 92, 114), (100,))
    rr(a, 64, 104, 32, 42, 3, '#9FD3FF')

@pic('place-station')
def _(a):
    shadow(a, cy=148, rx=68)
    path(a, 'M8,60 L80,34 L152,60Z', '#5C6F9E'); rr(a, 16, 58, 128, 10, 3, '#7A8AB8', shine=False)
    for x in (24, 136): line(a, x, 66, x, 124, '#8E9AB5', 5, hi=False)
    circ(a, 80, 50, 8, WHITE)
    rr(a, 18, 84, 124, 44, 14, GREEN); rr(a, 26, 92, 108, 16, 4, '#CFEFFF', shine=False, flat=True)
    for x in (52, 80, 108): rr(a, x - 1, 92, 2, 16, 1, GREEN, shine=False, flat=True)
    circ(a, 46, 130, 7, INK, shine=False); circ(a, 114, 130, 7, INK, shine=False)
    rr(a, 8, 136, 144, 8, 2, '#B9C2D6', shine=False)

@pic('place-post-office')
def _(a):
    shadow(a, cy=148, rx=66)
    building(a, 14, 50, 112, 96, '#FFF4DC', RED)
    rr(a, 44, 18, 52, 30, 6, RED); text(a, 70, 42, '〒', 26, WHITE)
    windows(a, (24, 98), (68,), 18, 18)
    rr(a, 52, 96, 34, 50, 3, '#8A5A3B')
    rr(a, 120, 96, 26, 50, 6, RED); rr(a, 116, 90, 34, 10, 4, mix(RED, '#1A1430', .2)); rr(a, 124, 106, 18, 4, 2, '#3A3550', shine=False, flat=True)

@pic('place-supermarket')
def _(a):
    shadow(a, cy=148, rx=70)
    rr(a, 8, 56, 144, 90, 6, '#F6F3EE')
    path(a, 'M4,56 L156,56 L160,76 L0,76Z', GREEN)
    for i in range(8): path(a, f'M{6 + i * 19},56 L{15 + i * 19},56 L{17 + i * 19},76 L{4 + i * 19},76Z', '#FFFFFF', flat=True)
    rr(a, 48, 18, 64, 32, 7, GREEN)
    stroke(a, 'M62,26 h6 l6,14 h22 l4,-10 h-28', WHITE, 2.6); circ(a, 78, 44, 2.6, WHITE, shine=False); circ(a, 92, 44, 2.6, WHITE, shine=False)
    rr(a, 16, 86, 80, 40, 4, '#FFF6E8', flat=True)
    for (x, c) in ((26, RED), (40, ORANGE), (54, YELLOW), (68, GREEN), (82, RED)): circ(a, x, 116, 6, c)
    rr(a, 104, 84, 40, 62, 3, '#9FD3FF')

@pic('place-convenience-store')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 12, 52, 136, 94, 6, WHITE)
    for (y, c) in ((52, ORANGE), (60, GREEN), (68, BLUE)): rr(a, 12, y, 136, 8, 2, c, shine=False, flat=True)
    rr(a, 52, 18, 56, 30, 7, BLUE); text(a, 80, 41, '24', 22, WHITE)
    rr(a, 20, 84, 76, 50, 4, '#CFEFFF', shine=False, flat=True)
    for y in (96, 112): rr(a, 24, y, 68, 3, 1, '#9AB8D8', shine=False, flat=True)
    rr(a, 104, 84, 36, 62, 3, '#9FD3FF')

@pic('place-bank')
def _(a):
    shadow(a, cy=148, rx=66)
    path(a, 'M10,56 L80,22 L150,56Z', '#C9CFD8'); circ(a, 80, 44, 10, GOLD); text(a, 80, 49, '¥', 13, WHITE)
    rr(a, 16, 56, 128, 10, 3, '#B9C2D6')
    for x in (28, 54, 98, 124): rr(a, x - 6, 68, 12, 66, 3, '#EEF1F7')
    rr(a, 66, 84, 28, 50, 3, '#5C6F9E')
    rr(a, 10, 134, 140, 12, 3, '#B9C2D6')

@pic('place-gym')
def _(a):
    shadow(a, cy=148, rx=68)
    path(a, 'M10,146 L10,74 Q80,18 150,74 L150,146Z', '#F2E1C8')
    path(a, 'M6,76 Q80,14 154,76 L154,84 Q80,26 6,84Z', '#5C6F9E')
    windows(a, (22, 122), (90,)); rr(a, 60, 96, 40, 50, 3, '#8A5A3B')
    circ(a, 80, 64, 16, ORANGE); stroke(a, 'M64,64 h32 M80,48 v32 M69,52 Q78,64 69,76 M91,52 Q82,64 91,76', mix(ORANGE, '#1A1430', .35), 1.8)

@pic('place-pool')
def _(a):
    shadow(a, cy=140, rx=70)
    rr(a, 8, 54, 144, 84, 12, '#E9EEF6')
    rr(a, 16, 62, 128, 68, 8, '#6CC0F5')
    for y in (84, 106): stroke(a, f'M18,{y} H142', '#FFFFFF', 3)
    for y in (84, 106):
        for x in range(26, 140, 14): circ(a, x, y, 2.6, RED, shine=False)
    stroke(a, 'M128,40 V70 M140,40 V70 M128,50 h12 M128,60 h12', '#8E9AB5', 3)
    a.add('<circle cx="52" cy="98" r="11" fill="none" stroke="#F0605D" stroke-width="7"/>'); a.add('<path d="M41,98 h4 M59,98 h4 M52,87 v4 M52,105 v4" stroke="#fff" stroke-width="7"/>')

@pic('place-shrine')
def _(a):
    shadow(a, cy=148, rx=66)
    path(a, 'M74,72 L108,58 L142,72Z', '#5C4A3A'); rr(a, 82, 72, 52, 44, 4, '#E9D4B4')
    rr(a, 100, 86, 16, 30, 2, '#8A5A3B', shine=False)
    line(a, 30, 56, 30, 144, RED, 9); line(a, 82, 56, 82, 144, RED, 9)
    path(a, 'M10,40 Q56,50 102,40 L100,52 Q56,60 12,52Z', '#2B2140')
    rr(a, 18, 62, 76, 8, 2, RED)
    rr(a, 50, 50, 12, 14, 2, '#2B2140', shine=False)

@pic('place-flower-shop')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 14, 54, 132, 92, 6, '#FFF4F8')
    path(a, 'M10,54 L150,54 L156,74 L4,74Z', PINK)
    for i in range(7): path(a, f'M{14 + i * 20},54 L{24 + i * 20},54 L{26 + i * 20},74 L{12 + i * 20},74Z', '#FFFFFF', flat=True)
    rr(a, 50, 18, 60, 30, 7, PINK); circ(a, 80, 33, 5, YELLOW, shine=False)
    for ang in range(0, 360, 60):
        import math as _m
        circ(a, 80 + 9 * _m.cos(_m.radians(ang)), 33 + 9 * _m.sin(_m.radians(ang)), 4.5, WHITE, shine=False)
    for (x, c) in ((30, RED), (56, YELLOW), (82, PURPLE)):
        rr(a, x - 10, 118, 20, 26, 3, '#7FA6C9')
        for d in (-6, 0, 6): line(a, x + d * .4, 118, x + d, 104, GREEN, 2.4, hi=False); circ(a, x + d, 102, 5, c, shine=False)
    rr(a, 104, 84, 34, 62, 3, '#9FD3FF')


# ======================= Batch 11: BODY (Grade 5) and FUN AND PLAY (Grade 5), 2026-11-15 =======================
# Body: the same magnifier close-up as body-head … body-toe (body_figure + a glowing ring on the part), for the 10 body
# words that showed Microsoft's 3D emoji. body_figure is NOT changed: the face details these parts need (ears, nose,
# teeth, an open hand) are drawn on top of it here, so the old 5 pictures stay byte-identical.
BODY_ZOOM2 = {  # part: (centre y, zoom, where the centre lands in the lens, centre x)
    'hair': (-262, 1.7, 88, 0), 'face': (-248, 1.75, 82, 0), 'eye': (-248, 3.4, 80, 0), 'ear': (-248, 3.0, 80, 30),
    'nose': (-242, 3.6, 80, 0), 'mouth': (-235, 3.6, 80, 0), 'teeth': (-234, 4.2, 80, 0),
    'hand': (-112, 3.0, 80, 46), 'arm': (-176, 1.05, 84, 0), 'leg': (-58, 1.15, 86, 0),
}

def body_details(a, part):
    """ears, nose, teeth and an open hand, drawn over body_figure for the Batch 11 close-ups"""
    for sx in (-1, 1):
        ell(a, sx * 34, -248, 7, 10, SKIN); ell(a, sx * 34.5, -248, 3.4, 5.6, mix(SKIN, '#C98A62', .3), shine=False)
    path(a, 'M-3.6,-241 Q0,-246 3.6,-241 Q0,-238 -3.6,-241Z', mix(SKIN, '#C98A62', .35), flat=True)
    if part in ('mouth', 'teeth'):
        path(a, 'M-9,-237 Q0,-224 9,-237Z', MOUTH, flat=True)
        if part == 'teeth':
            a.add('<path d="M-8,-236.6 L8,-236.6 L7,-232.6 L-7,-232.6Z" fill="#FFFFFF"/>')
            for x in (-4, 0, 4): a.add(f'<line x1="{x}" y1="-236.6" x2="{x}" y2="-232.8" stroke="#D8DEEA" stroke-width=".6"/>')
        else:
            path(a, 'M-4.6,-230.4 Q0,-227.4 4.6,-230.4 Q0,-232.6 -4.6,-230.4Z', '#FF8A8A', flat=True)
    if part == 'hand':  # an open hand instead of a round fist
        circ(a, 50, -106, 9, SKIN, shine=False)
        for (dx, dy, ang) in ((-7, -6, -25), (-3, -11, -8), (3, -11, 8), (8, -7, 25)):
            a.add(f'<rect x="{50 + dx - 2.4}" y="{-106 + dy - 10}" width="4.8" height="12" rx="2.4" fill="{SKIN}" transform="rotate({ang} {50 + dx} {-106 + dy})"/>')
        a.add(f'<rect x="38" y="-104" width="4.6" height="10" rx="2.3" fill="{SKIN}" transform="rotate(-70 40 -100)"/>')

def body_ring2(a, part, z):
    sw = 5 / z
    def ring(cx, cy, rx, ry, rot=0):
        tr = f' transform="rotate({rot} {cx} {cy})"' if rot else ''
        a.add(f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{GLOW}" opacity=".38"{tr}/><ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="none" stroke="{GLOW}" stroke-width="{sw:.2f}"{tr}/>')
    if part == 'hair': ring(0, -270, 40, 22)
    elif part == 'face': ring(0, -246, 30, 34)
    elif part == 'eye': ring(-12, -248, 8, 8); ring(12, -248, 8, 8)
    elif part == 'ear': ring(34, -248, 11, 14)
    elif part == 'nose': ring(0, -242, 7, 6)
    elif part == 'mouth': ring(0, -233, 13, 9)
    elif part == 'teeth': ring(0, -234.6, 11, 5)
    elif part == 'hand': ring(50, -112, 16, 18)
    elif part == 'arm': ring(45, -152, 13, 48, rot=-10)
    elif part == 'leg': ring(16.5, -56, 14, 46)

def body_kid2(a, part):
    cy, z, fy, cx = BODY_ZOOM2[part]
    clip(a, 'lens', '<circle cx="80" cy="80" r="74"/>')
    a.add('<circle cx="80" cy="80" r="74" fill="#F4F8FF"/>')
    a.add(f'<g clip-path="url(#lens)"><g transform="translate(80 {fy}) scale({z}) translate({-cx} {-cy})">')
    body_figure(a, 'none', z)
    body_details(a, part)
    body_ring2(a, part, z)
    a.add('</g></g>')
    a.add('<circle cx="80" cy="80" r="74" fill="none" stroke="#BFD6F2" stroke-width="5"/>')
    gloss(a, 50, 34, 18, 7)

for _part in BODY_ZOOM2:
    P['body-' + _part] = (lambda pt: (lambda a: body_kid2(a, pt)))(_part)

# Fun and play: a child doing it, like play-camping / play-fishing / play-swinging
@pic('play-dancing')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=PINK, legs='run', eyes='happy', mouth='laugh', arms=((-34, -40), (30, -92)), style='bun', hair='#7A4A2B', skin=SKIN2).draw(a)
    note(a, 30, 52, .9, PURPLE); note(a, 132, 70, 1, BLUE); sparkle(a, 126, 36, 5)

@pic('play-shopping')
def _(a):
    shadow(a, rx=60)
    k = Kid(shirt=TEAL, eyes='happy', mouth='open', arms=((-30, -10), (30, -10)), style='bob', hair=HAIR2, skin=SKIN)
    def bags(a):
        for (x, c) in ((-36, ORANGE), (36, PURPLE)):
            stroke(a, f'M{x - 7},-10 Q{x},-22 {x + 7},-10', mix(c, '#1A1430', .3), 2.6)
            path(a, f'M{x - 12},-10 L{x + 12},-10 L{x + 14},18 L{x - 14},18Z', c)
        circ(a, -30, -10, 6.2, SKIN, shine=False); circ(a, 30, -10, 6.2, SKIN, shine=False)
    k.front.append(bags)
    k.draw(a)
    star(a, 130, 40, 6); heart(a, 32, 44, 5, PINK)

@pic('play-piano')
def _(a):
    shadow(a, rx=66)
    rr(a, 20, 40, 120, 64, 8, '#3A3550')
    Kid(x=80, y=130, s=.8, shirt=RED, eyes='closed', mouth='smile', arms=((-18, -38), (18, -38)), style='short', hair=HAIR, skin=SKIN3).draw(a)
    rr(a, 16, 98, 128, 22, 4, WHITE)
    for i in range(1, 14): a.add(f'<line x1="{16 + i * 9.1:.1f}" y1="98" x2="{16 + i * 9.1:.1f}" y2="120" stroke="#C9D2E6" stroke-width="1.4"/>')
    for i in (0, 1, 3, 4, 5, 7, 8, 10, 11, 12): rr(a, 22 + i * 9.1, 98, 5, 13, 1.5, INK, shine=False, flat=True)
    line(a, 24, 120, 24, 146, '#3A3550', 6, hi=False); line(a, 136, 120, 136, 146, '#3A3550', 6, hi=False)
    note(a, 30, 30, .9, PURPLE); note(a, 128, 26, 1, BLUE)

@pic('play-video-games')
def _(a):
    shadow(a)
    k = Kid(shirt=BLUE, eyes='sparkle', mouth='open', arms=((-16, -26), (16, -26)), style='short', hair=HAIR2, skin=SKIN2)
    def pad(a):
        rr(a, -24, -36, 48, 20, 10, '#3A3550')
        a.add('<path d="M-14,-26 h8 M-10,-30 v8" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>')
        circ(a, 10, -30, 2.8, RED, shine=False); circ(a, 16, -24, 2.8, GREEN, shine=False)
        circ(a, -18, -24, 6.2, SKIN2, shine=False); circ(a, 18, -24, 6.2, SKIN2, shine=False)
    k.front.append(pad)
    k.draw(a)
    star(a, 130, 40, 6, YELLOW); star(a, 30, 50, 5, YELLOW)

@pic('play-movies')
def _(a):
    rr(a, 14, 18, 132, 70, 6, '#2B2140'); rr(a, 20, 24, 120, 58, 3, '#7CC8FF', shine=False)
    path(a, 'M20,70 Q60,54 92,66 Q116,74 140,62 L140,82 L20,82Z', GREEN, flat=True); circ(a, 112, 42, 8, YELLOW, shine=False)
    rr(a, 26, 100, 108, 52, 12, '#C2503F')
    Kid(x=80, y=150, s=.72, shirt=ORANGE, eyes='wide', mouth='o', arms=((-16, -24), (22, -36)), style='bob', hair=HAIR2, skin=SKIN).draw(a)
    path(a, 'M112,112 L130,112 L127,140 L115,140Z', WHITE); rr(a, 112, 120, 18, 4, 1, RED, shine=False, flat=True)
    for (x, y) in ((114, 108), (120, 104), (126, 108), (118, 110)): circ(a, x, y, 4, '#FFF4DC', shine=False)


# ======================= Batch 12: SCHOOL SUPPLIES (Grade 4) and SCHOOL EVENTS (Grade 6), 2026-11-15 =======================
# Supplies: one clay object like obj-pencil-case / obj-eraser. Events: a child in the scene, like
# school-entrance-ceremony / school-festival / school-evacuation-drill.

@pic('obj-crayons')
def _(a):
    shadow(a, cy=146, rx=54)
    for (i, c) in enumerate((RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE)):
        x = 40 + i * 16; h = 38 + (i % 2) * 10
        rr(a, x - 6, 66 - h + 20, 12, h + 30, 3, c); path(a, f'M{x - 6},{86 - h} L{x + 6},{86 - h} L{x},{72 - h}Z', c)
    rr(a, 26, 80, 108, 62, 8, '#4E8EF0'); rr(a, 26, 98, 108, 14, 2, '#FFD25A', shine=False)
    text(a, 80, 109, 'CRAYONS', 11, '#2B2140')

@pic('obj-paper-clip')
def _(a):
    shadow(a, cy=144, rx=54)
    a.add('<g transform="rotate(-6 80 82)">'); rr(a, 30, 22, 100, 120, 6, WHITE)
    for y in (58, 74, 90, 106, 122): rr(a, 44, y, 72, 3, 1.5, '#C9D2E6', shine=False, flat=True)
    a.add('</g>')
    a.add('<path d="M64,98 L64,20 A14,14 0 0 1 92,20 L92,86 A9,9 0 0 1 74,86 L74,34" fill="none" stroke="#7F8BA8" stroke-width="7" stroke-linecap="round"/>')
    a.add('<path d="M64,98 L64,20 A14,14 0 0 1 92,20 L92,86 A9,9 0 0 1 74,86 L74,34" fill="none" stroke="#DCE2EE" stroke-width="2.6" stroke-linecap="round" transform="translate(-1 -1)"/>')

@pic('obj-textbook')
def _(a):
    shadow(a, cy=146, rx=50)
    rr(a, 30, 22, 100, 118, 8, BLUE); rr(a, 30, 22, 14, 118, 5, NAVY, shine=False)
    rr(a, 54, 36, 64, 22, 5, WHITE, shine=False); text(a, 86, 52, 'English', 14, NAVY)
    rr(a, 54, 66, 64, 54, 6, '#DCEBFF', shine=False)
    circ(a, 74, 92, 10, RED); line(a, 74, 82, 76, 76, '#7A4A2B', 2.4, hi=False); circ(a, 100, 92, 9, YELLOW)
    rr(a, 54, 126, 64, 6, 3, WHITE, shine=False)

@pic('obj-calendar')
def _(a):
    shadow(a, cy=146, rx=52)
    rr(a, 26, 32, 108, 108, 10, WHITE)
    path(a, 'M26,56 V44 a12,12 0 0 1 12,-12 h84 a12,12 0 0 1 12,12 V56Z', RED)
    for x in (48, 112): rr(a, x - 4, 20, 8, 24, 4, GRAY)
    for r_ in range(4):
        for c_ in range(5):
            col_ = '#FFD25A' if (r_, c_) == (1, 3) else '#E3E8F2'
            rr(a, 36 + c_ * 18, 66 + r_ * 17, 14, 12, 3, col_, shine=False, flat=True)

@pic('school-field-trip')
def _(a):
    shadow(a, rx=70)
    rr(a, 8, 52, 144, 74, 14, YELLOW)
    for x in (18, 46, 74, 102): rr(a, x, 62, 22, 22, 4, '#9FD3FF', shine=False, flat=True)
    rr(a, 130, 62, 16, 46, 4, '#9FD3FF', shine=False, flat=True); rr(a, 8, 98, 144, 6, 2, ORANGE, shine=False)
    circ(a, 36, 128, 12, INK, shine=False); circ(a, 124, 128, 12, INK, shine=False)
    k = Kid(x=80, s=.86, shirt=GREEN, eyes='happy', mouth='open', arms=((-24, -12), (26, -60)), style='short', hair=HAIR2, skin=SKIN2)
    k.back.append(lambda a: rr(a, -26, -42, 52, 32, 10, ORANGE))
    k.front.append(cap)
    k.draw(a)

@pic('school-school-trip')
def _(a):
    shadow(a, rx=66)
    # a five-story pagoda (Kyoto / Nara)
    for (i, w) in enumerate((44, 38, 32, 26, 20)):
        y = 118 - i * 20; rr(a, 120 - w / 2 + 6, y, w - 12, 14, 2, '#E9D4B4'); path(a, f'M{120 - w / 2 - 4},{y + 2} L{120 + w / 2 + 4},{y + 2} L{120 + w / 2 - 6},{y - 6} L{120 - w / 2 + 6},{y - 6}Z', '#5C4A3A')
    line(a, 120, 28, 120, 10, GOLD, 3, hi=False)
    k = Kid(x=58, shirt=NAVY, pants=NAVY, eyes='happy', mouth='open', arms=((-24, -12), (24, -40)), style='bob', hair=HAIR, skin=SKIN)
    k.back.append(lambda a: rr(a, -26, -42, 52, 32, 10, TEAL))
    def camera(a):
        rr(a, 16, -50, 24, 16, 4, '#3A3550'); circ(a, 28, -42, 5, '#9FD3FF', shine=False); circ(a, 24, -40, 6.2, SKIN, shine=False)
    k.front.append(camera)
    k.draw(a)

@pic('school-chorus-contest')
def _(a):
    shadow(a, rx=66)
    for (x, sh, st, sk) in ((40, NAVY, 'bob', SKIN), (120, NAVY, 'short', SKIN3)):
        Kid(x=x, y=146, s=.8, shirt=sh, pants=NAVY, eyes='closed', mouth='o', arms=((-16, -28), (16, -28)), style=st, hair=HAIR2, skin=sk).draw(a)
    k = Kid(x=80, y=150, s=.9, shirt=NAVY, pants=NAVY, eyes='closed', mouth='o', arms=((-16, -28), (16, -28)), style='bun', hair=HAIR, skin=SKIN2)
    k.front.append(lambda a: (rr(a, -14, -40, 28, 18, 3, RED), circ(a, -16, -28, 6.2, SKIN2, shine=False), circ(a, 16, -28, 6.2, SKIN2, shine=False)))
    k.draw(a)
    note(a, 26, 40, .9, PURPLE); note(a, 136, 34, 1, BLUE)
    path(a, 'M72,14 L88,14 L86,26 Q80,32 74,26Z', GOLD); rr(a, 76, 30, 8, 6, 2, GOLD)

@pic('school-drama-festival')
def _(a):
    shadow(a, rx=60)
    path(a, 'M6,10 L40,10 Q30,60 40,146 L6,146Z', '#C2503F'); path(a, 'M154,10 L120,10 Q130,60 120,146 L154,146Z', '#C2503F')
    rr(a, 6, 6, 148, 12, 4, '#9E3A30')
    k = Kid(shirt=PURPLE, pants=NAVY, eyes='happy', mouth='open', arms=((-30, -50), (28, -14)), style='short', hair=HAIR2, skin=SKIN2)
    k.back.append(lambda a: path(a, 'M-24,-40 L24,-40 L34,-4 L-34,-4Z', RED))
    k.front.append(lambda a: path(a, 'M-18,-88 L-18,-104 L-9,-96 L0,-108 L9,-96 L18,-104 L18,-88Z', GOLD))
    k.draw(a)
    star(a, 120, 30, 6, YELLOW); star(a, 40, 34, 5, YELLOW)

@pic('school-music-festival')
def _(a):
    shadow(a, rx=64)
    rr(a, 8, 128, 144, 16, 4, WOOD)
    k = Kid(x=54, shirt=TEAL, eyes='happy', mouth='open', arms=((-10, -24), (14, -24)), style='bob', hair=HAIR, skin=SKIN)
    k.front.append(lambda a: (line(a, -2, -52, 6, -18, '#F3E6C8', 6), circ(a, -10, -24, 6.2, SKIN, shine=False), circ(a, 14, -24, 6.2, SKIN, shine=False)))
    k.draw(a)
    Kid(x=118, s=.9, shirt=ORANGE, eyes='happy', mouth='laugh', arms=((-20, -20), (24, -30)), style='short', hair=HAIR2, skin=SKIN3).draw(a)
    ell(a, 118, 132, 22, 9, RED); rr(a, 96, 112, 44, 20, 4, RED); ell(a, 118, 112, 22, 8, '#F6F3EE')
    note(a, 28, 40, .9, PURPLE); note(a, 92, 28, 1, BLUE); note(a, 140, 44, .8, PINK)

@pic('school-sports-day')
def _(a):
    shadow(a, rx=50)
    stroke(a, 'M8,18 Q80,40 152,18', '#9AA7C7', 1.6)
    for (i, c) in enumerate((RED, YELLOW, BLUE, GREEN, PURPLE, ORANGE)):
        x = 18 + i * 25; y = 22 + (8 if 1 <= i <= 4 else 2)
        path(a, f'M{x - 7},{y} L{x + 7},{y} L{x},{y + 12}Z', c)
    k = Kid(shirt=WHITE, pants=RED, legs='run', eyes='happy', mouth='open', arms=((-30, -24), (30, -50)), style='short', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (rr(a, -28, -80, 56, 7, 3, RED), path(a, 'M24,-80 L36,-86 L34,-76Z', RED)))
    k.draw(a)
    stroke(a, 'M14,84 L146,84', WHITE, 4)
    star(a, 134, 64, 6, GOLD)

@pic('school-swimming-meet')
def _(a):
    k = Kid(y=170, shirt=BLUE, eyes='happy', mouth='open', arms=((-36, -84), (34, -50)), style='none', skin=SKIN3)
    k.front.append(lambda a: (path(a, 'M-28,-74 C-28,-100 28,-100 28,-74Z', RED), circ(a, -10, -66, 6, '#BDE8F6', shine=False), circ(a, 10, -66, 6, '#BDE8F6', shine=False)))
    k.draw(a)
    path(a, 'M10,118 Q24,108 38,118 T66,118 T94,118 T122,118 T150,118 L150,160 L10,160Z', '#6CC0F5')
    for x in range(16, 150, 12): circ(a, x, 134, 3, RED if x % 24 else WHITE, shine=False)
    circ(a, 130, 40, 12, GOLD); path(a, 'M124,26 L130,40 L136,26Z', BLUE)

@pic('school-summer-vacation')
def _(a):
    shadow(a, rx=66)
    circ(a, 132, 32, 14, YELLOW)
    line(a, 30, 146, 40, 50, WOOD, 4, hi=False)
    path(a, 'M6,58 Q40,16 74,58Z', RED); path(a, 'M28,58 Q40,24 52,58Z', WHITE, flat=True)
    k = Kid(x=94, shirt=YELLOW, eyes='happy', mouth='laugh', arms=((-26, -24), (28, -24)), style='short', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (ell(a, 0, -92, 34, 8, '#E9C46A'), path(a, 'M-20,-92 C-20,-110 20,-110 20,-92Z', '#E9C46A'), rr(a, -20, -96, 40, 5, 2, BLUE, shine=False)))
    def melon(a):
        path(a, 'M-26,-30 A26,26 0 0 0 26,-30Z', GREEN); path(a, 'M-22,-30 A22,22 0 0 0 22,-30Z', '#FF6B6B', flat=True)
        for x in (-10, 0, 10): a.add(f'<ellipse cx="{x}" cy="-22" rx="1.6" ry="2.4" fill="{INK}"/>')
        circ(a, -26, -24, 6.2, SKIN2, shine=False); circ(a, 26, -24, 6.2, SKIN2, shine=False)
    k.front.append(melon)
    k.draw(a)

@pic('school-graduation-ceremony')
def _(a):
    shadow(a, rx=50)
    for (x, y, r) in ((22, 28, 16), (40, 16, 13), (138, 24, 16), (148, 46, 11)): circ(a, x, y, r, '#FFC3D6')
    k = Kid(shirt=NAVY, pants=NAVY, eyes='happy', mouth='open', arms=((-24, -12), (24, -44)), style='bob', hair=HAIR, skin=SKIN)
    k.mid.append(lambda a: (circ(a, -10, -32, 5, '#FF8FB2', shine=False), circ(a, -10, -32, 2, YELLOW, shine=False)))
    def tube(a):
        a.add('<g transform="rotate(-50 30 -44)">'); rr(a, 6, -50, 48, 12, 6, '#2B2140'); rr(a, 26, -51, 8, 14, 2, RED, shine=False); a.add('</g>')
        circ(a, 24, -44, 6.2, SKIN, shine=False)
    k.front.append(tube)
    k.draw(a)
    sparkle(a, 132, 72, 5); sparkle(a, 26, 66, 4)


# ======================= Batch 13: SIZE AND SPEED (Grade 5) and DIRECTIONS (Grades 4–5), 2026-11-15 =======================
# Size and speed: opposites drawn as PAIRS with the group's old pictures (old ↔ new teddy, long ↔ short snake,
# low ↔ high bar with the same cat) plus big/small and fast/slow. Directions: the grey street of act-turn with a
# green arrow; whole phrases (Go straight, Turn right …) add the walking child.

def teddy(a, col='#B5865A', x=80):
    circ(a, x - 22, 50, 12, col); circ(a, x + 22, 50, 12, col)
    ell(a, x, 112, 34, 30, col)
    ell(a, x - 34, 104, 11, 16, col, rot=30); ell(a, x + 34, 104, 11, 16, col, rot=-30)
    ell(a, x - 18, 138, 13, 9, col); ell(a, x + 18, 138, 13, 9, col)
    circ(a, x, 66, 26, col)
    ell(a, x, 74, 11, 8, mix(col, '#FFFFFF', .35), shine=False)
    a.add(f'<circle cx="{x - 10}" cy="62" r="3" fill="{INK}"/><circle cx="{x + 10}" cy="62" r="3" fill="{INK}"/><ellipse cx="{x}" cy="71" rx="3.4" ry="2.4" fill="{INK}"/>')
    stroke(a, f'M{x - 5},{78} Q{x},{82} {x + 5},{78}', INK, 1.8)

@pic('adj-new')
def _(a):
    shadow(a, cy=146, rx=44)
    teddy(a, '#D9A066')
    path(a, 'M66,92 L80,98 L94,92 L94,104 L80,98 L66,104Z', RED); circ(a, 80, 98, 4, RED)
    sparkle(a, 28, 40, 9); sparkle(a, 134, 46, 7); sparkle(a, 132, 104, 5); sparkle(a, 24, 96, 5)

@pic('adj-short')
def _(a):
    shadow(a, cy=132, rx=40)
    stroke(a, 'M58,112 C68,100 80,122 92,110', '#4CB37C', 16)
    stroke(a, 'M58,108 C68,96 80,118 92,106', '#7FD6A6', 5, .7)
    circ(a, 100, 106, 12, '#4CB37C'); a.add(f'<circle cx="104" cy="102" r="2.6" fill="{INK}"/>')
    path(a, 'M111,108 l6,2 l-6,2', RED, flat=True); path(a, 'M48,116 L60,110 L58,120Z', '#4CB37C')
    a.add(f'<path d="M50,64 L110,64" stroke="{ORANGE}" stroke-width="4" stroke-linecap="round"/>')
    path(a, 'M46,64 L58,56 L58,72Z', ORANGE, flat=True); path(a, 'M114,64 L102,56 L102,72Z', ORANGE, flat=True)
    for x in (50, 110): stroke(a, f'M{x},56 L{x},90', '#C9B07A', 2, .7)

@pic('adj-high')
def _(a):
    shadow(a, rx=64)
    rr(a, 22, 26, 8, 122, 3, '#8E9AB5'); rr(a, 130, 26, 8, 122, 3, '#8E9AB5')
    rr(a, 18, 146, 16, 4, 2, '#5C5F78', shine=False); rr(a, 126, 146, 16, 4, 2, '#5C5F78', shine=False)
    rr(a, 22, 34, 116, 7, 3, RED)
    for i in range(6): rr(a, 30 + i * 18, 34, 9, 7, 0, WHITE, shine=False, flat=True)
    cat(a, 82, 148, .82, 'sit')
    a.add(f'<path d="M52,124 L52,70" stroke="{BLUE}" stroke-width="6" stroke-linecap="round"/>')
    path(a, 'M38,76 L66,76 L52,56Z', BLUE)

@pic('adj-big')
def _(a):
    shadow(a, cy=146, rx=66)
    E = '#9BA8C4'
    ell(a, 74, 102, 52, 36, E)
    for x in (40, 62, 90, 110): rr(a, x - 9, 116, 18, 30, 7, E)
    circ(a, 120, 74, 26, E); ell(a, 104, 74, 16, 22, mix(E, '#FFFFFF', .2))
    stroke(a, 'M136,82 Q150,104 140,126', E, 12)
    a.add(f'<circle cx="126" cy="68" r="3" fill="{INK}"/>')
    path(a, 'M132,86 Q140,90 136,98', WHITE, flat=True)
    # a tiny mouse for size
    ell(a, 22, 140, 7, 5, '#C9CFD8'); circ(a, 28, 136, 3, '#C9CFD8', shine=False)
    a.add(f'<path d="M150,20 L150,140" stroke="{ORANGE}" stroke-width="4" stroke-linecap="round"/>')
    path(a, 'M150,14 L142,26 L158,26Z', ORANGE, flat=True); path(a, 'M150,146 L142,134 L158,134Z', ORANGE, flat=True)

@pic('adj-small')
def _(a):
    shadow(a, cy=120, rx=22)
    ell(a, 70, 110, 8, 6, '#3A3550'); circ(a, 82, 108, 6, '#3A3550'); circ(a, 92, 104, 5.4, '#3A3550')
    for x in (66, 74, 82): stroke(a, f'M{x},114 l-4,8 M{x + 2},114 l4,8', '#3A3550', 1.6)
    stroke(a, 'M94,100 q4,-8 10,-8 M92,100 q-2,-8 2,-12', '#3A3550', 1.4)
    for (x1, x2, ang) in ((30, 52, 0), (130, 108, 0)):
        a.add(f'<path d="M{x1},108 L{x2},108" stroke="{ORANGE}" stroke-width="4" stroke-linecap="round"/>')
    path(a, 'M56,108 L46,100 L46,116Z', ORANGE, flat=True); path(a, 'M104,108 L114,100 L114,116Z', ORANGE, flat=True)
    a.add('<circle cx="80" cy="108" r="38" fill="none" stroke="#BFD6F2" stroke-width="4" stroke-dasharray="6 6"/>')

@pic('adj-fast')
def _(a):
    shadow(a, cy=140, rx=40)
    R = '#F2F0EC'
    ell(a, 84, 106, 34, 20, R, rot=-8)
    circ(a, 118, 88, 16, R); ell(a, 112, 62, 6, 18, R, rot=-20); ell(a, 124, 62, 6, 18, R, rot=10)
    ell(a, 112, 62, 2.6, 12, PINK, shine=False, rot=-20)
    a.add(f'<circle cx="124" cy="86" r="2.6" fill="{INK}"/>'); circ(a, 133, 92, 2.4, PINK, shine=False)
    ell(a, 62, 124, 14, 6, R, rot=-20); ell(a, 104, 126, 12, 6, R, rot=20); circ(a, 50, 100, 7, WHITE)
    for (y, l) in ((86, 24), (102, 34), (118, 22)): stroke(a, f'M{40 - l},{y} h{l}', '#9AA7C7', 3.4, .8)

@pic('adj-slow')
def _(a):
    shadow(a, cy=136, rx=52)
    path(a, 'M40,120 Q42,72 82,70 Q122,72 124,120Z', '#5C9E5A')
    for (x, y) in ((64, 94), (84, 86), (104, 96), (74, 110), (96, 112)): circ(a, x, y, 8, '#7CBF6E', shine=False)
    ell(a, 82, 120, 46, 8, '#8EC27E', shine=False)
    circ(a, 136, 110, 11, '#A9D58F'); a.add(f'<circle cx="139" cy="106" r="2.2" fill="{INK}"/>')
    for x in (52, 106): rr(a, x - 5, 120, 10, 12, 4, '#A9D58F', shine=False)
    for (i, x) in enumerate((16, 26, 36)): circ(a, x, 132, 2.6, '#9AA7C7', shine=False)
    stroke(a, 'M24,44 a10,10 0 1 0 0.1,0 M24,44 v-7 M24,44 l5,3', '#9AA7C7', 2.4)

# --- directions: the street of act-turn ---
def street(a, kind):
    """a grey street seen from above; kind: straight, right, left, cross"""
    G = '#C9CFDA'
    if kind == 'straight':
        rr(a, 52, 0, 56, 160, 0, G, shine=False, flat=True)
        for y in range(8, 160, 24): rr(a, 78, y, 4, 12, 2, WHITE, shine=False, flat=True)
    elif kind in ('right', 'left'):
        sx = 1 if kind == 'right' else -1
        rr(a, 52, 60, 56, 100, 0, G, shine=False, flat=True)
        rr(a, 52 if sx > 0 else 0, 46, 108, 56, 0, G, shine=False, flat=True)
    elif kind == 'cross':
        rr(a, 52, 0, 56, 160, 0, G, shine=False, flat=True); rr(a, 0, 52, 160, 56, 0, G, shine=False, flat=True)

def arrow(a, d, col=GREEN, w=9):
    """d: a path that ends at the arrow tip; the head is drawn for up/right/left/down endings"""
    stroke(a, d, col, w)

def head(a, x, y, to, col=GREEN):
    if to == 'up': path(a, f'M{x - 14},{y + 16} L{x},{y - 4} L{x + 14},{y + 16}Z', col)
    elif to == 'down': path(a, f'M{x - 14},{y - 16} L{x},{y + 4} L{x + 14},{y - 16}Z', col)
    elif to == 'right': path(a, f'M{x - 16},{y - 14} L{x + 4},{y} L{x - 16},{y + 14}Z', col)
    elif to == 'left': path(a, f'M{x + 16},{y - 14} L{x - 4},{y} L{x + 16},{y + 14}Z', col)

def walker(a, x=80, y=150):
    shadow(a, cx=x, cy=y, rx=22, ry=5)
    Kid(x=x, y=y, s=.7, shirt=RED, eyes='dot', mouth='smile', legs='walk', arms=((-26, -16), (24, -12)), style='bob', hair=HAIR).draw(a)

@pic('pos-straight')
def _(a):
    street(a, 'straight'); arrow(a, 'M80,140 L80,40'); head(a, 80, 26, 'up')

@pic('pos-right')
def _(a):
    street(a, 'right'); arrow(a, 'M80,150 L80,94 Q80,74 100,74 L132,74'); head(a, 140, 74, 'right')

@pic('pos-left')
def _(a):
    street(a, 'left'); arrow(a, 'M80,150 L80,94 Q80,74 60,74 L28,74'); head(a, 20, 74, 'left')

@pic('pos-go-straight')
def _(a):
    street(a, 'straight'); arrow(a, 'M80,96 L80,40'); head(a, 80, 26, 'up'); walker(a, 80, 150)

@pic('pos-turn-right')
def _(a):
    street(a, 'right'); arrow(a, 'M100,112 L100,92 Q100,74 118,74 L132,74'); head(a, 140, 74, 'right'); walker(a, 70, 150)

@pic('pos-turn-left')
def _(a):
    street(a, 'left'); arrow(a, 'M60,112 L60,92 Q60,74 42,74 L28,74'); head(a, 20, 74, 'left'); walker(a, 90, 150)

@pic('pos-stop')
def _(a):
    shadow(a, cy=148, rx=40)
    line(a, 80, 70, 80, 146, '#8E9AB5', 7, hi=False)
    oct_ = ' '.join(f'{80 + 46 * math.cos(math.radians(22.5 + i * 45)):.1f},{58 + 46 * math.sin(math.radians(22.5 + i * 45)):.1f}' for i in range(8))
    a.add(f'<polygon points="{oct_}" fill="{a.g(RED)}"/>'); gloss(a, 62, 32, 12, 5)
    text(a, 80, 66, 'STOP', 26, WHITE)

@pic('pos-up')
def _(a):
    shadow(a, rx=60)
    for i in range(5): rr(a, 20 + i * 24, 128 - i * 22, 140 - i * 24, 22, 3, '#D9C4A3')
    Kid(x=74, y=106, s=.66, shirt=BLUE, legs='walk', eyes='happy', mouth='smile', arms=((-24, -16), (24, -50)), style='short', hair=HAIR2, skin=SKIN2).draw(a)
    arrow(a, 'M128,96 L128,40', GREEN, 8); head(a, 128, 28, 'up')

@pic('pos-down')
def _(a):
    shadow(a, rx=60)
    for i in range(5): rr(a, 0, 128 - i * 22, 140 - i * 24, 22, 3, '#D9C4A3')
    Kid(x=84, y=128, s=.66, shirt=ORANGE, legs='walk', eyes='happy', mouth='smile', arms=((-24, -16), (24, -12)), style='bob', hair=HAIR, skin=SKIN, flip=True).draw(a)
    arrow(a, 'M136,40 L136,96', GREEN, 8); head(a, 136, 108, 'down')

@pic('pos-block')
def _(a):
    G = '#C9CFDA'
    rr(a, 4, 4, 152, 152, 18, G, shine=False, flat=True)
    for (x, y) in ((14, 14), (90, 14), (14, 90), (90, 90)):
        rr(a, x, y, 56, 56, 8, '#B8E0A0', shine=False)
        for (dx, dy, c) in ((8, 10, RED), (30, 10, BLUE), (8, 32, ORANGE), (30, 32, PURPLE)):
            rr(a, x + dx, y + dy + 6, 16, 12, 2, '#F6F3EE'); path(a, f'M{x + dx - 2},{y + dy + 7} L{x + dx + 8},{y + dy - 1} L{x + dx + 18},{y + dy + 7}Z', c)
    a.add(f'<rect x="86" y="86" width="64" height="64" rx="10" fill="none" stroke="{GLOW}" stroke-width="5"/>')

@pic('pos-corner')
def _(a):
    street(a, 'cross')
    for (x, y) in ((0, 0), (108, 0), (0, 108), (108, 108)): rr(a, x, y, 52, 52, 8, '#B8E0A0', shine=False)
    a.add(f'<circle cx="108" cy="52" r="15" fill="{GLOW}" opacity=".45"/><circle cx="108" cy="52" r="15" fill="none" stroke="{GLOW}" stroke-width="4"/>')
    path(a, 'M108,22 C98,22 92,30 92,38 C92,50 108,62 108,62 C108,62 124,50 124,38 C124,30 118,22 108,22Z', RED); circ(a, 108, 38, 5, WHITE, shine=False)


# ======================= Batch 14: FOOD + JAPANESE FOOD (Grade 5) and PERSONALITY (Grade 5), 2026-11-15 =======================
# Food: the dish on a plate / bowl / tray, steam where it is hot, like obj-grilled-fish / obj-beef-bowl / obj-soba.
# Personality: a child showing it, like adj-brave / adj-kind / adj-shy / adj-smart.

def steam(a, xs=(64, 80, 96), y=30):
    for x in xs: stroke(a, f'M{x},{y + 22} q-6,-8 0,-14 q6,-6 0,-14', '#C9D2E6', 2.6, .9)

def plate(a, cx=80, cy=122, rx=66, ry=16, col='#F6F3EE'):
    ell(a, cx, cy, rx, ry, col); ell(a, cx, cy - 2, rx * .76, ry * .62, mix(col, '#1A1430', .05), shine=False)

@pic('obj-rice-ball')
def _(a):
    shadow(a, cy=140, rx=48)
    path(a, 'M80,30 C92,30 132,96 128,118 C124,136 36,136 32,118 C28,96 68,30 80,30Z', WHITE)
    for (x, y) in ((70, 70), (90, 62), (100, 92), (62, 98), (84, 84)): circ(a, x, y, 2.2, '#E8E2D8', shine=False)
    rr(a, 50, 104, 60, 30, 5, '#2F3B2F', shine=False); gloss(a, 62, 108, 8, 2)
    circ(a, 80, 74, 7, '#E85A6A', shine=False)

@pic('obj-curry-and-rice')
def _(a):
    shadow(a, cy=136, rx=66)
    plate(a, 80, 112, 70, 26)
    path(a, 'M24,110 Q30,84 72,82 Q86,96 80,124 Q44,130 24,110Z', WHITE)
    path(a, 'M76,84 Q122,78 136,104 Q130,128 86,126 Q90,104 76,84Z', '#C7832E')
    for (x, y, c) in ((100, 98, ORANGE), (116, 110, ORANGE), (96, 114, '#E9C46A'), (120, 96, '#E9C46A')): rr(a, x - 5, y - 4, 10, 8, 2, c, shine=False)
    line(a, 120, 70, 152, 40, '#C9CFDA', 5, hi=False); ell(a, 114, 76, 10, 6, '#C9CFDA', shine=False, rot=-40)
    steam(a, (90, 106, 122), 30)

@pic('obj-bread')
def _(a):
    shadow(a, cy=140, rx=56)
    path(a, 'M30,92 C26,54 54,40 80,44 C106,40 134,54 130,92 L126,132 L34,132Z', '#E3A24A')
    path(a, 'M40,96 C38,64 58,54 80,56 C102,54 122,64 120,96 L118,126 L42,126Z', '#FBE2B8', flat=True)
    gloss(a, 56, 50, 14, 4)

@pic('obj-omelet')
def _(a):
    shadow(a, cy=136, rx=66)
    plate(a, 80, 114, 70, 24)
    path(a, 'M26,108 C26,78 52,66 80,66 C108,66 134,78 134,108 C116,118 44,118 26,108Z', '#FFD25A')
    stroke(a, 'M44,92 C58,74 102,74 116,92', '#E8B23C', 2.6, .7)
    stroke(a, 'M56,82 q8,6 16,0 t16,0 t16,0', '#D93A3A', 5)
    path(a, 'M112,112 Q124,102 136,110 Q130,120 112,112Z', GREEN)

@pic('obj-pie')
def _(a):
    shadow(a, cy=138, rx=60)
    ell(a, 80, 112, 62, 22, '#D9944A')
    ell(a, 80, 104, 54, 18, '#E8B06A')
    for x in (44, 62, 80, 98, 116): line(a, x, 90, x, 118, '#C27A3A', 5, hi=False)
    for y in (96, 106, 116): line(a, 30 + abs(106 - y), y, 130 - abs(106 - y), y, '#C27A3A', 5, hi=False)
    for (x, y) in ((54, 102), (72, 110), (90, 100), (108, 108)): circ(a, x, y, 3.4, '#A33A5A', shine=False)
    steam(a, (64, 80, 96), 52)

@pic('obj-ramen')
def _(a):
    shadow(a, cy=146, rx=58)
    path(a, 'M18,74 L142,74 Q140,138 80,138 Q20,138 18,74Z', RED)
    for x in (34, 58, 82, 106, 128): stroke(a, f'M{x - 6},90 h8 v8 h-8', '#FFFFFF', 1.8, .7)
    ell(a, 80, 74, 62, 14, '#E9C58A', shine=False)
    for (x, c) in ((52, '#F6F3EE'), (64, '#F6F3EE')): stroke(a, f'M{x},78 q6,-8 12,0 t12,0', '#F2D68A', 3)
    circ(a, 104, 72, 10, '#FFFFFF'); circ(a, 104, 72, 5, YELLOW, shine=False)
    path(a, 'M60,64 L76,62 L78,78 L62,80Z', '#2F3B2F'); rr(a, 82, 66, 14, 10, 3, '#C98A62', shine=False)
    for x in (40, 46, 116): circ(a, x, 70, 3, GREEN, shine=False)
    line(a, 112, 50, 150, 24, '#D9A066', 4, hi=False); line(a, 118, 54, 154, 32, '#D9A066', 4, hi=False)
    steam(a, (60, 80, 100), 18)

@pic('obj-sushi')
def _(a):
    shadow(a, cy=136, rx=66)
    rr(a, 14, 106, 132, 22, 6, '#C9864A'); rr(a, 26, 128, 12, 8, 2, '#8A5A3B', shine=False); rr(a, 122, 128, 12, 8, 2, '#8A5A3B', shine=False)
    for (x, top) in ((40, '#FF8A6B'), (80, '#F6F3EE'), (120, '#FF8A6B')):
        rr(a, x - 18, 84, 36, 24, 10, WHITE)
        path(a, f'M{x - 22},88 Q{x},70 {x + 22},88 Q{x},94 {x - 22},88Z', top)
        if top == '#F6F3EE': rr(a, x - 4, 82, 8, 26, 2, '#2F3B2F', shine=False); path(a, f'M{x - 20},86 Q{x},74 {x + 20},86', '#FFD25A', flat=True)
        else: stroke(a, f'M{x - 12},84 l6,-4 M{x - 2},82 l6,-4 M{x + 8},82 l6,-3', '#FFFFFF', 1.8, .8)

@pic('obj-tempura')
def _(a):
    shadow(a, cy=136, rx=62)
    plate(a, 80, 116, 66, 22, '#2F3B5C')
    rr(a, 30, 98, 100, 20, 3, '#F6F3EE', shine=False, flat=True)
    for (cx, rot) in ((64, -24), (98, -12)):
        a.add(f'<g transform="rotate({rot} {cx} 90)">')
        ell(a, cx, 90, 34, 11, '#F2C063')
        for d in (-22, -10, 2, 14): circ(a, cx + d, 84, 4, '#F6D58E', shine=False)
        path(a, f'M{cx + 32},90 L{cx + 44},82 L{cx + 42},94Z', '#F0605D')
        a.add('</g>')

@pic('adj-active')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=ORANGE, legs='run', eyes='happy', mouth='laugh', arms=((-30, -48), (30, -28)), style='short', hair=HAIR2, skin=SKIN2).draw(a)
    circ(a, 130, 120, 13, WHITE); stroke(a, 'M120,112 L140,128 M140,112 L120,128', '#3A3550', 1.6, .5)
    for (y, l) in ((64, 18), (80, 26), (96, 16)): stroke(a, f'M{30 - l},{y} h{l}', '#9AA7C7', 3, .8)
    sparkle(a, 132, 40, 6)

@pic('adj-friendly')
def _(a):
    shadow(a, rx=62)
    Kid(x=50, s=.92, shirt=GREEN, eyes='happy', mouth='open', arms=((-24, -12), (30, -26)), style='bob', hair=HAIR2, skin=SKIN2).draw(a)
    Kid(x=112, s=.92, shirt=BLUE, eyes='happy', mouth='open', arms=((-30, -26), (24, -12)), style='short', hair=HAIR, skin=SKIN3, flip=True).draw(a)
    heart(a, 80, 40, 9, PINK)

@pic('adj-funny')
def _(a):
    shadow(a)
    k = Kid(shirt=YELLOW, eyes='closed', mouth='laugh', arms=((-26, -60), (30, -24)), style='short', hair='#7A4A2B', skin=SKIN)
    k.front.append(lambda a: (circ(a, 0, -60, 7, RED), path(a, 'M-18,-38 L-8,-34 L-18,-30Z M18,-38 L8,-34 L18,-30Z', PURPLE)))
    k.draw(a)
    path(a, 'M112,22 h34 a8,8 0 0 1 8,8 v12 a8,8 0 0 1 -8,8 h-20 l-8,8 l1,-8 h-7 a8,8 0 0 1 -8,-8 v-12 a8,8 0 0 1 8,-8Z', WHITE); text(a, 129, 42, 'HA HA', 10, '#2B2140')

@pic('adj-strong')
def _(a):
    shadow(a, rx=56)
    k = Kid(shirt=RED, eyes='happy', mouth='open', brows='angry', arms=((-38, -96), (38, -96)), style='short', hair=HAIR2, skin=SKIN3)
    def bar(a):
        line(a, -54, -96, 54, -96, '#8E9AB5', 5, hi=False)
        for sx in (-1, 1): rr(a, sx * 50 - 7, -114, 14, 36, 4, '#3A3550'); rr(a, sx * 42 - 4, -108, 8, 24, 3, BLUE)
        circ(a, -38, -96, 6.2, SKIN3, shine=False); circ(a, 38, -96, 6.2, SKIN3, shine=False)
    k.front.append(bar)
    k.draw(a)


# ======================= Batch 15: the small groups (2026-11-15) =======================
# Stationery (crayon), Instruments, Dessert, Grade 3 Greetings, Shapes, Grade 4 Games, Subjects: the words of each
# group that showed Microsoft's 3D emoji, drawn like the group's clay pictures that already existed.

def say_bubble(a, x, y, word, size=15, w=48):
    path(a, f'M{x - w / 2},{y} h{w} a8,8 0 0 1 8,8 v18 a8,8 0 0 1 -8,8 h-{w / 2 - 6} l-10,9 l2,-9 h-{w / 2 - 6} a8,8 0 0 1 -8,-8 v-18 a8,8 0 0 1 8,-8Z', WHITE)
    text(a, x + 4, y + 24, word, size, NAVY)

# --- stationery / instruments / dessert ---
@pic('obj-crayon')
def _(a):
    shadow(a, cy=132, rx=60)
    a.add('<g transform="rotate(-30 80 86)">')
    rr(a, 24, 72, 96, 28, 6, RED); path(a, 'M120,72 L148,86 L120,100Z', RED); path(a, 'M140,82 L148,86 L140,90Z', mix(RED, '#1A1430', .3), flat=True)
    rr(a, 40, 72, 50, 28, 2, '#FFF4DC', shine=False); text(a, 65, 91, 'RED', 12, RED)
    a.add('</g>')

@pic('obj-recorder')
def _(a):
    shadow(a, cy=146, rx=30)
    a.add('<g transform="rotate(18 80 80)">')
    rr(a, 70, 16, 20, 18, 6, '#F3E6C8'); rr(a, 72, 32, 16, 104, 7, '#F3E6C8'); path(a, 'M72,132 L88,132 L94,148 L66,148Z', '#E2CFA3')
    for y in (52, 66, 80, 94, 108, 120): a.add(f'<circle cx="80" cy="{y}" r="2.8" fill="#8C7A55"/>')
    rr(a, 74, 20, 12, 6, 2, '#8C7A55', shine=False, flat=True)
    a.add('</g>')
    note(a, 120, 46, .9, PURPLE); note(a, 36, 40, .8, BLUE)

@pic('obj-piano')
def _(a):
    shadow(a, cy=146, rx=64)
    rr(a, 18, 30, 124, 74, 8, '#3A3550')
    rr(a, 14, 96, 132, 24, 4, WHITE)
    for i in range(1, 14): a.add(f'<line x1="{14 + i * 9.4:.1f}" y1="96" x2="{14 + i * 9.4:.1f}" y2="120" stroke="#C9D2E6" stroke-width="1.4"/>')
    for i in (0, 1, 3, 4, 5, 7, 8, 10, 11, 12): rr(a, 20 + i * 9.4, 96, 5, 14, 1.5, INK, shine=False, flat=True)
    line(a, 24, 120, 24, 146, '#3A3550', 6, hi=False); line(a, 136, 120, 136, 146, '#3A3550', 6, hi=False)
    rr(a, 60, 40, 40, 26, 3, '#F6F3EE', shine=False); stroke(a, 'M66,50 h28 M66,58 h28', '#B9C2D6', 1.6)

@pic('obj-guitar')
def _(a):
    shadow(a, cy=148, rx=40)
    a.add('<g transform="rotate(-28 80 86)">')
    rr(a, 74, 6, 12, 74, 3, '#8A5A3B'); rr(a, 70, 2, 20, 16, 4, '#5A3A2B')
    circ(a, 80, 104, 32, ORANGE); circ(a, 80, 74, 22, ORANGE); circ(a, 80, 98, 9, '#3A2E40', shine=False)
    rr(a, 66, 120, 28, 6, 2, '#5A3A2B', shine=False)
    for dx in (-4, -1.5, 1.5, 4): a.add(f'<line x1="{80 + dx}" y1="10" x2="{80 + dx}" y2="122" stroke="#F6F3EE" stroke-width=".9"/>')
    a.add('</g>')

@pic('obj-violin')
def _(a):
    shadow(a, cy=148, rx=40)
    a.add('<g transform="rotate(24 80 86)">')
    rr(a, 76, 8, 8, 64, 3, '#3A2E40'); circ(a, 80, 8, 6, '#6A3A22')
    path(a, 'M80,60 C104,60 108,78 98,90 C110,98 110,136 80,138 C50,136 50,98 62,90 C52,78 56,60 80,60Z', '#B5562A')
    stroke(a, 'M70,96 q-4,6 0,12 M90,96 q4,6 0,12', '#3A2E40', 2.4)
    rr(a, 72, 116, 16, 4, 2, '#3A2E40', shine=False)
    a.add('</g>')
    line(a, 24, 120, 138, 36, '#C9A47A', 3.4, hi=False)

@pic('obj-drum')
def _(a):
    shadow(a, cy=146, rx=54)
    rr(a, 30, 70, 100, 62, 10, RED); ell(a, 80, 132, 50, 10, mix(RED, '#1A1430', .2), shine=False)
    for x in (40, 60, 80, 100, 120): stroke(a, f'M{x},74 L{x + 10},128', '#FFD25A', 2.4)
    ell(a, 80, 70, 50, 12, '#F6F3EE')
    line(a, 40, 26, 72, 62, WOOD, 5, hi=False); circ(a, 40, 26, 6, '#F6F3EE'); line(a, 122, 22, 92, 60, WOOD, 5, hi=False); circ(a, 122, 22, 6, '#F6F3EE')

@pic('obj-cake')
def _(a):
    shadow(a, cy=138, rx=56)
    path(a, 'M30,74 L130,96 L130,132 L30,132Z', '#FBE2B8'); path(a, 'M30,74 L130,96 L130,104 L30,82Z', WHITE, flat=True)
    rr(a, 30, 100, 100, 6, 1, '#F79AB0', shine=False, flat=True)
    path(a, 'M30,70 L80,52 L130,96 L30,74Z', WHITE)
    ell(a, 84, 58, 10, 9, RED); path(a, 'M80,50 L84,46 L88,50Z', GREEN)

@pic('obj-pudding')
def _(a):
    shadow(a, cy=140, rx=50)
    ell(a, 80, 128, 54, 12, '#F6F3EE')
    path(a, 'M42,124 L52,62 Q80,54 108,62 L118,124Z', '#FFD98A')
    path(a, 'M52,62 Q80,54 108,62 L105,78 Q80,86 55,78Z', '#A8621E')
    circ(a, 80, 50, 8, RED); stroke(a, 'M80,42 Q86,30 92,26', '#55A86A', 2.4)

@pic('obj-shaved-ice')
def _(a):
    shadow(a, cy=144, rx=44)
    path(a, 'M44,92 L116,92 L104,140 L56,140Z', '#DCEBFF')
    path(a, 'M38,92 Q40,46 80,40 Q120,46 122,92Z', WHITE)
    path(a, 'M40,90 Q44,58 80,56 Q116,58 120,90Z', '#F2606A', flat=True)
    line(a, 112, 70, 128, 24, '#F6F3EE', 4, hi=False)
    rr(a, 10, 18, 30, 34, 3, WHITE); text(a, 25, 42, '氷', 18, RED)
    stroke(a, 'M10,30 Q25,26 40,30', BLUE, 3)

@pic('obj-popcorn')
def _(a):
    shadow(a, cy=146, rx=46)
    for (x, y) in ((54, 50), (70, 40), (88, 42), (104, 52), (62, 60), (80, 54), (98, 62), (116, 64), (46, 66)): circ(a, x, y, 11, '#FFF4DC')
    path(a, 'M40,66 L120,66 L110,142 L50,142Z', WHITE)
    for x in (52, 72, 92): path(a, f'M{x},66 L{x + 12},66 L{x + 10},142 L{x - 2 + (x - 52) * 0 },142Z', RED, flat=True)

# --- Grade 3 greetings ---
@pic('talk-hello')
def _(a):
    shadow(a)
    Kid(shirt=ORANGE, eyes='happy', mouth='open', arms=((-24, -12), (30, -92)), style='bob', hair=HAIR2, skin=SKIN2).draw(a)
    for (r, op) in ((12, .9), (19, .55)): stroke(a, f'M{124 + r * .5},{56 - r} a{r},{r} 0 0 1 0,{r * 2}', '#9AA7C7', 3, op)
    say_bubble(a, 34, 16, 'HELLO!', 12, 50)

@pic('talk-hi')
def _(a):
    shadow(a)
    Kid(shirt=GREEN, eyes='happy', mouth='laugh', arms=((-24, -12), (20, -100)), style='short', hair=HAIR, skin=SKIN3).draw(a)
    say_bubble(a, 36, 18, 'HI!', 16, 40)

@pic('talk-good-morning')
def _(a):
    path(a, 'M80,108 A50,50 0 0 1 180,108Z', '#FFB067')
    for ang in (200, 230, 260, 290, 320):
        x1 = 130 + 58 * math.cos(math.radians(ang)); y1 = 108 + 58 * math.sin(math.radians(ang))
        x2 = 130 + 72 * math.cos(math.radians(ang)); y2 = 108 + 72 * math.sin(math.radians(ang))
        stroke(a, f'M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}', '#FFB067', 4)
    path(a, 'M0,150 Q80,104 160,108 L160,150Z', '#BFE6A8', flat=True)
    shadow(a, cx=66)
    Kid(x=66, shirt=YELLOW, eyes='closed', mouth='open', arms=((-30, -96), (30, -96)), style='bob', hair=HAIR, skin=SKIN).draw(a)

@pic('talk-good-night')
def _(a):
    path(a, 'M120,18 A22,22 0 1 0 146,50 A18,18 0 1 1 120,18Z', YELLOW)
    star(a, 28, 30, 5, '#FFE37A'); star(a, 96, 22, 4, '#FFE37A')
    shadow(a)
    k = Kid(shirt='#8FA6E8', pants='#8FA6E8', eyes='closed', mouth='smile', arms=((-14, -26), (14, -26)), style='short', hair=HAIR2, skin=SKIN2)
    k.front.append(lambda a: (path(a, 'M-26,-98 Q-4,-122 24,-96 L28,-88 Q0,-104 -28,-88Z', '#8FA6E8'), circ(a, 34, -92, 6, WHITE),
                              rr(a, -20, -40, 40, 22, 9, WHITE), circ(a, -14, -26, 6.2, SKIN2, shine=False), circ(a, 14, -26, 6.2, SKIN2, shine=False)))
    k.draw(a)
    stroke(a, 'M124,92 h10 l-10,10 h10', '#9AA7C7', 2.6)

# --- shapes: glossy clay tiles like obj-rectangle ---
def shape_pts(cx, cy, r, n, rot=-90, inner=None):
    pts = []
    for i in range(n * (2 if inner else 1)):
        rad = r if not inner or i % 2 == 0 else r * inner
        t = math.radians(rot + i * 360 / (n * (2 if inner else 1)))
        pts.append(f'{cx + rad * math.cos(t):.1f},{cy + rad * math.sin(t):.1f}')
    return 'M' + ' L'.join(pts) + 'Z'

@pic('obj-circle')
def _(a):
    shadow(a, cy=140, rx=46)
    a.add(f'<circle cx="80" cy="82" r="44" fill="none" stroke="{a.g(RED)}" stroke-width="18"/>'); gloss(a, 56, 52, 10, 4)

@pic('obj-triangle')
def _(a):
    shadow(a, cy=136, rx=58)
    path(a, 'M80,22 Q86,22 90,30 L140,118 Q144,128 132,128 L28,128 Q16,128 20,118 L70,30 Q74,22 80,22Z', ORANGE)

@pic('obj-square')
def _(a):
    shadow(a, cy=138, rx=52)
    rr(a, 30, 30, 100, 100, 16, BLUE)

@pic('obj-star')
def _(a):
    shadow(a, cy=140, rx=52)
    path(a, shape_pts(80, 84, 60, 5, inner=.48), YELLOW)

@pic('obj-heart')
def _(a):
    shadow(a, cy=140, rx=50)
    heart(a, 80, 92, 62, PINK)

@pic('obj-diamond')
def _(a):
    shadow(a, cy=144, rx=44)
    path(a, 'M80,16 Q84,16 88,22 L130,78 Q134,84 130,90 L88,146 Q84,152 80,152 Q76,152 72,146 L30,90 Q26,84 30,78 L72,22 Q76,16 80,16Z', TEAL)

@pic('obj-cross')
def _(a):
    shadow(a, cy=140, rx=52)
    path(a, 'M64,26 h32 a6,6 0 0 1 6,6 v32 h32 a6,6 0 0 1 6,6 v32 a6,6 0 0 1 -6,6 h-32 v32 a6,6 0 0 1 -6,6 h-32 a6,6 0 0 1 -6,-6 v-32 h-32 a6,6 0 0 1 -6,-6 v-32 a6,6 0 0 1 6,-6 h32 v-32 a6,6 0 0 1 6,-6Z', GREEN)

# --- Grade 4 games ---
@pic('play-dodgeball')
def _(a):
    shadow(a, rx=50)
    Kid(x=70, shirt=RED, legs='run', eyes='dot', mouth='open', brows='up', arms=((-30, -30), (34, -84)), style='short', hair=HAIR2, skin=SKIN2).draw(a)
    circ(a, 124, 40, 15, '#F0605D'); stroke(a, 'M110,40 Q124,32 138,40', '#FFFFFF', 2, .7)
    for (r, op) in ((0, .8), (8, .5)): stroke(a, f'M{104 - r},{58 + r} q-8,6 -14,4', '#9AA7C7', 3, op)

@pic('play-cards')
def _(a):
    shadow(a, cy=142, rx=56)
    for (ang, c, sym) in ((-24, WHITE, RED), (-8, WHITE, '#2B2140'), (8, WHITE, RED), (24, WHITE, '#2B2140')):
        a.add(f'<g transform="rotate({ang} 80 140)">'); rr(a, 54, 40, 52, 76, 7, c)
        heart(a, 80, 74, 9, sym) if sym == RED else path(a, 'M80,64 L90,78 L80,92 L70,78Z', sym)
        a.add('</g>')

@pic('play-rock-paper-scissors')
def _(a):
    shadow(a, cy=136, rx=66)
    S = SKIN2
    circ(a, 34, 96, 20, S)
    for i in range(4): ell(a, 22 + i * 8, 80, 5, 6, S, shine=False)
    circ(a, 80, 98, 18, S)
    for i in range(4): rr(a, 66 + i * 8, 56, 7, 30, 3.5, S, shine=False)
    rr(a, 94, 86, 14, 7, 3.5, S, shine=False)
    circ(a, 128, 100, 18, S)
    rr(a, 116, 58, 7, 32, 3.5, S, shine=False, rot=-14); rr(a, 128, 58, 7, 32, 3.5, S, shine=False, rot=14)
    for x in (34, 80, 128): text(a, x, 146, '', 10, INK)

@pic('play-hide-and-seek')
def _(a):
    shadow(a, rx=62)
    rr(a, 108, 64, 16, 82, 5, '#8A5A3B'); circ(a, 116, 50, 28, GREEN); circ(a, 98, 66, 18, GREEN); circ(a, 136, 68, 18, GREEN)
    Kid(x=136, y=146, s=.7, shirt=YELLOW, eyes='happy', mouth='smile', arms=((-24, -14), (24, -14)), style='bun', hair=HAIR, flip=True).draw(a)
    rr(a, 108, 64, 16, 82, 5, '#8A5A3B')
    k = Kid(x=50, shirt=BLUE, eyes='closed', mouth='o', arms=((-8, -64), (8, -64)), style='short', hair=HAIR2, skin=SKIN2)
    k.draw(a)
    text(a, 30, 34, '1, 2, 3…', 12, NAVY)

@pic('play-board-game')
def _(a):
    shadow(a, cy=138, rx=66)
    path(a, 'M20,96 L80,66 L140,96 L80,126Z', '#F6E3C2')
    for i in range(1, 6):
        a.add(f'<line x1="{20 + i * 10}" y1="{96 - i * 5}" x2="{80 + i * 10}" y2="{126 - i * 5}" stroke="#D9B98A" stroke-width="1.2"/>')
        a.add(f'<line x1="{20 + i * 10}" y1="{96 + i * 5}" x2="{80 + i * 10}" y2="{66 + i * 5}" stroke="#D9B98A" stroke-width="1.2"/>')
    path(a, 'M20,96 L80,126 L80,134 L20,104Z', '#D9A066'); path(a, 'M140,96 L80,126 L80,134 L140,104Z', '#C08A4A')
    for (x, y, c) in ((62, 86, RED), (96, 96, BLUE), (80, 106, YELLOW)): circ(a, x, y - 8, 7, c); rr(a, x - 6, y - 4, 12, 8, 3, c, shine=False)
    rr(a, 112, 40, 26, 26, 6, WHITE); [circ(a, x, y, 2.6, INK, shine=False) for (x, y) in ((118, 46), (125, 53), (132, 60))]

# --- subjects: a child doing the subject, like school-moral-education / school-integrated-studies ---
def desk_kid(a, shirt, skin, style, hair, arms=((-20, -24), (22, -24)), eyes='happy', mouth='smile'):
    k = Kid(shirt=shirt, skin=skin, style=style, hair=hair, arms=arms, eyes=eyes, mouth=mouth)
    return k

@pic('school-japanese')
def _(a):
    shadow(a)
    k = Kid(shirt=PINK, eyes='happy', mouth='smile', arms=((-24, -12), (22, -40)), style='bob', hair=HAIR2, skin=SKIN)
    k.front.append(lambda a: (rr(a, -30, -58, 36, 44, 3, WHITE), text(a, -12, -28, 'あ', 24, NAVY), line(a, 22, -40, 30, -60, YELLOW, 3.6, hi=False), circ(a, 22, -40, 6.2, SKIN, shine=False)))
    k.draw(a)

@pic('school-math')
def _(a):
    shadow(a, rx=60)
    rr(a, 82, 22, 70, 52, 4, '#2F5D46'); text(a, 117, 54, '1+2=3', 14, '#F6F3EE')
    Kid(x=60, shirt=BLUE, eyes='happy', mouth='open', arms=((-24, -12), (34, -70)), style='short', hair=HAIR, skin=SKIN2).draw(a)

@pic('school-science')
def _(a):
    shadow(a, rx=60)
    k = Kid(x=66, shirt=WHITE, eyes='wide', mouth='o', arms=((-24, -12), (30, -36)), style='bob', hair='#7A4A2B', skin=SKIN3)
    k.front.append(lambda a: (glasses(a)))
    k.draw(a)
    rr(a, 112, 112, 30, 6, 3, '#8E9AB5'); rr(a, 120, 70, 10, 44, 3, '#8E9AB5'); path(a, 'M112,52 L130,82 L122,86 L104,56Z', '#5B6170')
    circ(a, 124, 120, 4, GREEN, shine=False)

@pic('school-social-studies')
def _(a):
    shadow(a, rx=60)
    k = Kid(x=62, shirt=TEAL, eyes='happy', mouth='open', arms=((-24, -12), (30, -40)), style='short', hair=HAIR2, skin=SKIN)
    k.draw(a)
    line(a, 122, 86, 122, 136, WOOD, 4, hi=False); rr(a, 108, 134, 28, 6, 3, WOOD, shine=False)
    circ(a, 122, 64, 24, BLUE)
    path(a, 'M108,56 Q118,48 126,58 Q120,68 110,66Z M124,74 Q134,68 138,78 Q130,86 124,82Z', GREEN, flat=True)

@pic('school-english')
def _(a):
    shadow(a)
    Kid(shirt=ORANGE, eyes='happy', mouth='open', arms=((-24, -12), (30, -46)), style='bun', hair=HAIR, skin=SKIN2).draw(a)
    say_bubble(a, 112, 16, 'ABC', 16, 44)

@pic('school-music')
def _(a):
    shadow(a)
    k = Kid(shirt=PURPLE, eyes='closed', mouth='laugh', arms=((-24, -12), (32, -62)), style='bob', hair=HAIR2, skin=SKIN)
    k.front.append(lambda a: (a.add('<circle cx="40" cy="-70" r="18" fill="none" stroke="#D9A066" stroke-width="7"/>'),
                              [circ(a, 40 + 18 * math.cos(math.radians(t)), -70 + 18 * math.sin(math.radians(t)), 3.4, GOLD, shine=False) for t in (0, 72, 144, 216, 288)],
                              circ(a, 32, -62, 6.2, SKIN, shine=False)))
    k.draw(a)
    note(a, 30, 50, .9, BLUE); note(a, 132, 44, 1, PINK)

@pic('school-art')
def _(a):
    shadow(a, rx=60)
    line(a, 112, 40, 100, 146, WOOD, 4, hi=False); line(a, 130, 40, 142, 146, WOOD, 4, hi=False)
    rr(a, 96, 36, 52, 60, 3, WHITE); circ(a, 112, 56, 8, YELLOW, shine=False); path(a, 'M100,90 Q118,66 144,90Z', GREEN, flat=True)
    k = Kid(x=60, shirt=RED, eyes='happy', mouth='smile', arms=((-30, -26), (34, -56)), style='short', hair=HAIR2, skin=SKIN3)
    k.front.append(lambda a: (ell(a, -32, -24, 14, 10, '#F2D29B', shine=False), circ(a, -38, -26, 2.6, BLUE, shine=False), circ(a, -30, -30, 2.6, RED, shine=False), circ(a, -26, -22, 2.6, GREEN, shine=False),
                              line(a, 34, -56, 44, -72, WOOD, 3, hi=False)))
    k.draw(a)

@pic('school-pe')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=WHITE, pants=RED, legs='run', eyes='happy', mouth='laugh', arms=((-32, -92), (32, -92)), style='short', hair=HAIR, skin=SKIN2).draw(a)
    circ(a, 130, 120, 13, ORANGE); stroke(a, 'M117,120 h26 M130,107 v26', mix(ORANGE, '#1A1430', .35), 1.6)

@pic('school-calligraphy')
def _(a):
    shadow(a, rx=62)
    k = Kid(x=80, y=126, s=.9, shirt=NAVY, eyes='closed', mouth='smile', arms=((-24, -20), (20, -26)), style='bob', hair=HAIR2, skin=SKIN)
    k.draw(a)
    rr(a, 14, 110, 132, 34, 4, '#3A3550')
    rr(a, 50, 98, 50, 40, 2, WHITE); text(a, 75, 130, '書', 28, INK)
    line(a, 98, 102, 104, 80, '#8A5A3B', 3.4, hi=False); path(a, 'M96,102 L94,110 L100,106Z', INK)

@pic('school-home-economics')
def _(a):
    shadow(a)
    k = Kid(shirt=GREEN, eyes='happy', mouth='smile', arms=((-24, -26), (24, -26)), style='bun', hair=HAIR, skin=SKIN2)
    k.mid.append(lambda a: (path(a, 'M-14,-40 L14,-40 L18,-6 L-18,-6Z', '#FFB3C7'), stroke(a, 'M-14,-40 Q0,-50 14,-40', '#FFB3C7', 2.6)))
    k.front.append(lambda a: (path(a, 'M-30,-36 L30,-36 L26,-14 L-26,-14Z', '#8E9AB5'), rr(a, -34, -40, 68, 6, 3, '#6A7690'), circ(a, -24, -26, 6.2, SKIN2, shine=False), circ(a, 24, -26, 6.2, SKIN2, shine=False)))
    k.draw(a)
    for x in (66, 80, 94): stroke(a, f'M{x},48 q-6,-8 0,-14 q6,-6 0,-14', '#C9D2E6', 2.6, .9)

@pic('school-lunch')
def _(a):
    shadow(a, rx=62)
    k = Kid(shirt=WHITE, eyes='happy', mouth='open', arms=((-30, -22), (30, -22)), style='short', hair=HAIR2, skin=SKIN3)
    k.front.append(lambda a: (rr(a, -20, -96, 40, 12, 5, WHITE), circ(a, -13, -104, 11, WHITE), circ(a, 0, -110, 13, WHITE), circ(a, 13, -104, 11, WHITE),
                              rr(a, -44, -30, 88, 26, 6, '#C9CFDA'), ell(a, -24, -20, 12, 7, WHITE, shine=False), ell(a, 4, -20, 12, 7, '#C7832E', shine=False),
                              rr(a, 24, -40, 14, 28, 3, WHITE), rr(a, 24, -40, 14, 8, 2, BLUE, shine=False)))
    k.draw(a)

@pic('school-arts-and-crafts')
def _(a):
    shadow(a)
    k = Kid(shirt=YELLOW, eyes='happy', mouth='smile', arms=((-26, -34), (26, -34)), style='bob', hair='#7A4A2B', skin=SKIN)
    def craft(a):
        rr(a, -38, -50, 30, 30, 3, '#9FD3FF')
        a.add('<g transform="rotate(-20 20 -36)">'); circ(a, 14, -26, 5, 'none') if False else None
        a.add(f'<circle cx="16" cy="-26" r="5" fill="none" stroke="{RED}" stroke-width="3.4"/><circle cx="26" cy="-26" r="5" fill="none" stroke="{RED}" stroke-width="3.4"/>')
        path(a, 'M18,-30 L30,-58 L32,-56 L22,-30Z', '#C9CFDA'); path(a, 'M24,-30 L20,-58 L22,-58 L28,-30Z', '#C9CFDA')
        a.add('</g>')
        circ(a, -26, -34, 6.2, SKIN, shine=False); circ(a, 26, -34, 6.2, SKIN, shine=False)
    k.front.append(craft)
    k.draw(a)
    for (x, y, c) in ((26, 50, RED), (130, 46, BLUE), (136, 80, GREEN)): rr(a, x, y, 10, 8, 2, c, shine=False, rot=20)


# ======================= Batch 16: the last elementary groups (2026-11-15) =======================
# A: Grade 5 Talk tools (a child saying it, with a speech bubble like talk-goodbye / talk-hello), People, "now".
PEOPLE = [  # (shirt, skin, style, hair) so a set of children looks like a real class
    (ORANGE, SKIN2, 'bob', HAIR2), (GREEN, SKIN3, 'short', HAIR), (BLUE, SKIN, 'short', HAIR2), (PINK, SKIN2, 'bun', HAIR),
    (PURPLE, SKIN, 'long', '#7A4A2B'), (TEAL, SKIN3, 'spiky', HAIR2), (YELLOW, SKIN, 'bob', '#7A4A2B'), (RED, SKIN2, 'short', HAIR)]

def bubble2(a, x, y, lines, size=11, w=None):
    w = w or max(len(t) for t in lines) * size * .62 + 14; h = 12 + len(lines) * (size + 2)
    path(a, f'M{x - w / 2 + 8},{y} h{w - 16} a8,8 0 0 1 8,8 v{h - 16} a8,8 0 0 1 -8,8 h-{w / 2 - 14} l-10,9 l2,-9 h-{w / 2 - 12} a8,8 0 0 1 -8,-8 v-{h - 16} a8,8 0 0 1 8,-8Z', WHITE)
    for i, t in enumerate(lines): text(a, x, y + 6 + (i + 1) * (size + 1), t, size, NAVY)

def talker(name, lines, i, arms=((-24, -12), (24, -12)), eyes='happy', mouth='open', extra=None, x=80, bx=None, size=11, brows=None, front=None):
    sh, sk, st, hr = PEOPLE[i % len(PEOPLE)]
    def f(a):
        shadow(a, cx=x)
        k = Kid(x=x, y=148, s=.96, shirt=sh, skin=sk, style=st, hair=hr, arms=arms, eyes=eyes, mouth=mouth, brows=brows)
        if front: k.front.append(front)
        k.draw(a)
        if extra: extra(a)
        bubble2(a, bx if bx is not None else 80, 6, lines, size)
    P[name] = f

talker('talk-how-are-you', ['How are you?'], 0, arms=((-24, -12), (30, -50)))
talker('talk-im-good', ["I'm good!"], 1, arms=((-24, -12), (26, -70)), front=lambda a: (rr(a, 18, -78, 12, 14, 5, SKIN3, shine=False), rr(a, 20, -90, 6, 14, 3, SKIN3, shine=False)))
talker('talk-how-about-you', ['How about you?'], 2, arms=((-24, -12), (34, -40)), mouth='smile')
talker('talk-good-job', ['Good job!'], 3, arms=((-12, -40), (12, -40)), mouth='laugh', extra=lambda a: (sparkle(a, 40, 70, 6), sparkle(a, 124, 76, 6)))
talker('talk-thats-nice', ["That's nice."], 4, mouth='smile', extra=lambda a: heart(a, 132, 80, 7, PINK))
talker('talk-oh-i-see', ['Oh, I see.'], 5, arms=((-24, -12), (24, -56)), mouth='o', extra=lambda a: (circ(a, 130, 74, 10, YELLOW), rr(a, 126, 83, 8, 6, 2, GRAY, shine=False)))
talker('talk-thats-right', ["That's right!"], 6, arms=((-24, -12), (30, -64)), extra=lambda a: stroke(a, 'M118,82 l8,8 l16,-18', GREEN, 6))
talker('talk-thank-you', ['Thank you!'], 7, arms=((-6, -40), (6, -40)), mouth='smile', eyes='closed')
talker('talk-no-thank-you', ['No, thank you.'], 0, arms=((-24, -12), (32, -46)), mouth='smile')
talker('talk-im-sorry', ["I'm sorry."], 1, arms=((-14, -14), (14, -14)), eyes='closed', mouth='frown', brows='worry')
talker('talk-i-dont-know', ["I don't know."], 2, arms=((-36, -46), (36, -46)), mouth='flat', brows='worry')
talker('talk-my-turn', ["It's my turn!"], 3, arms=((-24, -12), (20, -96)), mouth='laugh')
talker('talk-your-turn', ["It's your turn."], 4, arms=((-24, -12), (40, -40)))
talker('talk-let-me-see', ['Let me see…'], 5, arms=((-24, -12), (10, -50)), eyes='dot', mouth='flat', brows='up')
talker('talk-really-wow', ['Really? Wow!'], 6, arms=((-30, -56), (30, -56)), eyes='wide', mouth='big-o', brows='up')
talker('talk-nice-talking', ['Nice talking', 'to you.'], 7, arms=((-24, -12), (28, -84)))
talker('talk-you-too', ['You, too!'], 0, arms=((-24, -12), (28, -84)), mouth='laugh')
talker('talk-good-luck', ['Good luck!'], 1, arms=((-24, -12), (30, -60)), extra=lambda a: [circ(a, 128 + dx, 74 + dy, 6, GREEN) for (dx, dy) in ((-6, 0), (6, 0), (0, -6), (0, 6))])

# People: one picture per word; the person (or people) is marked with a soft glowing ring where it helps
def person(a, i, x=80, y=146, s=1.0, arms=((-24, -12), (24, -12)), eyes='happy', mouth='smile', flip=False):
    sh, sk, st, hr = PEOPLE[i % len(PEOPLE)]
    shadow(a, cx=x, cy=y + 2, rx=30 * s)
    Kid(x=x, y=y, s=s, shirt=sh, skin=sk, style=st, hair=hr, arms=arms, eyes=eyes, mouth=mouth, flip=flip).draw(a)

def adult(a, x, y, s, shirt, skin, style, hair, arms=((-24, -12), (24, -12)), flip=False, mid=None):
    shadow(a, cx=x, cy=y + 2, rx=30 * s)
    k = Kid(x=x, y=y, s=s, shirt=shirt, skin=skin, style=style, hair=hair, arms=arms, eyes='happy', mouth='smile', flip=flip)
    if mid: k.mid.append(mid)
    k.draw(a)

@pic('people-i')
def _(a):
    person(a, 1, arms=((-12, -40), (24, -96)))
    stroke(a, 'M118,60 l-14,10', '#9AA7C7', 3)

@pic('people-you')
def _(a):
    person(a, 2, s=1.0, arms=((-24, -12), (46, -46)))
    path(a, 'M132,96 l10,-10 l4,14Z', '#9AA7C7')

@pic('people-she')
def _(a):
    person(a, 4, x=104); person(a, 0, x=40, s=.8, arms=((-24, -12), (40, -40)))

@pic('people-he')
def _(a):
    person(a, 5, x=104); person(a, 3, x=40, s=.8, arms=((-24, -12), (40, -40)))

@pic('people-we')
def _(a):
    for (i, x) in ((0, 36), (2, 124)): person(a, i, x=x, s=.82, arms=((-24, -12), (20, -90)))
    person(a, 6, x=80, s=.92, arms=((-26, -90), (26, -90)), mouth='laugh')

@pic('people-children')
def _(a):
    person(a, 4, x=50, s=.92); person(a, 2, x=112, s=.92, flip=True)

@pic('people-child')
def _(a):
    person(a, 6, arms=((-26, -20), (28, -60)))

@pic('people-boy')
def _(a):
    person(a, 2, arms=((-24, -12), (28, -84)))

@pic('people-girl')
def _(a):
    person(a, 4, arms=((-24, -12), (28, -84)))

@pic('people-man')
def _(a):
    # 26 Nov 2026: the tie is drawn between the body and the head (Kid.mid), so it starts under the chin, not on it
    adult(a, 80, 148, 1.12, '#5A6582', SKIN, 'short', HAIR,
          mid=lambda a: (path(a, 'M-7,-41 L0,-32 L7,-41Z', WHITE, flat=True), path(a, 'M-3,-38 L3,-38 L4.5,-18 L0,-13 L-4.5,-18Z', RED)))

@pic('people-woman')
def _(a):
    adult(a, 80, 148, 1.12, '#E86A9A', SKIN2, 'long', '#D9A03A')

@pic('people-classmates')
def _(a):
    for (i, x, s_) in ((3, 30, .66), (5, 130, .66), (1, 56, .78), (4, 104, .78), (0, 80, .9)): person(a, i, x=x, s=s_)

@pic('people-baby')
def _(a):
    shadow(a, rx=40)
    ell(a, 80, 112, 34, 30, '#FFE3EC'); circ(a, 80, 66, 30, SKIN2)
    a.add(f'<path d="M80,38 q6,-6 2,-10" stroke="{HAIR}" stroke-width="3" fill="none" stroke-linecap="round"/>')
    a.add(f'<path d="M66,66 q4,4 8,0 M86,66 q4,4 8,0" stroke="{INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>')
    ell(a, 64, 76, 6, 3.6, '#FF9FB0', shine=False); ell(a, 96, 76, 6, 3.6, '#FF9FB0', shine=False)
    circ(a, 80, 82, 6, '#9FD3FF'); rr(a, 72, 80, 16, 4, 2, '#9FD3FF', shine=False)
    for x in (52, 108): circ(a, x, 110, 9, SKIN2)

@pic('obj-now')
def _(a):
    shadow(a, cy=146, rx=44)
    circ(a, 80, 80, 54, '#4E8EF0'); circ(a, 80, 80, 44, WHITE)
    a.add(f'<path d="M80,80 V46 M80,80 L104,88" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><circle cx="80" cy="80" r="4" fill="{RED}"/>')
    rr(a, 50, 128, 60, 22, 8, RED); text(a, 80, 145, 'NOW', 15, WHITE)


# B: Grade 5 Town and Grade 4 School places: buildings in the shop-front style (building() + sign), rooms as a door
# with a sign, like place-school / place-library.
def roomdoor(a, sign_fn, wall='#F6EFE2', door='#C98A55'):
    shadow(a, cy=148, rx=66)
    rr(a, 10, 30, 140, 116, 8, wall)
    rr(a, 10, 30, 140, 10, 4, '#D9C9AE', shine=False)
    rr(a, 52, 60, 56, 86, 4, door); circ(a, 98, 106, 3.4, GOLD, shine=False)
    rr(a, 60, 70, 40, 24, 3, '#BFE6FF', shine=False, flat=True)
    rr(a, 36, 4, 88, 34, 8, WHITE); sign_fn(a)

def b_sign(fn): return fn

@pic('place-house')
def _(a):
    shadow(a, cy=148, rx=62)
    rr(a, 30, 70, 100, 76, 5, '#FFF1D6'); path(a, 'M18,74 L80,24 L142,74Z', RED)
    rr(a, 66, 102, 28, 44, 3, '#8A5A3B'); rr(a, 38, 86, 22, 20, 3, '#9FD3FF', shine=False); rr(a, 100, 86, 22, 20, 3, '#9FD3FF', shine=False)
    rr(a, 108, 34, 12, 26, 2, '#8A5A3B')

@pic('place-museum')
def _(a):
    shadow(a, cy=148, rx=66)
    path(a, 'M10,58 L80,22 L150,58Z', '#E2D6C2'); rr(a, 16, 56, 128, 10, 3, '#D3C5AE')
    for x in (30, 56, 104, 130): rr(a, x - 7, 68, 14, 64, 4, '#F2EBDD')
    rr(a, 66, 86, 28, 46, 3, '#7A6A5A'); rr(a, 10, 132, 140, 14, 3, '#D3C5AE')
    circ(a, 80, 44, 7, GOLD)

@pic('place-bus-stop')
def _(a):
    shadow(a, cy=148, rx=60)
    line(a, 40, 40, 40, 146, '#8E9AB5', 6, hi=False); circ(a, 40, 34, 20, '#4E8EF0'); text(a, 40, 40, 'BUS', 11, WHITE)
    rr(a, 70, 66, 82, 50, 12, '#55C08A'); rr(a, 78, 74, 20, 18, 3, '#CFEFFF', shine=False, flat=True); rr(a, 104, 74, 20, 18, 3, '#CFEFFF', shine=False, flat=True); rr(a, 130, 74, 14, 18, 3, '#CFEFFF', shine=False, flat=True)
    circ(a, 90, 118, 9, INK, shine=False); circ(a, 134, 118, 9, INK, shine=False)

@pic('place-castle')
def _(a):
    shadow(a, cy=148, rx=62)
    rr(a, 24, 112, 112, 34, 4, '#B9C2D6')
    rr(a, 40, 86, 80, 28, 3, WHITE); path(a, 'M28,90 L80,70 L132,90Z', '#4A5568')
    rr(a, 52, 54, 56, 22, 3, WHITE); path(a, 'M40,58 L80,36 L120,58Z', '#4A5568')
    rr(a, 64, 24, 32, 18, 3, WHITE); path(a, 'M54,28 L80,12 L106,28Z', '#4A5568')
    for x in (50, 74, 98): rr(a, x, 92, 10, 12, 2, '#3A3550', shine=False, flat=True)
    circ(a, 80, 14, 4, GOLD, shine=False)

@pic('place-church')
def _(a):
    shadow(a, cy=148, rx=58)
    rr(a, 36, 70, 88, 76, 4, '#FFF4E6'); path(a, 'M28,74 L80,38 L132,74Z', '#C2503F')
    rr(a, 68, 22, 24, 40, 3, '#FFF4E6'); path(a, 'M64,26 L80,8 L96,26Z', '#C2503F')
    a.add(f'<path d="M80,0 v12 M75,5 h10" stroke="{GOLD}" stroke-width="3" stroke-linecap="round"/>')
    path(a, 'M66,146 L66,112 Q80,96 94,112 L94,146Z', '#8A5A3B'); circ(a, 80, 84, 8, '#9FD3FF')

@pic('place-aquarium')
def _(a):
    shadow(a, cy=148, rx=66)
    path(a, 'M10,146 L10,70 Q80,20 150,70 L150,146Z', '#6CC0F5')
    path(a, 'M20,146 L20,76 Q80,36 140,76 L140,146Z', '#9FDBFF', flat=True)
    for (x, y, c) in ((54, 86, ORANGE), (104, 106, YELLOW), (80, 126, PINK)):
        ell(a, x, y, 13, 8, c); path(a, f'M{x + 11},{y} L{x + 22},{y - 7} L{x + 22},{y + 7}Z', c)
        a.add(f'<circle cx="{x - 6}" cy="{y - 2}" r="2" fill="{INK}"/>')
    for (x, y) in ((40, 110), (120, 80), (124, 128)): circ(a, x, y, 3, WHITE, shine=False)

@pic('place-stadium')
def _(a):
    shadow(a, cy=148, rx=70)
    ell(a, 80, 104, 72, 40, '#C9CFDA'); ell(a, 80, 104, 56, 28, '#55C08A')
    a.add('<ellipse cx="80" cy="104" rx="56" ry="28" fill="none" stroke="#fff" stroke-width="2"/><line x1="80" y1="76" x2="80" y2="132" stroke="#fff" stroke-width="2"/><circle cx="80" cy="104" r="8" fill="none" stroke="#fff" stroke-width="2"/>')
    for x in (16, 144): line(a, x, 30, x, 76, '#8E9AB5', 4, hi=False); rr(a, x - 10, 22, 20, 10, 3, '#FFE37A')

@pic('place-zoo')
def _(a):
    shadow(a, cy=148, rx=66)
    for x in range(14, 150, 16): rr(a, x, 70, 6, 76, 2, '#B8834F')
    rr(a, 10, 80, 140, 6, 2, '#8A5A3B'); rr(a, 10, 120, 140, 6, 2, '#8A5A3B')
    path(a, 'M100,146 L100,64 L96,30 L104,26 L110,60 L118,146Z', '#F2C063')
    for (x, y) in ((102, 80), (110, 100), (104, 120), (112, 134)): circ(a, x, y, 4, '#B5762E', shine=False)
    ell(a, 100, 24, 12, 8, '#F2C063'); a.add(f'<circle cx="96" cy="22" r="2" fill="{INK}"/>')
    rr(a, 30, 22, 58, 26, 6, GREEN); text(a, 59, 41, 'ZOO', 15, WHITE)

@pic('place-amusement-park')
def _(a):
    shadow(a, cy=148, rx=66)
    a.add('<circle cx="58" cy="70" r="44" fill="none" stroke="#C9CFDA" stroke-width="5"/>')
    for t in range(0, 360, 45):
        x = 58 + 44 * math.cos(math.radians(t)); y = 70 + 44 * math.sin(math.radians(t))
        a.add(f'<line x1="58" y1="70" x2="{x:.1f}" y2="{y:.1f}" stroke="#C9CFDA" stroke-width="2.4"/>'); circ(a, x, y, 7, [RED, YELLOW, BLUE, GREEN][t // 45 % 4])
    line(a, 58, 70, 40, 146, '#8E9AB5', 5, hi=False); line(a, 58, 70, 76, 146, '#8E9AB5', 5, hi=False)
    stroke(a, 'M100,146 Q110,40 130,90 T156,60', RED, 5); rr(a, 120, 72, 18, 12, 4, BLUE)

@pic('place-elementary-school')
def _(a):
    shadow(a, cy=148, rx=68)
    building(a, 12, 70, 136, 76, '#FFF1D6', '#E8833A')
    rr(a, 58, 34, 44, 40, 5, '#FFF1D6'); circ(a, 80, 52, 10, WHITE)
    a.add(f'<path d="M80,52 V45 M80,52 L85,55" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>')
    for x in (22, 44, 104, 126): rr(a, x, 84, 14, 14, 3, '#9FD3FF', shine=False, flat=True)
    rr(a, 66, 104, 28, 42, 3, '#8A5A3B'); rr(a, 20, 116, 20, 26, 6, RED); rr(a, 120, 116, 20, 26, 6, '#2B2140')

@pic('place-junior-high-school')
def _(a):
    shadow(a, cy=148, rx=68)
    rr(a, 10, 40, 140, 106, 5, '#E9EEF6'); rr(a, 6, 32, 148, 12, 4, '#5C6F9E')
    for r_ in range(3):
        for c_ in range(6): rr(a, 18 + c_ * 22, 52 + r_ * 26, 14, 16, 2, '#9FD3FF', shine=False, flat=True)
    rr(a, 66, 112, 28, 34, 3, '#5C6F9E'); circ(a, 80, 22, 10, WHITE)

def room(sym):
    def f(a): sym(a)
    return f

@pic('school-classroom')
def _(a):
    shadow(a, rx=68)
    rr(a, 14, 18, 132, 62, 4, '#2F5D46'); text(a, 80, 56, 'ABC', 22, '#F6F3EE'); rr(a, 14, 80, 132, 6, 2, WOOD, shine=False)
    for x in (34, 80, 126): rr(a, x - 18, 112, 36, 10, 3, WOOD); line(a, x - 14, 122, x - 14, 146, '#8E9AB5', 3, hi=False); line(a, x + 14, 122, x + 14, 146, '#8E9AB5', 3, hi=False)

@pic('school-computer-room')
def _(a):
    shadow(a, rx=68)
    for (x, y) in ((40, 40), (120, 40), (40, 100), (120, 100)):
        rr(a, x - 26, y - 20, 52, 34, 4, '#3A4A6B'); rr(a, x - 22, y - 16, 44, 26, 2, '#7CC8FF', shine=False, flat=True)
        rr(a, x - 4, y + 14, 8, 8, 1, '#8E9AB5', shine=False); rr(a, x - 18, y + 22, 36, 5, 2, '#C9CFDA', shine=False)

@pic('school-entrance')
def _(a):
    shadow(a, cy=148, rx=66)
    rr(a, 10, 36, 140, 110, 6, '#EEF1F7')
    rr(a, 28, 56, 50, 90, 3, '#9FD3FF'); rr(a, 82, 56, 50, 90, 3, '#9FD3FF')
    line(a, 70, 92, 70, 112, '#8E9AB5', 4, hi=False); line(a, 90, 92, 90, 112, '#8E9AB5', 4, hi=False)
    for (x, c) in ((20, RED), (36, BLUE)): rr(a, x, 130, 12, 10, 3, c)
    rr(a, 40, 16, 80, 24, 6, '#5C6F9E'); text(a, 80, 33, 'ENTRANCE', 10, WHITE)

@pic('school-gym')
def _(a):
    shadow(a, rx=40)
    Kid(shirt=WHITE, pants=BLUE, eyes='happy', mouth='laugh', arms=((-38, -60), (38, -60)), legs='run', style='bob', hair=HAIR2, skin=SKIN).draw(a)
    path(a, 'M10,146 L10,74 Q80,26 150,74 L150,146', '#5C6F9E', flat=True) if False else None
    a.add('<path d="M6,60 Q80,6 154,60" fill="none" stroke="#5C6F9E" stroke-width="7" stroke-linecap="round"/>')
    circ(a, 136, 120, 12, ORANGE)

@pic('school-music-room')
def _(a):
    roomdoor(a, lambda a: (note(a, 64, 14, .7, PURPLE), note(a, 90, 12, .7, BLUE), text(a, 80, 32, '', 1, INK)))
    rr(a, 14, 108, 36, 30, 3, '#3A3550'); rr(a, 14, 108, 36, 8, 2, WHITE, shine=False)

@pic('school-restroom')
def _(a):
    roomdoor(a, lambda a: (circ(a, 64, 14, 5, BLUE), path(a, 'M58,22 h12 l-2,14 h-8Z', BLUE), circ(a, 96, 14, 5, RED), path(a, 'M90,22 h12 l3,14 h-18Z', RED)), wall='#EEF4FA', door='#7FA6C9')

@pic('school-swimming-pool')
def _(a):
    shadow(a, cy=140, rx=70)
    rr(a, 6, 50, 148, 92, 12, '#E9EEF6'); rr(a, 14, 58, 132, 76, 8, '#6CC0F5')
    for y in (82, 108): stroke(a, f'M16,{y} H144', '#FFFFFF', 3)
    for y in (82, 108):
        for x in range(24, 144, 12): circ(a, x, y, 2.4, RED if x % 24 else YELLOW, shine=False)
    for (x, n) in ((34, '1'), (80, '2'), (126, '3')): rr(a, x - 9, 30, 18, 18, 4, WHITE); text(a, x, 44, n, 12, BLUE)

@pic('school-teachers-office')
def _(a):
    roomdoor(a, lambda a: (rr(a, 62, 8, 24, 28, 3, '#FFF4DC'), rr(a, 68, 4, 12, 6, 2, '#8E9AB5', shine=False), stroke(a, 'M66,18 h16 M66,24 h16 M66,30 h10', '#B9C2D6', 1.6), circ(a, 102, 22, 8, '#F2D29B')))

@pic('school-principals-office')
def _(a):
    roomdoor(a, lambda a: (path(a, 'M72,8 L88,8 L84,16 L90,36 L80,40 L70,36 L76,16Z', '#3A4A6B'), path(a, 'M78,16 L82,16 L84,32 L80,36 L76,32Z', RED)), door='#8A5A3B')


# C: Events of the year (a child at the event), Sports (a child playing), Saving nature, Landmarks, World (flags).
def kidp(i, x=80, y=148, s=1.0, **kw):
    sh, sk, st, hr = PEOPLE[i % len(PEOPLE)]
    d = dict(x=x, y=y, s=s, shirt=sh, skin=sk, style=st, hair=hr); d.update(kw); return Kid(**d)

@pic('event-birthday')
def _(a):
    shadow(a, rx=64)
    kidp(0, x=56, eyes='happy', mouth='laugh', arms=((-24, -40), (24, -40))).draw(a)
    path(a, 'M42,46 L56,14 L70,46Z', BLUE); circ(a, 56, 12, 4, YELLOW)
    rr(a, 96, 100, 52, 40, 6, '#FBE2B8'); rr(a, 96, 96, 52, 12, 6, WHITE); rr(a, 96, 116, 52, 5, 1, '#F79AB0', shine=False)
    for x in (108, 122, 136): rr(a, x - 2, 80, 4, 18, 2, [RED, BLUE, GREEN][(x - 108) // 14]); drop(a, x, 70, 3.2, ORANGE)

@pic('event-new-years-day')
def _(a):
    path(a, 'M80,110 A50,50 0 0 1 180,110Z', '#FF8F6B')
    shadow(a, cx=60)
    k = kidp(3, x=60, eyes='happy', mouth='open', arms=((-14, -26), (14, -26)))
    k.front.append(lambda a: (rr(a, -16, -40, 32, 22, 4, RED), text(a, 0, -24, '賀', 14, GOLD)))
    k.draw(a)
    for x in (120, 140): circ(a, x, 136, 9, WHITE); circ(a, x, 124, 6, WHITE); circ(a, x, 116, 4, ORANGE)

@pic('event-dolls-festival')
def _(a):
    shadow(a, cy=148, rx=66)
    for (i, w) in enumerate((140, 110, 80)): rr(a, 80 - w / 2, 130 - i * 30, w, 18, 3, RED)
    for (x, y, c) in ((62, 52, '#2B3A6B'), (98, 52, '#C2503F'), (56, 84, '#E86A9A'), (80, 84, '#E86A9A'), (104, 84, '#E86A9A'), (40, 114, ORANGE), (120, 114, GREEN)):
        path(a, f'M{x - 10},{y + 18} L{x},{y} L{x + 10},{y + 18}Z', c); circ(a, x, y - 4, 6, '#FFF4E6'); rr(a, x - 6, y - 12, 12, 5, 2, '#2B2140', shine=False)

@pic('event-cherry-blossom-viewing')
def _(a):
    shadow(a, rx=66)
    rr(a, 26, 40, 10, 106, 4, '#8A5A3B')
    for (x, y, r) in ((30, 30, 22), (54, 22, 20), (14, 48, 16), (70, 40, 16), (44, 46, 18)): circ(a, x, y, r, '#FFC3D6')
    rr(a, 50, 130, 100, 14, 3, '#5C8FE0', shine=False)
    kidp(4, x=96, y=132, s=.8, legs='sit', eyes='happy', mouth='laugh', arms=((-22, -20), (24, -36))).draw(a)
    for (x, y) in ((120, 30), (140, 60), (88, 70)): circ(a, x, y, 3.4, '#FFC3D6', shine=False)

@pic('event-childrens-day')
def _(a):
    shadow(a, rx=40)
    line(a, 30, 8, 30, 146, '#8E9AB5', 5, hi=False)
    for (y, c, l) in ((22, '#2B3A6B', 110), (52, RED, 92), (80, '#4E8EF0', 76)):
        path(a, f'M30,{y - 12} L{30 + l},{y - 6} Q{30 + l - 12},{y} {30 + l},{y + 6} L30,{y + 12}Z', c)
        circ(a, 44, y, 6, WHITE, shine=False); circ(a, 44, y, 3, INK, shine=False)
        for k in range(2): stroke(a, f'M{60 + k * 18},{y - 8} q6,8 0,16', WHITE, 2, .7)
    kidp(2, x=110, y=148, s=.7, eyes='happy', mouth='laugh', arms=((-24, -12), (24, -84))).draw(a)

@pic('event-star-festival')
def _(a):
    shadow(a, rx=50)
    line(a, 80, 146, 76, 16, '#7CB342', 6, hi=False)
    for (y, d) in ((40, -1), (64, 1), (88, -1), (110, 1)): ell(a, 80 + d * 24, y, 22, 6, '#8BC34A', rot=d * -20)
    for (x, y, c) in ((50, 56, PINK), (108, 78, YELLOW), (58, 100, BLUE), (104, 118, PURPLE)): rr(a, x - 6, y, 12, 22, 2, c)
    star(a, 130, 26, 7); star(a, 28, 30, 6); star(a, 140, 56, 4)

@pic('event-fireworks-festival')
def _(a):
    for (cx, cy, r, c) in ((52, 46, 30, PINK), (118, 38, 24, YELLOW), (104, 92, 18, '#7CC8FF')):
        for t in range(0, 360, 24):
            x1 = cx + r * .3 * math.cos(math.radians(t)); y1 = cy + r * .3 * math.sin(math.radians(t))
            x2 = cx + r * math.cos(math.radians(t)); y2 = cy + r * math.sin(math.radians(t))
            stroke(a, f'M{x1:.1f},{y1:.1f} L{x2:.1f},{y2:.1f}', c, 3)
    shadow(a, cx=40, rx=24)
    k = kidp(4, x=40, y=148, s=.7, eyes='sparkle', mouth='o', arms=((-24, -12), (24, -60)))
    k.draw(a)

@pic('event-halloween')
def _(a):
    shadow(a, cy=146, rx=54)
    ell(a, 80, 104, 54, 40, ORANGE)
    for d in (-24, 0, 24): ell(a, 80 + d, 104, 14, 38, mix(ORANGE, '#FFFFFF', .08), shine=False)
    rr(a, 74, 54, 12, 16, 4, '#55A86A')
    path(a, 'M56,90 L66,80 L74,92Z M86,92 L94,80 L104,90Z', '#3A2E40', flat=True)
    path(a, 'M54,112 L64,120 L72,112 L80,120 L88,112 L96,120 L106,112 Q80,138 54,112Z', '#3A2E40', flat=True)
    circ(a, 130, 28, 10, '#FFE37A')

@pic('event-christmas')
def _(a):
    shadow(a, cy=148, rx=50)
    rr(a, 72, 128, 16, 18, 3, '#8A5A3B')
    for (y, w) in ((128, 110), (96, 84), (66, 58)): path(a, f'M{80 - w / 2},{y} L80,{y - 44} L{80 + w / 2},{y}Z', '#3E9C6A')
    star(a, 80, 20, 12, GOLD)
    for (x, y, c) in ((60, 112, RED), (98, 118, BLUE), (78, 90, YELLOW), (92, 70, RED), (66, 80, PURPLE)): circ(a, x, y, 5, c)
    rr(a, 112, 120, 26, 24, 4, RED); rr(a, 123, 120, 4, 24, 1, GOLD, shine=False)

# sports: a child playing, with the sport's ball or tool
def sporty(i, ball=None, **kw):
    def f(a):
        shadow(a, rx=48)
        d = dict(eyes='happy', mouth='open'); d.update(kw)
        k = kidp(i, **d); k.draw(a)
        if ball: ball(a)
    return f

def ball(cx, cy, r, col, lines='#FFFFFF'):
    def f(a):
        circ(a, cx, cy, r, col); stroke(a, f'M{cx - r},{cy} Q{cx},{cy - r * .5} {cx + r},{cy}', lines, 1.8, .8)
    return f

P['sport-soccer'] = sporty(1, legs='run', arms=((-30, -30), (30, -40)), ball=lambda a: (circ(a, 126, 128, 14, WHITE), circ(a, 126, 128, 5, INK, shine=False), [circ(a, 126 + 9 * math.cos(math.radians(t)), 128 + 9 * math.sin(math.radians(t)), 2.6, INK, shine=False) for t in (30, 150, 270)]))
P['sport-baseball'] = sporty(2, arms=((-10, -50), (14, -50)), ball=lambda a: (line(a, 86, 92, 130, 30, '#D9A066', 7), circ(a, 136, 120, 9, WHITE)))
P['sport-basketball'] = sporty(3, arms=((-24, -12), (26, -94)), ball=ball(110, 20, 13, ORANGE, '#7A3A1A'))
P['sport-tennis'] = sporty(4, arms=((-24, -12), (36, -60)), ball=lambda a: (line(a, 118, 82, 132, 54, '#5C6F9E', 4, hi=False), a.add('<ellipse cx="136" cy="40" rx="11" ry="15" fill="none" stroke="#5C6F9E" stroke-width="4"/>'), circ(a, 112, 22, 7, '#DDF15A')))
P['sport-volleyball'] = sporty(5, arms=((-14, -96), (14, -96)), ball=ball(80, 10, 12, WHITE, '#4E8EF0'))
P['sport-swimming'] = lambda a: (P['act-swim'](a))
P['sport-badminton'] = sporty(6, arms=((-24, -12), (36, -70)), ball=lambda a: (line(a, 120, 70, 130, 46, '#8E9AB5', 3, hi=False), a.add('<ellipse cx="134" cy="34" rx="9" ry="13" fill="none" stroke="#8E9AB5" stroke-width="3"/>'), path(a, 'M100,20 L108,8 L114,18Z', WHITE), circ(a, 106, 22, 3.4, RED, shine=False)))
P['sport-table-tennis'] = sporty(7, arms=((-24, -12), (36, -40)), ball=lambda a: (circ(a, 130, 96, 11, RED), line(a, 124, 104, 118, 116, '#8A5A3B', 4, hi=False), circ(a, 110, 60, 5, WHITE)))
P['sport-rugby'] = sporty(0, legs='run', arms=((-20, -40), (24, -30)), ball=lambda a: ell(a, 112, 104, 15, 10, '#B5562A', rot=-30))
P['sport-cricket'] = sporty(1, arms=((-12, -40), (12, -40)), ball=lambda a: (line(a, 84, 106, 116, 140, '#E2CFA3', 9), circ(a, 132, 80, 8, RED)))
P['sport-gymnastics'] = sporty(2, arms=((-40, -86), (40, -86)), legs='run', ball=lambda a: (circ(a, 130, 40, 10, GOLD), rr(a, 127, 18, 6, 14, 2, RED, shine=False)))
P['sport-track-and-field'] = sporty(3, legs='run', arms=((-30, -26), (30, -50)), ball=lambda a: (stroke(a, 'M8,140 H152', WHITE, 3), line(a, 136, 60, 136, 146, '#8E9AB5', 3, hi=False), rr(a, 136, 60, 20, 12, 2, RED)))
P['sport-judo'] = sporty(4, shirt=WHITE, arms=((-30, -40), (30, -40)), mouth='open', brows='angry', ball=None)
P['sport-kendo'] = sporty(5, shirt='#2B3A6B', pants='#2B3A6B', arms=((-14, -40), (14, -40)), ball=lambda a: line(a, 84, 100, 130, 16, '#E2CFA3', 5))
P['sport-skateboarding'] = sporty(6, y=134, arms=((-38, -56), (38, -40)), ball=lambda a: (rr(a, 40, 136, 80, 8, 4, RED), circ(a, 52, 146, 5, INK, shine=False), circ(a, 108, 146, 5, INK, shine=False)))
P['sport-skiing'] = lambda a: (path(a, 'M0,150 L160,110 L160,160 L0,160Z', '#EAF4FF', flat=True), shadow(a, rx=40), kidp(7, y=136, legs='run', eyes='happy', mouth='laugh', arms=((-30, -30), (30, -40)), shirt=BLUE).draw(a), line(a, 30, 152, 140, 122, '#E8833A', 4, hi=False))

# Saving nature (beside refuse / reduce / reuse)
@pic('eco-forest-loss')
def _(a):
    shadow(a, cy=148, rx=66)
    for x in (26, 62, 98, 134):
        rr(a, x - 8, 124, 16, 20, 3, '#8A5A3B'); ell(a, x, 124, 9, 4, '#D9B98A', shine=False)
    path(a, 'M112,62 L132,42 L140,50 L120,70Z', '#8E9AB5'); line(a, 116, 66, 90, 110, '#8A5A3B', 5, hi=False)
    drop(a, 62, 80, 6, '#7CC8FF')

@pic('eco-plant-trees')
def _(a):
    shadow(a, rx=60)
    kidp(1, x=56, eyes='happy', mouth='open', arms=((-24, -12), (30, -24))).draw(a)
    ell(a, 118, 140, 28, 7, '#8A5A3B', shine=False)
    line(a, 118, 138, 118, 96, '#55A86A', 5, hi=False); ell(a, 106, 98, 12, 7, GREEN, rot=-30); ell(a, 130, 92, 12, 7, GREEN, rot=30)

@pic('eco-global-warming')
def _(a):
    shadow(a, cy=148, rx=50)
    circ(a, 70, 84, 46, BLUE); path(a, 'M42,62 Q60,48 74,64 Q64,82 46,78Z M78,92 Q98,84 104,104 Q90,118 78,108Z', GREEN, flat=True)
    rr(a, 120, 26, 14, 92, 7, WHITE); circ(a, 127, 122, 12, RED); rr(a, 124, 50, 6, 72, 3, RED, shine=False)
    for (x, y) in ((24, 30), (36, 22)): drop(a, x, y, 4, '#7CC8FF')

@pic('eco-save-energy')
def _(a):
    shadow(a, cy=148, rx=44)
    circ(a, 80, 64, 40, '#FFE37A'); rr(a, 64, 100, 32, 30, 6, '#B9C2D6')
    for y in (110, 120): rr(a, 64, y, 32, 3, 1, '#8E9AB5', shine=False, flat=True)
    a.add('<path d="M70,70 L80,52 L80,66 L90,62 L80,82 L80,68Z" fill="#55A86A"/>')
    sparkle(a, 128, 40, 6)

@pic('eco-plastic')
def _(a):
    shadow(a, cy=146, rx=40)
    rr(a, 56, 36, 48, 108, 16, '#BDE3FF'); rr(a, 68, 18, 24, 22, 5, '#4E8EF0')
    rr(a, 60, 76, 40, 32, 4, WHITE, shine=False); text(a, 80, 98, 'PET', 12, '#4E8EF0')

@pic('eco-eco-friendly-bags')
def _(a):
    shadow(a, cy=146, rx=54)
    stroke(a, 'M58,64 C58,30 102,30 102,64', '#55A86A', 7)
    path(a, 'M34,64 L126,64 L120,144 L40,144Z', '#C9E8B0')
    ell(a, 80, 104, 14, 9, GREEN, rot=-30); line(a, 72, 112, 86, 98, '#55A86A', 2, hi=False)

@pic('eco-recycle')
def _(a):
    shadow(a, cy=146, rx=50)
    for t in (0, 120, 240):
        a.add(f'<g transform="rotate({t} 80 82)">'); path(a, 'M80,30 L104,64 L92,64 L84,52 L62,84 L52,76Z', GREEN); a.add('</g>')

# landmarks (beside Great Wall / Pyramids / Big Ben)
@pic('world-statue-of-liberty')
def _(a):
    shadow(a, cy=148, rx=40)
    G = '#7BC8A4'
    rr(a, 52, 120, 56, 26, 3, '#B9C2D6')
    path(a, 'M60,120 L66,60 L94,60 L100,120Z', G); circ(a, 80, 50, 12, G)
    for t in (-60, -30, 0, 30, 60): line(a, 80, 44, 80 + 18 * math.sin(math.radians(t)), 44 - 18 * math.cos(math.radians(t)), G, 3, hi=False)
    line(a, 92, 62, 104, 24, G, 6, hi=False); path(a, 'M98,24 L110,24 L104,8Z', YELLOW)
    rr(a, 60, 76, 14, 18, 2, mix(G, '#1A1430', .1))

@pic('world-eiffel-tower')
def _(a):
    shadow(a, cy=148, rx=44)
    C = '#8E6B4A'
    path(a, 'M48,146 Q72,90 76,14 L84,14 Q88,90 112,146 L98,146 Q84,112 80,112 Q76,112 62,146Z', C)
    rr(a, 58, 92, 44, 6, 2, mix(C, '#1A1430', .2), shine=False); rr(a, 68, 56, 24, 5, 2, mix(C, '#1A1430', .2), shine=False)

@pic('world-taj-mahal')
def _(a):
    shadow(a, cy=148, rx=66)
    W = '#F6F3EE'
    rr(a, 30, 96, 100, 50, 3, W); circ(a, 80, 74, 28, W); rr(a, 76, 36, 8, 14, 3, GOLD)
    path(a, 'M68,146 L68,118 Q80,104 92,118 L92,146Z', '#C9CFDA')
    for x in (16, 144): rr(a, x - 5, 56, 10, 90, 4, W); circ(a, x, 54, 7, W)

@pic('world-golden-gate-bridge')
def _(a):
    path(a, 'M0,130 L160,130 L160,150 L0,150Z', '#6CC0F5', flat=True)
    R = '#D9533A'
    for x in (44, 116): rr(a, x - 6, 30, 12, 100, 3, R)
    stroke(a, 'M0,40 Q44,30 44,32 Q80,96 116,32 Q160,40 160,40', R, 3)
    rr(a, 0, 104, 160, 8, 2, R)
    for x in range(56, 112, 12): line(a, x, 104, x, 40 + abs(80 - x) * .8, R, 1.4, hi=False)

@pic('world-mt-fuji')
def _(a):
    shadow(a, cy=148, rx=70)
    path(a, 'M6,146 L66,44 Q80,36 94,44 L154,146Z', '#5C8FE0')
    path(a, 'M54,64 L66,44 Q80,36 94,44 L106,64 L96,58 L88,68 L80,58 L72,68 L64,58Z', WHITE)
    circ(a, 130, 26, 12, RED)

# world: the country's flag on a clay pole (simple, recognisable) with its clue beside it
def flagpole(a, draw_flag):
    shadow(a, cy=148, rx=50)
    line(a, 34, 16, 34, 146, '#8E9AB5', 5, hi=False); circ(a, 34, 14, 5, GOLD)
    a.add('<g>'); draw_flag(a); a.add('</g>')

@pic('world-japan')
def _(a):
    flagpole(a, lambda a: (path(a, 'M36,20 Q80,12 132,22 L132,84 Q80,74 36,82Z', WHITE), circ(a, 84, 50, 16, RED)))

@pic('world-america')
def _(a):
    def f(a):
        path(a, 'M36,20 Q80,12 132,22 L132,84 Q80,74 36,82Z', WHITE)
        for i in range(0, 7, 2): path(a, f'M36,{22 + i * 9} Q80,{14 + i * 9} 132,{24 + i * 9} L132,{32 + i * 9} Q80,{22 + i * 9} 36,{30 + i * 9}Z', RED, flat=True)
        rr(a, 36, 20, 44, 32, 2, '#2B3A8F', shine=False)
        for (x, y) in ((46, 30), (58, 30), (70, 30), (52, 40), (64, 40)): circ(a, x, y, 2, WHITE, shine=False)
    flagpole(a, f)

@pic('world-the-uk')
def _(a):
    def f(a):
        path(a, 'M36,20 Q80,12 132,22 L132,84 Q80,74 36,82Z', '#2B3A8F')
        stroke(a, 'M38,22 L130,82 M130,22 L38,82', WHITE, 9); stroke(a, 'M38,22 L130,82 M130,22 L38,82', RED, 3)
        stroke(a, 'M84,18 L84,80 M36,50 L132,52', WHITE, 14); stroke(a, 'M84,18 L84,80 M36,50 L132,52', RED, 8)
    flagpole(a, f)

@pic('world-france')
def _(a):
    flagpole(a, lambda a: (path(a, 'M36,20 Q52,17 68,17 L68,79 Q52,79 36,82Z', '#2B3A8F'), path(a, 'M68,17 Q84,17 100,18 L100,79 Q84,77 68,79Z', WHITE), path(a, 'M100,18 Q116,19 132,22 L132,84 Q116,80 100,79Z', RED)))

@pic('world-australia')
def _(a):
    def f(a):
        path(a, 'M36,20 Q80,12 132,22 L132,84 Q80,74 36,82Z', '#2B3A8F')
        rr(a, 38, 22, 40, 26, 2, '#3A4AA0', shine=False); stroke(a, 'M58,22 v26 M38,35 h40', WHITE, 5); stroke(a, 'M58,22 v26 M38,35 h40', RED, 2)
        for (x, y, r) in ((58, 66, 6), (108, 34, 4), (118, 52, 4), (100, 60, 4), (112, 72, 4)): star(a, x, y, r, WHITE)
    flagpole(a, f)


# D: Fruit and vegetables, Ingredients, Clothes, Bugs. One clay object each, centred.
def obj(fn):
    def f(a): shadow(a, cy=146, rx=50); fn(a)
    return f
def leaf(a, x, y, rot=0, c=GREEN, rx=10, ry=5): ell(a, x, y, rx, ry, c, rot=rot)

P['food-bean'] = obj(lambda a: [ell(a, 80 + d, 92, 18, 26, '#B5562A', rot=20) for d in (-30, 0, 30)])
P['food-broccoli'] = obj(lambda a: (rr(a, 68, 92, 24, 52, 8, '#8BC34A'), [circ(a, x, y, r, '#3E9C6A') for (x, y, r) in ((54, 70, 22), (80, 54, 26), (106, 70, 22), (80, 82, 20))]))
P['food-cabbage'] = obj(lambda a: (circ(a, 80, 92, 50, '#A5D66B'), ell(a, 80, 92, 34, 40, '#C9E8A0'), stroke(a, 'M80,56 V130 M80,92 L60,70 M80,104 L102,80', '#8BC34A', 2.4)))
P['food-carrot'] = obj(lambda a: (path(a, 'M60,52 L104,52 L82,146Z', ORANGE), [leaf(a, 82 + d, 36, d * 3, rx=6, ry=16) for d in (-10, 0, 10)]))
P['food-corn'] = obj(lambda a: (ell(a, 80, 88, 22, 54, YELLOW), [circ(a, 72 + (i % 3) * 8, 48 + (i // 3) * 12, 3, '#E6B800', shine=False) for i in range(21)], path(a, 'M56,140 Q50,80 76,60 Q70,110 80,146Z', GREEN), path(a, 'M104,140 Q110,80 84,60 Q90,110 80,146Z', '#55A86A')))
P['food-cucumber'] = obj(lambda a: (rr(a, 18, 76, 124, 32, 16, '#3E9C6A'), [circ(a, x, 92, 2, '#8BC34A', shine=False) for x in range(34, 130, 14)]))
P['food-eggplant'] = obj(lambda a: (ell(a, 86, 98, 34, 44, '#6A3A8F', rot=-20), path(a, 'M54,48 L78,36 L92,56 L70,66Z', '#55A86A')))
P['food-green-pepper'] = obj(lambda a: (path(a, 'M44,64 Q80,44 116,64 Q124,126 96,144 Q80,132 64,144 Q36,126 44,64Z', '#3E9C6A'), rr(a, 76, 32, 8, 20, 4, '#55A86A')))
P['food-kiwi-fruit'] = obj(lambda a: (circ(a, 64, 92, 40, '#8A6A3B'), circ(a, 100, 96, 36, '#B9D86B'), circ(a, 100, 96, 10, '#F3F0C8', shine=False), [circ(a, 100 + 18 * math.cos(math.radians(t)), 96 + 18 * math.sin(math.radians(t)), 1.8, INK, shine=False) for t in range(0, 360, 30)]))
P['food-mushroom'] = obj(lambda a: (rr(a, 66, 88, 28, 56, 10, '#FFF1D6'), path(a, 'M24,94 Q80,8 136,94Z', RED), [circ(a, x, y, r, WHITE, shine=False) for (x, y, r) in ((60, 66, 8), (96, 56, 9), (114, 80, 6), (80, 84, 5))]))
P['food-nut'] = obj(lambda a: (path(a, 'M40,80 Q80,30 120,80 Q120,146 80,146 Q40,146 40,80Z', '#A86B45'), path(a, 'M40,82 Q80,58 120,82 L120,70 Q80,40 40,70Z', '#E2CFA3', flat=True)))
P['food-onion'] = obj(lambda a: (path(a, 'M80,30 Q130,80 118,118 Q100,146 80,146 Q60,146 42,118 Q30,80 80,30Z', '#E8B26A'), stroke(a, 'M80,36 Q60,90 80,144 M80,36 Q100,90 80,144', '#C98A3B', 2)))
P['food-orange'] = obj(lambda a: (circ(a, 80, 96, 48, ORANGE), leaf(a, 92, 46, -30)))
P['food-potato'] = obj(lambda a: (ell(a, 80, 98, 58, 40, '#C9A26B', rot=-10), [circ(a, x, y, 3, '#9A7A4B', shine=False) for (x, y) in ((56, 86), (96, 110), (110, 84), (70, 116))]))
P['food-spinach'] = obj(lambda a: [ell(a, 80 + d, 90, 18, 46, c, rot=d) for (d, c) in ((-30, '#2E7D4F'), (30, '#2E7D4F'), (0, '#3E9C6A'))])
P['food-tomato'] = obj(lambda a: (circ(a, 80, 98, 46, '#E5483A'), path(a, 'M60,56 L80,50 L100,56 L90,62 L80,58 L70,62Z', GREEN)))
P['food-meat'] = obj(lambda a: (ell(a, 80, 98, 58, 40, '#C2503F', rot=-8), ell(a, 80, 98, 46, 30, '#E57A6A', rot=-8), stroke(a, 'M44,90 Q80,80 116,104', '#FFE6D6', 4)))
P['food-beef'] = obj(lambda a: (ell(a, 80, 96, 50, 34, WHITE), [ell(a, x, y, 12, 9, INK) for (x, y) in ((64, 88), (100, 106))], circ(a, 128, 74, 22, WHITE), ell(a, 136, 84, 12, 8, '#F7B5C6'), [rr(a, x, 120, 10, 24, 3, WHITE) for x in (46, 66, 92, 112)], circ(a, 124, 68, 2.6, INK, shine=False)))
P['food-chicken'] = obj(lambda a: (ell(a, 76, 104, 44, 36, WHITE), circ(a, 112, 64, 22, WHITE), path(a, 'M104,42 Q110,32 116,42 Q122,32 126,44Z', RED), path(a, 'M132,62 L146,68 L132,74Z', ORANGE), circ(a, 118, 60, 2.6, INK, shine=False), [line(a, x, 136, x, 146, ORANGE, 3, hi=False) for x in (64, 88)]))
P['food-pork'] = obj(lambda a: (ell(a, 80, 98, 54, 40, '#F7B5C6'), circ(a, 120, 84, 26, '#F7B5C6'), ell(a, 136, 90, 12, 9, '#F28FA8'), circ(a, 112, 76, 2.6, INK, shine=False), path(a, 'M104,58 L112,46 L120,60Z', '#F28FA8')))
P['food-bacon'] = obj(lambda a: [stroke(a, f'M18,{y} q20,-12 40,0 t40,0 t40,0 t40,0', c, 10) for (y, c) in ((84, '#C2503F'), (98, '#FFE6D6'), (112, '#C2503F'))])
P['food-ham'] = obj(lambda a: (circ(a, 80, 96, 50, '#F7A8B8'), circ(a, 80, 96, 40, '#FBC3CF'), ell(a, 88, 90, 10, 6, '#FFE6EC')))
P['food-cheese'] = obj(lambda a: (path(a, 'M24,112 L136,74 L136,136 L24,136Z', '#FFD34E'), [circ(a, x, y, r, '#E8B32A', shine=False) for (x, y, r) in ((56, 118, 7), (96, 108, 9), (120, 124, 5))]))
P['food-egg'] = obj(lambda a: ell(a, 80, 92, 38, 50, '#FFF6E6'))
P['food-octopus'] = obj(lambda a: (circ(a, 80, 66, 38, '#F07A6A'), [stroke(a, f'M{x},96 q{d * 6},30 {d * 14},44', '#F07A6A', 10) for (x, d) in ((54, -1), (68, -.4), (92, .4), (106, 1))], circ(a, 68, 66, 4, INK, shine=False), circ(a, 92, 66, 4, INK, shine=False), circ(a, 80, 80, 5, '#C94F42', shine=False)))

# clothes
def shirtshape(c, collar=None, sleeve=1.0):
    def f(a):
        shadow(a, cy=146, rx=50)
        path(a, f'M48,30 L22,{50 + 20 * sleeve} L38,{78 + 30 * (sleeve - 1)} L50,70 L50,140 L110,140 L110,70 L122,{78 + 30 * (sleeve - 1)} L138,{50 + 20 * sleeve} L112,30 Q80,46 48,30Z', c)
        if collar: collar(a)
    return f
P['wear-shirt'] = shirtshape(WHITE, lambda a: (path(a, 'M66,32 L80,50 L94,32 L86,30 L80,40 L74,30Z', '#DCE4F0'), [circ(a, 80, y, 2.4, '#B9C2D6', shine=False) for y in (64, 84, 104, 124)]))
P['wear-t-shirt'] = shirtshape(BLUE, lambda a: star(a, 80, 84, 12, YELLOW))
P['wear-sweatshirt'] = shirtshape('#8E9AB5', lambda a: (rr(a, 50, 128, 60, 12, 4, '#7A869F'), path(a, 'M62,30 Q80,72 98,30', '#7A869F', flat=True)), sleeve=1.8)
P['wear-sweater'] = shirtshape(RED, lambda a: [stroke(a, f'M52,{y} l7,6 l7,-6 l7,6 l7,-6 l7,6 l7,-6 l7,6 l7,-6', WHITE, 2.4) for y in (78, 104)], sleeve=1.8)
P['wear-pants'] = obj(lambda a: (path(a, 'M46,26 L114,26 L120,144 L90,144 L80,64 L70,144 L40,144Z', '#5C6F9E'), rr(a, 46, 26, 68, 10, 3, '#4A5A86', shine=False)))
P['wear-jeans'] = obj(lambda a: (path(a, 'M46,26 L114,26 L120,144 L90,144 L80,64 L70,144 L40,144Z', '#4E7FC0'), rr(a, 46, 26, 68, 10, 3, '#3A66A0', shine=False), stroke(a, 'M52,44 Q62,56 74,44 M86,44 Q98,56 108,44', GOLD, 1.6), circ(a, 80, 31, 2.6, GOLD, shine=False)))
P['wear-hat'] = obj(lambda a: (ell(a, 80, 104, 70, 22, '#F2D29B'), path(a, 'M44,104 Q44,46 80,46 Q116,46 116,104Z', '#F2D29B'), rr(a, 44, 88, 72, 12, 3, RED, shine=False)))
P['wear-gloves'] = obj(lambda a: [ (path(a, f'M{x - 22},146 L{x - 22},80 Q{x - 30},60 {x - 18},58 L{x - 14},74 L{x - 14},42 Q{x - 7},36 {x},42 L{x},70 L{x + 2},40 Q{x + 9},34 {x + 16},40 L{x + 16},146Z', c)) for (x, c) in ((58, '#55A0E0'), (110, '#E86A9A'))])
P['wear-socks'] = obj(lambda a: [ (path(a, f'M{x},30 L{x + 26},30 L{x + 26},104 Q{x + 26},130 {x + 4},136 L{x - 18},136 Q{x - 30},120 {x - 14},108 L{x},100Z', c), rr(a, x, 30, 26, 12, 3, WHITE, shine=False)) for (x, c) in ((38, '#FF9F43'), (98, '#55C08A'))])
P['wear-shoes'] = obj(lambda a: [ (path(a, f'M{x},{y} L{x + 26},{y} Q{x + 36},{y + 22} {x + 62},{y + 26} Q{x + 70},{y + 34} {x + 62},{y + 40} L{x},{y + 40}Z', c), rr(a, x, y + 36, 64, 6, 3, WHITE, shine=False)) for (x, y, c) in ((14, 60, RED), (78, 98, BLUE))])

# bugs
def bug(body, legs=6, legc=INK):
    def f(a):
        shadow(a, cy=146, rx=50)
        for i in range(legs // 2):
            y = 84 + i * 18
            stroke(a, f'M60,{y} L34,{y - 6} L26,{y + 10}', legc, 3); stroke(a, f'M100,{y} L126,{y - 6} L134,{y + 10}', legc, 3)
        body(a)
    return f
P['bug-ant'] = bug(lambda a: (circ(a, 80, 128, 18, '#3A2E40'), circ(a, 80, 98, 12, '#3A2E40'), circ(a, 80, 70, 16, '#3A2E40'), stroke(a, 'M74,56 L64,34 M86,56 L96,34', '#3A2E40', 3), circ(a, 74, 68, 3, WHITE, shine=False), circ(a, 86, 68, 3, WHITE, shine=False)))
P['bug-beetle'] = bug(lambda a: (circ(a, 80, 58, 14, '#3A2E40'), stroke(a, 'M80,46 L80,22 L72,16 M80,30 L90,22', '#3A2E40', 5), ell(a, 80, 104, 34, 40, '#6A3A2A'), stroke(a, 'M80,66 V144', '#3A2E40', 2)))
P['bug-stag-beetle'] = bug(lambda a: (circ(a, 80, 62, 16, '#3A2E40'), stroke(a, 'M72,50 Q52,30 66,14 M88,50 Q108,30 94,14', '#5A3A2A', 6), ell(a, 80, 108, 34, 38, '#4A2E22'), stroke(a, 'M80,72 V146', '#2B2140', 2)))
P['bug-butterfly'] = obj(lambda a: (ell(a, 50, 68, 34, 30, '#FF9F43', rot=-20), ell(a, 110, 68, 34, 30, '#FF9F43', rot=20), ell(a, 56, 114, 22, 20, '#FFD34E', rot=20), ell(a, 104, 114, 22, 20, '#FFD34E', rot=-20), rr(a, 74, 52, 12, 80, 6, '#3A2E40'), stroke(a, 'M78,54 Q66,30 62,24 M82,54 Q94,30 98,24', '#3A2E40', 2.4), circ(a, 46, 66, 6, WHITE, shine=False), circ(a, 114, 66, 6, WHITE, shine=False)))
P['bug-grasshopper'] = obj(lambda a: (ell(a, 88, 98, 52, 18, '#6BBF4E'), circ(a, 34, 92, 16, '#6BBF4E'), circ(a, 30, 88, 4, INK, shine=False), stroke(a, 'M96,96 L126,60 L146,130', '#4E9E3A', 6), stroke(a, 'M70,110 L60,140 M90,112 L96,142', '#4E9E3A', 3), stroke(a, 'M30,78 Q20,40 40,26', '#4E9E3A', 2)))
P['bug-mantis'] = obj(lambda a: (stroke(a, 'M70,140 L82,60', '#7CC24E', 12), path(a, 'M68,42 L96,42 L82,64Z', '#7CC24E'), circ(a, 70, 42, 6, '#7CC24E'), circ(a, 94, 42, 6, '#7CC24E'), stroke(a, 'M80,80 L100,70 L96,52 M80,84 L60,72 L64,52', '#5AA83A', 5), stroke(a, 'M76,110 L50,140 M78,112 L108,142', '#5AA83A', 3)))
P['bug-spider'] = obj(lambda a: ([stroke(a, f'M80,{96} L{80 + d * 40},{70 + i * 16} L{80 + d * 52},{100 + i * 14}', '#3A2E40', 3) for i in range(4) for d in (-1, 1)], circ(a, 80, 104, 26, '#3A2E40'), circ(a, 80, 76, 16, '#3A2E40'), circ(a, 74, 74, 4, WHITE, shine=False), circ(a, 86, 74, 4, WHITE, shine=False), stroke(a, 'M80,10 V60', '#C9CFDA', 1.4)))


# E: past-tense JHS verbs that had no present-tense clay picture yet (write, win, stand, send, sell, spend, meet)
@pic('act-write')
def _(a):
    shadow(a, rx=60)
    kidp(2, x=56, legs='sit', eyes='dot', mouth='smile', arms=((-20, -20), (40, -24))).draw(a)
    rr(a, 84, 100, 66, 46, 4, WOOD); rr(a, 92, 84, 44, 20, 2, WHITE); stroke(a, 'M98,92 q6,-4 12,0 t12,0', '#5C6F9E', 2)
    line(a, 98, 92, 112, 70, YELLOW, 4, hi=False)

@pic('act-win')
def _(a):
    shadow(a, rx=50)
    k = kidp(3, eyes='happy', mouth='laugh', arms=((-36, -70), (36, -70)))
    k.draw(a)
    path(a, 'M64,8 L96,8 Q96,36 80,40 Q64,36 64,8Z', GOLD); rr(a, 76, 38, 8, 8, 2, GOLD); rr(a, 68, 44, 24, 6, 2, '#C9A23A')
    sparkle(a, 40, 20, 6); sparkle(a, 124, 24, 6)

@pic('act-stand')
def _(a):
    shadow(a, rx=40)
    kidp(5, eyes='dot', mouth='smile', arms=((-26, 0), (26, 0))).draw(a)
    stroke(a, 'M130,120 V40 M122,50 L130,40 L138,50', GREEN, 4)

@pic('act-send')
def _(a):
    shadow(a, rx=60)
    kidp(6, x=54, eyes='happy', mouth='smile', arms=((-24, -12), (36, -40))).draw(a)
    rr(a, 96, 30, 50, 34, 4, WHITE); path(a, 'M96,30 L121,52 L146,30', '#DCE4F0', flat=True); stroke(a, 'M96,30 L121,52 L146,30', '#B9C2D6', 2)
    stroke(a, 'M84,74 q10,-10 20,-6', '#8E9AB5', 2.4)

@pic('act-sell')
def _(a):
    shadow(a, rx=66)
    k = kidp(1, x=60, y=120, s=.9, legs='none', eyes='happy', mouth='open', arms=((-30, -20), (30, -20)))
    k.draw(a)
    rr(a, 14, 108, 132, 40, 6, WOOD)
    for (x, c) in ((36, RED), (66, ORANGE), (96, YELLOW), (124, GREEN)): circ(a, x, 100, 11, c)
    rr(a, 104, 20, 46, 26, 5, WHITE); text(a, 127, 39, '¥100', 12, RED)

@pic('act-spend')
def _(a):
    shadow(a, rx=60)
    kidp(4, x=58, legs='sit', eyes='happy', mouth='smile', arms=((-24, -20), (24, -20))).draw(a)
    circ(a, 120, 50, 26, WHITE); a.add(f'<path d="M120,50 V34 M120,50 L132,56" stroke="{INK}" stroke-width="3" stroke-linecap="round"/>')
    for t in range(0, 360, 90): circ(a, 120 + 20 * math.cos(math.radians(t)), 50 + 20 * math.sin(math.radians(t)), 2, INK, shine=False)

@pic('act-meet')
def _(a):
    shadow(a, rx=66)
    kidp(0, x=48, eyes='happy', mouth='open', arms=((-24, -12), (30, -34))).draw(a)
    kidp(3, x=112, flip=True, eyes='happy', mouth='open', arms=((-30, -34), (24, -12))).draw(a)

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
    # Batch 8 (2026-11-15), measured with scripts/fit-measure.py
    'job-doctor': (34, 39.5, 126, 159),
    'job-nurse': (34, 34, 142, 159),
    'job-cook': (34, 8, 155, 159),
    'job-farmer': (34, 31, 129, 159),
    'job-police-officer': (34, 35.5, 126, 159),
    'job-fire-fighter': (24.5, 34, 149, 159),
    'job-pilot': (34, 30, 150, 159),
    'job-office-worker': (34, 39.5, 134, 159),
    'job-astronaut': (20, 26, 144, 159),
    'job-teacher': (22.5, 26, 146, 159),
    'job-mountaineer': (20.5, 36, 150, 159),
    # Batch 9 (2026-11-15), measured with scripts/fit-measure.py
    'act-spell': (30.5, 39.5, 129.5, 159),
    'act-like': (29.5, 39.5, 134, 159),
    'act-listen': (10.5, 26, 126, 159),
    'act-walk': (21, 39.5, 126, 159),
    'act-run': (2.5, 39.5, 120, 159),
    'act-dance': (25, 24.5, 145, 159),
    'act-swim': (10, 63.5, 150, 160),
    'act-fly': (28, 29.5, 140, 155),
    'act-sing': (26.5, 24.5, 141, 159),
    'act-speak': (34, 39.5, 126, 159),
    'act-wear': (34, 36, 138, 159),
    'act-talk': (14, 14, 144, 159),
    'act-read': (34, 39.5, 126, 159),
    'act-clean': (24.5, 26, 146.5, 160),
    'act-ride': (20.5, 44, 139.5, 159),
    'act-study': (20.5, 30, 144, 159),
    # Batch 10 (2026-11-15), measured with scripts/fit-measure.py
    'obj-bag': (26, 34, 134, 155),
    'obj-glove': (28.5, 33, 136, 155),
    'obj-soccer-shoes': (18.5, 58, 143, 145),
    'obj-comic-book': (32, 22, 128, 155),
    'obj-dictionary': (28, 28, 134, 155),
    'obj-treasure': (20.5, 38, 139.5, 155),
    'obj-sticker': (28.5, 28, 131.5, 149),
    'obj-ticket': (13, 44, 147, 143),
    'obj-watch': (44, 14, 120, 155),
    'obj-tv': (16, 14.5, 144, 155),
    'obj-computer': (16, 26, 144, 149),
    'obj-smartphone': (40, 14, 120, 155),
    'obj-bed': (14, 25, 146, 155),
    'place-school': (8, 14, 152, 157),
    'place-library': (10, 30, 150, 157),
    'place-hospital': (14, 22.5, 146, 157),
    'place-station': (8, 34, 152, 157),
    'place-post-office': (10, 18, 150, 157),
    'place-supermarket': (0, 18, 160, 157),
    'place-convenience-store': (12, 18, 148, 157),
    'place-bank': (10, 22, 150, 157),
    'place-gym': (6, 45, 154, 157),
    'place-pool': (8, 38.5, 152, 149),
    'place-shrine': (10, 40, 145, 157),
    'place-flower-shop': (4, 18, 156, 157),
    # Batch 11 (2026-11-15), measured with scripts/fit-measure.py
    'body-hair': (3.5, 3.5, 156.5, 156.5),
    'body-face': (3.5, 3.5, 156.5, 156.5),
    'body-eye': (3.5, 3.5, 156.5, 156.5),
    'body-ear': (3.5, 3.5, 156.5, 156.5),
    'body-nose': (3.5, 3.5, 156.5, 156.5),
    'body-mouth': (3.5, 3.5, 156.5, 156.5),
    'body-teeth': (3.5, 3.5, 156.5, 156.5),
    'body-hand': (3.5, 3.5, 156.5, 156.5),
    'body-arm': (3.5, 3.5, 156.5, 156.5),
    'body-leg': (3.5, 3.5, 156.5, 156.5),
    'play-dancing': (24.5, 26, 145.5, 159),
    'play-shopping': (20.5, 34, 139.5, 160),
    'play-piano': (15, 4.5, 145, 159),
    'play-video-games': (25, 34, 136, 159),
    'play-movies': (14, 18, 146, 152),
    # Batch 12 (2026-11-15), measured with scripts/fit-measure.py
    'obj-crayons': (26, 24, 134, 155),
    'obj-paper-clip': (24.5, 2.5, 135.5, 153),
    'obj-textbook': (30, 22, 130, 155),
    'obj-calendar': (26, 20, 134, 155),
    'school-field-trip': (8, 52, 152, 159),
    'school-school-trip': (15, 8.5, 146, 159),
    'school-chorus-contest': (15, 12.5, 149.5, 159),
    'school-drama-festival': (6, 0, 154, 159),
    'school-music-festival': (8, 6.5, 152, 159),
    'school-sports-day': (7, 17, 153, 159),
    'school-swimming-meet': (10, 26, 151, 160),
    'school-summer-vacation': (6, 18, 146, 159),
    'school-graduation-ceremony': (6, 3, 159, 159),
    # Batch 13 (2026-11-15), measured with scripts/fit-measure.py
    'adj-new': (19, 31, 141, 155),
    'adj-short': (40, 55, 120, 141),
    'adj-high': (17, 26, 143, 159),
    'adj-big': (15, 14, 158, 155),
    'adj-small': (28, 68, 132, 148),
    'adj-fast': (4, 44, 135.5, 149),
    'adj-slow': (13, 36, 147, 145),
    'pos-straight': (52, 0, 108, 160),
    'pos-right': (52, 46, 160, 160),
    'pos-left': (0, 46, 108, 160),
    'pos-go-straight': (52, 0, 108, 160),
    'pos-turn-right': (47, 46, 160, 160),
    'pos-turn-left': (0, 46, 112, 160),
    'pos-stop': (37.5, 15.5, 122.5, 157),
    'pos-up': (20, 24, 160, 159),
    'pos-down': (0, 36, 150, 159),
    'pos-block': (4, 4, 156, 156),
    'pos-corner': (0, 0, 160, 160),
    # Batch 14 (2026-11-15), measured with scripts/fit-measure.py
    'obj-rice-ball': (31.5, 30, 128.5, 149),
    'obj-curry-and-rice': (10, 22.5, 154.5, 145),
    'obj-bread': (24.5, 43, 135.5, 149),
    'obj-omelet': (10, 66, 150, 145),
    'obj-pie': (18, 44.5, 142, 147),
    'obj-ramen': (18, 10.5, 156, 155),
    'obj-sushi': (14, 77, 146, 145),
    'obj-tempura': (14, 65, 146, 145),
    'adj-active': (2.5, 34, 143, 159),
    'adj-friendly': (18.5, 34.5, 145.5, 159),
    'adj-funny': (34, 22, 154, 159),
    'adj-strong': (16, 18, 144, 159),
    # Batch 15 (2026-11-15), measured with scripts/fit-measure.py
    'obj-crayon': (20.5, 52, 139.5, 141),
    'obj-recorder': (31, 17.5, 132, 155),
    'obj-piano': (14, 30, 146, 155),
    'obj-guitar': (33, 8.5, 120.5, 157),
    'obj-violin': (22, 9, 140, 157),
    'obj-drum': (26.5, 16, 133.5, 155),
    'obj-cake': (24.5, 46, 135.5, 147),
    'obj-pudding': (26, 25, 134, 149),
    'obj-shaved-ice': (8.5, 18, 130, 153),
    'obj-popcorn': (34, 29, 127, 155),
    'talk-hello': (5, 16, 154, 159),
    'talk-hi': (12, 18, 126, 159),
    'talk-good-morning': (0, 31.5, 160, 159),
    'talk-good-night': (23, 18, 146, 159),
    'obj-circle': (27, 29, 133, 149),
    'obj-triangle': (19, 22, 141, 145),
    'obj-square': (28.5, 30, 131.5, 147),
    'obj-star': (23, 24, 137, 149),
    'obj-heart': (26, 55, 134, 149),
    'obj-diamond': (28, 16, 132, 153),
    'obj-cross': (20, 26, 140, 149),
    'play-dodgeball': (29, 25, 139, 159),
    'play-cards': (18, 38, 142, 151),
    'play-rock-paper-scissors': (14, 56, 146, 145),
    'play-hide-and-seek': (8, 22, 157, 159),
    'play-board-game': (15, 40, 145, 147),
    'school-japanese': (34, 39.5, 126, 159),
    'school-math': (20.5, 22, 152, 159),
    'school-science': (20.5, 39.5, 142, 159),
    'school-social-studies': (20.5, 39.5, 146, 159),
    'school-english': (34, 16, 142, 159),
    'school-music': (24.5, 22.5, 149, 159),
    'school-art': (8, 36, 148, 159),
    'school-pe': (37, 36, 144, 159),
    'school-calligraphy': (14, 40.5, 146, 159),
    'school-home-economics': (34, 18.5, 126, 159),
    'school-lunch': (18.5, 8, 141.5, 159),
    'school-arts-and-crafts': (25.5, 39.5, 146.5, 159),
    # Batch 16: talk tools, people, town, school places, events, sports, saving nature, world, food, clothes, bugs
    'bug-ant': (24.5, 32.5, 135.5, 155),
    'bug-beetle': (24.5, 13.5, 135.5, 155),
    'bug-butterfly': (16, 23, 144, 155),
    'bug-grasshopper': (18, 25, 149, 155),
    'bug-mantis': (30, 36, 130, 155),
    'bug-spider': (26.5, 9, 133.5, 155),
    'bug-stag-beetle': (24.5, 11, 135.5, 155),
    'eco-eco-friendly-bags': (26.5, 35, 133.5, 155),
    'eco-forest-loss': (15, 42, 145, 157),
    'eco-global-warming': (21, 18, 139, 157),
    'eco-plant-trees': (20.5, 53, 146, 159),
    'eco-plastic': (40, 18, 120, 155),
    'eco-recycle': (30, 30, 130, 155),
    'eco-save-energy': (36, 24, 134, 157),
    'event-birthday': (17, 8, 148, 159),
    'event-cherry-blossom-viewing': (0, 2, 150, 159),
    'event-childrens-day': (27.5, 5.5, 140, 159),
    'event-christmas': (25, 8, 138, 157),
    'event-dolls-festival': (10, 40, 150, 157),
    'event-fireworks-festival': (15.5, 12.5, 143.5, 159),
    'event-halloween': (26, 18, 140, 155),
    'event-new-years-day': (14, 41, 160, 159),
    'event-star-festival': (22, 13, 144, 159),
    'food-bacon': (13, 73, 160, 155),
    'food-bean': (30, 67, 130, 155),
    'food-beef': (30, 52, 150, 155),
    'food-broccoli': (30, 28, 130, 155),
    'food-cabbage': (30, 42, 130, 155),
    'food-carrot': (30, 20, 130, 155),
    'food-cheese': (24, 74, 136, 155),
    'food-chicken': (30, 37, 146, 155),
    'food-corn': (30, 34, 130, 155),
    'food-cucumber': (18, 72.5, 142, 155),
    'food-egg': (30, 42, 130, 155),
    'food-eggplant': (30, 36, 130, 155),
    'food-green-pepper': (30, 32, 130, 155),
    'food-ham': (30, 46, 130, 155),
    'food-kiwi-fruit': (24, 52, 136, 155),
    'food-meat': (22, 57.5, 138, 155),
    'food-mushroom': (24, 47, 136, 155),
    'food-nut': (30, 55, 130, 155),
    'food-octopus': (30, 28, 130, 155),
    'food-onion': (30, 30, 130, 155),
    'food-orange': (30, 39, 130, 155),
    'food-pork': (26, 46, 148, 155),
    'food-potato': (22, 57, 138, 155),
    'food-spinach': (22, 44, 138, 155),
    'food-tomato': (30, 50, 130, 155),
    'obj-now': (26, 26, 134, 155),
    'people-baby': (40, 26.5, 120, 159),
    'people-boy': (50, 51, 114, 157),
    'people-child': (48, 51, 114, 157),
    'people-children': (22, 58.5, 140, 157),
    'people-classmates': (9.5, 60.5, 150.5, 157.5),
    'people-girl': (49.5, 51, 114, 157),
    'people-he': (15.5, 42, 134, 157),
    'people-i': (50, 44, 119.5, 157),
    'people-man': (46, 41.5, 114, 159),
    'people-she': (15.5, 51, 134.5, 157),
    'people-we': (11, 57.5, 149, 157),
    'people-woman': (46, 41.5, 114, 159),
    'people-you': (50, 51, 146, 157),
    'place-amusement-park': (7, 19, 158.5, 157),
    'place-aquarium': (10, 45, 150, 157),
    'place-bus-stop': (20, 14, 152, 157),
    'place-castle': (18.5, 10, 141.5, 157),
    'place-church': (22.5, 0, 137.5, 157),
    'place-elementary-school': (8, 34, 152, 157),
    'place-house': (18, 24, 142, 157),
    'place-junior-high-school': (6, 12, 154, 157),
    'place-museum': (10, 22, 150, 157),
    'place-stadium': (6, 22, 154, 157),
    'place-zoo': (10, 16, 150, 157),
    'school-classroom': (13, 18, 147, 159),
    'school-computer-room': (13, 20, 147, 159),
    'school-entrance': (10, 14, 150, 157),
    'school-gym': (2.5, 29.5, 157.5, 159),
    'school-music-room': (10, 0, 150, 157),
    'school-principals-office': (10, 3, 150, 157),
    'school-restroom': (10, 3, 150, 157),
    'school-swimming-pool': (6, 30, 154, 149),
    'school-teachers-office': (10, 3, 150, 157),
    'sport-badminton': (32, 8, 144.5, 159),
    'sport-baseball': (32, 26.5, 145, 159),
    'sport-basketball': (32, 7, 128, 159),
    'sport-cricket': (32, 53, 140, 159),
    'sport-gymnastics': (32, 18, 140, 159),
    'sport-judo': (32, 53, 128, 159),
    'sport-kendo': (32, 13.5, 132.5, 159),
    'sport-rugby': (32, 53, 128, 159),
    'sport-skateboarding': (32, 39, 128, 159),
    'sport-skiing': (0, 41, 160, 160),
    'sport-soccer': (32, 53, 140, 159),
    'sport-swimming': (10, 63.5, 150, 160),
    'sport-table-tennis': (32, 53, 141, 159),
    'sport-tennis': (32, 15, 149, 159),
    'sport-track-and-field': (6.5, 41, 156, 159),
    'sport-volleyball': (32, 0, 128, 159),
    'talk-good-job': (34, 6, 130, 159),
    'talk-good-luck': (34, 6, 140, 159),
    'talk-how-about-you': (27, 6, 135, 159),
    'talk-how-are-you': (34, 6, 128, 159),
    'talk-i-dont-know': (30.5, 6, 131.5, 159),
    'talk-im-good': (34, 6, 126, 159),
    'talk-im-sorry': (34, 6, 126, 159),
    'talk-let-me-see': (34, 6, 126, 159),
    'talk-my-turn': (30.5, 6, 131.5, 159),
    'talk-nice-talking': (34, 6, 128, 159),
    'talk-no-thank-you': (27, 6, 135, 159),
    'talk-oh-i-see': (34, 6, 140, 159),
    'talk-really-wow': (34, 6, 128, 159),
    'talk-thank-you': (34, 6, 126, 159),
    'talk-thats-nice': (34, 6, 138, 159),
    'talk-thats-right': (30.5, 6, 145, 159),
    'talk-you-too': (34, 6, 126, 159),
    'talk-your-turn': (24, 6, 138, 159),
    'wear-gloves': (30, 37, 130, 155),
    'wear-hat': (10, 46, 150, 155),
    'wear-jeans': (30, 26, 130, 155),
    'wear-pants': (30, 26, 130, 155),
    'wear-shirt': (22, 30, 138, 155),
    'wear-shoes': (14, 60, 144, 155),
    'wear-socks': (15, 30, 130, 155),
    'wear-sweater': (22, 30, 138, 155),
    'wear-sweatshirt': (22, 30, 138, 155),
    'wear-t-shirt': (22, 30, 138, 155),
    'world-america': (29, 9, 132, 157),
    'world-australia': (29, 9, 132, 157),
    'world-eiffel-tower': (36, 14, 124, 157),
    'world-france': (29, 9, 132, 157),
    'world-golden-gate-bridge': (0, 30, 160, 150),
    'world-japan': (29, 9, 132, 157),
    'world-mt-fuji': (6, 14, 154, 157),
    'world-statue-of-liberty': (40, 8, 120, 157),
    'world-taj-mahal': (9, 36, 151, 157),
    'world-the-uk': (29, 9, 139, 157),
    # Batch 16 E: past-tense JHS verbs
    'act-write': (20.5, 53, 150, 159),
    'act-win': (30, 8, 130, 159),
    'act-stand': (40, 38, 140, 159),
    'act-send': (20.5, 29, 147, 159),
    'act-sell': (14, 20, 150, 159),
    'act-spend': (20.5, 24, 146, 159),
    'act-meet': (15, 41, 148, 159),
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
    if name in FEEL_SET: name = 'feel-fine'  # Batch 6: the whole feelings set shares fine's frame (same child, same size)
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
