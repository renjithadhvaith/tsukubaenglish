"""
Moonlit River (Paper Boat) — Blender 4.5.10 LTS Cycles 3D Miniature Diorama Renderer
====================================================================================
Builds a cohesive 3/4 elevated isometric stylized 3D miniature Japanese river world
(Studio Ghibli / Ponyo painterly warmth + crisp turquoise caustic water + tactile
rounded miniature props + real moonlight & warm practical lantern bounce lighting).

Every shoreline point and landmark aligns 1:1 with `tools/paperboat/src/riverLayout.ts`
(WORLD_W = 1600, WORLD_H = 900) via an orthographic 34-degree tilted isometric camera.

Usage:
  blender --background --python tools/paperboat/blender/render_moonlit_river.py -- --mode test
  blender --background --python tools/paperboat/blender/render_moonlit_river.py -- --mode all
"""

import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Vector, Euler, Matrix

# ---------------------------------------------------------------------------
# Parse CLI arguments after "--"
# ---------------------------------------------------------------------------
argv = sys.argv
if "--" in argv:
    argv = argv[argv.index("--") + 1 :]
else:
    argv = []

MODE = "test"
SAMPLES = 36
OUT_DIR = os.path.abspath("tools/paperboat/blender/renders")

for i, arg in enumerate(argv):
    if arg == "--mode" and i + 1 < len(argv):
        MODE = argv[i + 1]
    elif arg == "--samples" and i + 1 < len(argv):
        SAMPLES = int(argv[i + 1])
    elif arg == "--out" and i + 1 < len(argv):
        OUT_DIR = os.path.abspath(argv[i + 1])

os.makedirs(OUT_DIR, exist_ok=True)

# ---------------------------------------------------------------------------
# Exact coordinate mapping to tools/paperboat/src/riverLayout.ts
# ---------------------------------------------------------------------------
WORLD_W = 1600.0
WORLD_H = 900.0
SKY_BOTTOM_Y = 195.0

CAM_TILT_DEG = 34.0
CAM_TILT_RAD = math.radians(CAM_TILT_DEG)
COS_TILT = math.cos(CAM_TILT_RAD)
SIN_TILT = math.sin(CAM_TILT_RAD)


def wx_to_bx(wx: float) -> float:
    return (wx - WORLD_W * 0.5) / 100.0


def wy_to_by(wy: float) -> float:
    return (WORLD_H * 0.5 - wy) / (100.0 * COS_TILT)


def world_to_blender(wx: float, wy: float, z: float = 0.0) -> Vector:
    return Vector((wx_to_bx(wx), wy_to_by(wy), z))


def get_north_bank_y(x: float) -> float:
    t = max(0.0, min(1.0, x / WORLD_W))
    base = 248.0
    wave1 = math.sin(t * math.pi * 2.1 - 0.5) * 34.0
    wave2 = math.cos(t * math.pi * 3.8 + 0.4) * 14.0
    promontory = math.exp(-((x - 760.0) / 105.0) ** 2) * 28.0
    torii_cove = -math.exp(-((x - 1150.0) / 160.0) ** 2) * 26.0
    return base + wave1 + wave2 + promontory + torii_cove


def get_river_north_y(x: float) -> float:
    bridge_pinch = math.exp(-((x - 410.0) / 110.0) ** 2) * 68.0
    return max(SKY_BOTTOM_Y + 24.0, get_north_bank_y(x) + bridge_pinch)


def get_river_south_y(x: float) -> float:
    t = max(0.0, min(1.0, x / WORLD_W))
    base = 812.0
    wave1 = math.sin(t * math.pi * 1.9 + 0.6) * 30.0
    wave2 = math.cos(t * math.pi * 3.4 - 0.5) * 14.0
    frog_cove = math.exp(-((x - 560.0) / 150.0) ** 2) * 24.0
    rock_cove = math.exp(-((x - 1220.0) / 180.0) ** 2) * 22.0
    bridge_pinch = -math.exp(-((x - 410.0) / 110.0) ** 2) * 55.0
    return min(WORLD_H - 28.0, base + wave1 + wave2 + frog_cove + rock_cove + bridge_pinch)


LANDMARKS = {
    "dock": (118.0, 590.0),
    "bridge": (410.0, 528.0),
    "stone_lantern": (760.0, 236.0),
    "island": (825.0, 558.0),
    "frog": (565.0, 745.0),
    "torii": (1165.0, 382.0),
    "torii_left": (1112.0, 405.0),
    "torii_right": (1218.0, 378.0),
    "rock_a": (1150.0, 632.0),
    "rock_b": (1298.0, 716.0),
    "pump": (258.0, get_river_north_y(258.0) - 18.0),
    "sluice": (1345.0, get_river_north_y(1345.0) - 18.0),
    "boat": (260.0, 590.0),
    "bank_lanterns": [
        (185.0, 238.0),
        (585.0, 222.0),
        (965.0, 215.0),
        (1380.0, 220.0),
        (260.0, 842.0),
        (760.0, 848.0),
        (1030.0, 845.0),
        (1445.0, 832.0),
    ],
}

# ---------------------------------------------------------------------------
# Scene Reset & Cycles Configuration (§ F08 Premium Light)
# ---------------------------------------------------------------------------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.025
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 3
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False

    scene.render.resolution_x = 1600
    scene.render.resolution_y = 900
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = True

    # Filmic / AgX punchy storybook color grade
    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.view_settings.exposure = 0.25
    scene.view_settings.gamma = 1.0

    # Deep twilight-indigo ambient world (never pure black!)
    world = bpy.data.worlds.new("MoonlitWorld")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.045, 0.11, 0.22, 1.0)
    bg.inputs["Strength"].default_value = 0.65
    out = nt.nodes.new("ShaderNodeOutputWorld")
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    return scene


def setup_compositor(scene):
    """Gentle Fog Glow bloom on warm lantern flames only (Cinema Prompt § F08)."""
    scene.use_nodes = True
    nt = scene.node_tree
    nt.nodes.clear()

    rl = nt.nodes.new("CompositorNodeRLayers")
    glare = nt.nodes.new("CompositorNodeGlare")
    glare.glare_type = "FOG_GLOW"
    glare.quality = "MEDIUM"
    glare.threshold = 1.6
    glare.mix = -0.35
    glare.size = 7

    comp = nt.nodes.new("CompositorNodeComposite")
    nt.links.new(rl.outputs["Image"], glare.inputs["Image"])
    nt.links.new(glare.outputs["Image"], comp.inputs["Image"])


def get_or_create_collection(name: str):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def link_obj(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# Procedural Stylized PBR Materials (tactile, micro-textured, zero flat plastic)
# ---------------------------------------------------------------------------
def make_grass_material(name="Mat_GhibliGrass"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.78
    bsdf.inputs["Specular IOR Level"].default_value = 0.22

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise_big = nt.nodes.new("ShaderNodeTexNoise")
    noise_big.inputs["Scale"].default_value = 1.8
    noise_big.inputs["Detail"].default_value = 5.0
    noise_big.inputs["Roughness"].default_value = 0.65

    noise_fine = nt.nodes.new("ShaderNodeTexNoise")
    noise_fine.inputs["Scale"].default_value = 18.0
    noise_fine.inputs["Detail"].default_value = 6.0

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.045, 0.19, 0.08, 1.0)  # deep mossy emerald
    e1 = ramp.color_ramp.elements.new(0.55)
    e1.color = (0.11, 0.36, 0.11, 1.0)  # lush Ghibli meadow green
    ramp.color_ramp.elements[1].position = 0.82
    ramp.color_ramp.elements[1].color = (0.28, 0.54, 0.14, 1.0)  # warm sunlit/moonlit lime tips

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.28
    bump.inputs["Distance"].default_value = 0.04

    nt.links.new(tc.outputs["Object"], noise_big.inputs["Vector"])
    nt.links.new(tc.outputs["Object"], noise_fine.inputs["Vector"])
    nt.links.new(noise_big.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(noise_fine.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_cliff_stone_material(name="Mat_CliffStone"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.82
    bsdf.inputs["Specular IOR Level"].default_value = 0.25

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.2, 1.2, 3.2)  # horizontal sedimentary strata

    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 3.2

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 6.5
    noise.inputs["Detail"].default_value = 7.0

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.15
    ramp.color_ramp.elements[0].color = (0.09, 0.12, 0.16, 1.0)  # deep wet slate crevice
    e1 = ramp.color_ramp.elements.new(0.50)
    e1.color = (0.22, 0.25, 0.27, 1.0)  # warm coastal grey-brown stone
    ramp.color_ramp.elements[1].position = 0.85
    ramp.color_ramp.elements[1].color = (0.38, 0.36, 0.31, 1.0)  # warm sandstone highlight

    mix_bump = nt.nodes.new("ShaderNodeMath")
    mix_bump.operation = "MULTIPLY_ADD"
    mix_bump.inputs[1].default_value = 0.65

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.55
    bump.inputs["Distance"].default_value = 0.08

    nt.links.new(tc.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], vor.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(vor.outputs["Distance"], mix_bump.inputs[0])
    nt.links.new(noise.outputs["Fac"], mix_bump.inputs[2])
    nt.links.new(mix_bump.outputs["Value"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_river_boulder_material(name="Mat_RiverBoulder"):
    """Smooth rounded river stepping stones with mossy tops & wet dark base (like reference!)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.55

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    sep_n = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geom.outputs["Normal"], sep_n.inputs["Vector"])

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 9.0
    noise.inputs["Detail"].default_value = 6.0

    # Blend warm olive-tan river stone with moss on upward-facing tops
    mix_col = nt.nodes.new("ShaderNodeMix")
    mix_col.data_type = "RGBA"
    mix_col.inputs["A"].default_value = (0.28, 0.29, 0.23, 1.0)  # warm river boulder tan-grey
    mix_col.inputs["B"].default_value = (0.14, 0.34, 0.13, 1.0)  # soft moss crown

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.62
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.86
    ramp.color_ramp.elements[1].color = (0.75, 0.75, 0.75, 1.0)

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.25
    bump.inputs["Distance"].default_value = 0.03

    nt.links.new(sep_n.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix_col.inputs["Factor"])
    nt.links.new(mix_col.outputs["Result"], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_vermilion_lacquer_material(name="Mat_VermilionLacquer", color=(0.76, 0.11, 0.06, 1.0), coat=0.45):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = 0.34
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.18

    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 24.0
    noise.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.06
    bump.inputs["Distance"].default_value = 0.01
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_simple_pbr(name, color, roughness=0.55, metallic=0.0, emission=None, emission_strength=0.0, bump_strength=0.08):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    if bump_strength > 0:
        noise = nt.nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 22.0
        noise.inputs["Detail"].default_value = 4.0
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.012
        nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_water_material(name="Mat_TurquoiseCausticWater"):
    """Rich turquoise-sapphire stylized 3D river water with delicate organic Voronoi caustics (like reference)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.16
    bsdf.inputs["Specular IOR Level"].default_value = 0.68
    bsdf.inputs["Coat Weight"].default_value = 0.30
    bsdf.inputs["Coat Roughness"].default_value = 0.08

    tc = nt.nodes.new("ShaderNodeTexCoord")

    # Depth/color variation across the basin (luminous turquoise shallows -> deep moonlit sapphire center)
    noise_depth = nt.nodes.new("ShaderNodeTexNoise")
    noise_depth.inputs["Scale"].default_value = 0.65
    noise_depth.inputs["Detail"].default_value = 4.0

    ramp_depth = nt.nodes.new("ShaderNodeValToRGB")
    ramp_depth.color_ramp.elements[0].position = 0.20
    ramp_depth.color_ramp.elements[0].color = (0.018, 0.14, 0.28, 1.0)  # deep moonlit sapphire
    e1 = ramp_depth.color_ramp.elements.new(0.52)
    e1.color = (0.032, 0.30, 0.44, 1.0)  # rich cerulean-turquoise
    ramp_depth.color_ramp.elements[1].position = 0.85
    ramp_depth.color_ramp.elements[1].color = (0.08, 0.48, 0.56, 1.0)  # luminous aquamarine

    # Delicate, organically warped Voronoi caustic web (matching Renjith's reference photo!)
    mapping_c = nt.nodes.new("ShaderNodeMapping")
    mapping_c.inputs["Scale"].default_value = (1.6, 2.0, 1.0)

    noise_warp = nt.nodes.new("ShaderNodeTexNoise")
    noise_warp.inputs["Scale"].default_value = 2.1
    noise_warp.inputs["Detail"].default_value = 3.0

    mix_warp = nt.nodes.new("ShaderNodeMix")
    mix_warp.data_type = "VECTOR"
    mix_warp.inputs[0].default_value = 0.26

    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 2.6

    ramp_c = nt.nodes.new("ShaderNodeValToRGB")
    ramp_c.color_ramp.elements[0].position = 0.0
    ramp_c.color_ramp.elements[0].color = (0.62, 0.94, 1.0, 1.0)  # crisp delicate caustic filament
    ramp_c.color_ramp.elements[1].position = 0.055
    ramp_c.color_ramp.elements[1].color = (0.0, 0.0, 0.0, 1.0)

    mix_final = nt.nodes.new("ShaderNodeMix")
    mix_final.data_type = "RGBA"
    mix_final.blend_type = "ADD"
    mix_final.inputs[0].default_value = 0.28

    # Subtle water surface ripples bump
    noise_rip = nt.nodes.new("ShaderNodeTexNoise")
    noise_rip.inputs["Scale"].default_value = 7.5
    noise_rip.inputs["Detail"].default_value = 5.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.11
    bump.inputs["Distance"].default_value = 0.02

    nt.links.new(tc.outputs["Object"], noise_depth.inputs["Vector"])
    nt.links.new(noise_depth.outputs["Fac"], ramp_depth.inputs["Fac"])

    nt.links.new(tc.outputs["Object"], mapping_c.inputs["Vector"])
    nt.links.new(mapping_c.outputs["Vector"], noise_warp.inputs["Vector"])
    nt.links.new(mapping_c.outputs["Vector"], mix_warp.inputs[4])
    nt.links.new(noise_warp.outputs["Color"], mix_warp.inputs[5])
    nt.links.new(mix_warp.outputs[1], vor.inputs["Vector"])
    nt.links.new(vor.outputs["Distance"], ramp_c.inputs["Fac"])

    nt.links.new(ramp_depth.outputs["Color"], mix_final.inputs[6])
    nt.links.new(ramp_c.outputs["Color"], mix_final.inputs[7])
    nt.links.new(mix_final.outputs[2], bsdf.inputs["Base Color"])

    # Soft caustic shimmer
    nt.links.new(ramp_c.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 0.12

    nt.links.new(tc.outputs["Object"], noise_rip.inputs["Vector"])
    nt.links.new(noise_rip.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_washi_paper_material(name="Mat_WashiPaper"):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.94, 0.87, 0.72, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.78
    bsdf.inputs["Subsurface Weight"].default_value = 0.25
    bsdf.inputs["Emission Color"].default_value = (1.0, 0.72, 0.30, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 0.06
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_foam_material(name="Mat_ShoreFoam"):
    """Delicate broken seafoam curls using procedural noise alpha (zero solid white ribbon!)."""
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.86, 0.97, 1.0, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.45
    bsdf.inputs["Emission Color"].default_value = (0.76, 0.96, 1.0, 1.0)
    bsdf.inputs["Emission Strength"].default_value = 0.26

    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 14.0
    noise.inputs["Detail"].default_value = 5.0

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.36
    ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = (0.58, 0.58, 0.58, 1.0)

    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Alpha"])
    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


# ---------------------------------------------------------------------------
# Camera & Cinema Moonlit + Practical Lantern Lighting (§ F08)
# ---------------------------------------------------------------------------
def setup_camera_and_lights(col_lights):
    cam_data = bpy.data.cameras.new("IsoCamera")
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = 16.0
    cam_data.clip_start = 0.1
    cam_data.clip_end = 100.0
    cam_obj = bpy.data.objects.new("IsoCamera", cam_data)
    link_obj(cam_obj, col_lights)

    dist = 28.0
    cam_obj.location = (0.0, -dist * SIN_TILT, dist * COS_TILT)
    cam_obj.rotation_euler = Euler((CAM_TILT_RAD, 0.0, 0.0), "XYZ")
    bpy.context.scene.camera = cam_obj

    # 1. Cool Moonlit Silver-Blue Key Sun (upper-right, soft shadow angle)
    sun_data = bpy.data.lights.new("MoonKey", type="SUN")
    sun_data.energy = 2.3
    sun_data.color = (0.62, 0.80, 1.0)
    sun_data.angle = math.radians(6.5)
    sun_obj = bpy.data.objects.new("MoonKey", sun_data)
    sun_obj.rotation_euler = Euler((math.radians(46), math.radians(-18), math.radians(-38)), "XYZ")
    link_obj(sun_obj, col_lights)

    # 2. Gentle Warm Twilight Rim/Fill Sun from west-northwest (keeps shadows luminous!)
    fill_data = bpy.data.lights.new("TwilightFill", type="SUN")
    fill_data.energy = 0.65
    fill_data.color = (0.88, 0.72, 0.96)
    fill_data.angle = math.radians(24.0)
    fill_obj = bpy.data.objects.new("TwilightFill", fill_data)
    fill_obj.rotation_euler = Euler((math.radians(55), math.radians(28), math.radians(125)), "XYZ")
    link_obj(fill_obj, col_lights)

    return cam_obj


def add_warm_lantern_light(col, name, pos: Vector, energy=18.0, radius=0.18, color=(1.0, 0.66, 0.24)):
    ld = bpy.data.lights.new(name, type="POINT")
    ld.energy = energy
    ld.color = color
    ld.shadow_soft_size = radius
    lo = bpy.data.objects.new(name, ld)
    lo.location = pos
    link_obj(lo, col)
    return lo


# ---------------------------------------------------------------------------
# Geometry Helpers (Beveled handmade silhouettes, zero raw razor-sharp boxes)
# ---------------------------------------------------------------------------
def set_smooth(obj):
    if obj.type == "MESH" and obj.data:
        for p in obj.data.polygons:
            p.use_smooth = True


def add_bevel(obj, width=0.03, segments=2):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    return mod


def create_extruded_bank(name, x_samples, y_inner_fn, y_outer_fn, height, mat_cliff, mat_grass, col, flip_y=False):
    """
    Creates a sculpted 3D floating-island bank with:
    - Layered rocky cliff body extruded from z=-0.25 to z=height
    - Rounded overhanging lush moss-green grass cap on top
    - Subtle organic vertex displacement so no edge looks ruler-straight!
    """
    rng = random.Random(hash(name) & 0xFFFF)

    # 1. Rocky Cliff Base Mesh
    bm = bmesh.new()
    top_inner = []
    top_outer = []
    bot_inner = []
    bot_outer = []

    for wx in x_samples:
        yi = y_inner_fn(wx)
        yo = y_outer_fn(wx)
        bx = wx_to_bx(wx)
        by_i = wy_to_by(yi)
        by_o = wy_to_by(yo)

        # Gentle cliff height undulation
        h_var = height + math.sin(wx * 0.011) * 0.08 + math.cos(wx * 0.029) * 0.05
        # Slight rocky terrace crags along waterline
        crag = math.sin(wx * 0.065) * 0.04

        top_inner.append(bm.verts.new((bx, by_i + (crag if not flip_y else -crag), h_var)))
        top_outer.append(bm.verts.new((bx, by_o, h_var + 0.14)))
        bot_inner.append(bm.verts.new((bx, by_i + (0.12 if not flip_y else -0.12), -0.18)))
        bot_outer.append(bm.verts.new((bx, by_o, -0.18)))

    n = len(x_samples)
    for i in range(n - 1):
        if not flip_y:
            bm.faces.new((top_outer[i], top_outer[i + 1], top_inner[i + 1], top_inner[i]))
            bm.faces.new((top_inner[i], top_inner[i + 1], bot_inner[i + 1], bot_inner[i]))
        else:
            bm.faces.new((top_inner[i], top_inner[i + 1], top_outer[i + 1], top_outer[i]))
            bm.faces.new((bot_inner[i], bot_inner[i + 1], top_inner[i + 1], top_inner[i]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "_CliffMesh")
    bm.to_mesh(mesh)
    bm.free()

    cliff_obj = bpy.data.objects.new(name + "_Cliff", mesh)
    cliff_obj.data.materials.append(mat_cliff)
    link_obj(cliff_obj, col)
    set_smooth(cliff_obj)

    # 2. Lush Overhanging Grass Crown (slightly overlapping the cliff lip with rounded thickness!)
    bm2 = bmesh.new()
    g_top_in, g_top_out, g_bot_in, g_bot_out = [], [], [], []
    lip = 0.06 if not flip_y else -0.06
    for wx in x_samples:
        yi = y_inner_fn(wx)
        yo = y_outer_fn(wx)
        bx = wx_to_bx(wx)
        by_i = wy_to_by(yi) - lip
        by_o = wy_to_by(yo)
        h_var = height + math.sin(wx * 0.011) * 0.08 + math.cos(wx * 0.029) * 0.05
        crown_h = h_var + 0.14
        g_top_in.append(bm2.verts.new((bx, by_i, crown_h)))
        g_top_out.append(bm2.verts.new((bx, by_o, crown_h + 0.16)))
        g_bot_in.append(bm2.verts.new((bx, by_i + (0.04 if not flip_y else -0.04), h_var - 0.04)))
        g_bot_out.append(bm2.verts.new((bx, by_o, h_var)))

    for i in range(n - 1):
        if not flip_y:
            bm2.faces.new((g_top_out[i], g_top_out[i + 1], g_top_in[i + 1], g_top_in[i]))
            bm2.faces.new((g_top_in[i], g_top_in[i + 1], g_bot_in[i + 1], g_bot_in[i]))
        else:
            bm2.faces.new((g_top_in[i], g_top_in[i + 1], g_top_out[i + 1], g_top_out[i]))
            bm2.faces.new((g_bot_in[i], g_bot_in[i + 1], g_top_in[i + 1], g_top_in[i]))

    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    mesh2 = bpy.data.meshes.new(name + "_GrassMesh")
    bm2.to_mesh(mesh2)
    bm2.free()

    grass_obj = bpy.data.objects.new(name + "_Grass", mesh2)
    grass_obj.data.materials.append(mat_grass)
    link_obj(grass_obj, col)
    add_bevel(grass_obj, width=0.05, segments=2)
    set_smooth(grass_obj)

    return cliff_obj, grass_obj


def add_sculpted_boulder(col, name, loc: Vector, scale: Vector, rot_z: float, mat):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    rng = random.Random(hash(name) & 0xFFFF)
    for v in bm.verts:
        # Flatten top slightly like river stepping stones in Renjith's reference!
        x, y, z = v.co.x, v.co.y, v.co.z
        n1 = math.sin(x * 3.1 + rng.uniform(0, 0.3)) * math.cos(y * 2.9) * 0.14
        n2 = math.sin(z * 4.2 + x * 2.3) * 0.08
        if z > 0.35:
            z = 0.35 + (z - 0.35) * 0.38
        v.co = Vector((x * (1.0 + n1), y * (1.0 - n1 * 0.7 + n2), z))
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.scale = scale
    obj.rotation_euler = Euler((0.0, 0.0, rot_z), "XYZ")
    obj.data.materials.append(mat)
    link_obj(obj, col)
    set_smooth(obj)
    return obj


def add_foam_ring(col, name, loc: Vector, rx: float, ry: float, mat_foam):
    bm = bmesh.new()
    segs = 32
    inner = []
    outer = []
    for i in range(segs):
        a = (i / segs) * math.pi * 2.0
        wob = 1.0 + math.sin(a * 5.0) * 0.06
        inner.append(bm.verts.new((math.cos(a) * rx * 0.88 * wob, math.sin(a) * ry * 0.88 * wob, 0.015)))
        outer.append(bm.verts.new((math.cos(a) * rx * 1.12 * wob, math.sin(a) * ry * 1.12 * wob, 0.015)))
    for i in range(segs):
        j = (i + 1) % segs
        bm.faces.new((inner[i], outer[i], outer[j], inner[j]))
    mesh = bpy.data.meshes.new(name + "_Mesh")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    obj.location = loc
    obj.data.materials.append(mat_foam)
    link_obj(obj, col)
    return obj


def add_shrub_cluster(col, name, loc: Vector, scale: float, mat_leaf, mat_flower=None, rng=None):
    if rng is None:
        rng = random.Random(42)
    for k in range(3):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=2, radius=scale * rng.uniform(0.7, 1.15))
        for v in bm.verts:
            v.co.z *= 0.72
            v.co *= 1.0 + math.sin(v.co.x * 8.0 + k) * 0.12
        mesh = bpy.data.meshes.new(f"{name}_{k}_Mesh")
        bm.to_mesh(mesh)
        bm.free()
        o = bpy.data.objects.new(f"{name}_{k}", mesh)
        o.location = loc + Vector((rng.uniform(-scale, scale) * 0.7, rng.uniform(-scale, scale) * 0.5, scale * 0.35))
        o.data.materials.append(mat_leaf)
        link_obj(o, col)
        set_smooth(o)

    if mat_flower is not None:
        for f in range(4):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=scale * 0.22)
            fo = bpy.context.active_object
            fo.name = f"{name}_Flower_{f}"
            fo.location = loc + Vector((rng.uniform(-scale, scale) * 1.1, rng.uniform(-scale, scale) * 0.7, scale * 0.75))
            fo.data.materials.append(mat_flower)
            link_obj(fo, col)


def add_mini_bank_lantern(col, col_lights, name, loc: Vector, mat_wood, mat_glow):
    # Wooden post
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.045, depth=0.38)
    post = bpy.context.active_object
    post.name = name + "_Post"
    post.location = loc + Vector((0, 0, 0.19))
    post.data.materials.append(mat_wood)
    link_obj(post, col)

    # Warm paper lantern body
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.11)
    lamp = bpy.context.active_object
    lamp.name = name + "_Lamp"
    lamp.scale = (0.95, 0.95, 1.25)
    lamp.location = loc + Vector((0, 0, 0.44))
    lamp.data.materials.append(mat_glow)
    link_obj(lamp, col)
    set_smooth(lamp)

    # Little pagoda cap
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.16, radius2=0.02, depth=0.10)
    cap = bpy.context.active_object
    cap.name = name + "_Cap"
    cap.location = loc + Vector((0, 0, 0.59))
    cap.data.materials.append(mat_wood)
    link_obj(cap, col)

    add_warm_lantern_light(col_lights, name + "_Light", loc + Vector((0, 0, 0.48)), energy=26.0, radius=0.22)


# ---------------------------------------------------------------------------
# Hero 3D Landmarks
# ---------------------------------------------------------------------------
def build_water_layer(col, mats):
    # Main turquoise caustic water plane (starts below SKY_BOTTOM_Y)
    bm = bmesh.new()
    x0, x1 = wx_to_bx(-120.0), wx_to_bx(WORLD_W + 120.0)
    y_north = wy_to_by(SKY_BOTTOM_Y - 10.0)
    y_south = wy_to_by(WORLD_H + 140.0)
    v0 = bm.verts.new((x0, y_south, 0.0))
    v1 = bm.verts.new((x1, y_south, 0.0))
    v2 = bm.verts.new((x1, y_north, 0.0))
    v3 = bm.verts.new((x0, y_north, 0.0))
    bm.faces.new((v0, v1, v2, v3))
    mesh = bpy.data.meshes.new("WaterPlaneMesh")
    bm.to_mesh(mesh)
    bm.free()

    water_obj = bpy.data.objects.new("WaterPlane", mesh)
    water_obj.data.materials.append(mats["water"])
    link_obj(water_obj, col)

    # Shoreline foam ribbons along north & south riverbanks
    for side, fn, offset_y in [("NorthFoam", get_river_north_y, 6.0), ("SouthFoam", get_river_south_y, -6.0)]:
        bmf = bmesh.new()
        xs = [float(x) for x in range(-40, 1641, 20)]
        in_v, out_v = [], []
        for wx in xs:
            wy = fn(max(0.0, min(WORLD_W, wx)))
            in_v.append(bmf.verts.new((wx_to_bx(wx), wy_to_by(wy - offset_y * 0.4), 0.018)))
            out_v.append(bmf.verts.new((wx_to_bx(wx), wy_to_by(wy + offset_y * 1.6), 0.018)))
        for i in range(len(xs) - 1):
            bmf.faces.new((in_v[i], in_v[i + 1], out_v[i + 1], out_v[i]))
        mf = bpy.data.meshes.new(side + "_Mesh")
        bmf.to_mesh(mf)
        bmf.free()
        fo = bpy.data.objects.new(side, mf)
        fo.data.materials.append(mats["foam"])
        link_obj(fo, col)


def build_banks_layer(col, col_lights, mats):
    xs = [float(x) for x in range(-100, 1701, 24)]

    # North sculpted cliff & rolling meadow
    create_extruded_bank(
        "NorthBank",
        xs,
        lambda x: get_river_north_y(max(0.0, min(WORLD_W, x))),
        lambda x: SKY_BOTTOM_Y - 12.0 + math.sin(x * 0.005) * 10.0,
        height=0.52,
        mat_cliff=mats["cliff"],
        mat_grass=mats["grass"],
        col=col,
        flip_y=False,
    )

    # South foreground floating island bank
    create_extruded_bank(
        "SouthBank",
        xs,
        lambda x: get_river_south_y(max(0.0, min(WORLD_W, x))),
        lambda x: WORLD_H + 140.0,
        height=0.44,
        mat_cliff=mats["cliff"],
        mat_grass=mats["grass"],
        col=col,
        flip_y=True,
    )

    # Scatter shrubs, wildflowers, and bank boulders organically along both banks
    rng = random.Random(2026)
    flower_mats = [mats["flower_cream"], mats["flower_pink"], mats["flower_gold"]]
    for i in range(28):
        wx = 50.0 + i * 56.0 + rng.uniform(-16, 16)
        if abs(wx - 410) < 75 or abs(wx - 760) < 60 or abs(wx - 258) < 75 or abs(wx - 1345) < 75:
            continue
        wy = get_river_north_y(max(0.0, min(WORLD_W, wx))) - rng.uniform(18.0, 44.0)
        if wy < SKY_BOTTOM_Y + 4:
            continue
        loc = world_to_blender(wx, wy, 0.65)
        add_shrub_cluster(col, f"NShrub_{i}", loc, rng.uniform(0.14, 0.24), mats["foliage_mid"], rng.choice(flower_mats), rng)

    for i in range(22):
        wx = 60.0 + i * 70.0 + rng.uniform(-22, 22)
        if abs(wx - 410) < 85:
            continue
        wy = get_river_south_y(max(0.0, min(WORLD_W, wx))) + rng.uniform(22.0, 52.0)
        loc = world_to_blender(wx, wy, 0.56)
        add_shrub_cluster(col, f"SShrub_{i}", loc, rng.uniform(0.16, 0.27), mats["foliage_dark"], rng.choice(flower_mats), rng)

    # Mossy bank accent stones
    for idx, (wx, wy, sc) in enumerate([
        (135, 245, 0.26), (510, 232, 0.22), (890, 225, 0.28), (1250, 215, 0.24),
        (330, 825, 0.28), (660, 845, 0.24), (1120, 842, 0.26), (1490, 825, 0.25),
    ]):
        add_sculpted_boulder(
            col,
            f"BankStone_{idx}",
            world_to_blender(wx, wy, 0.56),
            Vector((sc * 1.2, sc * 0.9, sc * 0.65)),
            rng.uniform(0, 6.28),
            mats["boulder"],
        )

    # Keep north/south banks peaceful and natural — NO competing glowing bulbs on land
    # so the Hero Stone Lantern at (760, 236) is the ONE unmistakable glowing lantern!


def build_central_island(col, mats):
    ix, iy = LANDMARKS["island"]
    base = world_to_blender(ix, iy, 0.0)

    # Sculpted rocky island cliff pedestal
    add_sculpted_boulder(col, "IslandCliff", base + Vector((0, 0, 0.14)), Vector((0.88, 0.78, 0.42)), 0.3, mats["cliff"])

    # Overhanging lush mossy meadow dome on top
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    for v in bm.verts:
        v.co.x *= 0.84
        v.co.y *= 0.74
        v.co.z = max(-0.08, v.co.z * 0.26)
    m = bpy.data.meshes.new("IslandGrassMesh")
    bm.to_mesh(m)
    bm.free()
    go = bpy.data.objects.new("IslandGrass", m)
    go.location = base + Vector((0, 0, 0.34))
    go.data.materials.append(mats["grass"])
    link_obj(go, col)
    set_smooth(go)

    # Shoreline foam ring around the island
    add_foam_ring(col, "IslandFoam", base, 0.86, 0.76, mats["foam"])

    # Gnarled Japanese Bonsai Pine Tree (curved trunk + layered Ghibli cloud-puff canopy!)
    trunk_pts = [
        (0.0, 0.0, 0.38, 0.13),
        (0.08, 0.03, 0.62, 0.10),
        (-0.04, 0.05, 0.90, 0.085),
        (0.06, -0.02, 1.18, 0.06),
    ]
    for i in range(len(trunk_pts) - 1):
        p0 = Vector(trunk_pts[i][:3])
        p1 = Vector(trunk_pts[i + 1][:3])
        mid = (p0 + p1) * 0.5
        d = p1 - p0
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=(trunk_pts[i][3] + trunk_pts[i + 1][3]) * 0.5, depth=d.length * 1.1)
        seg = bpy.context.active_object
        seg.name = f"BonsaiTrunk_{i}"
        seg.location = base + mid
        seg.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
        seg.data.materials.append(mats["bark"])
        link_obj(seg, col)
        set_smooth(seg)

    # Layered sculpted pine foliage clouds
    canopy_puffs = [
        (-0.36, 0.08, 0.96, 0.36, 0.28, 0.18, mats["foliage_dark"]),
        (0.38, -0.04, 1.06, 0.38, 0.30, 0.19, mats["foliage_mid"]),
        (0.02, 0.14, 1.24, 0.44, 0.34, 0.22, mats["foliage_mid"]),
        (-0.14, -0.14, 1.32, 0.36, 0.28, 0.20, mats["foliage_bright"]),
        (0.16, 0.04, 1.42, 0.34, 0.26, 0.18, mats["foliage_bright"]),
    ]
    for idx, (ox, oy, oz, sx, sy, sz, mat) in enumerate(canopy_puffs):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
        for v in bm.verts:
            wob = 1.0 + math.sin(v.co.x * 4.5 + idx) * math.cos(v.co.y * 4.5) * 0.14
            v.co = Vector((v.co.x * sx * wob, v.co.y * sy * wob, v.co.z * sz * wob))
        pm = bpy.data.meshes.new(f"BonsaiCanopy_{idx}_Mesh")
        bm.to_mesh(pm)
        bm.free()
        po = bpy.data.objects.new(f"BonsaiCanopy_{idx}", pm)
        po.location = base + Vector((ox, oy, oz))
        po.data.materials.append(mat)
        link_obj(po, col)
        set_smooth(po)

    # Tiny island wildflowers & accent stone
    add_shrub_cluster(col, "IslandFlower", base + Vector((-0.42, -0.22, 0.42)), 0.14, mats["foliage_bright"], mats["flower_pink"])
    add_sculpted_boulder(col, "IslandRock", base + Vector((0.36, -0.26, 0.44)), Vector((0.22, 0.16, 0.12)), 0.5, mats["boulder"])


def build_red_bridge(col, mats):
    """Curved Japanese vermilion arched wooden bridge spanning north-to-south at x=410."""
    bx_c = wx_to_bx(LANDMARKS["bridge"][0])
    y_north = wy_to_by(get_river_north_y(410.0) - 18.0)
    y_south = wy_to_by(get_river_south_y(410.0) + 18.0)
    span = y_north - y_south
    mid_y = (y_north + y_south) * 0.5

    n_planks = 22
    bridge_w = 1.12
    arch_h = 0.88

    # Curved timber deck planks + dark underside beams
    for i in range(n_planks):
        t = (i + 0.5) / n_planks
        u = (t - 0.5) * 2.0  # -1..1
        py = y_south + t * span
        pz = 0.46 + (1.0 - u * u) * arch_h
        slope = math.atan2(-2.0 * u * arch_h, span * 0.5)

        bpy.ops.mesh.primitive_cube_add(size=1.0)
        plank = bpy.context.active_object
        plank.name = f"BridgePlank_{i}"
        plank.scale = (bridge_w, (span / n_planks) * 0.90, 0.08)
        plank.location = (bx_c, py, pz)
        plank.rotation_euler = Euler((slope, 0.0, 0.0), "XYZ")
        plank.data.materials.append(mats["wood"])
        link_obj(plank, col)
        add_bevel(plank, width=0.015, segments=1)

    # Left & Right curved vermilion side beams, posts, handrails, and brass giboshi finials
    for side_idx, sx in enumerate([-bridge_w * 0.52, bridge_w * 0.52]):
        # Curved main side arch beam
        for i in range(n_planks):
            t = (i + 0.5) / n_planks
            u = (t - 0.5) * 2.0
            py = y_south + t * span
            pz = 0.46 + (1.0 - u * u) * arch_h
            slope = math.atan2(-2.0 * u * arch_h, span * 0.5)

            # Side crimson trim beam
            bpy.ops.mesh.primitive_cube_add(size=1.0)
            beam = bpy.context.active_object
            beam.name = f"BridgeBeam_{side_idx}_{i}"
            beam.scale = (0.11, (span / n_planks) * 1.08, 0.16)
            beam.location = (bx_c + sx, py, pz + 0.02)
            beam.rotation_euler = Euler((slope, 0.0, 0.0), "XYZ")
            beam.data.materials.append(mats["vermilion"])
            link_obj(beam, col)

            # Upper curved handrail
            bpy.ops.mesh.primitive_cube_add(size=1.0)
            rail = bpy.context.active_object
            rail.name = f"BridgeRail_{side_idx}_{i}"
            rail.scale = (0.09, (span / n_planks) * 1.08, 0.08)
            rail.location = (bx_c + sx, py, pz + 0.44)
            rail.rotation_euler = Euler((slope, 0.0, 0.0), "XYZ")
            rail.data.materials.append(mats["vermilion"])
            link_obj(rail, col)

        # Vertical handrail posts with brass giboshi finials
        for p_idx in range(7):
            t = p_idx / 6.0
            u = (t - 0.5) * 2.0
            py = y_south + t * span
            pz = 0.46 + (1.0 - u * u) * arch_h

            bpy.ops.mesh.primitive_cube_add(size=1.0)
            post = bpy.context.active_object
            post.name = f"BridgePost_{side_idx}_{p_idx}"
            post.scale = (0.11, 0.11, 0.52)
            post.location = (bx_c + sx, py, pz + 0.28)
            post.data.materials.append(mats["vermilion"])
            link_obj(post, col)
            add_bevel(post, width=0.015, segments=1)

            # Brass giboshi onion finial on top of post
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.075)
            fin = bpy.context.active_object
            fin.name = f"BridgeFinial_{side_idx}_{p_idx}"
            fin.scale = (1.0, 1.0, 1.35)
            fin.location = (bx_c + sx, py, pz + 0.59)
            fin.data.materials.append(mats["brass"])
            link_obj(fin, col)
            set_smooth(fin)


def build_torii_gate(col, mats):
    """Vermilion standing water Torii Gate planted at exact pillarLeft/pillarRight."""
    pL = world_to_blender(*LANDMARKS["torii_left"], 0.0)
    pR = world_to_blender(*LANDMARKS["torii_right"], 0.0)
    center = (pL + pR) * 0.5
    diff = pR - pL
    yaw = math.atan2(diff.y, diff.x)
    width = diff.length

    # Two vermilion pillars with weathered dark-stone bases + foam rings
    for idx, p in enumerate([pL, pR]):
        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.14, depth=0.38)
        base = bpy.context.active_object
        base.name = f"ToriiStoneBase_{idx}"
        base.location = p + Vector((0, 0, 0.16))
        base.data.materials.append(mats["dark_iron"])
        link_obj(base, col)
        set_smooth(base)

        bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.105, depth=1.55)
        pil = bpy.context.active_object
        pil.name = f"ToriiPillar_{idx}"
        pil.location = p + Vector((0, 0, 0.88))
        pil.data.materials.append(mats["vermilion"])
        link_obj(pil, col)
        set_smooth(pil)

        add_foam_ring(col, f"ToriiFoam_{idx}", p, 0.22, 0.18, mats["foam"])

    # Lower horizontal tie beam (nuki)
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    nuki = bpy.context.active_object
    nuki.name = "ToriiNuki"
    nuki.scale = (width * 1.34, 0.12, 0.13)
    nuki.location = center + Vector((0, 0, 1.34))
    nuki.rotation_euler = Euler((0, 0, yaw), "XYZ")
    nuki.data.materials.append(mats["vermilion"])
    link_obj(nuki, col)
    add_bevel(nuki, width=0.02, segments=2)

    # Upper main lintel (kasagi) + black shrine cap beam
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    kasagi = bpy.context.active_object
    kasagi.name = "ToriiKasagi"
    kasagi.scale = (width * 1.56, 0.22, 0.18)
    kasagi.location = center + Vector((0, 0, 1.66))
    kasagi.rotation_euler = Euler((0, 0, yaw), "XYZ")
    kasagi.data.materials.append(mats["vermilion"])
    link_obj(kasagi, col)
    add_bevel(kasagi, width=0.03, segments=2)

    bpy.ops.mesh.primitive_cube_add(size=1.0)
    cap = bpy.context.active_object
    cap.name = "ToriiCap"
    cap.scale = (width * 1.62, 0.25, 0.08)
    cap.location = center + Vector((0, 0, 1.78))
    cap.rotation_euler = Euler((0, 0, yaw), "XYZ")
    cap.data.materials.append(mats["dark_iron"])
    link_obj(cap, col)
    add_bevel(cap, width=0.02, segments=1)

    # Central gold-trimmed shrine tablet (gakuzuka)
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    tab = bpy.context.active_object
    tab.name = "ToriiTablet"
    tab.scale = (0.20, 0.14, 0.28)
    tab.location = center + Vector((0, 0, 1.50))
    tab.rotation_euler = Euler((0, 0, yaw), "XYZ")
    tab.data.materials.append(mats["brass"])
    link_obj(tab, col)
    add_bevel(tab, width=0.02, segments=1)


def build_wooden_dock(col, col_lights, mats):
    base = world_to_blender(*LANDMARKS["dock"], 0.0)
    # 7 beveled weathered timber planks
    for i in range(7):
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        pl = bpy.context.active_object
        pl.name = f"DockPlank_{i}"
        pl.scale = (0.16, 0.96, 0.07)
        pl.location = base + Vector((-0.56 + i * 0.185, 0.0, 0.24))
        pl.data.materials.append(mats["wood"])
        link_obj(pl, col)
        add_bevel(pl, width=0.015, segments=1)

    # 4 sturdy timber pilings rising above deck
    for idx, (ox, oy) in enumerate([(-0.55, 0.44), (0.56, 0.44), (-0.55, -0.44), (0.56, -0.44)]):
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.075, depth=0.56)
        p = bpy.context.active_object
        p.name = f"DockPiling_{idx}"
        p.location = base + Vector((ox, oy, 0.22))
        p.data.materials.append(mats["dark_wood"])
        link_obj(p, col)
        set_smooth(p)

    # Warm hanging lantern on NE corner piling
    lpos = base + Vector((0.56, 0.44, 0.48))
    add_mini_bank_lantern(col, col_lights, "DockLantern", lpos, mats["dark_wood"], mats["lantern_glow"])


def build_stone_lantern(col, col_lights, mats):
    """Hero Japanese Stone Lantern (Toro) — scaled up 1.35x with unmistakable glowing golden firebox."""
    base = world_to_blender(*LANDMARKS["stone_lantern"], 0.55)
    # Carved stone pedestal & pillar
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.36, depth=0.20)
    p1 = bpy.context.active_object
    p1.name = "ToroBase"
    p1.location = base + Vector((0, 0, 0.10))
    p1.data.materials.append(mats["cliff"])
    link_obj(p1, col)

    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.17, depth=0.48)
    p2 = bpy.context.active_object
    p2.name = "ToroShaft"
    p2.location = base + Vector((0, 0, 0.40))
    p2.data.materials.append(mats["cliff"])
    link_obj(p2, col)

    # Glowing warm golden-amber firebox chamber (unmistakable hero lantern!)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.32, depth=0.42)
    box = bpy.context.active_object
    box.name = "ToroFirebox"
    box.location = base + Vector((0, 0, 0.80))
    box.data.materials.append(mats["lantern_glow"])
    link_obj(box, col)

    # Wide traditional pagoda stone roof cap + lotus finial
    bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.48, radius2=0.08, depth=0.24)
    roof = bpy.context.active_object
    roof.name = "ToroRoof"
    roof.location = base + Vector((0, 0, 1.12))
    roof.data.materials.append(mats["cliff"])
    link_obj(roof, col)
    add_bevel(roof, width=0.025, segments=1)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.095)
    fin = bpy.context.active_object
    fin.name = "ToroFinial"
    fin.location = base + Vector((0, 0, 1.28))
    fin.data.materials.append(mats["cliff"])
    link_obj(fin, col)

    add_warm_lantern_light(col_lights, "StoneLanternLight", base + Vector((0, 0, 0.84)), energy=85.0, radius=0.36)


def build_river_rocks(col, mats):
    ra = world_to_blender(*LANDMARKS["rock_a"], 0.0)
    rb = world_to_blender(*LANDMARKS["rock_b"], 0.0)
    add_sculpted_boulder(col, "RiverRockA", ra + Vector((0, 0, 0.08)), Vector((0.46, 0.38, 0.32)), -0.25, mats["boulder"])
    add_foam_ring(col, "RiverRockAFoam", ra, 0.48, 0.40, mats["foam"])

    add_sculpted_boulder(col, "RiverRockB", rb + Vector((0, 0, 0.10)), Vector((0.50, 0.42, 0.35)), 0.55, mats["boulder"])
    add_foam_ring(col, "RiverRockBFoam", rb, 0.52, 0.44, mats["foam"])


def build_frog_and_lotus(col, mats):
    base = world_to_blender(*LANDMARKS["frog"], 0.0)
    # Sculpted emerald lily pad with V-notch
    bm = bmesh.new()
    segs = 28
    center = bm.verts.new((0, 0, 0.035))
    ring = []
    for i in range(segs):
        a = (i / (segs - 1)) * (math.pi * 1.84) + 0.12
        r = 0.48 * (1.0 + math.sin(a * 4.0) * 0.03)
        ring.append(bm.verts.new((math.cos(a) * r, math.sin(a) * r, 0.045)))
    for i in range(segs - 1):
        bm.faces.new((center, ring[i], ring[i + 1]))
    m = bpy.data.meshes.new("LilyPadMesh")
    bm.to_mesh(m)
    bm.free()
    pad = bpy.data.objects.new("LilyPad", m)
    pad.location = base
    pad.data.materials.append(mats["foliage_mid"])
    link_obj(pad, col)

    # Blooming multi-petal pink lotus flower
    lpos = base + Vector((0.20, 0.14, 0.09))
    for k in range(8):
        a = (k / 8.0) * math.pi * 2.0
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.09)
        pet = bpy.context.active_object
        pet.name = f"LotusPetal_{k}"
        pet.scale = (1.4, 0.65, 0.55)
        pet.location = lpos + Vector((math.cos(a) * 0.09, math.sin(a) * 0.09, 0.03))
        pet.rotation_euler = Euler((0.0, -0.35, a), "XYZ")
        pet.data.materials.append(mats["flower_pink"])
        link_obj(pet, col)
        set_smooth(pet)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.065)
    core = bpy.context.active_object
    core.name = "LotusCore"
    core.location = lpos + Vector((0, 0, 0.05))
    core.data.materials.append(mats["flower_gold"])
    link_obj(core, col)

    # Cute, unmistakable stylized Ghibli frog sitting prominently on the lily pad!
    fpos = base + Vector((-0.06, -0.02, 0.22))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.25)
    body = bpy.context.active_object
    body.name = "FrogBody"
    body.scale = (1.18, 1.02, 0.84)
    body.location = fpos
    body.data.materials.append(mats["frog_lime"])
    link_obj(body, col)
    set_smooth(body)

    # Cute creamy belly / chin
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.16)
    belly = bpy.context.active_object
    belly.name = "FrogBelly"
    belly.location = fpos + Vector((0.12, 0.0, -0.04))
    belly.data.materials.append(mats["flower_cream"])
    link_obj(belly, col)
    set_smooth(belly)

    # Big cute cartoon eyes + rosy pink cheeks so students spot the frog immediately!
    for s in [-1, 1]:
        # Eye bump
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.105)
        eyeb = bpy.context.active_object
        eyeb.name = f"FrogEyeBump_{s}"
        eyeb.location = fpos + Vector((0.10, s * 0.13, 0.19))
        eyeb.data.materials.append(mats["frog_lime"])
        link_obj(eyeb, col)
        set_smooth(eyeb)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.082)
        eye = bpy.context.active_object
        eye.name = f"FrogEye_{s}"
        eye.location = fpos + Vector((0.15, s * 0.13, 0.21))
        eye.data.materials.append(mats["flower_cream"])
        link_obj(eye, col)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.046)
        pup = bpy.context.active_object
        pup.name = f"FrogPupil_{s}"
        pup.location = fpos + Vector((0.20, s * 0.135, 0.22))
        pup.data.materials.append(mats["dark_iron"])
        link_obj(pup, col)

        # Rosy pink cheek dot
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=0.045)
        cheek = bpy.context.active_object
        cheek.name = f"FrogCheek_{s}"
        cheek.location = fpos + Vector((0.16, s * 0.17, 0.04))
        cheek.data.materials.append(mats["flower_pink"])
        link_obj(cheek, col)

        # Little back frog legs tucked on the lily pad
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.12)
        leg = bpy.context.active_object
        leg.name = f"FrogLeg_{s}"
        leg.scale = (1.1, 0.65, 0.6)
        leg.location = fpos + Vector((-0.14, s * 0.20, -0.08))
        leg.data.materials.append(mats["frog_lime"])
        link_obj(leg, col)
        set_smooth(leg)


def build_mechanical_pump(col, col_wheel, col_lights, mats):
    """Tactile 3D Fujimoto/Ponyo miniature painted-red boiler, steel pipes, blue valve & rotating wheel."""
    base = world_to_blender(*LANDMARKS["pump"], 0.62)

    # Dark iron plinth
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    plinth = bpy.context.active_object
    plinth.name = "PumpPlinth"
    plinth.scale = (0.86, 0.56, 0.16)
    plinth.location = base + Vector((0, 0, 0.08))
    plinth.data.materials.append(mats["dark_iron"])
    link_obj(plinth, col)
    add_bevel(plinth, width=0.03, segments=2)

    # Glossy vermilion enamel boiler tank
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.25, depth=0.46)
    boiler = bpy.context.active_object
    boiler.name = "PumpBoiler"
    boiler.location = base + Vector((-0.14, 0.02, 0.38))
    boiler.data.materials.append(mats["vermilion"])
    link_obj(boiler, col)
    set_smooth(boiler)

    # Rounded boiler dome top
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=0.25)
    dome = bpy.context.active_object
    dome.name = "PumpDome"
    dome.scale = (1.0, 1.0, 0.55)
    dome.location = base + Vector((-0.14, 0.02, 0.60))
    dome.data.materials.append(mats["vermilion"])
    link_obj(dome, col)
    set_smooth(dome)

    # Brass rivet bands
    for oz in [0.24, 0.52]:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.255, minor_radius=0.022, major_segments=20, minor_segments=8)
        band = bpy.context.active_object
        band.name = f"PumpBrassBand_{oz}"
        band.location = base + Vector((-0.14, 0.02, oz))
        band.data.materials.append(mats["brass"])
        link_obj(band, col)
        set_smooth(band)

    # Soft brass cap on top of boiler (no competing white glowing bulb!)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.09)
    lamp = bpy.context.active_object
    lamp.name = "PumpLamp"
    lamp.location = base + Vector((-0.14, 0.02, 0.74))
    lamp.data.materials.append(mats["brass"])
    link_obj(lamp, col)
    set_smooth(lamp)

    # Brushed-steel pipe + cobalt-blue valve collar leading toward water wheel
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.06, depth=0.44)
    pipe = bpy.context.active_object
    pipe.name = "PumpPipe"
    pipe.location = base + Vector((0.20, -0.02, 0.42))
    pipe.rotation_euler = Euler((0, math.radians(90), 0), "XYZ")
    pipe.data.materials.append(mats["steel"])
    link_obj(pipe, col)
    set_smooth(pipe)

    bpy.ops.mesh.primitive_cylinder_add(vertices=14, radius=0.11, depth=0.12)
    valve = bpy.context.active_object
    valve.name = "PumpBlueValve"
    valve.location = base + Vector((0.22, -0.02, 0.42))
    valve.rotation_euler = Euler((0, math.radians(90), 0), "XYZ")
    valve.data.materials.append(mats["cobalt"])
    link_obj(valve, col)
    set_smooth(valve)

    # Separate 3D 8-blade rotating water wheel!
    wpos = base + Vector((0.46, -0.18, 0.24))
    bpy.ops.mesh.primitive_torus_add(major_radius=0.26, minor_radius=0.032, major_segments=20, minor_segments=8)
    rim = bpy.context.active_object
    rim.name = "WaterWheelRim"
    rim.location = wpos
    rim.rotation_euler = Euler((math.radians(90), 0, 0), "XYZ")
    rim.data.materials.append(mats["vermilion"])
    link_obj(rim, col_wheel)
    set_smooth(rim)

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.075, depth=0.14)
    hub = bpy.context.active_object
    hub.name = "WaterWheelHub"
    hub.location = wpos
    hub.rotation_euler = Euler((math.radians(90), 0, 0), "XYZ")
    hub.data.materials.append(mats["brass"])
    link_obj(hub, col_wheel)

    for b in range(8):
        a = (b / 8.0) * math.pi * 2.0
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        blade = bpy.context.active_object
        blade.name = f"WaterWheelBlade_{b}"
        blade.scale = (0.04, 0.14, 0.34)
        blade.location = wpos + Vector((math.cos(a) * 0.16, 0.0, math.sin(a) * 0.16))
        blade.rotation_euler = Euler((0, -a + math.pi * 0.5, 0), "XYZ")
        blade.data.materials.append(mats["wood"])
        link_obj(blade, col_wheel)


def build_mechanical_sluice(col, col_lights, mats):
    """Companion NE Red-Enamel & Brushed-Steel Channel Sluice Gate."""
    base = world_to_blender(*LANDMARKS["sluice"], 0.62)

    for s in [-0.28, 0.28]:
        bpy.ops.mesh.primitive_cube_add(size=1.0)
        pil = bpy.context.active_object
        pil.name = f"SluicePillar_{s}"
        pil.scale = (0.14, 0.16, 0.68)
        pil.location = base + Vector((s, 0.0, 0.34))
        pil.data.materials.append(mats["vermilion"])
        link_obj(pil, col)
        add_bevel(pil, width=0.02, segments=2)

    bpy.ops.mesh.primitive_cube_add(size=1.0)
    top = bpy.context.active_object
    top.name = "SluiceHeader"
    top.scale = (0.76, 0.20, 0.16)
    top.location = base + Vector((0.0, 0.0, 0.68))
    top.data.materials.append(mats["dark_iron"])
    link_obj(top, col)
    add_bevel(top, width=0.02, segments=2)

    bpy.ops.mesh.primitive_cube_add(size=1.0)
    gate = bpy.context.active_object
    gate.name = "SluicePlate"
    gate.scale = (0.44, 0.07, 0.36)
    gate.location = base + Vector((0.0, 0.0, 0.26))
    gate.data.materials.append(mats["steel"])
    link_obj(gate, col)

    # Cobalt-blue handwheel + warm beacon
    bpy.ops.mesh.primitive_torus_add(major_radius=0.11, minor_radius=0.024, major_segments=16, minor_segments=8)
    wh = bpy.context.active_object
    wh.name = "SluiceWheel"
    wh.location = base + Vector((0.40, 0.0, 0.56))
    wh.rotation_euler = Euler((0, math.radians(90), 0), "XYZ")
    wh.data.materials.append(mats["cobalt"])
    link_obj(wh, col)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.085)
    lamp = bpy.context.active_object
    lamp.name = "SluiceBeacon"
    lamp.location = base + Vector((0.0, 0.0, 0.82))
    lamp.data.materials.append(mats["brass"])
    link_obj(lamp, col)


def build_paper_boat(col, col_lights, mats):
    """Tactile 3D folded cream washi origami paper boat with warm candle inside, facing +X."""
    base = world_to_blender(*LANDMARKS["boat"], 0.03)
    bm = bmesh.new()

    # Origami hull vertices (facing +X, symmetric in Y)
    bow = bm.verts.new((0.46, 0.0, 0.16))
    stern = bm.verts.new((-0.46, 0.0, 0.16))
    port_mid = bm.verts.new((0.0, 0.22, 0.14))
    stbd_mid = bm.verts.new((0.0, -0.22, 0.14))
    keel_f = bm.verts.new((0.28, 0.0, 0.0))
    keel_b = bm.verts.new((-0.28, 0.0, 0.0))
    keel_l = bm.verts.new((0.0, 0.13, 0.0))
    keel_r = bm.verts.new((0.0, -0.13, 0.0))

    # Central origami triangle sail/peak
    peak_top = bm.verts.new((0.0, 0.0, 0.42))
    peak_f = bm.verts.new((0.18, 0.0, 0.12))
    peak_b = bm.verts.new((-0.18, 0.0, 0.12))
    peak_l = bm.verts.new((0.0, 0.11, 0.10))
    peak_r = bm.verts.new((0.0, -0.11, 0.10))

    # Hull outer faces
    bm.faces.new((bow, port_mid, keel_l, keel_f))
    bm.faces.new((port_mid, stern, keel_b, keel_l))
    bm.faces.new((stern, stbd_mid, keel_r, keel_b))
    bm.faces.new((stbd_mid, bow, keel_f, keel_r))
    # Inner gunwale fold
    bm.faces.new((bow, peak_f, peak_l, port_mid))
    bm.faces.new((port_mid, peak_l, peak_b, stern))
    bm.faces.new((stern, peak_b, peak_r, stbd_mid))
    bm.faces.new((stbd_mid, peak_r, peak_f, bow))
    # Central origami peak
    bm.faces.new((peak_top, peak_f, peak_l))
    bm.faces.new((peak_top, peak_l, peak_b))
    bm.faces.new((peak_top, peak_b, peak_r))
    bm.faces.new((peak_top, peak_r, peak_f))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = bpy.data.meshes.new("PaperBoatMesh")
    bm.to_mesh(m)
    bm.free()

    boat = bpy.data.objects.new("PaperBoat", m)
    boat.location = base
    boat.data.materials.append(mats["washi"])
    link_obj(boat, col)

    # Tiny warm candle flame tucked inside
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.05)
    flame = bpy.context.active_object
    flame.name = "BoatCandle"
    flame.scale = (0.7, 0.7, 1.4)
    flame.location = base + Vector((0.0, 0.0, 0.22))
    flame.data.materials.append(mats["lantern_glow"])
    link_obj(flame, col)

    add_warm_lantern_light(col_lights, "BoatCandleLight", base + Vector((0.0, 0.0, 0.28)), energy=16.0, radius=0.14)


# ---------------------------------------------------------------------------
# Render Passes Helper
# ---------------------------------------------------------------------------
def set_collections_visibility(visible_names):
    for col in bpy.data.collections:
        vis = col.name in visible_names
        col.hide_render = not vis
        col.hide_viewport = not vis


def render_cropped_sprite(scene, cam_obj, out_path, center_wx, center_wy, width_px, height_px, visible_cols, samples=32):
    """Renders a single 3D isometric asset cleanly centered at exact pixel scale with transparent RGBA."""
    set_collections_visibility(visible_cols)
    prev_x, prev_y = scene.render.resolution_x, scene.render.resolution_y
    prev_scale = cam_obj.data.ortho_scale
    prev_loc = cam_obj.location.copy()
    prev_samples = scene.cycles.samples

    scene.render.resolution_x = width_px
    scene.render.resolution_y = height_px
    scene.cycles.samples = samples

    # Keep exact 100 px = 1 Blender unit scale!
    cam_obj.data.ortho_scale = max(width_px, height_px) / 100.0
    target = world_to_blender(center_wx, center_wy, 0.0)
    dist = 28.0
    cam_obj.location = target + Vector((0.0, -dist * SIN_TILT, dist * COS_TILT))

    scene.render.filepath = out_path
    bpy.ops.render.render(write_still=True)

    # Restore full diorama camera
    scene.render.resolution_x = prev_x
    scene.render.resolution_y = prev_y
    cam_obj.data.ortho_scale = prev_scale
    cam_obj.location = prev_loc
    scene.cycles.samples = prev_samples


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    scene = reset_scene()
    setup_compositor(scene)

    cols = {
        "lights": get_or_create_collection("Lights"),
        "water": get_or_create_collection("Water"),
        "banks": get_or_create_collection("Banks"),
        "island": get_or_create_collection("Island"),
        "bridge": get_or_create_collection("Bridge"),
        "torii": get_or_create_collection("Torii"),
        "dock": get_or_create_collection("Dock"),
        "lantern": get_or_create_collection("StoneLantern"),
        "rocks": get_or_create_collection("Rocks"),
        "frog": get_or_create_collection("Frog"),
        "pump": get_or_create_collection("MechPump"),
        "wheel": get_or_create_collection("MechWheel"),
        "sluice": get_or_create_collection("MechSluice"),
        "boat": get_or_create_collection("PaperBoat"),
    }

    mats = {
        "grass": make_grass_material(),
        "cliff": make_cliff_stone_material(),
        "boulder": make_river_boulder_material(),
        "water": make_water_material(),
        "foam": make_foam_material(),
        "vermilion": make_vermilion_lacquer_material(),
        "wood": make_simple_pbr("Mat_Wood", (0.34, 0.20, 0.10, 1.0), roughness=0.72),
        "dark_wood": make_simple_pbr("Mat_DarkWood", (0.14, 0.09, 0.06, 1.0), roughness=0.76),
        "bark": make_simple_pbr("Mat_Bark", (0.20, 0.13, 0.08, 1.0), roughness=0.88, bump_strength=0.25),
        "brass": make_simple_pbr("Mat_Brass", (0.86, 0.64, 0.22, 1.0), roughness=0.28, metallic=0.88, bump_strength=0.03),
        "steel": make_simple_pbr("Mat_Steel", (0.68, 0.76, 0.84, 1.0), roughness=0.26, metallic=0.85, bump_strength=0.04),
        "dark_iron": make_simple_pbr("Mat_DarkIron", (0.11, 0.14, 0.18, 1.0), roughness=0.45, metallic=0.65),
        "cobalt": make_simple_pbr("Mat_Cobalt", (0.12, 0.42, 0.88, 1.0), roughness=0.28, metallic=0.25),
        "foliage_dark": make_simple_pbr("Mat_FoliageDark", (0.04, 0.22, 0.08, 1.0), roughness=0.76, bump_strength=0.18),
        "foliage_mid": make_simple_pbr("Mat_FoliageMid", (0.09, 0.38, 0.11, 1.0), roughness=0.72, bump_strength=0.16),
        "foliage_bright": make_simple_pbr("Mat_FoliageBright", (0.20, 0.56, 0.14, 1.0), roughness=0.68, bump_strength=0.14),
        "frog_lime": make_simple_pbr("Mat_FrogLime", (0.42, 0.84, 0.16, 1.0), roughness=0.38, emission=(0.35, 0.72, 0.12, 1.0), emission_strength=0.16, bump_strength=0.04),
        "flower_cream": make_simple_pbr("Mat_FlowerCream", (1.0, 0.96, 0.82, 1.0), roughness=0.55, emission=(1.0, 0.95, 0.78, 1.0), emission_strength=0.15),
        "flower_pink": make_simple_pbr("Mat_FlowerPink", (0.98, 0.46, 0.62, 1.0), roughness=0.52, emission=(1.0, 0.55, 0.68, 1.0), emission_strength=0.18),
        "flower_gold": make_simple_pbr("Mat_FlowerGold", (1.0, 0.78, 0.20, 1.0), roughness=0.48, emission=(1.0, 0.8, 0.25, 1.0), emission_strength=0.22),
        "lantern_glow": make_simple_pbr("Mat_LanternGlow", (1.0, 0.84, 0.44, 1.0), roughness=0.3, emission=(1.0, 0.74, 0.28, 1.0), emission_strength=6.5, bump_strength=0.0),
        "washi": make_washi_paper_material(),
    }

    cam_obj = setup_camera_and_lights(cols["lights"])

    build_water_layer(cols["water"], mats)
    build_banks_layer(cols["banks"], cols["lights"], mats)
    build_central_island(cols["island"], mats)
    build_red_bridge(cols["bridge"], mats)
    build_torii_gate(cols["torii"], mats)
    build_wooden_dock(cols["dock"], cols["lights"], mats)
    build_stone_lantern(cols["lantern"], cols["lights"], mats)
    build_river_rocks(cols["rocks"], mats)
    build_frog_and_lotus(cols["frog"], mats)
    build_mechanical_pump(cols["pump"], cols["wheel"], cols["lights"], mats)
    build_mechanical_sluice(cols["sluice"], cols["lights"], mats)
    build_paper_boat(cols["boat"], cols["lights"], mats)

    all_cols = set(c.name for c in cols.values())

    if MODE in ("test", "all"):
        set_collections_visibility(all_cols)
        scene.render.filepath = os.path.join(OUT_DIR, "test_frame_composite.png")
        bpy.ops.render.render(write_still=True)

    if MODE == "fix_clarity":
        # Fast targeted re-render of ONLY the 6 updated assets (no competing bank bulbs + bold Hero Frog & Stone Lantern!)
        set_collections_visibility({"Lights", "Banks"})
        scene.render.filepath = os.path.join(OUT_DIR, "banks_3d.png")
        bpy.ops.render.render(write_still=True)

        sprites = [
            ("stone_lantern_3d.png", LANDMARKS["stone_lantern"][0], LANDMARKS["stone_lantern"][1] - 46, 180, 210, {"Lights", "StoneLantern"}),
            ("frog_lotus_3d.png", LANDMARKS["frog"][0], LANDMARKS["frog"][1] - 10, 180, 170, {"Lights", "Frog"}),
            ("mech_pump_3d.png", LANDMARKS["pump"][0], LANDMARKS["pump"][1] - 32, 180, 180, {"Lights", "MechPump"}),
            ("mech_sluice_3d.png", LANDMARKS["sluice"][0], LANDMARKS["sluice"][1] - 34, 170, 180, {"Lights", "MechSluice"}),
        ]
        for fname, cx, cy, w, h, vis in sprites:
            render_cropped_sprite(scene, cam_obj, os.path.join(OUT_DIR, fname), cx, cy, w, h, vis, samples=SAMPLES)

    if MODE in ("layers", "all"):
        # Full-scene transparent water base (1600x900) WITH real Cycles cast shadows & reflections
        # from banks, bridge, torii, island, dock, rocks (invisible to camera, visible to shadows/glossy!)
        set_collections_visibility(all_cols)
        shadow_casters = {"Banks", "Island", "Bridge", "Torii", "Dock", "StoneLantern", "Rocks", "Frog", "MechPump", "MechWheel", "MechSluice"}
        for cname in shadow_casters:
            for obj in bpy.data.collections[cname].objects:
                obj.visible_camera = False
        for obj in bpy.data.collections["PaperBoat"].objects:
            obj.visible_camera = False
            obj.visible_shadow = False
            obj.visible_glossy = False
        scene.render.filepath = os.path.join(OUT_DIR, "water_3d_base.png")
        bpy.ops.render.render(write_still=True)

        # Restore camera visibility on all objects
        for col in bpy.data.collections:
            for obj in col.objects:
                obj.visible_camera = True
                obj.visible_shadow = True
                obj.visible_glossy = True

        # Full-scene transparent sculpted north & south banks + bank lanterns (1600x900)
        set_collections_visibility({"Lights", "Banks"})
        scene.render.filepath = os.path.join(OUT_DIR, "banks_3d.png")
        bpy.ops.render.render(write_still=True)

        # Individual cropped transparent 3D isometric hero sprites (exact 1:1 world pixel scale!)
        sprites = [
            ("island_bonsai_3d.png", LANDMARKS["island"][0], LANDMARKS["island"][1] - 42, 260, 260, {"Lights", "Island"}),
            ("bridge_3d.png", LANDMARKS["bridge"][0], LANDMARKS["bridge"][1] - 28, 220, 560, {"Lights", "Bridge"}),
            ("torii_3d.png", LANDMARKS["torii"][0], LANDMARKS["torii"][1] - 48, 260, 260, {"Lights", "Torii"}),
            ("dock_3d.png", LANDMARKS["dock"][0], LANDMARKS["dock"][1] - 18, 200, 180, {"Lights", "Dock"}),
            ("stone_lantern_3d.png", LANDMARKS["stone_lantern"][0], LANDMARKS["stone_lantern"][1] - 42, 160, 180, {"Lights", "StoneLantern"}),
            ("rock_a_3d.png", LANDMARKS["rock_a"][0], LANDMARKS["rock_a"][1] - 6, 150, 140, {"Lights", "Rocks"}),
            ("rock_b_3d.png", LANDMARKS["rock_b"][0], LANDMARKS["rock_b"][1] - 6, 160, 150, {"Lights", "Rocks"}),
            ("frog_lotus_3d.png", LANDMARKS["frog"][0], LANDMARKS["frog"][1] - 8, 160, 150, {"Lights", "Frog"}),
            ("mech_pump_3d.png", LANDMARKS["pump"][0], LANDMARKS["pump"][1] - 32, 180, 180, {"Lights", "MechPump"}),
            ("mech_wheel_3d.png", LANDMARKS["pump"][0] + 46, LANDMARKS["pump"][1] + 2, 110, 110, {"Lights", "MechWheel"}),
            ("mech_sluice_3d.png", LANDMARKS["sluice"][0], LANDMARKS["sluice"][1] - 34, 170, 180, {"Lights", "MechSluice"}),
            ("paper_boat_3d.png", LANDMARKS["boat"][0], LANDMARKS["boat"][1] - 14, 140, 110, {"Lights", "PaperBoat"}),
        ]
        for fname, cx, cy, w, h, vis in sprites:
            render_cropped_sprite(scene, cam_obj, os.path.join(OUT_DIR, fname), cx, cy, w, h, vis, samples=SAMPLES)


if __name__ == "__main__":
    main()
