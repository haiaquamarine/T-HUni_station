import bpy, json, sys
from pathlib import Path
from mathutils import Vector

root = Path(sys.argv[-1])
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'pilot.glb'))
bpy.context.view_layer.update()
cube = bpy.data.objects['Reference_1m']
dims = list(cube.dimensions)
assert max(abs(x-1) for x in dims) < 0.00001, dims
parts = bpy.data.objects['Tender'].children_recursive
points = [m.matrix_world @ Vector(v) for m in parts if m.type=='MESH' for v in m.bound_box]
span = max(v.y for v in points)-min(v.y for v in points)
assert 59 < span < 61, span
(root/'scale.json').write_text(json.dumps(dict(cubeMetres=dims,tenderMetres=span),indent=2)+'\n')
print('SCALE OK',dims,span)
