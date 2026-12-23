"""Run in a fresh process on a copy of the packed blend, outside its source directory."""
import bpy, sys, json, math
from mathutils import Vector
from pathlib import Path

root=Path(sys.argv[-1])
track=json.loads((root/'track.json').read_text())
scene=bpy.context.scene
cam=scene.camera
assert scene.render.fps==track['fps'] and scene.frame_end==len(track['frames'])==5520
assert len(scene.timeline_markers)==9
images=[i for i in bpy.data.images if i.source=='FILE']
assert len(images)>=10 and all(i.packed_file and i.size[0] for i in images),[(i.name,i.size[:]) for i in images if not i.packed_file]
assert bpy.data.objects['LeePerrySmith'].type=='MESH'
assert scene.unit_settings.scale_length==1
points=[]
for m in bpy.data.objects['T-HUni Station'].children_recursive:
    if m.type=='MESH':
        points.extend([m.matrix_world @ Vector(p) for p in m.bound_box])
dims=[max(p[i] for p in points)-min(p[i] for p in points) for i in range(3)]
length,height,beam=json.loads((root/'bounds.json').read_text())
assert max(abs(a-b) for a,b in zip(dims,(length,beam,height)))<.02,dims
def axis(v):
    return Vector((v[0],-v[2],v[1]))
diff=[]
for i,row in enumerate(track['frames']):
    scene.frame_set(i+1)
    eye=axis(row['eye'])*1000
    ray=(axis(row['target'])*1000-eye).normalized()
    look=cam.rotation_quaternion @ Vector((0,0,-1))
    up=cam.rotation_quaternion @ Vector((0,1,0))
    fov=math.degrees(2*math.atan(cam.data.sensor_height/(2*cam.data.lens)))
    delta=(bpy.data.objects['Tender'].location-axis(row['moving']['Tender'])).length
    assert up.z>0
    diff.append(((eye-cam.location).length,(ray-look).length,abs(row['fov']-fov),
                 abs(row['focus']*1000-cam.data.dof.focus_distance),delta))
peaks=[max(column) for column in zip(*diff)]
assert all(x<t for x,t in zip(peaks,[.01,.002,.0001,.01,.001])),peaks
stats=dict(blender=bpy.app.version_string,packedImages=len(images),frames=len(diff),dimensionsXYZm=dims,
           maxEyeErrorM=peaks[0],maxDirectionError=peaks[1],maxVerticalFovErrorDeg=peaks[2],
           maxFocusErrorM=peaks[3],maxShuttleLocalErrorM=peaks[4])
print(stats)
(root/'verified.json').write_text(json.dumps(stats,indent=2)+'\n')
