# "Two Tsunagis" clay comic: one Blender scene per panel (miniature stop-motion set).
# Run: blender -b -P comic.py -- <panel p1..p6> <outdir> [samples]
# Tsunagi is the approved v11 model (exec'd unchanged up to its own lights/camera), posed per panel with a pose library.
# Its medallion is NOT rendered: a plain disc is rendered and its projected centre/size are written to <panel>.json, so
# the reader can lay the exact original badge pixels (badge.png, cut from hero.webp) over it.
import bpy, sys, os, math, json, random
from mathutils import Vector, Matrix, Euler

argv = sys.argv[sys.argv.index('--') + 1:]
PANEL, OUT = argv[0], argv[1]
SAMPLES = int(argv[2]) if len(argv) > 2 else 48
PCT = int(argv[3]) if len(argv) > 3 else 100
HERE = os.path.dirname(os.path.abspath(__file__))
V11 = os.path.join(HERE, 'tsunagi-v11.py')

# ---------------- Tsunagi v11 (geometry, rig, materials) ----------------
src = open(V11, encoding='utf8').read()
src = src[:src.index('# ---------- lights')]
sys.argv = ['blender', '--', 'hero', OUT]
G = {'__name__': 'v11'}
exec(compile(src, V11, 'exec'), G)
D = math.radians
clay, ball, sausage, taper, activate, smooth, link = G['clay'], G['ball'], G['sausage'], G['taper'], G['activate'], G['smooth'], G['link']
rig, sc, disc = G['rig'], G['sc'], G['disc']
random.seed(7)

# keep the arm bones from pulling the body's sides: arm weights only past the body's edge (ramped over 0.3 units)
body = G['body']; vg = {g.name: g for g in body.vertex_groups}
ARM = [n for n in vg if n.split('.')[0] in ('upper', 'fore', 'hand')]
spine = vg.get('spine') or body.vertex_groups.new(name='spine')
OUTL = G['OUTLINE']
def edge(z, right):  # the body outline's x at height z (world units), on the right or left side
    py = 560 - z * 100; xs = []
    for (ax, ay), (bx, by) in zip(OUTL, OUTL[1:] + OUTL[:1]):
        if (ay - py) * (by - py) <= 0 and ay != by: xs.append(ax + (py - ay) * (bx - ax) / (by - ay))
    xs = [x_ for x_ in xs if (x_ > 286) == right] or [286]
    return ((max(xs) if right else min(xs)) - 286) / 100
for v in body.data.vertices:
    x, z = v.co.x, v.co.z
    e = abs(edge(z, x > 0))
    f = min(1.0, max(0.0, (abs(x) - e + 0.02) / 0.22)) if z > 1.7 else 0.0
    if f >= 1.0: continue
    moved = 0.0
    for ge in list(v.groups):
        n = body.vertex_groups[ge.group].name
        if n in ARM:
            moved += ge.weight * (1 - f)
            if f <= 0: vg[n].remove([v.index])
            else: vg[n].add([v.index], ge.weight * f, 'REPLACE')
    if moved > 0: spine.add([v.index], moved, 'ADD')

def upd(): bpy.context.view_layer.update()

# ---------------- Tsunagi pose library ----------------
# Each pose: bone turns (bone, world axis, degrees) applied in order on the rest pose (rig at the origin, facing -Y),
# and a body offset (hop); the brows are never changed. Y-axis turns move limbs in the picture
# plane: + is clockwise as seen by the viewer. R = Tsunagi's right arm (viewer's left, the peace-sign hand).
TSU_POSES = {
    'excited_point': dict(hand='open', turns=[('spine', 'Y', 4), ('head', 'Y', 5),
                                 ('upper.R', 'Y', 18), ('fore.R', 'Y', 10),          # right arm flung high
                                 ('upper.L', 'Y', 48), ('fore.L', 'Y', 6)],          # left arm points out sideways at the camera
                          hop=0.35),
    'pose_v': dict(hand='v', turns=[('spine', 'Y', -4), ('head', 'Y', -9),
                          ('upper.L', 'Y', 22), ('fore.L', 'Y', 25)],                # V up, other hand relaxed, head tilted
                   hop=0.0),
    'surprised': dict(hand='open', turns=[('spine', 'X', -5), ('head', 'X', -6),
                             ('upper.R', 'Y', -22), ('fore.R', 'Y', 50),            # both hands come up beside the face
                             ('upper.L', 'Y', 22), ('fore.L', 'Y', -50)],
                      hop=0.12),
    'curious': dict(hand='open', turns=[('spine', 'Y', 6), ('head', 'Y', 12), ('spine', 'X', 7),
                           ('upper.R', 'Y', -62), ('fore.R', 'Y', -12),             # right arm down by the side
                           ('upper.L', 'Y', 34), ('fore.L', 'Y', -100)],            # left hand up toward the chin
                    hop=0.0),
    'shrug': dict(hand='open', turns=[('head', 'Y', -13), ('spine', 'Y', -3),
                         ('upper.R', 'Y', -72), ('fore.R', 'Y', 48),               # elbows low, hands out, palms up: "huh?"
                         ('upper.L', 'Y', 72), ('fore.L', 'Y', -48)],
                  hop=0.0),
    'banzai': dict(hand='open', turns=[('spine', 'Y', 0), ('head', 'X', -5),
                          ('upper.R', 'Y', 24), ('fore.R', 'Y', -14),              # a jumping "Y" cheer, hands flared open
                          ('upper.L', 'Y', -24), ('fore.L', 'Y', 14)],
                   hop=0.55),
}

def turn(b, axis, deg):
    pb = rig.pose.bones[b]; upd()
    M = pb.matrix.copy(); h = M.translation.copy()
    pb.matrix = Matrix.Translation(h) @ Matrix.Rotation(D(deg), 4, axis) @ Matrix.Translation(-h) @ M
    upd()

def open_right_hand():
    # an open right hand: the approved five-finger waving hand, mirrored onto the right palm; the V digits are hidden
    for o in bpy.data.objects:
        if o.name.startswith('digit'): o.hide_render = True
    LIM = G['LIMBS']; wrR = LIM['R'][3]; wrL = LIM['L'][3]; fsL = LIM['L'][4]
    mir = lambda v: Vector((-v.x, v.y, v.z)) + (wrR - Vector((-wrL.x, wrL.y, wrL.z)))
    for i, (a, b) in enumerate(fsL):
        a2, b2 = mir(a), mir(b); thumb = i == len(fsL) - 1
        G['rigid'](sausage('finger_open', [a2.lerp(wrR, 0.55), a2.lerp(b2, 0.4), b2], 0.17 if thumb else 0.15, G['BLUE']), 'hand.R')
def pose_tsunagi(name, loc, face_deg=0.0, scale=1.0):
    p = TSU_POSES[name]
    if p.get('hand') == 'open': open_right_hand()
    # The brows are left exactly as the approved v11 model builds them (riding the head bone); expression comes from
    # the pose, head tilt and eyes. (Per-pose brow nudges were removed: they pivoted around the brow objects' origin,
    # which is at Tsunagi's feet, and swung the brows across the face.)
    activate(rig); bpy.ops.object.mode_set(mode='POSE')
    for pb in rig.pose.bones: pb.rotation_mode = 'QUATERNION'
    for b, ax, deg in p['turns']: turn(b, ax, deg)
    bpy.ops.object.mode_set(mode='OBJECT')
    rig.location = Vector(loc) + Vector((0, 0, p['hop'] * scale)); rig.rotation_euler = (0, 0, D(face_deg)); rig.scale = (scale,) * 3
    upd()

# ---------------- materials ----------------
def M(name, rgb, rough=0.62, bump=0.8, spec=0.35): return clay(name, rgb, rough=rough, bump=bump, sss=0.0, spec=spec)
GRASS = M('grass', (0.13, 0.33, 0.05), bump=1.4); PATH = M('path', (0.42, 0.28, 0.14), bump=1.2)
WATER = M('paddy water', (0.20, 0.40, 0.42), rough=0.12, bump=0.2, spec=0.6); RICE = M('rice', (0.22, 0.52, 0.06))
RED = M('torii red', (0.72, 0.06, 0.02)); INK = M('torii black', (0.03, 0.025, 0.02)); WOOD = M('wood', (0.32, 0.16, 0.06), bump=1.3)
STONE = M('stone', (0.42, 0.40, 0.36), bump=1.6); MOSS = M('moss', (0.14, 0.34, 0.05), bump=1.6); BRASS = M('brass', (0.8, 0.55, 0.15), rough=0.3, spec=0.8)
VIOLET = M('nantai violet', (0.33, 0.20, 0.58)); VIOLET2 = M('nyotai violet', (0.24, 0.13, 0.46)); FOREST = M('forest', (0.07, 0.2, 0.07), bump=1.4)
LEAFG = M('foliage', (0.10, 0.36, 0.06), bump=1.4); CLOUD = M('cloud', (0.93, 0.93, 0.96), bump=0.6)
PON = M('pon brown', (0.30, 0.15, 0.06)); PONDK = M('pon dark', (0.05, 0.035, 0.03)); CREAM = M('cream', (0.82, 0.66, 0.44))
ORANGE = M('disguise orange', (0.95, 0.30, 0.03), bump=1.5); PLEAF = M('leaf', (0.20, 0.55, 0.07)); STEM = M('stem', (0.25, 0.3, 0.05))
EYEW = M('eye white', (0.95, 0.95, 0.93), rough=0.2, bump=0.1, spec=0.6); EYEK = M('pupil', (0.01, 0.01, 0.012), rough=0.08, bump=0, spec=0.9)
KYU = M('kyu green', (0.10, 0.36, 0.12)); KYUB = M('kyu belly', (0.50, 0.66, 0.26)); BEAK = M('beak', (0.95, 0.55, 0.06))
SHELL = M('shell', (0.28, 0.15, 0.05), bump=1.5); PLATE = M('plate', (0.88, 0.84, 0.68)); CUKE = M('cucumber', (0.04, 0.22, 0.04), bump=2.0)
CUKEIN = M('cucumber inside', (0.70, 0.82, 0.45)); SWEAT = M('sweat', (0.55, 0.8, 1.0), rough=0.05, bump=0, spec=0.9)
LILAC = M('murasaki lilac', (0.55, 0.40, 0.85)); IRIS = M('murasaki iris', (0.42, 0.10, 0.55), rough=0.15, spec=0.8)
SMOKE = M('smoke', (0.97, 0.96, 0.94), bump=0.5); CAMBODY = M('camera body', (0.42, 0.22, 0.08)); LENS = M('lens', (0.02, 0.02, 0.03), rough=0.05, spec=1.0)

# ---------------- clay helpers ----------------
def lump(o, strength=0.06, size=0.6):
    t = bpy.data.textures.new('lump', 'CLOUDS'); t.noise_scale = size
    m = o.modifiers.new('lump', 'DISPLACE'); m.texture = t; m.strength = strength; m.mid_level = 0.5
    return o
def group(name):
    e = bpy.data.objects.new(name, None); sc.collection.objects.link(e); return e
def add(par, o): o.parent = par; return o
def B(par, c, r, mat, s=(1, 1, 1), name='b', seg=24):
    o = ball(name, Vector(c), r, mat, *s); return add(par, o)
def S_(par, pts, r, mat, name='s'): return add(par, sausage(name, [Vector(p) for p in pts], r, mat))
def T_(par, pts, radii, mat, name='t'): return add(par, taper(name, [Vector(p) for p in pts], radii, mat))
def cyl(par, a, b, r, mat, name='c', verts=20):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, location=(a + b) / 2, vertices=verts)
    o = bpy.context.object; o.name = name; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); smooth(link(o, mat)); return add(par, o)
def box(par, c, size, mat, name='box', bevel=0.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.name = name; o.scale = size
    bv = o.modifiers.new('bevel', 'BEVEL'); bv.width = bevel; bv.segments = 3; smooth(link(o, mat)); return add(par, o)
def place(g, loc=(0, 0, 0), rz=0.0, s=1.0, lean=0.0): g.location = loc; g.rotation_euler = (0, D(lean), D(rz)); g.scale = (s, s, s); return g

# ---------------- world props ----------------
def ground():
    bpy.ops.mesh.primitive_plane_add(size=400, location=(0, 0, 0)); g = bpy.context.object
    g.modifiers.new('sub', 'SUBSURF').levels = 4; g.modifiers['sub'].subdivision_type = 'SIMPLE'
    lump(g, 0.35, 6.0); link(g, GRASS); smooth(g); return g
def peaks(y=95, s=1.0):
    g = group('peaks')
    B(g, (0, 0, -3), 34, FOREST, (1.6, 0.5, 0.42), 'forest'); lump(g.children[-1], 1.2, 5)
    for (x_, h, r, m_, nm) in ((-13, 24, 19, VIOLET, 'nantai'), (11, 29, 17, VIOLET2, 'nyotai')):  # west lower and rounder, east higher
        bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=r, radius2=2.5, depth=h, location=(x_, 4, h / 2 - 1))
        c = bpy.context.object; c.name = nm; c.scale = (1.15, 0.6, 1.0); sub = c.modifiers.new('sub', 'SUBSURF'); sub.levels = 3
        smooth(link(c, m_)); add(g, lump(c, 0.9, 5))
    return place(g, (0, y, 0), 0, s)
def paddies(cx, cy, nx=3, ny=2):
    g = group('paddies')
    for i in range(nx):
        for j in range(ny):
            x, y = (i - (nx - 1) / 2) * 7.5, j * 6.5
            box(g, (x, y, 0.05), (6.6, 5.6, 0.18), WATER, 'water', 0.05)
            box(g, (x, y, 0.12), (7.2, 6.2, 0.1), PATH, 'bank', 0.05)
            for k in range(6):
                for m_ in range(5):
                    B(g, (x - 2.6 + k * 1.05, y - 2.2 + m_ * 1.1, 0.35), 0.16, RICE, (0.6, 0.6, 1.8), 'rice')
    return place(g, (cx, cy, 0))
def torii(x, y, rz=0, s=1.0):
    g = group('torii')
    for sx in (-2.6, 2.6):
        cyl(g, (sx, 0, 0), (sx * 0.96, 0, 8.4), 0.42, RED, 'pillar'); cyl(g, (sx, 0, 0), (sx, 0, 0.7), 0.52, INK, 'foot')
    box(g, (0, 0, 7.0), (6.4, 0.45, 0.42), RED, 'nuki')
    box(g, (0, 0, 8.5), (7.8, 0.7, 0.55), RED, 'shimaki')
    k = box(g, (0, 0, 9.05), (9.2, 0.85, 0.45), INK, 'kasagi')
    sd = k.modifiers.new('bend', 'SIMPLE_DEFORM'); sd.deform_method = 'BEND'; sd.deform_axis = 'Y'; sd.angle = D(-14)
    box(g, (0, 0, 7.75), (0.5, 0.42, 1.0), RED, 'gakuzuka')
    return place(g, (x, y, 0), rz, s)
def tree(x, y, s=1.0, seed=0):
    g = group('tree'); random.seed(seed)
    cyl(g, (0, 0, 0), (0.2, 0, 4.2), 0.42, WOOD, 'trunk')
    for (cx, cz, r) in ((0, 5.4, 2.4), (-1.4, 4.6, 1.7), (1.5, 4.8, 1.8), (0.3, 6.6, 1.6)):
        lump(B(g, (cx, random.uniform(-0.4, 0.4), cz), r, LEAFG, (1, 0.9, 0.9), 'leafball'), 0.25, 1.2)
    return place(g, (x, y, 0), random.uniform(0, 360), s)
def house(x, y, rz=0, s=1.0):
    g = group('house')
    lump(B(g, (0, 0, 3.0), 5.0, STONE, (1.15, 0.95, 0.85), 'boulder'), 0.35, 1.6)
    lump(B(g, (0, 0.2, 6.2), 4.2, MOSS, (1.15, 0.95, 0.42), 'moss'), 0.3, 1.0)
    d = cyl(g, (0.6, -4.15, 1.6), (0.6, -4.55, 1.6), 1.45, WOOD, 'door', 32)
    for dx in (-0.7, 0, 0.7): box(g, (0.6 + dx, -4.6, 1.6), (0.07, 0.06, 2.6), CAMBODY, 'plank', 0.02)
    B(g, (1.6, -4.7, 1.55), 0.16, BRASS, name='knob')
    bpy.ops.mesh.primitive_torus_add(major_radius=1.55, minor_radius=0.18, location=(0.6, -4.45, 1.6), rotation=(D(90), 0, 0))
    add(g, smooth(link(bpy.context.object, WOOD)))
    cyl(g, (-2.6, -3.7, 3.6), (-2.6, -4.1, 3.6), 0.7, M('window', (0.95, 0.8, 0.45), rough=0.3), 'window', 24)
    return place(g, (x, y, 0), rz, s)
def tripod(x, y, rz=0, s=1.0, look=None):
    g = group('tripod'); top = Vector((0, 0, 4.0))
    for a in (90, 210, 330):
        f = Vector((math.cos(D(a)) * 1.5, math.sin(D(a)) * 1.5, 0)); cyl(g, f, top, 0.09, WOOD, 'leg', 10)
    box(g, (0, 0, 4.55), (1.6, 1.1, 1.1), CAMBODY, 'body', 0.15)
    cyl(g, (0, -0.55, 4.55), (0, -1.15, 4.55), 0.38, LENS, 'lens', 24); cyl(g, (0, -0.5, 4.55), (0, -0.62, 4.55), 0.46, BRASS, 'ring', 24)
    box(g, (0.45, 0, 5.2), (0.35, 0.3, 0.22), BRASS, 'button', 0.05); box(g, (-0.4, 0, 5.18), (0.5, 0.45, 0.18), CAMBODY, 'finder', 0.05)
    return place(g, (x, y, 0), rz, s)
def clouds(x, y, z, s=1.0, n=7, seed=3):
    g = group('cloud'); random.seed(seed)
    for i in range(n):
        lump(B(g, ((i - n / 2) * 1.6 + random.uniform(-0.4, 0.4), random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.8)), random.uniform(1.4, 2.2), CLOUD, (1, 0.7, 0.8), 'puff'), 0.25, 0.8)
    return place(g, (x, y, z), 0, s)

# ---------------- Pon (tanuki) ----------------
def pon(disguise=False, ears=False, leaf_on=True, leaf_falling=False, sweat=False, look=(0, 0), mood='grin',
        arms=((-40, 0), (40, 0)), v_hand=None, tail_side=1):
    """arms: (shoulder angle deg from straight down toward the side, elbow bend) for (Pon's right = viewer left, left).
       v_hand: 'L' puts a V-sign on Pon's LEFT hand (viewer's right) = the opposite hand to Tsunagi's."""
    g = group('Pon')
    if disguise:  # a lumpy orange copy of Tsunagi's A shape, with Pon's own tanuki face showing through
        cu = bpy.data.curves.new('suit', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
        OUT_ = [(-1.9, 0), (-1.55, 1.6), (-1.15, 3.2), (-0.85, 4.25), (-0.55, 4.65), (-0.2, 4.25), (0.2, 4.15), (0.55, 4.75), (0.9, 4.3),
                (1.2, 3.2), (1.6, 1.6), (1.95, 0), (0.55, 0), (0.3, 0.45), (-0.3, 0.45), (-0.55, 0)]
        spl = cu.splines.new('BEZIER'); spl.bezier_points.add(len(OUT_) - 1); spl.use_cyclic_u = True
        for bp, (px, pz) in zip(spl.bezier_points, OUT_): bp.co = (px, pz, 0); bp.handle_left_type = bp.handle_right_type = 'AUTO'
        cu.extrude = 0.55; cu.bevel_depth = 0.32; cu.bevel_resolution = 4
        o = bpy.data.objects.new('suit', cu); sc.collection.objects.link(o); o.rotation_euler = (D(90), 0, 0)
        activate(o); bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(rotation=True)
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = 0.05; s_ = o.modifiers.new('s', 'SMOOTH'); s_.iterations = 6
        bpy.ops.object.modifier_apply(modifier='r'); bpy.ops.object.modifier_apply(modifier='s')
        lump(o, 0.12, 0.7); smooth(link(o, ORANGE)); add(g, o)
        F, EYZ, NZ = -0.95, 3.15, 2.75
        B(g, (0, F + 0.05, 2.9), 0.9, CREAM, (1.05, 0.15, 0.82), 'muzzle-patch')
        for sx in (-1, 1): B(g, (sx * 0.43, F - 0.1, EYZ), 0.38, PONDK, (1.15, 0.35, 0.85), 'mask')
        # the "badge": a big leaf stuck on the chest
        lf = B(g, (0.05, F - 0.08, 1.75), 0.55, PLEAF, (0.55, 0.18, 1.0), 'leafbadge'); lf.rotation_euler = (0, D(25), 0)
        S_(g, [(0.05 + 0.2, F - 0.12, 1.25), (0.05 + 0.32, F - 0.14, 1.0)], 0.05, STEM)
        sh_z, sh_x = 2.4, 1.25
    else:
        lump(B(g, (0, 0, 1.55), 1.35, PON, (1.0, 0.85, 1.1), 'body'), 0.05, 0.6)
        B(g, (0, -0.72, 1.45), 0.95, CREAM, (0.85, 0.45, 1.0), 'belly')
        lump(B(g, (0, -0.05, 3.2), 1.12, PON, (1.12, 0.95, 0.95), 'head'), 0.04, 0.6)
        F, EYZ, NZ = -1.0, 3.35, 3.05
        B(g, (0, -0.92, 3.0), 0.55, CREAM, (1.1, 0.65, 0.8), 'muzzle')
        for sx in (-1, 1): B(g, (sx * 0.45, -0.9, EYZ), 0.38, PONDK, (1.1, 0.42, 0.85), 'mask')
        ears = True
        sh_z, sh_x = 2.2, 1.1
    # face: big shiny eyes (pupils can look around), nose, mouth
    for sx in (-1, 1):
        B(g, (sx * 0.43, F - 0.2, EYZ + 0.03), 0.22, EYEW, (1, 0.5, 1.1), 'eyewhite')
        B(g, (sx * 0.43 + look[0] * 0.08, F - 0.3, EYZ + 0.03 + look[1] * 0.07), 0.13, EYEK, (1, 0.5, 1.1), 'pupil')
        B(g, (sx * 0.43 + look[0] * 0.08 + 0.05, F - 0.38, EYZ + 0.1 + look[1] * 0.07), 0.04, EYEW, name='glint')
    B(g, (0, F - 0.42, NZ + 0.12), 0.17, PONDK, (1.2, 0.9, 0.9), 'nose')
    if mood == 'grin':
        S_(g, [(-0.28, F - 0.28, NZ - 0.12), (0, F - 0.36, NZ - 0.26), (0.28, F - 0.28, NZ - 0.12)], 0.045, PONDK)
    elif mood == 'wobble':
        S_(g, [(-0.3, F - 0.28, NZ - 0.2), (-0.12, F - 0.33, NZ - 0.12), (0.06, F - 0.33, NZ - 0.22), (0.26, F - 0.28, NZ - 0.13)], 0.04, PONDK)
    elif mood == 'oh':
        B(g, (0, F - 0.3, NZ - 0.2), 0.12, PONDK, (1, 0.5, 1.3), 'mouth-oh')
    top = 4.55 if disguise else 4.2
    if disguise:
        for sx, h in ((-0.6, 0.0), (0.6, 0.1)):  # two orange cone "peaks", copying Tsunagi's twin peaks
            bpy.ops.mesh.primitive_cone_add(radius1=0.45, radius2=0.08, depth=1.0, location=(sx, 0, 4.5 + h)); c = bpy.context.object
            smooth(link(c, ORANGE)); add(g, lump(c, 0.04, 0.3)); c.rotation_euler = (0, D(-12 * sx), 0)
    if ears:
        ez = 4.85 if disguise else 4.05
        for sx in (-1, 1):
            B(g, (sx * 0.85, 0, ez), 0.34, PONDK, (1, 0.55, 1.1), 'ear'); B(g, (sx * 0.85, -0.16, ez - 0.03), 0.18, CREAM, (1, 0.4, 1.0), 'earin')
    if leaf_on or leaf_falling:
        lz = top + (1.3 if leaf_falling else 0.35); lx = 0.6 if leaf_falling else 0.05
        lf = B(g, (lx, 0, lz), 0.5, PLEAF, (0.5, 0.15, 1.0), 'leaf'); lf.rotation_euler = (D(10), D(35 if leaf_falling else -20), 0)
        S_(g, [(lx - 0.15, 0, lz - 0.45), (lx - 0.25, 0, lz - 0.7)], 0.045, STEM)
    if sweat:
        for (sx, sz) in ((1.15, top - 0.4), (1.35, top - 1.0)):
            B(g, (sx, F + 0.2, sz), 0.13, SWEAT, (0.8, 0.8, 1.2), 'drop')
    # arms and hands (Pon's right = viewer's left)
    armcol = ORANGE if disguise else PON
    for side, (ang, bend) in zip((-1, 1), arms):
        sh = Vector((side * sh_x, -0.1, sh_z)); a = D(ang)
        el = sh + Vector((side * math.sin(a), 0, -math.cos(a))) * 0.9
        a2 = a + D(bend) * side
        wr = el + Vector((side * math.sin(a2), -0.15, -math.cos(a2))) * 0.8
        S_(g, [sh, el, wr], 0.26 if disguise else 0.22, armcol, 'arm')
        hand = B(g, tuple(wr), 0.3, PONDK if not disguise else ORANGE, name='hand')
        if v_hand == ('L' if side == 1 else 'R'):
            d = (wr - el).normalized()
            for k in (-1, 1):
                tip = wr + d * 0.75 + Vector((k * 0.22, 0, 0))
                S_(g, [wr + d * 0.1, tip], 0.11, ORANGE if disguise else PONDK, 'vfinger')
    for sx in (-1, 1): B(g, (sx * 0.65, -0.25, 0.3), 0.42, PONDK, (1.1, 1.2, 0.65), 'foot')
    # striped tail sticking out behind
    base = Vector((tail_side * 0.9, 0.9, 0.9))
    for k in range(7):
        t = k / 6; p_ = base + Vector((tail_side * (0.5 + t * 1.6), 0.4 + t * 0.4, 0.2 + math.sin(t * 2.6) * 0.9))
        B(g, tuple(p_), 0.42 - 0.12 * t + (0.04 if k % 2 else 0), PONDK if k % 2 else PON, (1, 1, 1), 'tail')
    return g

# ---------------- Kyu (kappa) ----------------
def kyu(cuke='hold', look=(0, 0), lids=0.55, tilt=0.0, arm_up=0.0):
    """cuke: 'hold' (at the side), 'mic' (held up like a microphone), 'bite' (bitten, at the mouth)."""
    g = group('Kyu')
    T_(g, [(0, 0, 0.8), (0, 0.02, 2.4), (0, 0, 4.2)], (0.78, 0.62, 0.42), KYU, 'body')       # tall, thin
    B(g, (0, -0.42, 2.5), 0.62, KYUB, (0.85, 0.45, 1.9), 'belly')
    head = B(g, (0, 0, 5.3), 1.12, KYU, (1.05, 0.95, 0.9), 'head')
    lump(B(g, (0, 0.55, 2.8), 1.05, SHELL, (1.0, 0.55, 1.45), 'shell'), 0.08, 0.4)
    for k in range(10):  # fringe of hair around the plate
        a = k / 10 * 2 * math.pi
        bpy.ops.mesh.primitive_cone_add(radius1=0.2, radius2=0.03, depth=0.5, location=(math.cos(a) * 0.72, math.sin(a) * 0.72, 6.05))
        c = bpy.context.object; c.rotation_euler = (math.sin(a) * D(-35), math.cos(a) * D(35), 0); smooth(link(c, KYU)); add(g, c)
    cyl(g, (0, 0, 6.12), (0, 0, 6.22), 0.6, PLATE, 'plate', 32)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.6, minor_radius=0.06, location=(0, 0, 6.22)); add(g, smooth(link(bpy.context.object, PLATE)))
    for sx in (-1, 1):  # deadpan eyes under heavy lids
        B(g, (sx * 0.34, -0.78, 5.45), 0.24, EYEW, (1, 0.5, 1.0), 'eye')
        B(g, (sx * 0.34 + look[0] * 0.07, -0.88, 5.42 + look[1] * 0.05), 0.11, EYEK, (1, 0.5, 1.0), 'pupil')
        lid = B(g, (sx * 0.34, -0.8, 5.45 + 0.24 * (1 - lids)), 0.26, KYU, (1.05, 0.55, 0.62), 'lid')
    B(g, (0, -0.95, 5.08), 0.3, BEAK, (1.2, 0.6, 0.42), 'beak')
    S_(g, [(-0.18, -1.05, 5.0), (0.18, -1.05, 5.0)], 0.025, M('beakline', (0.4, 0.2, 0.02)))
    for sx in (-1, 1): B(g, (sx * 0.45, -0.35, 0.15), 0.38, BEAK, (1.0, 1.4, 0.35), 'foot')
    # arms: Kyu's left (viewer's right) holds the cucumber
    S_(g, [(-0.6, -0.1, 3.8), (-0.95, -0.2, 2.9), (-0.85, -0.3, 2.1)], 0.15, KYU, 'armR'); B(g, (-0.85, -0.32, 2.0), 0.2, KYU, name='handR')
    if cuke == 'hold':
        hand = Vector((0.9, -0.35, 2.2)); S_(g, [(0.6, -0.1, 3.8), (0.98, -0.2, 2.9), hand], 0.15, KYU, 'armL')
        c0, c1 = hand + Vector((0, -0.1, -0.6)), hand + Vector((0.1, -0.1, 0.9))
    elif cuke == 'mic':
        hand = Vector((0.45, -1.35, 4.1)); S_(g, [(0.6, -0.1, 3.8), (0.95, -0.9, 3.4), hand], 0.15, KYU, 'armL')
        c0, c1 = hand + Vector((0.05, 0.0, -0.75)), Vector((0.12, -1.45, 4.95))
    else:  # bite: at the beak
        hand = Vector((0.55, -1.0, 4.4)); S_(g, [(0.75, -0.1, 3.9), (0.95, -0.7, 3.8), hand], 0.15, KYU, 'armL')
        c0, c1 = hand + Vector((0.3, 0.0, -0.5)), Vector((0.12, -1.05, 5.0))
    B(g, tuple(hand), 0.2, KYU, name='handL')
    ck = S_(g, [c0, (c0 + c1) / 2 + Vector((0.05, 0, 0)), c1], 0.24, CUKE, 'cucumber'); lump(ck, 0.03, 0.08)
    if cuke == 'bite': B(g, tuple(c1), 0.19, CUKEIN, (1, 1, 0.4), 'bitten end')
    else: B(g, tuple(c1 + (c1 - c0).normalized() * 0.05), 0.12, M('cuke tip', (0.6, 0.6, 0.1)), name='flower')
    g.rotation_euler = (0, D(tilt), 0)
    return g

# ---------------- Murasaki (the sleepy dragon's eye, peeking from a cloud) ----------------
def murasaki_eye(x, y, z, s=1.0):
    g = group('Murasaki')
    lump(B(g, (0, 0.6, 0), 3.0, LILAC, (1.5, 0.8, 0.9), 'lump'), 0.15, 0.6)
    for sx in (-1, 1):  # little horn nubs and scales
        bpy.ops.mesh.primitive_cone_add(radius1=0.45, radius2=0.1, depth=1.4, location=(sx * 2.3, 0.6, 2.6)); c = bpy.context.object
        c.rotation_euler = (0, D(-20 * sx), 0); smooth(link(c, LILAC)); add(g, c)
    B(g, (0, -1.8, 0.1), 1.25, EYEW, (1.35, 0.5, 1.0), 'eyeball')
    B(g, (0.1, -2.25, -0.15), 0.72, IRIS, (1.0, 0.4, 1.0), 'iris'); B(g, (0.1, -2.5, -0.15), 0.32, EYEK, (0.6, 0.4, 1.2), 'slit')
    B(g, (0.4, -2.65, 0.15), 0.12, EYEW, name='glint')
    lid = B(g, (0, -1.75, 0.55), 1.4, LILAC, (1.4, 0.62, 0.62), 'heavy lid')                      # half-shut: sleepy
    for k in range(9):
        lump(B(g, ((k - 4) * 1.9, -0.6 + (k % 2) * 0.5, -1.6 - (k % 3) * 0.3), 1.6 + (k % 3) * 0.3, CLOUD, (1, 0.7, 0.75), 'cloud'), 0.25, 0.8)
    return place(g, (x, y, z), 0, s)

def smoke_ring(cx, cy, r=2.6, n=16, seed=5):
    g = group('smoke'); random.seed(seed)
    for k in range(n):
        a = k / n * 2 * math.pi + random.uniform(-0.1, 0.1)
        lump(B(g, (math.cos(a) * r * 1.15, math.sin(a) * r * 0.35 + 0.8, 2.4 + math.sin(a) * r * 0.95), random.uniform(0.3, 0.6), SMOKE, (1, 1, 1), 'puff'), 0.12, 0.4)
    for k in range(6):
        lump(B(g, (random.uniform(-3.5, 3.5), random.uniform(-1, 1), random.uniform(0.2, 0.9)), random.uniform(0.6, 1.0), SMOKE, (1.4, 1, 0.7), 'ground puff'), 0.12, 0.4)
    return place(g, (cx, cy, 0))

# ---------------- lights, sky, camera ----------------
def world_and_lights(sun_dir=(-35, 0, -30), warm=1.0):
    w = bpy.data.worlds.new('sky'); w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']
    grad = nt.nodes.new('ShaderNodeTexGradient'); co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    ramp = nt.nodes.new('ShaderNodeValToRGB'); mp.inputs['Rotation'].default_value = (0, D(-90), 0)
    nt.links.new(co.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    ramp.color_ramp.elements[0].color = (0.42, 0.66, 0.95, 1); ramp.color_ramp.elements[1].color = (0.98, 0.88, 0.74, 1)
    bg.inputs['Strength'].default_value = 0.9; sc.world = w
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2 * warm; sun.angle = D(8); sun.color = (1.0, 0.93, 0.82)
    so = bpy.data.objects.new('sun', sun); sc.collection.objects.link(so); so.rotation_euler = Euler([D(a) for a in (55, 0, -35)])
    fill = bpy.data.lights.new('fill', 'AREA'); fill.energy = 2500; fill.size = 30; fill.color = (0.8, 0.88, 1.0)
    fo = bpy.data.objects.new('fill', fill); sc.collection.objects.link(fo); fo.location = (25, -40, 20)
    fo.rotation_euler = (Vector((0, 0, 3)) - fo.location).to_track_quat('-Z', 'Y').to_euler()
def camera(loc, look, lens=40, focus=None, fstop=4.0):
    c = bpy.data.cameras.new('cam'); c.lens = lens; c.sensor_width = 36
    co = bpy.data.objects.new('Cam', c); sc.collection.objects.link(co); sc.camera = co; co.location = loc
    co.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    if focus is not None:
        c.dof.use_dof = True; c.dof.focus_distance = (Vector(focus) - Vector(loc)).length; c.dof.aperture_fstop = fstop
    return co

# ---------------- panels ----------------
TSU = None
def stage():
    global TSU
    ground(); world_and_lights()
    if PANEL == 'p1':   # Photo day: morning by the round house; Tsunagi bounds out, pointing excitedly at the camera on its tripod
        peaks(110, 1.2); house(-11, 6, -15); tree(-19, 18, 1.2, 1); tree(15, 22, 1.0, 2); paddies(6, 26, 3, 2)
        tripod(7.2, -1.0, -30)
        [B(group('path'), (x_, y_, 0.0), 1.1, PATH, (1.3, 1.0, 0.08), 'step') for x_, y_ in ((-7.5, -3), (-5, -3.4), (-2.6, -3.2), (3, -2.6))]
        pose_tsunagi('excited_point', (0.5, -2.0, 0), face_deg=-8)
        camera((2.0, -27, 5.2), (1.2, 0, 4.0), lens=34, focus=(0.5, -2.0, 3), fstop=5.6)
    elif PANEL == 'p2':  # Someone is watching: Pon peeks round the near torii pillar; far off, Tsunagi poses for the camera
        peaks(110, 1.2); tree(-14, 30, 1.3, 4); tree(22, 34, 1.1, 5); paddies(-10, 40, 3, 2)
        torii(-4.0, -6.0, 8, 1.0)
        tripod(8.6, 6.4, 160)
        pose_tsunagi('pose_v', (5.4, 8.2, 0), face_deg=-24)
        p = pon(disguise=False, leaf_on=True, look=(1, 0.2), mood='grin', arms=((-25, 40), (60, 80)))
        place(p, (-5.75, -4.5, 0), -30, 0.95, lean=14)
        camera((-12.5, -21.5, 4.6), (-1.5, 4, 3.6), lens=36, focus=(-5.0, -4.6, 3.4), fstop=3.2)
    elif PANEL == 'p3':  # The disguise: the smoke clears; orange Pon strikes Tsunagi's pose (wrong hand); the real Tsunagi stares
        peaks(110, 1.2); tree(-16, 22, 1.2, 6); house(-20, 30, 10, 0.9)
        p = pon(disguise=True, leaf_on=False, look=(0, 0.3), mood='grin', arms=((-60, 10), (150, 20)), v_hand='L', tail_side=-1)
        place(p, (-1.2, -1.0, 0), 5, 1.0)
        smoke_ring(-1.2, -1.0, 3.4, n=11)
        pose_tsunagi('surprised', (6.6, 3.5, 0), face_deg=-12, scale=0.95)
        camera((1.6, -21, 4.4), (1.6, 0, 3.2), lens=40, focus=(-1.2, -1.0, 3.0), fstop=4.0)
    elif PANEL == 'p4':  # Kyu: deadpan Kyu holds a cucumber up like a microphone; orange Pon sweats; Tsunagi wonders
        peaks(110, 1.2); tree(18, 26, 1.2, 7); paddies(-14, 30, 2, 2)
        p = pon(disguise=True, leaf_on=False, sweat=True, look=(1, 0.1), mood='wobble', arms=((-30, 50), (35, 60)), tail_side=-1)
        place(p, (-2.8, -1.5, 0), 22, 1.0)
        k = kyu(cuke='mic', look=(-1, 0), lids=0.55); place(k, (3.2, -1.0, 0), -28, 1.0)
        pose_tsunagi('curious', (0.9, 6.0, 0), face_deg=0, scale=0.95)
        camera((0.2, -22, 4.8), (0.2, 0, 3.6), lens=40, focus=(0, -1.2, 3.4), fstop=4.0)
    elif PANEL == 'p5':  # Two Tsunagis: face to face; Tsunagi is baffled, Pon is overconfident; Kyu watches from behind
        peaks(110, 1.2); tree(-18, 24, 1.2, 8); torii(12, 26, -10, 1.0)
        pose_tsunagi('shrug', (-3.3, -0.5, 0), face_deg=10)
        p = pon(disguise=True, leaf_on=False, look=(-1, 0), mood='grin', arms=((-50, 20), (150, 20)), v_hand='L', tail_side=1)
        place(p, (3.4, -0.6, 0), -22, 1.0)
        k = kyu(cuke='hold', look=(0, 0), lids=0.7); place(k, (0.6, 7.0, 0), 0, 0.95)
        camera((0.0, -22.5, 4.6), (0.0, 0, 3.4), lens=40, focus=(0, -0.5, 3.2), fstop=4.0)
    elif PANEL == 'p6':  # The photo (seen through the camera): Tsunagi cheers; Pon's leaf falls and his ears pop out; Kyu bites the cucumber
        peaks(80, 1.0); murasaki_eye(7, 70, 23, 1.5); clouds(-20, 75, 30, 1.4, 6, 9); tree(-17, 16, 1.1, 10); torii(16, 22, -6, 0.9)
        pose_tsunagi('banzai', (-3.6, 0.0, 0), face_deg=0)
        p = pon(disguise=True, ears=True, leaf_on=False, leaf_falling=True, sweat=True, look=(-1, 1), mood='oh',
                arms=((-55, 30), (55, 30)), tail_side=1)
        place(p, (1.3, -0.4, 0), 0, 1.0)
        k = kyu(cuke='bite', look=(0, 0), lids=0.6); place(k, (5.6, 0.5, 0), -8, 1.0)
        camera((0.6, -22, 4.2), (0.8, 0, 4.6), lens=36, focus=(0, 0, 3.2), fstop=5.6)

stage()

# ---------------- render + badge placement ----------------
from bpy_extras.object_utils import world_to_camera_view
sc.render.engine = 'CYCLES'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.resolution_x, sc.render.resolution_y = 1600, 1000; sc.render.resolution_percentage = PCT; sc.render.film_transparent = False
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
sc.render.filepath = os.path.join(OUT, f'{PANEL}.png')
upd()
info = {'panel': PANEL}
cam = sc.camera
c = disc.matrix_world @ Vector((-0.03 / 0.84, 0, 0.02 / 0.84))  # the badge's own centre (281, 384 px) sits 3 px left, 2 px up of the disc
right = (disc.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
ctr = world_to_camera_view(sc, cam, c); edge = world_to_camera_view(sc, cam, c + right * 0.885 * rig.scale.x)
nrm = (disc.matrix_world.to_3x3() @ Vector((0, -1, 0))).normalized(); to_cam = (cam.location - c).normalized()
info['badge'] = {'x': round(ctr.x * 100, 2), 'y': round((1 - ctr.y) * 100, 2),
                 'd': round(2 * (Vector((edge.x - ctr.x, (edge.y - ctr.y) * 1000 / 1600))).length * 100, 2),
                 'facing_deg': round(math.degrees(nrm.angle(to_cam)), 1)}
dg = bpy.context.evaluated_depsgraph_get(); up = (disc.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
blocked = []
for ox, oz in ((0, 0), (0.7, 0), (-0.7, 0), (0, 0.7), (0, -0.7)):
    tgt = c + right * ox * rig.scale.x + up * oz * rig.scale.x; d_ = (tgt - cam.location)
    hit, loc, _, _, ob, _ = sc.ray_cast(dg, cam.location, d_.normalized(), distance=d_.length + 0.5)
    if hit and ob.name not in ('BadgeDisc', 'Body') and (loc - cam.location).length < d_.length - 0.05: blocked.append(ob.name)
info['badge']['blocked_by'] = blocked
bpy.ops.render.render(write_still=True)
json.dump(info, open(os.path.join(OUT, f'{PANEL}.json'), 'w'))
print('PANEL', json.dumps(info))
