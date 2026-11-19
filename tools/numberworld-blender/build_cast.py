# 🌱 Little Number World — Blender 4.5 Sculpted & Animated Cast Builder
# Builds and exports high-recognisability toddler-friendly clay GLB models:
#   1. public/models/numberworld/rabbit.glb   (rigged + Idle, Happy, React)
#   2. public/models/numberworld/lion.glb     (rigged + Idle, Happy, React)
#   3. public/models/numberworld/dog.glb      (rigged + Idle, Happy)
#   4. public/models/numberworld/objects.glb  (16 sculpted fruits, toys, shapes & classroom items)
#
# Run:
#   "C:\Program Files\Blender Foundation\Blender 4.5\blender.exe" -b -P tools\numberworld-blender\build_cast.py

import math
import os
import bpy
from mathutils import Matrix, Vector

OUT_DIR = os.path.abspath(os.path.join("public", "models", "numberworld"))
os.makedirs(OUT_DIR, exist_ok=True)


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 24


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


def add_cone(name, loc, r1, r2, depth, mat, rot=(0, 0, 0), verts=18):
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r1, radius2=r2, depth=depth, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    return set_smooth(o)


def add_box(name, loc, scale, mat, rot=(0, 0, 0), bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        b = o.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 3
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.modifier_apply(modifier=b.name)
    o.data.materials.append(mat)
    return set_smooth(o)


def bind_to_bone(arm_obj, obj, bone_name):
    bone = arm_obj.data.bones[bone_name]
    obj.parent = arm_obj
    obj.parent_type = "BONE"
    obj.parent_bone = bone_name
    tail_mat = arm_obj.matrix_world @ bone.matrix_local @ Matrix.Translation((0.0, bone.length, 0.0))
    obj.matrix_parent_inverse = tail_mat.inverted()


def setup_armature(name, bones_spec):
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = name
    eb = arm_obj.data.edit_bones
    eb.remove(eb[0])
    for bname, head, tail, parent in bones_spec:
        b = eb.new(bname)
        b.head = Vector(head)
        b.tail = Vector(tail)
        if parent:
            b.parent = eb[parent]
    bpy.ops.object.mode_set(mode="OBJECT")
    return arm_obj


def bake_actions(arm_obj, action_builders):
    bpy.context.view_layer.objects.active = arm_obj
    bpy.ops.object.mode_set(mode="POSE")
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = "XYZ"

    def reset_pose():
        for pb in arm_obj.pose.bones:
            pb.location = (0, 0, 0)
            pb.rotation_euler = (0, 0, 0)
            pb.scale = (1, 1, 1)

    def kf(bname, frame, loc=None, rot_deg=None, scale=None):
        pb = arm_obj.pose.bones[bname]
        if loc is not None:
            pb.location = loc
            pb.keyframe_insert("location", frame=frame)
        if rot_deg is not None:
            pb.rotation_euler = tuple(math.radians(a) for a in rot_deg)
            pb.keyframe_insert("rotation_euler", frame=frame)
        if scale is not None:
            pb.scale = scale
            pb.keyframe_insert("scale", frame=frame)

    arm_obj.animation_data_create()
    for aname, end_frame, fn in action_builders:
        reset_pose()
        act = bpy.data.actions.new(aname)
        arm_obj.animation_data.action = act
        fn(kf)
        for fc in act.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = "BEZIER"
                kp.handle_left_type = "AUTO_CLAMPED"
                kp.handle_right_type = "AUTO_CLAMPED"
        tr = arm_obj.animation_data.nla_tracks.new()
        tr.name = aname
        st = tr.strips.new(aname, 1, act)
        st.frame_end = end_frame
        arm_obj.animation_data.action = None
    reset_pose()
    bpy.ops.object.mode_set(mode="OBJECT")


def export_glb(filename, animated=True):
    path = os.path.join(OUT_DIR, filename)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_animations=animated,
        export_nla_strips=animated,
        export_apply=False,
        export_materials="EXPORT",
        export_yup=True,
    )
    print(f"Exported {filename} ({os.path.getsize(path)} bytes)")


# =========================================================================
# 1. SCULPTED & ANIMATED RABBIT (rabbit.glb)
# =========================================================================
def build_rabbit():
    reset_scene()
    m_fur = make_mat("RabbitCream", (0.97, 0.94, 0.90, 1.0), roughness=0.74)
    m_belly = make_mat("RabbitWhite", (1.0, 0.99, 0.98, 1.0), roughness=0.76)
    m_pink = make_mat("RabbitPink", (0.98, 0.64, 0.74, 1.0), roughness=0.68)
    m_cheek = make_mat("RabbitCheek", (0.99, 0.56, 0.62, 1.0), roughness=0.70)
    m_eye = make_mat("RabbitEye", (0.04, 0.04, 0.06, 1.0), roughness=0.06, coat=0.8)
    m_glint = make_mat("RabbitGlint", (1, 1, 1, 1), roughness=0.05, emissive=(1, 1, 1, 1))

    arm = setup_armature(
        "RabbitRig",
        [
            ("Root", (0, 0, 0), (0, 0, 0.3), None),
            ("Body", (0, 0, 0.45), (0, 0, 1.15), "Root"),
            ("Head", (0, -0.05, 1.25), (0, -0.05, 1.85), "Body"),
            ("EarL", (0.24, 0.0, 1.85), (0.34, 0.02, 2.75), "Head"),
            ("EarR", (-0.24, 0.0, 1.85), (-0.34, 0.02, 2.75), "Head"),
            ("Nose", (0, -0.62, 1.48), (0, -0.74, 1.48), "Head"),
            ("EyelidL", (0.24, -0.52, 1.64), (0.24, -0.62, 1.64), "Head"),
            ("EyelidR", (-0.24, -0.52, 1.64), (-0.24, -0.62, 1.64), "Head"),
            ("Tail", (0, 0.56, 0.48), (0, 0.85, 0.52), "Body"),
        ],
    )

    # Pear-shaped sitting bunny body + white tummy
    bind_to_bone(arm, add_sphere("BodyMesh", (0, 0.05, 0.72), (0.62, 0.58, 0.68), m_fur), "Body")
    bind_to_bone(arm, add_sphere("BellyMesh", (0, -0.22, 0.68), (0.42, 0.36, 0.48), m_belly), "Body")
    # Cute chubby hind feet & tucked front paws
    for sx in (1, -1):
        bind_to_bone(arm, add_sphere(f"Foot{sx}", (sx * 0.36, -0.22, 0.16), (0.22, 0.34, 0.15), m_fur), "Body")
        bind_to_bone(arm, add_sphere(f"FootPad{sx}", (sx * 0.36, -0.48, 0.16), (0.14, 0.06, 0.10), m_pink), "Body")
        bind_to_bone(arm, add_sphere(f"Paw{sx}", (sx * 0.24, -0.44, 0.88), (0.15, 0.20, 0.14), m_fur), "Body")

    # Round friendly head + chubby cheeks
    bind_to_bone(arm, add_sphere("HeadMesh", (0, -0.06, 1.54), (0.56, 0.54, 0.52), m_fur, segs=24, rings=16), "Head")
    for sx in (1, -1):
        bind_to_bone(arm, add_sphere(f"Cheek{sx}", (sx * 0.36, -0.42, 1.42), (0.15, 0.12, 0.11), m_cheek), "Head")
        bind_to_bone(arm, add_sphere(f"Eye{sx}", (sx * 0.23, -0.53, 1.62), (0.095, 0.08, 0.11), m_eye), "Head")
        bind_to_bone(arm, add_sphere(f"Glint{sx}", (sx * 0.26, -0.60, 1.66), (0.032, 0.025, 0.034), m_glint), "Head")
        bind_to_bone(arm, add_sphere(f"Lid{sx}", (sx * 0.23, -0.53, 1.67), (0.11, 0.095, 0.06), m_fur), f"Eyelid{'L' if sx > 0 else 'R'}")

    # Iconic LONG upright/slightly-tilted bunny ears with soft pink inner ear pads!
    for side, sx in [("L", 1), ("R", -1)]:
        ear = add_sphere(f"EarOuter{side}", (sx * 0.28, 0.02, 2.38), (0.19, 0.12, 0.58), m_fur, rot=(math.radians(6), math.radians(sx * -12), 0))
        ear_in = add_sphere(f"EarInner{side}", (sx * 0.28, -0.05, 2.36), (0.11, 0.07, 0.44), m_pink, rot=(math.radians(6), math.radians(sx * -12), 0))
        bind_to_bone(arm, ear, f"Ear{side}")
        bind_to_bone(arm, ear_in, f"Ear{side}")

    # Cute pink bunny nose & puff muzzle
    bind_to_bone(arm, add_sphere("MuzzleL", (0.08, -0.57, 1.43), (0.11, 0.10, 0.09), m_belly), "Nose")
    bind_to_bone(arm, add_sphere("MuzzleR", (-0.08, -0.57, 1.43), (0.11, 0.10, 0.09), m_belly), "Nose")
    bind_to_bone(arm, add_sphere("NoseMesh", (0, -0.64, 1.50), (0.085, 0.07, 0.065), m_pink), "Nose")

    # Fluffy cotton-ball tail
    bind_to_bone(arm, add_sphere("TailMesh", (0, 0.66, 0.46), (0.26, 0.26, 0.26), m_belly), "Tail")

    def idle(kf):
        for f, sc in [(1, (1, 1, 1)), (32, (1.03, 1.02, 0.98)), (64, (1, 1, 1))]:
            kf("Body", f, scale=sc)
        # Cute nose twitch!
        for f, ny in [(1, 0), (14, 0.03), (18, 0), (22, 0.03), (26, 0), (64, 0)]:
            kf("Nose", f, loc=(0, ny, 0))
        # Gentle ear sway
        for f, e in [(1, 0), (20, 8), (44, -6), (64, 0)]:
            kf("EarL", f, rot_deg=(0, e, 0))
            kf("EarR", f, rot_deg=(0, -e, 0))
        # Blink
        for f, s in [(1, 1), (38, 1), (42, 2.3), (46, 1), (64, 1)]:
            kf("EyelidL", f, scale=(1, 1, s))
            kf("EyelidR", f, scale=(1, 1, s))

    def happy(kf):
        for f, z, sc in [
            (1, 0, (1, 1, 1)),
            (5, -0.03, (1.12, 1.12, 0.86)),
            (14, 0.55, (0.92, 0.92, 1.12)),
            (22, 0, (1.08, 1.08, 0.92)),
            (30, 0, (1, 1, 1)),
        ]:
            kf("Root", f, loc=(0, 0, z), scale=sc)
        for f, e in [(1, 0), (14, -20), (22, 12), (30, 0)]:
            kf("EarL", f, rot_deg=(e, 0, 0))
            kf("EarR", f, rot_deg=(e, 0, 0))

    def react(kf):
        for f, z in [(1, 0), (8, 0.34), (16, 0), (24, 0.22), (32, 0)]:
            kf("Root", f, loc=(0, 0, z))
        for f, ny in [(1, 0), (6, 0.04), (10, 0), (14, 0.04), (18, 0), (32, 0)]:
            kf("Nose", f, loc=(0, ny, 0))
        for f, e in [(1, 0), (10, 16), (22, -10), (32, 0)]:
            kf("EarL", f, rot_deg=(0, e, 0))
            kf("EarR", f, rot_deg=(0, -e, 0))

    bake_actions(arm, [("Idle", 64, idle), ("Happy", 30, happy), ("React", 32, react)])
    export_glb("rabbit.glb", animated=True)


# =========================================================================
# 2. SCULPTED & ANIMATED BABY LION CUB (lion.glb)
# =========================================================================
def build_lion():
    reset_scene()
    m_gold = make_mat("LionGold", (0.96, 0.74, 0.28, 1.0), roughness=0.72)
    m_cream = make_mat("LionCream", (0.99, 0.91, 0.72, 1.0), roughness=0.74)
    m_mane = make_mat("LionMane", (0.78, 0.41, 0.14, 1.0), roughness=0.78)
    m_nose = make_mat("LionNose", (0.36, 0.18, 0.10, 1.0), roughness=0.45)
    m_cheek = make_mat("LionCheek", (0.98, 0.54, 0.50, 1.0), roughness=0.70)
    m_eye = make_mat("LionEye", (0.04, 0.04, 0.06, 1.0), roughness=0.06, coat=0.8)
    m_glint = make_mat("LionGlint", (1, 1, 1, 1), roughness=0.05, emissive=(1, 1, 1, 1))

    arm = setup_armature(
        "LionRig",
        [
            ("Root", (0, 0, 0), (0, 0, 0.3), None),
            ("Body", (0, 0, 0.45), (0, 0, 1.1), "Root"),
            ("Head", (0, -0.18, 1.15), (0, -0.18, 1.9), "Body"),
            ("EyelidL", (0.24, -0.66, 1.56), (0.24, -0.76, 1.56), "Head"),
            ("EyelidR", (-0.24, -0.66, 1.56), (-0.24, -0.76, 1.56), "Head"),
            ("Tail", (0, 0.65, 0.55), (0, 1.25, 0.95), "Body"),
        ],
    )

    # Sturdy cute cub torso + cream belly + 4 chubby paws
    bind_to_bone(arm, add_sphere("Torso", (0, 0.08, 0.66), (0.58, 0.70, 0.54), m_gold), "Body")
    bind_to_bone(arm, add_sphere("Belly", (0, -0.14, 0.56), (0.42, 0.46, 0.38), m_cream), "Body")
    for lname, pos in [("FL", (0.34, -0.34, 0.24)), ("FR", (-0.34, -0.34, 0.24)), ("BL", (0.36, 0.42, 0.24)), ("BR", (-0.36, 0.42, 0.24))]:
        bind_to_bone(arm, add_cone(f"Leg{lname}", pos, 0.19, 0.17, 0.48, m_gold), "Body")
        bind_to_bone(arm, add_sphere(f"Paw{lname}", (pos[0], pos[1] - 0.05, 0.10), (0.21, 0.24, 0.12), m_cream), "Body")

    # Distinctive scalloped caramel-amber clay mane (12 plump petals framing the cub face!)
    for i in range(12):
        a = (i / 12) * math.pi * 2
        mx = math.cos(a) * 0.66
        mz = 1.46 + math.sin(a) * 0.64
        bind_to_bone(arm, add_sphere(f"Mane{i}", (mx, -0.18, mz), (0.27, 0.24, 0.27), m_mane, segs=14, rings=10), "Head")

    # Friendly cub head, rounded ears, cream muzzle, brown triangle nose, glossy eyes
    bind_to_bone(arm, add_sphere("HeadMesh", (0, -0.22, 1.46), (0.54, 0.52, 0.50), m_gold, segs=24, rings=16), "Head")
    for sx in (1, -1):
        bind_to_bone(arm, add_sphere(f"Ear{sx}", (sx * 0.46, -0.16, 1.92), (0.18, 0.12, 0.18), m_gold), "Head")
        bind_to_bone(arm, add_sphere(f"EarIn{sx}", (sx * 0.46, -0.23, 1.92), (0.10, 0.06, 0.10), m_cream), "Head")
        bind_to_bone(arm, add_sphere(f"Eye{sx}", (sx * 0.22, -0.68, 1.54), (0.095, 0.08, 0.105), m_eye), "Head")
        bind_to_bone(arm, add_sphere(f"Glint{sx}", (sx * 0.25, -0.75, 1.58), (0.032, 0.025, 0.034), m_glint), "Head")
        bind_to_bone(arm, add_sphere(f"Lid{sx}", (sx * 0.22, -0.68, 1.59), (0.11, 0.095, 0.06), m_gold), f"Eyelid{'L' if sx > 0 else 'R'}")
        bind_to_bone(arm, add_sphere(f"Cheek{sx}", (sx * 0.34, -0.60, 1.36), (0.12, 0.08, 0.09), m_cheek), "Head")

    # Sculpted cream snout muzzle + cute brown button nose
    bind_to_bone(arm, add_sphere("MuzzleL", (0.10, -0.71, 1.35), (0.15, 0.13, 0.12), m_cream), "Head")
    bind_to_bone(arm, add_sphere("MuzzleR", (-0.10, -0.71, 1.35), (0.15, 0.13, 0.12), m_cream), "Head")
    bind_to_bone(arm, add_sphere("Nose", (0, -0.79, 1.43), (0.10, 0.08, 0.075), m_nose), "Head")

    # Curved lion tail with fluffy caramel tuft
    bind_to_bone(arm, add_cone("TailStem", (0, 0.92, 0.72), 0.06, 0.05, 0.65, m_gold, rot=(math.radians(-55), 0, 0)), "Tail")
    bind_to_bone(arm, add_sphere("TailTuft", (0, 1.22, 0.96), (0.17, 0.20, 0.17), m_mane), "Tail")

    def idle(kf):
        for f, sc in [(1, (1, 1, 1)), (34, (1.03, 1.02, 0.98)), (68, (1, 1, 1))]:
            kf("Body", f, scale=sc)
        for f, tz in [(1, -12), (34, 14), (68, -12)]:
            kf("Tail", f, rot_deg=(0, 0, tz))
        for f, s in [(1, 1), (42, 1), (46, 2.3), (50, 1), (68, 1)]:
            kf("EyelidL", f, scale=(1, 1, s))
            kf("EyelidR", f, scale=(1, 1, s))

    def happy(kf):
        for f, z, sc in [
            (1, 0, (1, 1, 1)),
            (6, -0.04, (1.1, 1.1, 0.88)),
            (15, 0.44, (0.93, 0.93, 1.1)),
            (24, 0, (1.06, 1.06, 0.94)),
            (34, 0, (1, 1, 1)),
        ]:
            kf("Root", f, loc=(0, 0, z), scale=sc)
        for f, hx in [(1, 0), (14, -14), (24, 8), (34, 0)]:
            kf("Head", f, rot_deg=(hx, 0, 0))

    def react(kf):
        # Playful cub pounce + cute head lift for gentle baby roar!
        for f, y, z, rx in [(1, 0, 0, 0), (7, 0.08, -0.04, 12), (16, -0.14, 0.28, -14), (26, 0, 0, 4), (34, 0, 0, 0)]:
            kf("Root", f, loc=(0, y, z))
            kf("Head", f, rot_deg=(rx, 0, 0))
        for f, tz in [(1, 0), (10, 26), (22, -26), (34, 0)]:
            kf("Tail", f, rot_deg=(0, 0, tz))

    bake_actions(arm, [("Idle", 68, idle), ("Happy", 34, happy), ("React", 34, react)])
    export_glb("lion.glb", animated=True)


# =========================================================================
# 3. SCULPTED PUPPY DOG (dog.glb)
# =========================================================================
def build_dog():
    reset_scene()
    m_tan = make_mat("DogTan", (0.82, 0.56, 0.30, 1.0), roughness=0.72)
    m_ear = make_mat("DogEar", (0.45, 0.25, 0.12, 1.0), roughness=0.75)
    m_cream = make_mat("DogCream", (0.98, 0.92, 0.82, 1.0), roughness=0.74)
    m_red = make_mat("DogCollar", (0.92, 0.26, 0.30, 1.0), roughness=0.55)
    m_eye = make_mat("DogEye", (0.04, 0.04, 0.06, 1.0), roughness=0.06, coat=0.8)
    m_glint = make_mat("DogGlint", (1, 1, 1, 1), roughness=0.05, emissive=(1, 1, 1, 1))

    arm = setup_armature(
        "DogRig",
        [
            ("Root", (0, 0, 0), (0, 0, 0.25), None),
            ("Body", (0, 0, 0.4), (0, 0, 0.9), "Root"),
            ("Tail", (0, 0.5, 0.55), (0, 0.85, 0.85), "Body"),
        ],
    )
    bind_to_bone(arm, add_sphere("Torso", (0, 0.05, 0.52), (0.42, 0.54, 0.40), m_tan), "Body")
    bind_to_bone(arm, add_sphere("Head", (0, -0.34, 0.98), (0.42, 0.42, 0.40), m_tan), "Body")
    bind_to_bone(arm, add_sphere("Muzzle", (0, -0.68, 0.88), (0.20, 0.18, 0.14), m_cream), "Body")
    bind_to_bone(arm, add_sphere("Nose", (0, -0.84, 0.93), (0.08, 0.06, 0.06), m_eye), "Body")
    bind_to_bone(arm, add_cone("Collar", (0, -0.22, 0.72), 0.30, 0.28, 0.10, m_red), "Body")
    for sx in (1, -1):
        bind_to_bone(arm, add_sphere(f"Ear{sx}", (sx * 0.42, -0.30, 0.88), (0.14, 0.18, 0.32), m_ear, rot=(0, math.radians(sx * 16), 0)), "Body")
        bind_to_bone(arm, add_sphere(f"Eye{sx}", (sx * 0.17, -0.69, 1.06), (0.075, 0.065, 0.085), m_eye), "Body")
        bind_to_bone(arm, add_sphere(f"Glint{sx}", (sx * 0.19, -0.74, 1.09), (0.025, 0.02, 0.028), m_glint), "Body")
        for ly in (-0.24, 0.34):
            bind_to_bone(arm, add_cone(f"Leg{sx}_{ly}", (sx * 0.24, ly, 0.20), 0.12, 0.11, 0.40, m_tan), "Body")
    bind_to_bone(arm, add_cone("TailMesh", (0, 0.66, 0.68), 0.07, 0.04, 0.42, m_ear, rot=(math.radians(-42), 0, 0)), "Tail")

    def idle(kf):
        for f, tz in [(1, -18), (16, 18), (32, -18)]:
            kf("Tail", f, rot_deg=(0, 0, tz))

    bake_actions(arm, [("Idle", 32, idle)])
    export_glb("dog.glb", animated=True)


# =========================================================================
# 4. ALL 16 SCULPTED FRUITS, TOYS, SHAPES & CLASSROOM OBJECTS (objects.glb)
# =========================================================================
def build_objects_pack():
    reset_scene()

    def make_group(name):
        bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
        e = bpy.context.active_object
        e.name = name
        return e

    def attach(parent, obj):
        obj.parent = parent
        return obj

    # Materials
    m_apple = make_mat("AppleRed", (0.88, 0.12, 0.14, 1.0), roughness=0.34, coat=0.45)
    m_stem = make_mat("WoodStem", (0.38, 0.22, 0.10, 1.0), roughness=0.78)
    m_leaf = make_mat("LeafGreen", (0.22, 0.68, 0.26, 1.0), roughness=0.62)
    m_banana = make_mat("BananaYellow", (0.98, 0.82, 0.18, 1.0), roughness=0.48)
    m_straw = make_mat("StrawRed", (0.92, 0.15, 0.24, 1.0), roughness=0.44)
    m_seed = make_mat("StrawSeed", (0.98, 0.88, 0.36, 1.0), roughness=0.55)
    m_carrot = make_mat("CarrotOrange", (0.96, 0.44, 0.08, 1.0), roughness=0.62)
    m_pencil = make_mat("PencilYellow", (0.98, 0.76, 0.16, 1.0), roughness=0.55)
    m_wood = make_mat("WoodTan", (0.90, 0.74, 0.54, 1.0), roughness=0.72)
    m_silver = make_mat("MetalSilver", (0.78, 0.82, 0.86, 1.0), roughness=0.28, metallic=0.7)
    m_pink = make_mat("EraserPink", (0.98, 0.58, 0.70, 1.0), roughness=0.68)
    m_lead = make_mat("Graphite", (0.14, 0.15, 0.18, 1.0), roughness=0.40)
    m_blue = make_mat("ClayBlue", (0.24, 0.58, 0.96, 1.0), roughness=0.56)
    m_white = make_mat("ClayWhite", (0.98, 0.97, 0.94, 1.0), roughness=0.64)
    m_gold = make_mat("StarGold", (1.0, 0.80, 0.16, 1.0), roughness=0.38, coat=0.3)
    m_flower_p = make_mat("FlowerPink", (0.98, 0.45, 0.68, 1.0), roughness=0.58)
    m_balloon = make_mat("BalloonCoral", (0.98, 0.34, 0.42, 1.0), roughness=0.22, coat=0.7)
    m_tri = make_mat("ShapeCoral", (0.98, 0.40, 0.30, 1.0), roughness=0.55)
    m_sq = make_mat("ShapeGreen", (0.26, 0.76, 0.42, 1.0), roughness=0.55)
    m_crayon = make_mat("CrayonBerry", (0.96, 0.32, 0.52, 1.0), roughness=0.55)
    m_dark = make_mat("InkDark", (0.20, 0.18, 0.24, 1.0), roughness=0.55)

    # 1. APPLE — Authentic dimpled heart-apple silhouette + curved stem + sculpted leaf!
    g = make_group("Obj_apple")
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=18, radius=0.48, location=(0, 0, 0.44))
    ap = bpy.context.active_object
    ap.name = "AppleBody"
    for v in ap.data.vertices:
        x, y, z = v.co.x, v.co.y, v.co.z
        r = math.hypot(x, y)
        # Slightly wider shoulders at top, gently narrower at base
        taper = 1.06 if z > 0 else 0.88
        v.co.x *= taper
        v.co.y *= taper
        # Classic top & bottom apple dimple indentation!
        if r < 0.28:
            indent = (1.0 - r / 0.28) ** 2
            if z > 0.15:
                v.co.z -= indent * 0.19
            elif z < -0.15:
                v.co.z += indent * 0.12
    ap.data.materials.append(m_apple)
    attach(g, set_smooth(ap))
    attach(g, add_cone("AppleStem", (0.02, 0, 0.88), 0.045, 0.032, 0.26, m_stem, rot=(0, math.radians(14), 0)))
    leaf = add_sphere("AppleLeaf", (0.22, 0, 0.90), (0.20, 0.09, 0.045), m_leaf, rot=(0, math.radians(-24), math.radians(18)))
    attach(g, leaf)

    # 2. BANANA — Authentic curved crescent yellow banana with brown tips!
    g = make_group("Obj_banana")
    cu = bpy.data.curves.new("BananaCurve", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.145
    cu.bevel_resolution = 5
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    pts = [
        ((-0.44, 0, 0.62), 0.35),
        ((-0.18, 0, 0.28), 1.05),
        ((0.20, 0, 0.26), 1.02),
        ((0.46, 0, 0.56), 0.42),
    ]
    sp.bezier_points.add(len(pts) - 1)
    for bp, (co, rad) in zip(sp.bezier_points, pts):
        bp.co = Vector(co)
        bp.radius = rad
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    bobj = bpy.data.objects.new("BananaBody", cu)
    bpy.context.collection.objects.link(bobj)
    bpy.context.view_layer.objects.active = bobj
    bobj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    bobj = bpy.context.active_object
    bobj.data.materials.append(m_banana)
    attach(g, set_smooth(bobj))
    attach(g, add_cone("BananaStem", (-0.48, 0, 0.68), 0.055, 0.04, 0.14, m_stem, rot=(0, math.radians(-38), 0)))
    attach(g, add_sphere("BananaTip", (0.48, 0, 0.59), (0.05, 0.05, 0.05), m_stem))

    # 3. STRAWBERRY — Plump tapered berry + 14 golden seeds + 5-leaf green crown!
    g = make_group("Obj_strawberry")
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=16, radius=0.44, location=(0, 0, 0.44))
    sb = bpy.context.active_object
    sb.name = "StrawBody"
    for v in sb.data.vertices:
        # Broad rounded shoulders at top, plump pointed tip at bottom
        t = (v.co.z + 0.44) / 0.88  # 0 bottom .. 1 top
        w = 0.28 + 0.86 * (t ** 0.55)
        v.co.x *= w
        v.co.y *= w
        v.co.z *= 1.08
    sb.data.materials.append(m_straw)
    attach(g, set_smooth(sb))
    # Dotted golden seeds
    for ring_i, (z_off, rad, cnt) in enumerate([(0.26, 0.25, 5), (0.46, 0.38, 6), (0.64, 0.42, 6)]):
        for k in range(cnt):
            ang = (k / cnt) * math.pi * 2 + ring_i * 0.5
            attach(g, add_sphere(f"Seed{ring_i}_{k}", (math.cos(ang) * rad, math.sin(ang) * rad, z_off), (0.032, 0.032, 0.045), m_seed, segs=8, rings=6))
    # 5-leaf green calyx crown + stem
    for k in range(5):
        ang = (k / 5) * math.pi * 2
        attach(g, add_sphere(f"Calyx{k}", (math.cos(ang) * 0.22, math.sin(ang) * 0.22, 0.86), (0.18, 0.10, 0.04), m_leaf, rot=(0, 0, ang), segs=10, rings=8))
    attach(g, add_cone("StrawStem", (0, 0, 0.96), 0.04, 0.03, 0.16, m_leaf))

    # 4. CARROT — Tapered grooved orange carrot + feathery 3-leaf green top!
    g = make_group("Obj_carrot")
    attach(g, add_cone("CarrotBody", (0, 0, 0.48), 0.05, 0.24, 0.86, m_carrot, verts=18))
    attach(g, add_sphere("CarrotShoulder", (0, 0, 0.90), (0.24, 0.24, 0.12), m_carrot))
    for k, ang in enumerate([-26, 0, 26]):
        attach(g, add_sphere(f"CarrotLeaf{k}", (math.sin(math.radians(ang)) * 0.12, 0, 1.12), (0.09, 0.07, 0.24), m_leaf, rot=(0, math.radians(ang), 0)))

    # 5. PENCIL — Hexagonal yellow shaft + silver ferrule + pink eraser + wood cone + lead tip
    g = make_group("Obj_pencil")
    attach(g, add_cone("PencilShaft", (0, 0, 0.54), 0.12, 0.12, 0.78, m_pencil, verts=6))
    attach(g, add_cone("PencilFerrule", (0, 0, 0.12), 0.125, 0.125, 0.12, m_silver, verts=14))
    attach(g, add_sphere("PencilEraser", (0, 0, 0.04), (0.12, 0.12, 0.09), m_pink))
    attach(g, add_cone("PencilWood", (0, 0, 1.05), 0.12, 0.035, 0.26, m_wood, verts=14))
    attach(g, add_cone("PencilLead", (0, 0, 1.21), 0.036, 0.005, 0.09, m_lead, verts=10))
    g.rotation_euler = (0, math.radians(-22), 0)

    # 6. ERASER — Rounded pastel-blue & pink two-tone eraser in crisp white sleeve
    g = make_group("Obj_eraser")
    attach(g, add_box("EraserPinkPart", (-0.18, 0, 0.26), (0.42, 0.42, 0.34), m_pink, bevel=0.06))
    attach(g, add_box("EraserBluePart", (0.22, 0, 0.26), (0.36, 0.42, 0.34), m_blue, bevel=0.06))
    attach(g, add_box("EraserSleeve", (0.04, 0, 0.26), (0.40, 0.46, 0.37), m_white, bevel=0.03))

    # 7. RULER — Rounded wooden ruler with crisp dark tick marks
    g = make_group("Obj_ruler")
    attach(g, add_box("RulerBar", (0, 0, 0.24), (1.12, 0.34, 0.14), m_wood, bevel=0.03))
    for k in range(-4, 5):
        attach(g, add_box(f"Tick{k}", (k * 0.11, -0.10, 0.31), (0.025, 0.12 if k % 2 == 0 else 0.08, 0.02), m_dark, bevel=0))

    # 8. CRAYON — Chunky berry crayon with cream wrapper & dark stripes
    g = make_group("Obj_crayon")
    attach(g, add_cone("CrayonBody", (0, 0, 0.44), 0.14, 0.14, 0.72, m_crayon, verts=16))
    attach(g, add_cone("CrayonTip", (0, 0, 0.92), 0.14, 0.03, 0.26, m_crayon, verts=16))
    attach(g, add_cone("CrayonWrap", (0, 0, 0.44), 0.146, 0.146, 0.42, m_white, verts=16))
    attach(g, add_cone("CrayonBand1", (0, 0, 0.58), 0.149, 0.149, 0.06, m_dark, verts=16))
    attach(g, add_cone("CrayonBand2", (0, 0, 0.30), 0.149, 0.149, 0.06, m_dark, verts=16))
    g.rotation_euler = (0, math.radians(18), 0)

    # 9. BOOK — Hardcover storybook with cream pages & gold cover badge
    g = make_group("Obj_book")
    attach(g, add_box("BookCover", (0, 0, 0.20), (0.76, 0.94, 0.22), m_blue, bevel=0.04))
    attach(g, add_box("BookPages", (0.04, 0, 0.20), (0.70, 0.86, 0.16), m_white, bevel=0.02))
    attach(g, add_sphere("BookBadge", (0, 0, 0.32), (0.16, 0.16, 0.03), m_gold))

    # 10. BALL — Bright colourful beach ball with alternating panels & white caps
    g = make_group("Obj_ball")
    attach(g, add_sphere("BallBase", (0, 0, 0.46), (0.45, 0.45, 0.45), m_white, segs=24, rings=16))
    for k, mat in enumerate([m_apple, m_blue, m_gold]):
        ang = (k / 3) * math.pi
        stripe = add_sphere(f"BallStripe{k}", (0, 0, 0.46), (0.465, 0.18, 0.465), mat, rot=(0, 0, ang), segs=18, rings=14)
        attach(g, stripe)
    attach(g, add_sphere("BallCapTop", (0, 0, 0.90), (0.13, 0.13, 0.05), m_white))

    # 11. STAR — True puffy 5-pointed clay star!
    g = make_group("Obj_star")
    cu_s = bpy.data.curves.new("StarCurve", "CURVE")
    cu_s.dimensions = "2D"
    cu_s.fill_mode = "BOTH"
    cu_s.extrude = 0.12
    cu_s.bevel_depth = 0.07
    cu_s.bevel_resolution = 4
    sp_s = cu_s.splines.new("POLY")
    sp_s.points.add(9)
    sp_s.use_cyclic_u = True
    for i in range(10):
        ang = math.pi / 2 + (i / 10) * math.pi * 2
        rad = 0.50 if i % 2 == 0 else 0.23
        sp_s.points[i].co = (math.cos(ang) * rad, math.sin(ang) * rad, 0, 1)
    sobj = bpy.data.objects.new("StarMesh", cu_s)
    bpy.context.collection.objects.link(sobj)
    sobj.location = (0, 0, 0.52)
    sobj.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.objects.active = sobj
    sobj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    sobj = bpy.context.active_object
    sobj.data.materials.append(m_gold)
    attach(g, set_smooth(sobj))

    # 12. FLOWER — Green stem + 2 leaves + 6 plump pink petals + sunny center
    g = make_group("Obj_flower")
    attach(g, add_cone("FlowerStem", (0, 0, 0.28), 0.055, 0.045, 0.56, m_leaf))
    attach(g, add_sphere("FlowerLeafL", (0.18, 0, 0.24), (0.16, 0.08, 0.045), m_leaf, rot=(0, math.radians(-28), 0)))
    attach(g, add_sphere("FlowerLeafR", (-0.18, 0, 0.32), (0.16, 0.08, 0.045), m_leaf, rot=(0, math.radians(28), 0)))
    attach(g, add_sphere("FlowerCenter", (0, -0.05, 0.72), (0.19, 0.14, 0.19), m_gold))
    for k in range(6):
        ang = (k / 6) * math.pi * 2
        attach(g, add_sphere(f"Petal{k}", (math.cos(ang) * 0.28, 0, 0.72 + math.sin(ang) * 0.28), (0.18, 0.09, 0.18), m_flower_p))

    # 13. BALLOON — Glossy teardrop balloon + knot + ribbon string
    g = make_group("Obj_balloon")
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=16, radius=0.48, location=(0, 0, 0.72))
    bl = bpy.context.active_object
    bl.name = "BalloonBulb"
    for v in bl.data.vertices:
        t = (v.co.z + 0.48) / 0.96
        w = 0.58 + 0.46 * (t ** 0.45)
        v.co.x *= w
        v.co.y *= w
        v.co.z *= 1.18
    bl.data.materials.append(m_balloon)
    attach(g, set_smooth(bl))
    attach(g, add_cone("BalloonKnot", (0, 0, 0.12), 0.09, 0.04, 0.11, m_balloon))
    attach(g, add_cone("BalloonString", (0, 0, -0.34), 0.018, 0.018, 0.85, m_white))

    # 14. CIRCLE — Thick rounded-bevel sky-blue toy block disc
    g = make_group("Obj_circle")
    attach(g, add_cone("CircleDisc", (0, 0, 0.48), 0.46, 0.46, 0.24, m_blue, rot=(math.radians(90), 0, 0), verts=28))

    # 15. TRIANGLE — Thick rounded-bevel coral triangular toy block (NOT a pointy traffic cone!)
    g = make_group("Obj_triangle")
    cu_t = bpy.data.curves.new("TriCurve", "CURVE")
    cu_t.dimensions = "2D"
    cu_t.fill_mode = "BOTH"
    cu_t.extrude = 0.12
    cu_t.bevel_depth = 0.06
    cu_t.bevel_resolution = 4
    sp_t = cu_t.splines.new("POLY")
    sp_t.points.add(2)
    sp_t.use_cyclic_u = True
    for i, (tx, ty) in enumerate([(0.0, 0.48), (-0.46, -0.34), (0.46, -0.34)]):
        sp_t.points[i].co = (tx, ty, 0, 1)
    tobj = bpy.data.objects.new("TriMesh", cu_t)
    bpy.context.collection.objects.link(tobj)
    tobj.location = (0, 0, 0.46)
    tobj.rotation_euler = (math.radians(90), 0, 0)
    bpy.context.view_layer.objects.active = tobj
    tobj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    tobj = bpy.context.active_object
    tobj.data.materials.append(m_tri)
    attach(g, set_smooth(tobj))

    # 16. SQUARE — Thick rounded-bevel grass-green toy square block
    g = make_group("Obj_square")
    attach(g, add_box("SquareBlock", (0, 0, 0.46), (0.76, 0.28, 0.76), m_sq, bevel=0.08))

    export_glb("objects.glb", animated=False)


build_rabbit()
build_lion()
build_dog()
build_objects_pack()
print("ALL sculpted Little Number World GLB assets exported cleanly!")
