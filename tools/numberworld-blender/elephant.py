# 🐘 Little Number World — Sculpted, Rigged & Animated Baby Elephant Prototype (Blender 4.5 -> GLB)
# Designed for immediate 2-year-old recognition:
#   - Classic storybook baby elephant silhouette (soft periwinkle-blue clay)
#   - Long, curved S-shaped tapered trunk with cute tip & subtle clay rings
#   - Huge wide fan-shaped floppy ears with soft pink inner ear pads
#   - 4 sturdy columnar legs with cute cream toenails
#   - Tiny curved ivory tusks, glossy eyes with white glints, blinking eyelids, coral cheeks, tufted tail
#   - Clean Armature with 3 skeletal animations exported to GLB: Idle, Happy, Spray
#
# Run:
#   "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" -b -P tools\numberworld-blender\elephant.py

import math
import os
import bpy
from mathutils import Vector

OUT_GLB = os.path.abspath(os.path.join("public", "models", "numberworld", "elephant.glb"))
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24


# ---------- Clean GLB-compatible Clay Materials ----------
def make_mat(name, rgba, roughness=0.68, metallic=0.0, coat=0.0, emissive=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "Coat Weight" in bsdf.inputs and coat > 0:
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.05
    if emissive is not None and "Emission Color" in bsdf.inputs:
        bsdf.inputs["Emission Color"].default_value = emissive
        bsdf.inputs["Emission Strength"].default_value = 1.4
    return m


# Warm storybook baby elephant palette
MAT_BODY = make_mat("ClayElephantBlue", (0.42, 0.62, 0.80, 1.0), roughness=0.72)
MAT_BELLY = make_mat("ClayElephantLight", (0.58, 0.74, 0.88, 1.0), roughness=0.74)
MAT_EAR_IN = make_mat("ClayEarPink", (0.95, 0.66, 0.72, 1.0), roughness=0.76)
MAT_CHEEK = make_mat("ClayCheekCoral", (0.98, 0.52, 0.56, 1.0), roughness=0.70)
MAT_TUSK = make_mat("ClayIvory", (0.98, 0.94, 0.82, 1.0), roughness=0.45)
MAT_NAIL = make_mat("ClayToenail", (0.94, 0.90, 0.80, 1.0), roughness=0.52)
MAT_EYE = make_mat("ClayEyeBlack", (0.04, 0.04, 0.06, 1.0), roughness=0.08, coat=0.8)
MAT_GLINT = make_mat("ClayEyeGlint", (1.0, 1.0, 1.0, 1.0), roughness=0.05, emissive=(1.0, 1.0, 1.0, 1.0))
MAT_TUFT = make_mat("ClayTailTuft", (0.28, 0.42, 0.58, 1.0), roughness=0.78)


def set_smooth(obj):
    if obj.type == "MESH":
        for p in obj.data.polygons:
            p.use_smooth = True
    return obj


def add_sphere(name, loc, scale, mat, rot=(0, 0, 0), segs=20, rings=14):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segs, ring_count=rings, radius=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    return set_smooth(o)


def add_cylinder(name, loc, r1, r2, depth, mat, rot=(0, 0, 0), verts=18):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    return set_smooth(o)


def make_subdiv(obj, levels=1):
    mod = obj.modifiers.new("Subsurf", "SUBSURF")
    mod.levels = levels
    mod.render_levels = levels
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return set_smooth(obj)


# ---------- 1. Build Armature (Character Faces +Y in Blender -> +Z in Three.js GLTF) ----------
# Note: Blender glTF exporter maps Blender (X, Y, Z) -> Three.js (X, Z, -Y).
# So building the elephant facing -Y in Blender makes it face +Z (straight toward the camera!) in Three.js!

bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
arm_obj = bpy.context.active_object
arm_obj.name = "ElephantRig"
arm = arm_obj.data
arm.name = "ElephantArmature"
eb = arm.edit_bones

# Remove default bone
eb.remove(eb[0])


def add_bone(name, head, tail, parent=None):
    b = eb.new(name)
    b.head = Vector(head)
    b.tail = Vector(tail)
    if parent:
        b.parent = eb[parent]
    return b


add_bone("Root", (0, 0, 0), (0, 0, 0.35))
add_bone("Body", (0, 0, 0.55), (0, 0, 1.35), "Root")
add_bone("Head", (0, -0.45, 1.25), (0, -0.45, 2.05), "Body")

# 3-segment curved trunk facing -Y (toward camera in Three.js)
add_bone("Trunk1", (0, -1.02, 1.28), (0, -1.42, 0.96), "Head")
add_bone("Trunk2", (0, -1.42, 0.96), (0, -1.62, 0.55), "Trunk1")
add_bone("Trunk3", (0, -1.62, 0.55), (0, -1.86, 0.62), "Trunk2")

# Wide floppy fan ears
add_bone("EarL", (0.58, -0.32, 1.52), (1.35, -0.22, 1.48), "Head")
add_bone("EarR", (-0.58, -0.32, 1.52), (-1.35, -0.22, 1.48), "Head")

# Blinking eyelids
add_bone("EyelidL", (0.32, -0.96, 1.66), (0.32, -1.06, 1.66), "Head")
add_bone("EyelidR", (-0.32, -0.96, 1.66), (-0.32, -1.06, 1.66), "Head")

# Cute tail
add_bone("Tail", (0, 0.82, 0.92), (0, 1.22, 0.62), "Body")

bpy.ops.object.mode_set(mode="OBJECT")


def bind_to_bone(obj, bone_name):
    # In Blender, BONE parenting attaches to the bone's TAIL (offset by bone.length along local +Y).
    # Computing the exact tail matrix preserves the sculpted world transform with ZERO offset!
    from mathutils import Matrix
    bone = arm_obj.data.bones[bone_name]
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    tail_mat = arm_obj.matrix_world @ bone.matrix_local @ Matrix.Translation((0.0, bone.length, 0.0))
    obj.matrix_parent_inverse = tail_mat.inverted()


# ---------- 2. Sculpt Recognisable Baby Elephant Clay Geometry ----------

# Chubby rounded torso + soft lighter belly
torso = add_sphere("Torso", (0, 0.12, 0.96), (0.76, 0.92, 0.72), MAT_BODY)
bind_to_bone(torso, "Body")

belly = add_sphere("Belly", (0, -0.02, 0.74), (0.58, 0.72, 0.46), MAT_BELLY)
bind_to_bone(belly, "Body")

# 4 sturdy columnar elephant legs + 3 cute cream toenails each!
leg_positions = [
    ("LegFL", (0.42, -0.34, 0.34)),
    ("LegFR", (-0.42, -0.34, 0.34)),
    ("LegBL", (0.44, 0.56, 0.34)),
    ("LegBR", (-0.44, 0.56, 0.34)),
]
for lname, (lx, ly, lz) in leg_positions:
    leg = add_cylinder(lname, (lx, ly, lz), 0.27, 0.23, 0.68, MAT_BODY)
    # Foot pad roundness
    foot = add_sphere(f"{lname}_Foot", (lx, ly, 0.10), (0.28, 0.29, 0.12), MAT_BODY)
    bind_to_bone(leg, "Body")
    bind_to_bone(foot, "Body")
    # 3 cute cream toenails on the front (-Y) of each foot
    for ni, ang in enumerate([-0.38, 0.0, 0.38]):
        nx = lx + math.sin(ang) * 0.24
        ny = ly - math.cos(ang) * 0.24
        nail = add_sphere(f"{lname}_Nail{ni}", (nx, ny, 0.08), (0.075, 0.06, 0.055), MAT_NAIL, segs=12, rings=8)
        bind_to_bone(nail, "Body")

# Big friendly dome head + chubby forehead
head = add_sphere("HeadMesh", (0, -0.48, 1.50), (0.68, 0.66, 0.66), MAT_BODY, segs=24, rings=16)
bind_to_bone(head, "Head")

# Cute rosy cheeks
cheek_l = add_sphere("CheekL", (0.48, -0.84, 1.32), (0.14, 0.09, 0.10), MAT_CHEEK, segs=14, rings=10)
cheek_r = add_sphere("CheekR", (-0.48, -0.84, 1.32), (0.14, 0.09, 0.10), MAT_CHEEK, segs=14, rings=10)
bind_to_bone(cheek_l, "Head")
bind_to_bone(cheek_r, "Head")

# Glossy eyes with crisp bright catchlight glints
for side, sx in [("L", 0.31), ("R", -0.31)]:
    eye = add_sphere(f"Eye{side}", (sx, -1.03, 1.60), (0.115, 0.095, 0.125), MAT_EYE, segs=16, rings=12)
    glint = add_sphere(f"Glint{side}", (sx + (0.035 if sx > 0 else -0.035), -1.11, 1.65), (0.036, 0.03, 0.038), MAT_GLINT, segs=10, rings=8)
    bind_to_bone(eye, "Head")
    bind_to_bone(glint, "Head")

    # Upper eyelid cap (scales down during blink)
    lid = add_sphere(f"EyelidMesh{side}", (sx, -1.03, 1.65), (0.132, 0.115, 0.07), MAT_BODY, segs=16, rings=10)
    bind_to_bone(lid, f"Eyelid{side}")

# Two tiny curved cute ivory tusks flanking the trunk base!
for side, sx in [("L", 0.23), ("R", -0.23)]:
    tusk = add_cylinder(
        f"Tusk{side}",
        (sx, -1.10, 1.15),
        0.075,
        0.018,
        0.34,
        MAT_TUSK,
        rot=(math.radians(64), 0, math.radians(-18 if sx > 0 else 18)),
        verts=14,
    )
    bind_to_bone(tusk, "Head")

# HUGE, unmistakable wide fan/heart-shaped floppy elephant ears + soft pink inner ear pads!
for side, sx in [("L", 1), ("R", -1)]:
    # Main upper ear lobe
    ear_top = add_sphere(
        f"EarTop{side}",
        (sx * 0.96, -0.32, 1.56),
        (0.56, 0.14, 0.62),
        MAT_BODY,
        rot=(0, math.radians(sx * -8), math.radians(sx * -18)),
        segs=20,
        rings=14,
    )
    # Lower rounded ear flap (gives that iconic elephant-ear silhouette!)
    ear_low = add_sphere(
        f"EarLow{side}",
        (sx * 0.88, -0.34, 1.18),
        (0.42, 0.12, 0.40),
        MAT_BODY,
        rot=(0, math.radians(sx * -6), math.radians(sx * -16)),
        segs=18,
        rings=12,
    )
    # Soft pastel pink inner ear pad
    ear_in = add_sphere(
        f"EarInner{side}",
        (sx * 0.94, -0.41, 1.48),
        (0.40, 0.08, 0.44),
        MAT_EAR_IN,
        rot=(0, math.radians(sx * -8), math.radians(sx * -18)),
        segs=18,
        rings=12,
    )
    bind_to_bone(ear_top, f"Ear{side}")
    bind_to_bone(ear_low, f"Ear{side}")
    bind_to_bone(ear_in, f"Ear{side}")

# Long, chunky, tapered curved S-shaped trunk (3 overlapping smooth clay segments + nostril tip)
t1 = add_sphere("TrunkSeg1", (0, -1.16, 1.18), (0.24, 0.28, 0.24), MAT_BODY, rot=(math.radians(38), 0, 0))
t1b = add_cylinder("TrunkTube1", (0, -1.26, 1.08), 0.22, 0.18, 0.48, MAT_BODY, rot=(math.radians(-50), 0, 0))
bind_to_bone(t1, "Trunk1")
bind_to_bone(t1b, "Trunk1")

t2 = add_sphere("TrunkJoint2", (0, -1.42, 0.94), (0.18, 0.18, 0.18), MAT_BODY)
t2b = add_cylinder("TrunkTube2", (0, -1.52, 0.74), 0.17, 0.135, 0.48, MAT_BODY, rot=(math.radians(-26), 0, 0))
bind_to_bone(t2, "Trunk2")
bind_to_bone(t2b, "Trunk2")

t3 = add_sphere("TrunkJoint3", (0, -1.62, 0.56), (0.14, 0.14, 0.14), MAT_BODY)
t3b = add_cylinder("TrunkTube3", (0, -1.75, 0.59), 0.13, 0.105, 0.34, MAT_BODY, rot=(math.radians(78), 0, 0))
# Cute curled trunk tip + pink nostril dot
t_tip = add_sphere("TrunkTip", (0, -1.91, 0.64), (0.115, 0.095, 0.105), MAT_BODY)
t_nostril = add_sphere("TrunkNostril", (0, -1.97, 0.65), (0.065, 0.04, 0.055), MAT_EAR_IN)
bind_to_bone(t3, "Trunk3")
bind_to_bone(t3b, "Trunk3")
bind_to_bone(t_tip, "Trunk3")
bind_to_bone(t_nostril, "Trunk3")

# Cute curved tail + dark clay tuft
tail_cyl = add_cylinder("TailStem", (0, 0.98, 0.80), 0.065, 0.045, 0.44, MAT_BODY, rot=(math.radians(52), 0, 0))
tail_tuft = add_sphere("TailTuft", (0, 1.18, 0.64), (0.11, 0.15, 0.11), MAT_TUFT, rot=(math.radians(40), 0, 0))
bind_to_bone(tail_cyl, "Tail")
bind_to_bone(tail_tuft, "Tail")


# ---------- 3. Bake 3 Expressive Skeletal Animations (Idle, Happy, Spray) ----------
bpy.context.view_layer.objects.active = arm_obj
bpy.ops.object.mode_set(mode="POSE")

for pb in arm_obj.pose.bones:
    pb.rotation_mode = "XYZ"


def reset_pose():
    for pb in arm_obj.pose.bones:
        pb.location = (0, 0, 0)
        pb.rotation_euler = (0, 0, 0)
        pb.scale = (1, 1, 1)


def kf(bone_name, frame, loc=None, rot_deg=None, scale=None):
    pb = arm_obj.pose.bones[bone_name]
    if loc is not None:
        pb.location = loc
        pb.keyframe_insert("location", frame=frame)
    if rot_deg is not None:
        pb.rotation_euler = tuple(math.radians(a) for a in rot_deg)
        pb.keyframe_insert("rotation_euler", frame=frame)
    if scale is not None:
        pb.scale = scale
        pb.keyframe_insert("scale", frame=frame)


def build_action(name, setup_fn, end_frame):
    reset_pose()
    act = bpy.data.actions.new(name)
    arm_obj.animation_data_create()
    arm_obj.animation_data.action = act
    setup_fn()
    # Smooth cubic bezier easing on all keyframes
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
            kp.handle_left_type = "AUTO_CLAMPED"
            kp.handle_right_type = "AUTO_CLAMPED"
    # Push onto NLA track so glTF exports all 3 clips cleanly!
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, 1, act)
    strip.frame_end = end_frame
    arm_obj.animation_data.action = None
    return act


# Clip 1: Idle (72 frames = 3.0s loop: gentle breathing, trunk sway, ear flutter, blink, tail wag)
def anim_idle():
    for f, b_scale in [(1, (1, 1, 1)), (36, (1.03, 1.02, 0.98)), (72, (1, 1, 1))]:
        kf("Body", f, scale=b_scale)
    # Gentle trunk sway
    for f, r1, r2, r3 in [
        (1, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
        (18, (-6, 0, 8), (-8, 0, 10), (-10, 0, 12)),
        (36, (2, 0, 0), (4, 0, 0), (6, 0, 0)),
        (54, (-6, 0, -8), (-8, 0, -10), (-10, 0, -12)),
        (72, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
    ]:
        kf("Trunk1", f, rot_deg=r1)
        kf("Trunk2", f, rot_deg=r2)
        kf("Trunk3", f, rot_deg=r3)
    # Gentle ear flutter
    for f, e in [(1, 0), (24, 9), (48, -4), (72, 0)]:
        kf("EarL", f, rot_deg=(0, 0, e))
        kf("EarR", f, rot_deg=(0, 0, -e))
    # Cute blink around frame 42..48
    for f, scz in [(1, 1.0), (40, 1.0), (44, 2.35), (48, 1.0), (72, 1.0)]:
        kf("EyelidL", f, scale=(1, 1, scz))
        kf("EyelidR", f, scale=(1, 1, scz))
    # Gentle tail wag
    for f, tz in [(1, 0), (18, 14), (36, 0), (54, -14), (72, 0)]:
        kf("Tail", f, rot_deg=(0, 0, tz))


# Clip 2: Happy (34 frames = 1.4s: cheerful bounce, big happy ear flap, playful trunk curl!)
def anim_happy():
    for f, rz, sc in [
        (1, 0.0, (1, 1, 1)),
        (6, -0.04, (1.08, 1.08, 0.90)),  # anticipation squash
        (15, 0.34, (0.94, 0.94, 1.09)),  # joyful hop stretch
        (24, 0.0, (1.06, 1.06, 0.94)),   # soft landing squash
        (34, 0.0, (1, 1, 1)),
    ]:
        kf("Root", f, loc=(0, 0, rz), scale=sc)
    for f, e in [(1, 0), (10, 26), (18, -14), (26, 22), (34, 0)]:
        kf("EarL", f, rot_deg=(0, 0, e))
        kf("EarR", f, rot_deg=(0, 0, -e))
    for f, r1, r2, r3 in [
        (1, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
        (14, (28, 0, 0), (34, 0, 0), (38, 0, 0)),
        (24, (14, 0, 0), (18, 0, 0), (22, 0, 0)),
        (34, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
    ]:
        kf("Trunk1", f, rot_deg=r1)
        kf("Trunk2", f, rot_deg=r2)
        kf("Trunk3", f, rot_deg=r3)
    for f, hx in [(1, 0), (14, -10), (24, 5), (34, 0)]:
        kf("Head", f, rot_deg=(hx, 0, 0))


# Clip 3: Spray (42 frames = 1.75s: dip trunk down, swing high up in a big joyful water-spray arc!)
def anim_spray():
    for f, r1, r2, r3 in [
        (1, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
        (10, (-16, 0, 0), (-18, 0, 0), (-12, 0, 0)),   # anticipation dip
        (22, (46, 0, 0), (42, 0, 0), (32, 0, 0)),      # high playful spray lift!
        (30, (42, 0, 10), (38, 0, 12), (28, 0, 14)),   # playful wiggle while spraying
        (42, (0, 0, 0), (0, 0, 0), (0, 0, 0)),
    ]:
        kf("Trunk1", f, rot_deg=r1)
        kf("Trunk2", f, rot_deg=r2)
        kf("Trunk3", f, rot_deg=r3)
    for f, e in [(1, 0), (10, -8), (22, 30), (32, 24), (42, 0)]:
        kf("EarL", f, rot_deg=(0, 0, e))
        kf("EarR", f, rot_deg=(0, 0, -e))
    for f, hx in [(1, 0), (10, 8), (22, -14), (42, 0)]:
        kf("Head", f, rot_deg=(hx, 0, 0))


build_action("Idle", anim_idle, 72)
build_action("Happy", anim_happy, 34)
build_action("Spray", anim_spray, 42)
reset_pose()
bpy.ops.object.mode_set(mode="OBJECT")

# ---------- 4. Export Clean GLB for Three.js ----------
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format="GLB",
    export_animations=True,
    export_nla_strips=True,
    export_apply=False,
    export_materials="EXPORT",
    export_yup=True,
)
print(f"Exported rigged & animated Elephant GLB -> {OUT_GLB} ({os.path.getsize(OUT_GLB)} bytes)")
