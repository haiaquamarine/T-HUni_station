"""Make a packed, editable Blender 4.3 scene. All distances in Blender are metres."""
import bpy
import json
import math
import random
import sys
from pathlib import Path
from mathutils import Vector

folder = Path(sys.argv[-1]).resolve()
track = json.loads((folder/'track.json').read_text())
rows = track['frames']
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(folder/'station.glb'))
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 16
scene.cycles.use_denoising = False
scene.cycles.use_preview_denoising = False
scene.cycles.max_bounces = 3
scene.cycles.diffuse_bounces = 1
scene.cycles.glossy_bounces = 2
scene.cycles.sample_clamp_indirect = 3
scene.cycles.use_adaptive_sampling = False
scene.render.fps = track['fps']
scene.render.resolution_percentage = 100
scene.render.resolution_x = 1920
scene.render.resolution_y = 1080
scene.render.image_settings.file_format = 'PNG'
scene.render.filepath = '//frames/THU_'
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.frame_start, scene.frame_end = 1, len(rows)
for cut in track['cuts']:
    scene.timeline_markers.new(cut['title'], frame=1+track['fps']*cut['start'])

def place(obj):
    scene.collection.objects.link(obj)
    return obj

def axis(v):
    return Vector((v[0],-v[2],v[1]))

def animate(owner, path, values, index=0):
    # Dense sample tracks avoid interpolation across the nine hard cuts.
    if not owner.animation_data:
        owner.animation_data_create()
    if not owner.animation_data.action:
        owner.animation_data.action = bpy.data.actions.new(owner.name+'_C10')
    fc = owner.animation_data.action.fcurves.new(path,index=index)
    keys = fc.keyframe_points
    keys.add(len(values))
    keys.foreach_set('co',[n for i,val in enumerate(values,1) for n in (i,val)])
    for k in keys:
        k.interpolation = 'CONSTANT'
    fc.update()

def vectors(owner,path,values):
    for i,coords in enumerate(zip(*values)):
        if max(coords)-min(coords)>1e-9:
            animate(owner,path,coords,i)

cam = place(bpy.data.objects.new('C10 | 24 fps',bpy.data.cameras.new('Vertical 24 mm')))
scene.camera = cam
cam.rotation_mode = 'QUATERNION'
cam.data.sensor_fit = 'VERTICAL'
cam.data.sensor_height = 24
cam.data.clip_end = 400000
cam.data.dof.use_dof = False
cam.data.dof.aperture_fstop = 4
vectors(cam,'location',[axis(p['eye'])*1000 for p in rows])
rotations = []
for p in rows:
    direction = axis(p['target'])-axis(p['eye'])
    q = direction.to_track_quat('-Z','Y')
    if rotations and q.dot(rotations[-1])<0:
        q.negate()
    rotations.append(q)
vectors(cam,'rotation_quaternion',rotations)
animate(cam.data,'lens',[12/math.tan(math.radians(p['fov']/2)) for p in rows])
animate(cam.data,'dof.focus_distance',[p['focus']*1000 for p in rows])
animate(cam.data,'clip_start',[min(120,max(.015,p['focus']*2)) for p in rows])
animate(scene,'view_settings.exposure',[math.log2(p['exposure']*1.08) for p in rows])
for name in rows[0]['moving']:
    obj = bpy.data.objects[name]
    states = [p['moving'][name] for p in rows]
    vectors(obj,'location',[axis(s) for s in states])
    vectors(obj,'scale',[(s[3],s[5],s[4]) for s in states])

def sun(name,position,tint,watts,angle):
    light = bpy.data.lights.new(name,'SUN')
    light.energy,light.color,light.angle = watts,tint,math.radians(angle)
    obj = place(bpy.data.objects.new(name,light))
    obj.location = axis(position)*1000
    obj.rotation_euler = (axis(position)-axis([0,1.7,0])).to_track_quat('Z','Y').to_euler()

sun('Primary',[-31,15,-19],(1,.81,.69),5.4,1.1)
sun('Bounce',[13,14,19],(.65,.76,1),.82,12)
sun('Rim',[18,7,-26],(.68,.81,1),1.65,3)
bpy.context.view_layer.update()
berth = bpy.data.objects['Berth_07']
lamp = bpy.data.lights.new('Dock lamps','POINT')
lamp.energy, lamp.color, lamp.shadow_soft_size = 1800000,(1,.41,.13),80
place(bpy.data.objects.new('Berth wash',lamp)).location = berth.matrix_world @ Vector((0,-740,50))

world = scene.world = bpy.data.worlds.new('Deep field')
world.use_nodes = True
nodes, links = world.node_tree.nodes, world.node_tree.links
path = nodes.new('ShaderNodeLightPath')
mix = nodes.new('ShaderNodeMixRGB')
mix.inputs[1].default_value = (.21,.24,.32,1)
mix.inputs[2].default_value = (.005,.006,.009,1)
links.new(path.outputs['Is Camera Ray'],mix.inputs[0])
links.new(mix.outputs[0],nodes.get('Background').inputs['Color'])
path.location=(-720,0)
mix.location=(-420,0)

rng = random.Random(341)
verts, faces = [], []
for i in range(4200):
    z,theta = rng.uniform(-1,1),rng.random()*math.tau
    r = math.sqrt(1-z*z)
    p = Vector((r*math.sin(theta),r*math.cos(theta),z))*210000
    u = p.orthogonal().normalized()*(7+26*rng.random()**4)
    v = p.cross(u).normalized()*u.length
    verts.extend([p+u,p+v,p-u,p-v])
    faces.append(tuple(range(4*i,4*i+4)))
stars = bpy.data.meshes.new('Distant stars')
stars.from_pydata(verts,[],faces)
star_object = place(bpy.data.objects.new(stars.name,stars))
star_object.visible_shadow = star_object.visible_diffuse = star_object.visible_glossy = False
starlight=bpy.data.materials.new('Starlight')
starlight.use_nodes=True
starlight.cycles.emission_sampling='NONE'
bsdf=starlight.node_tree.nodes.get('Principled BSDF')
bsdf.inputs['Base Color'].default_value=(0,0,0,1)
bsdf.inputs['Emission Color'].default_value=(.54,.68,1,1)
bsdf.inputs['Emission Strength'].default_value=.52
stars.materials.append(starlight)

# Rebuild the 32 m detail layer on metal using box projection in world space.
# UV-based height normals and occlusion remain embedded in the GLB.
brush = bpy.data.images.load(str(folder/'brush.png'))
brush.colorspace_settings.name = 'Non-Color'
for material in bpy.data.materials:
    if not material.use_nodes:
        continue
    tree = material.node_tree
    shader = next((n for n in tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not shader:
        continue
    if material.name.startswith('Drive'):
        strength = shader.inputs['Emission Strength']
        base = strength.default_value
        animate(tree,strength.path_from_id('default_value'),[base*r['drive'] for r in rows])
    if material.name.startswith(('Lamp','Drive')):
        material.cycles.emission_sampling = 'NONE'
    if not material.name.startswith(('Hull plate','Armored','Oxidized','Dark structural','Bare machined')):
        continue
    nodes,links = tree.nodes,tree.links
    coord = nodes.new('ShaderNodeNewGeometry')
    mul = nodes.new('ShaderNodeVectorMath')
    mul.operation = 'SCALE'
    mul.inputs['Scale'].default_value = 1/32
    tile = nodes.new('ShaderNodeTexImage')
    tile.image, tile.projection, tile.projection_blend = brush,'BOX',.25
    channel = nodes.new('ShaderNodeSeparateColor')
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value=.24
    bump.inputs['Distance'].default_value=.025
    for i,node in enumerate([coord,mul,tile,channel,bump]):
        node.location=(shader.location.x-1320+i*255,shader.location.y-900)
    links.new(coord.outputs['Position'],mul.inputs[0])
    links.new(mul.outputs[0],tile.inputs[0])
    links.new(tile.outputs[0],channel.inputs[0])
    links.new(channel.outputs[2],bump.inputs['Height'])
    original=shader.inputs['Normal']
    if original.links:
        links.new(original.links[0].from_socket,bump.inputs['Normal'])
    links.new(bump.outputs[0],original)

readme = bpy.data.texts.new('READ ME | T-HUni Mk.II')
readme.write('T-HUni Mk.II / C12 · m · Y forward in Blender correspondences (x,-z,y).\n'
             '24 fps. 1–5520. Frame 1 is WebGL #0. F12 renders the current frame.\n'
             'Camera, drive emission, shuttle and transfer mechanisms are keyed.\n'
             'Infinite, 3D Head Scan by Lee Perry-Smith / Infinite Realities.\n'
             'www.triplegangers.com · https://creativecommons.org/licenses/by/3.0/\n'
             'Scaled, fitted into helmet, materials adapted for Cycles.\n')
scene.frame_set(331)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.clip_end=400000
        area.spaces.active.region_3d.view_perspective='CAMERA'
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'THUni-MkII.blend'),compress=True)
