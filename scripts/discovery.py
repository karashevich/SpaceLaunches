"""Blender background build. Pass the original stack GLB and output directory after --.
Set BLENDER_PARTS to the directory containing the Blender skill's parts.py.
"""
import bpy, os, sys, json, struct
from math import sin,cos,pi,tau,sqrt
from pathlib import Path
from mathutils import Vector as V
sys.path.insert(0,os.environ.get('BLENDER_PARTS',str(Path.home()/'.codex/skills/blender-skill/scripts')))
from parts import Part,finish,node,camera,pack_save
source,out=map(Path,sys.argv[sys.argv.index('--')+1:])
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
# Stack drawing units. Map the nose to +Z in Blender and the dorsal side to -Y.
unit=.56
def xyz(p):return V((p[0],-p[2],p[1]))*unit
white=finish('Silica fabric',(.82,.804,.747),0,.74,.0006,.042)
tile=finish('LI-900',(.014,.017,.021),0,.69)
carbon=finish('RCC',(.115,.12,.128),.18,.52)
grey=finish('Blanket stitching',(.45,.44,.418))
metal=finish('Inconel',(.24,.25,.26),.8,.29)
glass=finish('Flight deck glass',(.008,.025,.048),.44,.095)
silver=finish('Radiator',(.58,.65,.71),.61,.3)
red=finish('Vermilion',(.71,.026,.016))
navy=finish('Flag blue',(.017,.041,.134))
gold=finish('Kapton',(.74,.37,.075),.62)
root=node('OV-103')
pieces=[]
def add(p,name,at=(0,0,0)):
 p.vertices=[xyz(v) for v in p.vertices]
 o=p.make(name,root,xyz(at))
 pieces.append(o)
 return o
def strip(p,rows,m):
 p.grid(rows,m,smooth=True)
def loft(p,profile,a,b,m,n=48):
 strip(p,[[(x+r*sin(t),y,z+h*cos(t)) for t in (a+(b-a)*j/n for j in range(n+1))] for y,x,z,r,h in profile],m)
def body(p,stations):
 sections=[(y,0,z,w,h) for y,z,w,h in stations]
 for a,b,m in [(-1.78,1.78,white),(1.78,tau-1.78,tile)]:
  loft(p,sections,a,b,m)
def line(p,pts,r=.021,m=carbon):p.tube(pts,r,m,8)
p=Part()
# Forward pressure vessel and reinforced carbon heat shield.
nose=[(48.5,13,4.27,4.27),(49,13.04,4.29,4.31),(50,13.12,4.33,4.42),
 (51,13.19,4.35,4.51),(52,13.22,4.35,4.56),(53,13.2,4.31,4.51),
 (54,13.1,4.24,4.34),(55,12.86,4.13,4.04),(56,12.56,4.01,3.67),
 (57,12.25,3.89,3.29),(58,12.01,3.75,2.98),(59,11.86,3.59,2.74),
 (60,11.78,3.35,2.54),(61,11.76,3.06,2.37),(62,11.75,2.72,2.18),
 (63,11.75,2.31,1.96),(64,11.76,1.84,1.67)]
body(p,nose)
loft(p,[(y,0,11.76,r,h) for y,r,h in [(63.94,1.88,1.7),(64.3,1.67,1.53),(64.7,1.35,1.28),(65,.99,.97),(65.2,.56,.58),(65.3,.01,.01)]],0,tau,carbon)
# Wrap six dark panes around the curved windscreen with tile borders.
for s in (-1,1):
 for y,z,w,h in nose[1:-1]:
  line(p,[(s*(w+.006)*sin(j*.077),y,z+(h+.006)*cos(j*.077)) for j in range(24)],.012,grey)
 for angle in [1.01,1.22,1.45,1.62,1.74]:
  line(p,[(s*(w+.012)*sin(angle),y,z+(h+.012)*cos(angle)) for y,z,w,h in nose],.012,grey)
 for a,b in [(.012,.43),(.456,.865),(.899,1.35)]:
  for pad,d,m in [(.016,.038,tile),(0,.068,glass)]:
   rows=[]
   for y,z,w,h in nose[2:10]:
    row=[]
    for j in range(13):
     t=a-pad+(b-a+2*pad)*j/12
     u=max(50,min(57,y))
     row.append((s*(w+d)*sin(t),u,z+(h+d)*cos(t)))
    rows.append(row)
   # Sloped edge from front windscreen to side windows.
   surface=[]
   for k in range(7):
    points=[]
    for j in range(13):
     v=(a+(b-a)*j/12)/1.35
     q=4.2-3.8*v**2-pad*10+k/6*(1.9+.45*v+pad*20)
     i=int(q)
     points.append(V(rows[i][j]).lerp(V(rows[i+1][j]),q-i))
    surface.append(points[::s])
   strip(p,surface,m)
 for y,z,h,w in [(49.53,13.082,4.37,4.31),(51.02,13.19,4.51,4.35)]:
  for m,d,span in [(tile,.022,.64),(glass,.041,.5)]:
   strip(p,[[(s*(w+d)*sin(t),y+dy,z+(h+d+dy*(.155 if y<50 else .075))*cos(t)) for t in (.18+span/4.5*(i/4-1) for i in range(9))][::s] for dy in [-span,0,span]],m)
 for y in [60.2,60.9,61.6]:
  p.rod((s*.72,y,13.3),(s*.72,y,14.27-.173*(y-60)),.179,tile,24)
# Aft engine compartment, body flap and OMS pods.
body(p,[(4,13,5.1,4.27),(6,13,5.24,4.6),(9,13,5.13,4.61),(12,13,4.74,4.42),(16,13,4.27,4.27)])
p.box((0,4.3,9.12),(9.7,5.9,.45),tile)
for s in (-1,1):
 loft(p,[(y,s*x,z,r,h) for y,x,z,r,h in [(4,4.37,16.3,1.5,1.6),(5,4.46,16.4,1.66,1.72),(9,4.36,16.44,1.69,1.76),(11,4.1,16.38,1.62,1.65),(13,3.65,16.1,1.35,1.37),(15,3.19,15.77,.91,.94),(17,2.9,15.5,.1,.1)]],0,tau,white)
 for y in (5,5.6,6.2):
  p.rod((s*5.7,y,16.47),(s*6.15,y,16.47),.21,tile)
for x,z,r in [(0,15.32,2.05),(-2.51,11.41,2.05),(2.51,11.41,2.05),(-4.3,16.35,.96),(4.3,16.35,.96)]:
 start=0 if r>1 else 2
 def bell(profile,m):
  p.lathe((x,start,z),(0,1,0),[(a*r,b*r) for a,b in profile],m,48,False)
 bell([(0,1),(.29,.96),(.69,.85),(1.27,.64),(1.67,.43),(2.14,.42)],metal)
 bell([(2.14,.403),(1.67,.41),(1.27,.61),(.69,.82),(.29,.93),(0,.97),(0,1)],tile)
 for i in range(9):
  t=i*.14
  R=1.012-.134*t-.115*t*t
  bell([(t,R),(t+.026,R)],carbon)
# Rounded delta wing sections, glove, control surfaces and thermal leading edges.
for s in (-1,1):
 sections=[(2.6,5,45,.96),(4.2,5,42,.94),(5.4,5,38,.85),(6.5,5,33,.77),(7.7,5,28,.72),(8.5,5,25.9,.65),(9.4,5,24.3,.62),(12,5,21.2,.57),(16,5.1,16.6,.47),(19,5.2,13.1,.38),(20.8,5.3,11,.33),(21.2,5.55,10.36,.27),(21.32,5.94,9.9,.15)]
 def wing(x,tail,lead,h,t):
  return (s*x,tail+(lead-tail)*(.5+.5*cos(t)),10.36+.027*x+h*sin(t)*(.87+.32*cos(t)))
 for a,b,m in [(0,.45,carbon),(.45,pi-.52,white),(pi-.52,pi-.31,tile),(pi-.31,pi,grey),(pi,tau,tile)]:
  strip(p,[[wing(*row,a+(b-a)*i/22) for i in range(23)] for row in sections[::s]],m)
 for i in range(2,len(sections)-2):
  line(p,[wing(*sections[i],j*pi/20) for j in range(21)],.018,grey)
 for angle in [1.35,2.1,2.48]:
  line(p,[wing(*row,angle) for row in sections],.025,carbon)
 if s>0:
  for i in range(13):p.box((13,13.6-.158*i,11.35),(3.8,.16,.032),white if i%2 else red)
  p.box((12,13.12,11.38),(1.8,1.12,.03),navy)
  for i in range(6):
   for j in range(4):p.box((11.3+.28*i,12.75+.24*j,11.41),(.077,.075,.02),white)
# Vertical stabilizer and split speed brake.
fin=[(16,3,21,.75),(18,3.4,18,.64),(20,3.6,15.3,.52),(24,3.8,10.6,.39),(27.2,4,6.8,.26),(27.45,4.12,6.48,.21)]
p.box((0,5.31,27.435),(.39,2.38,.043),carbon)
for a,b,m in [(0,.58,carbon),(.58,2.28,white),(2.28,2.37,tile),(2.37,pi,grey),(pi,tau-2.37,grey),(tau-2.37,tau-2.28,tile),(tau-2.28,tau-.58,white),(tau-.58,tau,carbon)]:
 strip(p,[[(-w*sin(t),l+(r-l)*(.5+.5*cos(t)),z) for t in (a+(b-a)*j/12 for j in range(13))] for z,l,r,w in fin],m)
# Payload bay is a true open shell, with separate movable doors.
for a,b,m in [(pi/2,1.94,white),(1.94,tau-1.94,tile),(tau-1.94,1.5*pi,white)]:
 loft(p,[(y,0,13,4.27,4.27) for y in [16,48.5]],a,b,m)
loft(p,[(y,0,13,4.08,4.08) for y in [48.5,16]],pi/2,1.5*pi,grey)
for y in (16,48.5):
 p.rod((0,y-.06,13),(0,y+.06,13),4.21,grey,64)
# Aft flight-deck glazing and operating stations facing the payload.
for s in (-1,1):
 p.box((s*1.04,48.39,15.23),(1.6,.18,1.66),tile)
 p.box((s*1.04,48.28,15.23),(1.41,.08,1.45),glass)
for i in range(17):
 y=16.48+i*1.965
 loft(p,[(v,0,13,4,4) for v in [y+.065,y-.065]],pi/2,1.5*pi,white)
for s in (-1,1):
 p.box((s*4.12,32.25,13),(.44,32.5,.32),white)
 for j in range(8):
  y=18+j*4
  p.box((s*3.93,y,12.72),(.43,1.45,.53),metal)
  p.box((s*3.86,y,13.06),(.29,.66,.23),gold)
 for k in range(3):line(p,[(s*(2.25+k*.26),y,9.85+k*.18) for y in [16,48.5]],.066,metal)
 for y in (25,40):p.box((s*2.7,y,10.5),(.86,.78,1.48),silver)
p.box((-3.54,46,12.32),(.89,1.24,1.76),metal)
hull=add(p,'orbiter')
for s,name in [(-1,'portDoor'),(1,'starboardDoor')]:
 p=Part()
 def panel(r,y0,y1,a,b,m):
  loft(p,[(y,-s*4.27,0,r,r) for y in [y0,y1][::s]],a*s,b*s,m,32)
 panel(4.27,0,32.5,0,pi/2,white)
 for i in range(4):
  panel(4.15,8.125*i+.09,8.125*(i+1)-.09,1.54,.03,silver)
  for t in (.26,.52,.78,1.04,1.30):
   panel(4.128,8.125*i+.09,8.125*(i+1)-.09,t+.009,t,metal)
  for j in range(1,10):
   y=8.125*(i+j/10)
   panel(4.137,y,y+.03,1.55,.02,grey)
 for i in range(1,32):
  panel(4.275,i*1.0156,i*1.0156+.014,0,pi/2,grey)
 for i in range(1,7):panel(4.28,0,32.5,i*.225,i*.225+.003,grey)
 for i in range(1,8):panel(4.279,i*4.0625,i*4.0625+.041,0,pi/2,grey)
 for a in [.1,.56,1.12,1.52]:panel(4.136,0,32.5,a+.016,a,metal)
 for k in range(9):p.rod((0,k*3.9,0),(0,k*3.9+.92,0),.146,metal)
 add(p,name,(s*4.27,16,13))
# Canadarm links point along local +Y. Their origins are joint centres.
for name,L,y in [('upperBoom',11.8,46),('foreBoom',12.1,34.2),('snare',2.55,22.1)]:
 p=Part()
 def shaft(a,b,r,m):p.rod((0,a,0),(0,b,0),r,m,32)
 shaft(0,L,.246 if L>3 else .31,white)
 for k in range(1,int(L*2)):shaft(k*.5,k*.5+.019,.254,grey)
 for a in (.37,L-.48):
  shaft(a,a+.12,.29,metal);shaft(a+.12,a+.165,.291,tile)
 for x,r,m in [(.32,.44,white),(.37,.33,metal),(.4,.25,carbon),(.42,.17,silver)]:
  p.rod((-x,0,0),(x,0,0),r,m,40)
 for i in range(6):
  a=i*pi/3
  p.rod((.367,.284*cos(a),.284*sin(a)),(.393,.284*cos(a),.284*sin(a)),.032,gold,6)
 line(p,[(.17,.54,.15),(.26,.26,.27),(.29,0,.4),(.28,-.35,.25),(.1,-.4,.07)],.052,carbon)
 if L>3:
  line(p,[(.21,.51,.1),(.21,L-.5,.1)],.038,grey)
  for a in (2,2.55,8.3):shaft(a,a+.115,.259,red)
 if name!='upperBoom':
  p.box((0,.63,.39),(.5,.75,.45),white)
  p.rod((0,1,.4),(0,1.2,.4),.195,carbon)
  p.rod((0,1.2,.4),(0,1.23,.4),.14,glass)
 if name=='snare':
  shaft(1.19,2.43,.414,metal);shaft(1.35,2.25,.426,white)
  shaft(2.43,2.51,.445,gold);shaft(2.51,L,.37,tile)
 o=add(p,name,(-3.54,y,13.19))
 o.rotation_euler.y=pi
# Convert markings to geometry so they remain sharp without external fonts.
def legend(label,x,y,z,size):
 font=bpy.data.curves.new(label,'FONT');font.body=label;font.align_x='CENTER';font.size=size*unit
 obj=node(label,root,xyz((x,y,z)),font)
 obj.rotation_euler.x=pi/2
 obj.data.materials.append(tile)
 bpy.context.view_layer.objects.active=obj
 obj.select_set(True);bpy.ops.object.convert(target='MESH')
 hull.select_set(True);bpy.context.view_layer.objects.active=hull
 bpy.ops.object.join();hull.select_set(False)
legend('Discovery',13,10.43,11.39,1.22)
legend('U S A',-13,12.3,11.43,2.24)
scene.camera=camera('Above the bay',xyz((34,15,113)),xyz((0,32,13)),41)
camera('Nose',xyz((-28,89,37)),xyz((0,52,13)),56)
camera('Engines',xyz((38,-65,53)),xyz((0,24,13)),48)
camera('Wrist',xyz((-12,18,24)),xyz((-3.54,22,13)),56)
for cam in [o for o in scene.objects if o.type=='CAMERA']:
 forward=cam.location-xyz((0,32,13))
 if cam.name=='Nose':forward=cam.location-xyz((0,52,13))
 if cam.name=='Engines':forward=cam.location-xyz((0,24,13))
 if cam.name=='Wrist':forward=cam.location-xyz((-3.54,22,13))
 cam.rotation_euler=forward.to_track_quat('Z','Y').to_euler()
for i,pos in enumerate([(30,42,76),(-44,28,-14)]):
 lamp=bpy.data.lights.new('Sun '+str(i),'SUN');lamp.energy=[3.5,1.15][i];lamp.angle=.09
 light=node(lamp.name,None,xyz(pos),lamp)
 light.rotation_euler=(xyz((0,32,13))-light.location).to_track_quat('-Z','Y').to_euler()
scene.world=bpy.data.worlds.new('Orbit');scene.world.color=(.08,.1,.14)
scene.world.use_nodes=True
world=scene.world.node_tree
bg=world.nodes.get('Background')
paths=world.nodes.new('ShaderNodeLightPath')
mix=world.nodes.new('ShaderNodeMixRGB')
mix.inputs[1].default_value=(.092,.132,.21,1)
mix.inputs[2].default_value=(.002,.003,.006,1)
world.links.new(paths.outputs['Is Camera Ray'],mix.inputs[0])
world.links.new(mix.outputs[0],bg.inputs[0])
scene.render.resolution_x=1200;scene.render.resolution_y=960
camera('Canadarm',xyz((-72,13,91)),xyz((0,30,19)),37)
# Blender timeline uses the same solution as the WebGL flight.
import subprocess
from mathutils import Quaternion
samples=json.loads(subprocess.check_output(['node','scripts/discovery-poses.cjs']))
scene.frame_end=samples[-1]['frame'];scene.render.fps=24
for f,label in [(1,'Bay doors'),(65,'Unberth arm'),(185,'Grapple'),(282,'Unroll arrays'),(440,'Release')]:
 scene.timeline_markers.new(label,frame=f)
def vec(sample,key):return V([sample[key][d] for d in 'xyz'])
def keyed(obj,attr,f):
 obj.keyframe_insert(data_path=attr,frame=f)
# Visual payload for checking reach, shadows and separation in the .blend.
p=Part()
foil=finish('Aluminized insulation',(.65,.7,.76),.79,.23,.004,.06)
cells=finish('Solar cells',(.33,.096,.021),.47,.26)
def cyl(a,b,r,m):p.rod((0,a,0),(0,b,0),r,m,64)
cyl(-8,.24,2.56,foil);cyl(.24,1.14,2.56,metal);cyl(1.14,10.26,1.95,foil)
cyl(10.26,10.47,1.99,carbon);cyl(10.47,10.6,2,silver)
for y in [-7.8,-7.2,-4.75,-1.44,.1,1.2,1.92,5.4,9.44]:
 cyl(y,y+.12,2.61 if y<1 else 2,metal)
for i in range(12):
 a=tau*i/12
 p.box((2.59*sin(a),-3.04,2.59*cos(a)),(1.26,2.64,.15),silver,Quaternion((0,1,0),a))
 for y in [-2.08,-4]:
  p.box((2.7*sin(a),y,2.7*cos(a)),(.67,.1,.12),gold,Quaternion((0,1,0),a))
p.rod((-.69,-2,2.4),(-.8512,-2,2.9184),.26,gold)
hst=add(p,'Hubble')
pieces.pop()
arrays=[]
for s in [-1,1]:
 p=Part()
 p.box((4.56*s,0,0),(9.12,3.68,.085),cells)
 for i in range(33):
  p.box((i*.285*s,0,0),(.026 if i%8 else .07,3.75,.11),gold)
 for i in range(9):p.box((4.56*s,i*.46-1.84,0),(9.12,.025,.11),gold)
 panel=add(p,'Blanket', (s*3.84,1.2,0));pieces.pop()
 panel.parent=hst;arrays.append(panel)
p=Part()
for s in [-1,1]:p.rod((s*1.94,1.2,0),(s*3.86,1.2,0),.17,metal)
axle=add(p,'Spindles');pieces.pop();axle.parent=hst
for row in samples:
 f=row['frame'];age=row['age']
 for s,door in zip([-1,1],pieces[1:3]):
  door.rotation_euler.z=s*row['doorAngle']
  keyed(door,'rotation_euler',f)
 sh,el,wr,d=[vec(row,key) for key in ['shoulder','elbow','wrist','direction']]
 for o,a,v in zip(pieces[3:],[sh,el,wr],[el-sh,wr-el,d]):
  o.location=xyz(a)
  o.rotation_mode='QUATERNION'
  o.rotation_quaternion=V((0,0,-1)).rotation_difference(xyz(v).normalized()) @ Quaternion((0,1,0),pi)
  keyed(o,'location',f);keyed(o,'rotation_quaternion',f)
 hst.location=xyz(vec(row,'mount')+V((0,0,max(age,0)*.35)))
 hst.rotation_euler.z=row['roll']
 keyed(hst,'location',f);keyed(hst,'rotation_euler',f)
 extension=max(0,min(1,(age+1460)/70))
 extension=extension**2*(3-2*extension)
 axle.scale.x=.71+.29*extension
 keyed(axle,'scale',f)
 for i,o in enumerate(arrays):
  o.location.x=(-1 if i==0 else 1)*(2.72+1.12*extension)*unit
  keyed(o,'location',f)
  u=max(0,min(1,(age+1250-(1-i)*432)/580))
  o.scale.x=.017+.983*u*u*(3-2*u)
  keyed(o,'scale',f)
scene.frame_set(1)
scene.camera=bpy.data.objects['Canadarm']
scene.render.resolution_percentage=100

scene.render.engine='CYCLES';scene.cycles.samples=6
bpy.context.view_layer.update()
pack_save(out/'Discovery.blend',(Path.cwd()/'assets/hubble/Sources.md').read_text())
# Keep the tank and booster buffers from the project's original launch stack.
# Bake vertex colours for the single-draw-call flight renderer.
import numpy as np
raw=source.read_bytes()
size=struct.unpack_from('<I',raw,12)[0]
doc=json.loads(raw[20:20+size])
data=bytearray(raw[28+size:])
def attribute(a,dtype,kind,component):
 a=np.ascontiguousarray(a,dtype=dtype)
 off=len(data);data.extend(a.tobytes())
 doc['bufferViews'].append(dict(buffer=0,byteOffset=off,byteLength=a.nbytes))
 attr=dict(bufferView=len(doc['bufferViews'])-1,componentType=component,count=len(a),type=kind)
 if component==5126:
  attr.update(min=a.min(axis=0).tolist(),max=a.max(axis=0).tolist())
 if component==5121:attr['normalized']=True
 doc['accessors'].append(attr)
 return len(doc['accessors'])-1
for obj in pieces:
 me=obj.data
 me.calc_loop_triangles()
 verts=np.asarray([v.co[:] for v in me.vertices])[:,[0,2,1]]*[1,1,-1]/unit
 normals=np.asarray([v.vector[:] for v in me.corner_normals])[:,[0,2,1]]*[1,1,-1]
 palette=np.array([m.diffuse_color[:] for m in me.materials])
 colors=np.empty((len(me.loops),4))
 for poly in me.polygons:colors[poly.loop_start:poly.loop_start+poly.loop_total]=palette[poly.material_index]
 packed=np.column_stack([verts[[v.vertex_index for v in me.loops]],normals,colors])
 unique,indices=np.unique(packed.round(6),axis=0,return_inverse=True)
 ids=indices.reshape(-1)[np.asarray([t.loops[:] for t in me.loop_triangles])].flatten()
 attrs=dict(POSITION=attribute(unique[:,:3],'<f4','VEC3',5126),NORMAL=attribute(unique[:,3:6],'<f4','VEC3',5126),COLOR_0=attribute(np.clip(unique[:,6:]*255+.5,0,255),'u1','VEC4',5121))
 primitive=dict(attributes=attrs,indices=attribute(ids,'<u4','SCALAR',5125),material=0)
 mesh=dict(primitives=[primitive])
 if obj==hull:
  parent=next(n for n in doc['nodes'] if n['name']=='orbiter')
  doc['meshes'][parent['mesh']]=mesh
  parent['children']=[]
 else:
  parent['children'].append(len(doc['nodes']))
  loc=obj.location
  child=dict(name=obj.name,mesh=len(doc['meshes']),translation=[loc.x/unit,loc.z/unit,-loc.y/unit])
  if not obj.name.endswith('Door'):child['rotation']=[0,0,1,0]
  doc['nodes'].append(child);doc['meshes'].append(mesh)
doc['buffers'][0]['byteLength']=len(data)
j=json.dumps(doc,separators=(',',':')).encode()
j+=b' '*(-len(j)%4)
(out/'lv-discovery.glb').write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(j)+len(data),len(j),0x4e4f534a)+j+struct.pack('<2I',len(data),0x004e4942)+data)
