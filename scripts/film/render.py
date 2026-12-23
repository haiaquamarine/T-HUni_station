"""Blender Cycles outputs. Frame IDs in filenames are zero-based C10 frames."""
import bpy, sys, time, json, os
from pathlib import Path

folder=Path(sys.argv[-2]).resolve()
job=sys.argv[-1]
scene=bpy.context.scene
scene.render.use_persistent_data=True
scene.render.image_settings.color_mode='RGB'
layer=scene.view_layers[0]
data=[]
def render(index,width,samples,name,exr=False,offset=0):
    scene.frame_set(index+1)
    scene.render.resolution_x=width
    scene.render.resolution_y=width*9//16
    scene.cycles.samples=samples
    scene.cycles.seed=index+offset
    path=folder/name
    path.parent.mkdir(exist_ok=True,parents=True)
    cfg=scene.render.image_settings
    cfg.file_format='PNG'
    cfg.color_mode='RGB'
    cfg.color_depth='8'
    cfg.compression=30
    scene.render.filepath=str(path)+'.png'
    if exr:
        layer.use_pass_normal=layer.use_pass_z=layer.use_pass_emit=True
        layer.use_pass_diffuse_color=layer.use_pass_glossy_color=True
        cfg.file_format='OPEN_EXR_MULTILAYER'
        cfg.color_depth='16'
        cfg.exr_codec='ZIP'
        scene.render.filepath=str(path)+'.exr'
    start=time.perf_counter()
    bpy.ops.render.render(write_still=True)
    if exr:
        cfg.file_format='PNG'
        cfg.color_mode='RGB'
        cfg.color_depth='16'
        bpy.data.images['Render Result'].save_render(str(path)+'.png',scene=scene)
    data.append(dict(index=index,seconds=round(time.perf_counter()-start,3),samples=samples,width=width,name=name))
    (folder/(job+'-timings.json')).write_text(json.dumps(data,indent=2)+'\n')

if job=='proof':
    clay=bpy.data.materials.new('Clay')
    clay.diffuse_color=(.35,.35,.35,1)
    layer.material_override=clay
    render(330,960,3,'clay')
    layer.material_override=None
    for samples in [2,8]:
        render(330,960,samples,'material-'+str(samples))
    render(2450,640,3,'approach')
    render(3720,640,3,'face')
    render(5100,960,4,'aft')
elif job=='noise':
    # Hold the camera still, change only the seed, to isolate sample noise.
    for samples in [2,8]:
        for offset in [0,1]:
            render(5080,640,samples,f'noise/{samples}-{offset}',offset=offset)
elif job=='hero':
    render(330,3840,int(os.getenv('HERO_SAMPLES','16')),'THUni-4K',True)
elif job=='clip':
    start=int(os.environ.get('FIRST_FRAME','5040'))
    frames=int(os.environ.get('FRAME_COUNT','72'))
    assert start>=0 and frames>0 and start+frames<=scene.frame_end
    for index in range(start,start+frames):
        render(index,int(os.environ.get('CLIP_WIDTH','960')),int(os.environ.get('CLIP_SAMPLES','4')),
               'frames/THU_%05d'%index)
else:
    raise ValueError(job)
