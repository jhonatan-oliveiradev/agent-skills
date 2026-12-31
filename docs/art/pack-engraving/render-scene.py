import bpy, sys, json, math, os
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
src,out=args[:2]
d=os.path.abspath(out); os.makedirs(d,exist_ok=True)
data=json.load(open(src)); bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
for i,p in enumerate(data['parts']):
    mesh=bpy.data.meshes.new('PlateGeometry'+str(i));mesh.from_pydata(p['vertices'],[],p['faces']);mesh.update()
    obj=bpy.data.objects.new('Plate'+str(p['layer'])+'-'+str(i),mesh);scene.collection.objects.link(obj);obj.pass_index=p['layer']
    mat=bpy.data.materials.new('InkStone'+str(i));mat.diffuse_color=(*p['color'],1);mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*p['color'],1);bs.inputs['Roughness'].default_value=.88
    mesh.materials.append(mat)
    if p.get('colors'):
        attr=mesh.color_attributes.new(name='StoneTone',type='FLOAT_COLOR',domain='POINT');attr.data.foreach_set('color',[v for c in p['colors'] for v in c]);
        nt=mat.node_tree; vc=nt.nodes.new('ShaderNodeVertexColor');vc.layer_name='StoneTone';mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.inputs[1].default_value=(*p['color'],1);nt.links.new(vc.outputs['Color'],mix.inputs[2]);nt.links.new(mix.outputs[0],bs.inputs['Base Color'])
    if not p['flat']:
        mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
        if p.get('normals'): mesh.normals_split_custom_set_from_vertices(p['normals'])
camdata=bpy.data.cameras.new('Engraving lens');cam=bpy.data.objects.new('Engraving lens',camdata);scene.collection.objects.link(cam);scene.camera=cam
c=data['camera'];cam.location=Vector(c['position']);cam.rotation_euler=Vector(c['direction']).to_track_quat('-Z','Y').to_euler()
camdata.clip_start=max(.01,c['near']);camdata.clip_end=min(10000,c['far']);camdata.sensor_fit='HORIZONTAL'
if c['ortho']:
    camdata.type='ORTHO';camdata.ortho_scale=c['scale']
else:
    camdata.angle=2*math.atan(math.tan(math.radians(c['fov'])/2)*1.5)
world=bpy.data.worlds.new('Ambient sky');scene.world=world;world.use_nodes=True;bg=world.node_tree.nodes['Background'];bg.inputs[0].default_value=(.7,.7,.7,1);bg.inputs[1].default_value=.27
suns=[l for l in data['lights'] if l['type']=='SUN']
if not suns: suns=[{'position':[-7,-12,14],'target':[0,0,0],'intensity':2}]
for i,l in enumerate(suns[:2]):
    light=bpy.data.lights.new('Sun'+str(i),'SUN');light.energy=min(1.65,max(.60,l['intensity']*.55));light.angle=.09
    ob=bpy.data.objects.new('Sun'+str(i),light);scene.collection.objects.link(ob);ob.location=Vector(l['position']);ob.rotation_euler=(Vector(l['target'])-ob.location).to_track_quat('-Z','Y').to_euler()
scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.cycles.max_bounces=3;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=1;scene.cycles.transparent_max_bounces=2
scene.render.resolution_x=1350;scene.render.resolution_y=900;scene.render.resolution_percentage=100;scene.render.film_transparent=True;scene.render.threads_mode='FIXED';scene.render.threads=7
scene.view_settings.view_transform='Standard';scene.view_settings.look='None';scene.view_settings.exposure=-.55;scene.view_settings.gamma=1
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.filepath=os.path.join(d,'beauty.png')
scene.view_layers[0].use_pass_object_index=True;scene.use_nodes=True;nodes=scene.node_tree.nodes;nodes.clear();rl=nodes.new('CompositorNodeRLayers');comp=nodes.new('CompositorNodeComposite');scene.node_tree.links.new(rl.outputs['Image'],comp.inputs['Image'])
for i,name in enumerate(['back','mid','front'],1):
    mask=nodes.new('CompositorNodeIDMask');mask.index=i;mask.use_antialiasing=True;scene.node_tree.links.new(rl.outputs['IndexOB'],mask.inputs[0]);f=nodes.new('CompositorNodeOutputFile');f.base_path=d;f.format.file_format='PNG';f.format.color_mode='BW';f.file_slots[0].path='mask-'+name+'-';scene.node_tree.links.new(mask.outputs[0],f.inputs[0])
bpy.ops.render.render(write_still=True)
