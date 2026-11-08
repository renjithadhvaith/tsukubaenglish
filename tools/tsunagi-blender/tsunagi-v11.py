# Tsunagi clay model + rig, v11 = v10 with the original's look restored: electric blue, glossy bulging eyes,
# fuller brows, delicate coral cheeks, a smaller softer L-nose and a fine clay grain. Geometry and medallion unchanged.
# v10 = v9 with ONLY the L-nose's foot redirected to the viewer's right (an upright L seen from the front).
# v9 = v8 (peace-sign hand exactly as first rendered and accepted) with ONLY the nose rebuilt as a capital L.
# v7: v5 with small corrections toward hero.webp (10% taller, hero face placement, small hooked nose,
# no mouth by default, hero-matched blue). The medallion is never modelled: badge.py pastes the original pixels unchanged.
# Run: blender -b -P tsunagi-v7.py -- <pose> <outdir> [front,threeq,side] [smile]
# Run: blender -b -P tsunagi.py -- <pose> <outdir>
# Frame: hero.webp is 573x560 px; 1 Blender unit = 100 px; x=(px-286)/100, z=(560-py)/100; the front faces -Y.
import bpy, sys, math
from mathutils import Vector

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
POSE = argv[0] if argv else 'hero'
OUT = argv[1] if len(argv) > 1 else '.'
VIEWS = (argv[2] if len(argv) > 2 else 'front').split(',')
SMILE = len(argv) > 3 and argv[3] == 'smile'
D = math.radians

def P(px, py, y=0.0): return Vector(((px - 286) / 100, y, (560 - py) / 100))

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- handmade clay shader: two-scale bump (thumb dents + grain), roughness variation, soft subsurface ----------
def clay(name, rgb, rough=0.62, bump=1.0, sss=0.12, gloss=False, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = (*rgb, 1)
    b.inputs['Specular IOR Level'].default_value = spec
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (rgb[0] + 0.3, rgb[1] + 0.3, rgb[2] + 0.3)
    b.inputs['Subsurface Scale'].default_value = 0.05
    if gloss:
        b.inputs['Roughness'].default_value = 0.06; return m
    co = N.new('ShaderNodeTexCoord')
    dent = N.new('ShaderNodeTexVoronoi'); dent.inputs['Scale'].default_value = 22.0; dent.feature = 'SMOOTH_F1'
    grain = N.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 160; grain.inputs['Detail'].default_value = 6
    L.new(co.outputs['Object'], dent.inputs['Vector']); L.new(co.outputs['Object'], grain.inputs['Vector'])
    b1 = N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = 0.08 * bump; b1.inputs['Distance'].default_value = 0.01
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = 0.3 * bump; b2.inputs['Distance'].default_value = 0.008
    L.new(dent.outputs['Distance'], b1.inputs['Height']); L.new(grain.outputs['Fac'], b2.inputs['Height'])
    L.new(b1.outputs['Normal'], b2.inputs['Normal']); L.new(b2.outputs['Normal'], b.inputs['Normal'])
    rr = N.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = rough - 0.05; rr.inputs['To Max'].default_value = rough + 0.05
    L.new(grain.outputs['Fac'], rr.inputs['Value']); L.new(rr.outputs['Result'], b.inputs['Roughness'])
    return m
BLUE = clay('electric blue clay', (0.0, 0.13, 1.0), rough=0.5, sss=0.0, spec=0.2)
PINK = clay('coral cheek clay', (1.0, 0.27, 0.22), rough=0.6, bump=0.6)
DARK = clay('brow clay', (0.012, 0.012, 0.018), rough=0.5, bump=0.4, sss=0)
BLACK = clay('eye', (0.002, 0.002, 0.003), sss=0, gloss=True)
WHITE = clay('glint', (1, 1, 1), sss=0, gloss=True)
_w = WHITE.node_tree.nodes['Principled BSDF']; _w.inputs['Emission Color'].default_value = (1, 1, 1, 1); _w.inputs['Emission Strength'].default_value = 3.0
_e = BLACK.node_tree.nodes['Principled BSDF']; _e.inputs['Coat Weight'].default_value = 0.45; _e.inputs['Coat Roughness'].default_value = 0.02
DISC = clay('badge placeholder', (0.62, 0.52, 0.36), bump=0.2, sss=0)

def link(o, mat): o.data.materials.append(mat); return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def activate(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o

# ---------- "A" body: wide chunky base, short rounded ears, short stumpy legs set wide apart ----------
OUTLINE = [(62, 546), (74, 440), (94, 330), (116, 232), (136, 160), (154, 116), (178, 98), (204, 100), (230, 114), (258, 124),
           (288, 118), (316, 96), (342, 72), (364, 66), (386, 82), (404, 140), (424, 232), (448, 330), (476, 440), (512, 546),
           (484, 566), (408, 566), (352, 550), (322, 516), (288, 506), (254, 516), (224, 550), (166, 566), (90, 566)]
OUTLINE = [(x, 566 - (566 - y) * 1.12) for x, y in OUTLINE]  # v7: taller by ~10%, same width and flare
cu = bpy.data.curves.new('body', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(OUTLINE) - 1); sp.use_cyclic_u = True
for bp, (px, py) in zip(sp.bezier_points, OUTLINE):
    bp.co = ((px - 286) / 100, (560 - py) / 100, 0); bp.handle_left_type = bp.handle_right_type = 'AUTO'
cu.offset = -0.24; cu.extrude = 0.6; cu.bevel_depth = 0.26; cu.bevel_resolution = 6
body = bpy.data.objects.new('Body', cu); sc.collection.objects.link(body)
body.rotation_euler = (D(90), 0, 0)
activate(body); bpy.ops.object.convert(target='MESH'); bpy.ops.object.transform_apply(rotation=True)

# ---------- arms molded into the body: one tapered sausage per arm from inside the shoulder to a palm ----------
R_DIGITS = [  # (points, radii) per digit; y < 0 is toward the viewer. Palm centre ~ (44, 231) px, radius 36 px.
    ([P(40, 214), P(32, 180), P(24, 148)], (0.15, 0.135, 0.12)),                          # index, up
    ([P(58, 212), P(68, 180), P(78, 148)], (0.15, 0.135, 0.12)),                          # middle, up, with a gap
    ([P(64, 216, -0.05), P(68, 204, -0.3), P(64, 230, -0.38)], (0.12, 0.11, 0.1)),       # ring, curled toward the palm
    ([P(80, 228, -0.02), P(88, 219, -0.26), P(81, 243, -0.32)], (0.11, 0.1, 0.09)),      # little, curled, lower and smaller
    ([P(24, 246, -0.05), P(40, 257, -0.34), P(64, 249, -0.43)], (0.13, 0.12, 0.11)),     # thumb, folded across the curled fingers
]
LIMBS = {  # side: chest anchor, shoulder, elbow, wrist, fingers [(base, tip)]   R = Tsunagi's right (viewer's left) = peace sign
    'R': (P(170, 310, 0.05), P(126, 296), P(86, 266), P(50, 236),
          None),
    'L': (P(404, 310, 0.05), P(448, 296), P(490, 266), P(516, 236),
          [(P(490, 212), P(468, 158)), (P(510, 206), P(508, 144)), (P(530, 210), P(544, 154)), (P(545, 224), P(570, 184)), (P(498, 252), P(450, 226))]),
}
parts = []
LIMBS['R'] = LIMBS['R'][:4] + ([(d[0][0], d[0][-1]) for d in R_DIGITS],)
for sd, (ch, sh, el, wr, fs) in LIMBS.items():
    c = bpy.data.curves.new('arm', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 6; c.use_fill_caps = True
    s = c.splines.new('POLY'); pts = [ch, sh, el, wr]; s.points.add(len(pts) - 1)
    for p_, v, rad in zip(s.points, pts, (0.5, 0.4, 0.32, 0.3)): p_.co = (*v, 1); p_.radius = rad
    o = bpy.data.objects.new('Arm.' + sd, c); sc.collection.objects.link(o); activate(o); bpy.ops.object.convert(target='MESH'); parts.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.36, location=wr + (wr - el).normalized() * 0.08); bpy.context.object.scale = (1, 0.72, 1.05)
    activate(bpy.context.object); bpy.ops.object.transform_apply(scale=True); parts.append(bpy.context.object)
activate(body)
for o in parts: o.select_set(True)
bpy.ops.object.join()
r = body.modifiers.new('remesh', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = 0.03
s = body.modifiers.new('round', 'SMOOTH'); s.iterations = 12; s.factor = 0.8
bpy.ops.object.modifier_apply(modifier='remesh'); bpy.ops.object.modifier_apply(modifier='round')
smooth(link(body, BLUE))
for v in body.data.vertices:  # v7: round the slab front-to-back (fuller in the middle, softer sides); the front outline is unchanged
    mid = max(0.0, 1 - (v.co.x / 2.3) ** 2)
    v.co.y *= (1 + (0.4 if v.co.y < 0 else 0.1) * mid) * (1.05 - 0.4 * min(1.0, max(0.0, v.co.z / 5.6)))  # fuller front, slimmer toward the top
FRONT = min(v.co.y for v in body.data.vertices)

def S(px, py, d=0.0):  # a point on the body's front surface (ray from the camera side), pushed out (d>0) or sunk in (d<0)
    hit, loc, nrm, _ = body.ray_cast(P(px, py, -10), Vector((0, 1, 0)))
    return (loc + Vector((0, -d, 0))) if hit else P(px, py, FRONT - d)
def ball(name, c, r, mat, sx=1, sy=1, sz=1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=c, segments=32, ring_count=16)
    o = bpy.context.object; o.name = name; o.scale = (sx, sy, sz); return smooth(link(o, mat))
def taper(name, pts, radii, mat):  # one continuous, smoothly tapering clay strand with rounded ends
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 6
    sp_ = c.splines.new('BEZIER'); sp_.bezier_points.add(len(pts) - 1)
    for bp, v, rr in zip(sp_.bezier_points, pts, radii): bp.co = v; bp.radius = rr; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, c); sc.collection.objects.link(o); activate(o); bpy.ops.object.convert(target='MESH'); link(o, mat)
    for e, rr in ((pts[0], radii[0]), (pts[-1], radii[-1])):
        cap = ball(name + 'cap', e, rr, mat); activate(o); cap.select_set(True); bpy.ops.object.join()
    return smooth(o)
def sausage(name, pts, r, mat):  # a rolled clay strand through the points, rounded ends
    c = bpy.data.curves.new(name, 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 5; c.use_fill_caps = False
    s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
    for bp, v in zip(s.bezier_points, pts): bp.co = v; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new(name, c); sc.collection.objects.link(o); activate(o); bpy.ops.object.convert(target='MESH')
    link(o, mat)
    for e in (pts[0], pts[-1]):
        cap = ball(name + 'cap', e, r, mat); activate(o); cap.select_set(True); bpy.ops.object.join()
    return smooth(o)

# ---------- face ----------
face = []
for px in (226, 348):  # big friendly eyes with two highlights
    face.append(ball('eye', S(px, 176, -0.12), 0.32, BLACK, 0.95, 0.85, 1.08))  # rounder, bulging
    face.append(ball('glint', S(px + 10, 162, 0.13), 0.07, WHITE))
    face.append(ball('glint2', S(px - 10, 190, 0.12), 0.032, WHITE))
for px, lift in ((226, 1), (350, -1)):  # expressive brows: soft raised arcs, rolled dark clay
    face.append(sausage('brow', [S(px - 28 * lift, 118, -0.01), S(px, 104, 0.0), S(px + 26 * lift, 114, -0.01)], 0.042, DARK))
# v9 nose = capital L ("ALT"'s L). One continuous strand: the vertical stroke runs down the face, half embedded in it;
# a small rounded 90-degree corner; then the foot projects horizontally toward the viewer. Same blue clay as the body.
R_N = 0.064
top, bottom = S(287, 192, -0.01), S(287, 214, 0.02)              # stroke rises from the face at its top and stands proud lower down
corner = bottom                                                  # where the stroke turns
fx = S(287 + 11, 214, 0.02); foot = Vector((corner.x + 0.11, min(fx.y, corner.y), corner.z))  # the foot runs to the viewer's right, proud of the face
c = bpy.data.curves.new('nose', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = R_N; c.bevel_resolution = 6
sp_ = c.splines.new('BEZIER'); pts = [top, bottom + Vector((0, 0, 0.03)), corner + Vector((0.03, 0, -0.005)), foot]
sp_.bezier_points.add(len(pts) - 1)
for bp, v in zip(sp_.bezier_points, pts): bp.co = v; bp.handle_left_type = bp.handle_right_type = 'VECTOR'
for i in (1, 2):  # soften only the inside of the bend: short handles along each stroke
    bp = sp_.bezier_points[i]; bp.handle_left_type = bp.handle_right_type = 'FREE'
sp_.bezier_points[1].handle_left = pts[1] + Vector((0, 0, 0.02)); sp_.bezier_points[1].handle_right = pts[1] + Vector((0, 0, -0.025))
sp_.bezier_points[2].handle_left = pts[2] + Vector((-0.025, 0, 0)); sp_.bezier_points[2].handle_right = pts[2] + Vector((0.02, 0, 0))
nose = bpy.data.objects.new('nose', c); sc.collection.objects.link(nose); activate(nose); bpy.ops.object.convert(target='MESH'); link(nose, BLUE)
for e in (top, foot):
    cap = ball('nosecap', e, R_N, BLUE); activate(nose); cap.select_set(True); bpy.ops.object.join()
smooth(nose); face.append(nose)
NOSE = [top, corner, corner, foot]
if SMILE:  # optional preview only: a very subtle smile line
    face.append(sausage('smile', [S(268, 236, -0.01), S(287, 244, -0.005), S(306, 236, -0.01)], 0.018, DARK))
for px in (190, 382):  # small, round, symmetrical pressed-in cheeks
    face.append(ball('cheek', S(px, 230, -0.05), 0.17, PINK, 1, 0.55, 0.95))
disc = ball('BadgeDisc', S(284, 386, -0.02), 0.84, DISC, 1, 0.1, 1)  # plain disc; the real medallion is pasted in 2D

# ---------- armature ----------
arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('Rig', arm); sc.collection.objects.link(rig)
activate(rig); bpy.ops.object.mode_set(mode='EDIT')
def bone(name, a, b, parent=None, deform=True):
    e = arm.edit_bones.new(name); e.head = a; e.tail = b; e.use_deform = deform
    if parent: e.parent = arm.edit_bones[parent]
    return e
bone('root', P(286, 560), P(286, 520), deform=False)
bone('spine', P(286, 520), P(286, 330), 'root')
bone('head', P(286, 330), P(286, 60), 'spine')
for sd, (ch, sh, el, wr, fs) in LIMBS.items():
    bone('upper.' + sd, sh, el, 'spine'); bone('fore.' + sd, el, wr, 'upper.' + sd)
    bone('hand.' + sd, wr, wr + (wr - el).normalized() * 0.2, 'fore.' + sd)
    for i, (a, b) in enumerate(fs): bone(f'f{i}.{sd}', a, b, 'hand.' + sd, deform=False)
for sd, px in (('R', 194), ('L', 380)): bone('leg.' + sd, P(px, 500), P(px, 562), 'spine')
bpy.ops.object.mode_set(mode='OBJECT')

def rigid(o, bname):
    mw = o.matrix_world.copy(); o.parent = rig; o.parent_type = 'BONE'; o.parent_bone = bname; o.matrix_world = mw

# chunky fingers, rooted inside the palm, each on its own bone
for sd, (ch, sh, el, wr, fs) in LIMBS.items():
    for i, (a, b) in enumerate(fs):
        if sd == 'R': rigid(taper(f'digit{i}', *R_DIGITS[i], BLUE), f'f{i}.R'); continue
        rigid(sausage('finger', [a.lerp(wr, 0.55), a.lerp(b, 0.4), b], 0.15 if i < len(fs) - 1 else 0.17, BLUE), f'f{i}.{sd}')
# body + arms skin to the bones; the face and the disc ride on the head / spine
activate(body); rig.select_set(True); bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
for o in face: rigid(o, 'head')
rigid(disc, 'spine'); disc.visible_shadow = False  # no crescent shadow around the medallion

# ---------- poses ----------
POSES = {
    'hero': {},
    'photo_ready': {'upper.R': (0, D(-35), 0), 'fore.R': (0, D(-60), 0), 'upper.L': (0, D(35), 0), 'fore.L': (0, D(60), 0), 'head': (0, D(4), 0)},
    'curious': {'head': (0, D(-12), 0), 'spine': (D(8), D(-4), 0), 'upper.R': (0, D(40), 0), 'fore.R': (0, D(70), 0), 'upper.L': (0, D(-20), 0)},
}
activate(rig); bpy.ops.object.mode_set(mode='POSE')
for b, e in POSES.get(POSE, {}).items():
    pb = rig.pose.bones[b]; pb.rotation_mode = 'XYZ'; pb.rotation_euler = e
bpy.ops.object.mode_set(mode='OBJECT')
rig.hide_render = True

# ---------- lights, camera, render ----------
cam = bpy.data.cameras.new('cam'); cam.type = 'ORTHO'; cam.ortho_scale = 5.73
co = bpy.data.objects.new('Cam', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -20, 2.8); co.rotation_euler = (D(90), 0, 0)
def light(loc, energy, size):
    l = bpy.data.lights.new('key', 'AREA'); l.energy = energy; l.size = size; l.color = (0.82, 0.94, 1.0)  # cool studio light: no violet cast on the blue
    o = bpy.data.objects.new('light', l); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 2.8)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
light((-5, -7, 7), 580, 5); light((5, -6, 3), 110, 6); light((0, 5, 6), 260, 4)
w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = (0.7, 0.85, 1.0, 1); bg.inputs['Strength'].default_value = 0.2; sc.world = w
sc.render.engine = 'CYCLES'; sc.cycles.samples = 96; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.film_transparent = True; sc.render.resolution_x = 573; sc.render.resolution_y = 560
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.view_transform = 'Standard'
tag = 'v11' + ('-smile' if SMILE else '')
PALM = P(44, 231, -0.15)
for view in VIEWS:
    ang, tgt, scl = {'front': (0, Vector((0, 0, 2.8)), 5.73), 'threeq': (40, Vector((0, 0, 2.8)), 5.73), 'side': (90, Vector((0, 0, 2.8)), 5.73),
                     'nose_front': (0, NOSE[1], 1.1), 'nose_threeq': (40, NOSE[1], 1.1), 'nose_side': (90, NOSE[1], 1.1), 'nose_side_l': (-90, NOSE[1], 1.1), 'nose_threeq_low': (35, NOSE[1], 1.1),
                     'hand_front': (0, PALM, 1.7), 'face': (0, NOSE[1] + Vector((0, 0, 0.12)), 2.4), 'belly': (0, Vector((-1.05, 0, 1.3)), 1.4), 'hand_threeq': (-40, PALM, 1.7)}[view]
    a = D(ang); cam.ortho_scale = scl
    co.location = (tgt.x + 20 * math.sin(a), tgt.y - 20 * math.cos(a), tgt.z); co.rotation_euler = (D(90), 0, a)
    sc.render.filepath = f'{OUT}/tsunagi-{tag}-{POSE}-{view}.png'
    bpy.ops.render.render(write_still=True); bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/tsunagi-{tag}-{POSE}.blend')
print('RENDERED', sc.render.filepath)
