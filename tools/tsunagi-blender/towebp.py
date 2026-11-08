# Export a rendered panel PNG as the reader's WebP pair: full 1600x1000 and light 960x600.
# Run: blender -b -P towebp.py -- <panel.png> <out_dir> <name>
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
src, out, name = a[0], a[1], a[2]
sc = bpy.context.scene; s = sc.render.image_settings
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'  # keep the rendered colours exactly
s.file_format = 'WEBP'; s.color_mode = 'RGB'
for suffix, (w, h), q in (('', (1600, 1000), 86), ('-lite', (960, 600), 80)):
    im = bpy.data.images.load(src)
    if im.size[0] != w: im.scale(w, h)
    s.quality = q
    path = os.path.join(out, f'{name}{suffix}.webp'); im.save_render(path, scene=sc)
    print('WEBP', path, os.path.getsize(path))
