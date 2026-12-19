"""Blender 4.3, cycles. Run blender -b -t 6 -P models.py"""
import bpy as b, math as m,random as r
from math import sin,cos,pi
from mathutils import Vector
r.seed(41)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=18;s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_x=s.render.resolution_y=332
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=b.data.worlds.new('sky');s.world.color=(.68,.74,.9)
def aim(o,to):o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(8,-8,7.57))
cam=s.camera=b.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=2.48;aim(cam,(0,0,.51))
for xyz,pow,size in [((-3,-4,6),700,3),((1,4,4),480,2)]:
 b.ops.object.light_add(type='AREA',location=xyz);l=b.context.object;l.data.energy=pow;l.data.size=size;l.data.color=(1,.81,.57);aim(l,(0,0,0))
mats={};cache={}
def shape(t,c,x,y,z,a,d,h,rot=(0,0,0),be=.025):
 key=(t,c,round(a,4),round(d,4),round(h,4),be)
 if key in cache:
  o=cache[key].copy();s.collection.objects.link(o)
 else:
  if t=='b':b.ops.mesh.primitive_cube_add(size=1)
  elif t=='c':b.ops.mesh.primitive_cylinder_add(vertices=32,radius=.5,depth=1)
  else:b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.5)
  o=b.context.object;cache[key]=o
  for v in o.data.vertices:v.co.x*=a;v.co.y*=d;v.co.z*=h
  if t!='s' and be:
   mod=o.modifiers.new('fillet','BEVEL');mod.width=min(be,min(a,d,h)*.42);mod.segments=3;mod.harden_normals=True
   o.modifiers.new('surface','WEIGHTED_NORMAL')
  if c not in mats:
   mat=b.data.materials.new(c);mat.diffuse_color=[(int(c[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1];mats[c]=mat
   if c==light:
    mat.use_nodes=True;bs=mat.node_tree.nodes.get('Principled BSDF');bs.inputs['Emission Color'].default_value=(1,.46,.08,1);bs.inputs['Emission Strength'].default_value=3
  o.data.materials.append(mats[c])
 o.location=(x,y,z);o.rotation_euler=rot
def box(*args):shape('b',*args)
def ball(c,x,y,z,w,d=None,h=None):shape('s',c,x,y,z,w,d or w,h or w)
def cyl(c,x,y,z,w,h):shape('c',c,x,y,z,w,w,h)
def save(name):
 s.render.filepath=b.path.abspath('//assets/'+name+'.png') if b.data.filepath else __import__('os').path.abspath('assets/'+name+'.png')
 b.ops.render.render(write_still=True)
 for o in list(s.objects):
  if o.type=='MESH':o.hide_render=True
 cache.clear()
dark='673524';oak='b56532';gold='ffb22e';iv='ffe8b5';light='ffda68';brick='b43e29';green='598f36';blue='27658b'
def bloom(x,y,z,c,w=.055):
 for i in range(5):
  t=i*pi*.4;ball(c,x+w*cos(t)*.67,y+w*sin(t)*.67,z,w,w,w*.8)
 ball(gold,x,y,z+w*.35,w*.8)
def bush(x,y,z,w):
 for i in range(9):
  a=i*2.4;ball(r.choice([green,'95b939','39734a']),x+w*.32*cos(a),y+w*.32*sin(a),z+r.random()*w*.22,w*.56)
box(dark,0,0,.07,1.16,1.08,.14)
box('ffcf91',0,0,.47,1.08,1,.74)
for j in range(10):box(iv,0,0,.84+j*.04,1.05-j*.1,.99,.05)
for u in [-1,1]:
 box(dark,u*.32,0,1.04,.85,1.27,.092,(0,u*.66,0))
 for j in range(5):
  for i in range(8):
   box(r.choice(['e45832','cf4225','bf3623','ed673b']),u*(.59-.127*j),(i-3.5)*.154,.897+.098*j,.216,.15,.075,(0,u*.57,0))
 box(oak,u*.502,-.505,.465,.075,.075,.72)
for i in range(9):box(brick,0,(i-4)*.147,1.35,.17,.143,.115)
box(brick,.26,.27,1.315,.185,.19,.46);box('f58b5c',.26,.27,1.54,.24,.23,.08);box(dark,.26,.27,1.58,.135,.135,.02)
box(dark,0,-.53,.37,.34,.085,.53)
for i in range(5):box(oak,(i-2)*.052,-.58,.35,.052,.03,.47)
ball(gold,.08,-.62,.37,.056)
for u in [-1,1]:
 box(dark,u*.33,-.516,.52,.216,.06,.304);box(light,u*.33,-.552,.52,.166,.02,.236);box(oak,u*.33,-.565,.52,.024,.024,.25)
 box(iv,u*.33,-.56,.35,.253,.11,.045)
 box(dark,.55,u*.22,.5,.076,.316,.35);box(light,.59,u*.22,.5,.014,.25,.29)
 box(oak,.602,u*.22,.5,.03,.035,.31);box(oak,.602,u*.22,.5,.03,.26,.032)
 bush(u*.417,-.584,.14,.31);bloom(u*.41,-.63,.272,'ff8281')
for c,w,y in [(dark,.21,-.515),(light,.145,-.55)]:shape('c',c,0,y,.95,w,w,.05,(pi/2,0,0))
box('d59e74',0,-.65,.07,.42,.23,.13)
save('house')
cyl(dark,0,0,.44,.175,.88)
for x,y,z,w in [(0,0,1.12,.78),(-.34,0,.86,.57),(.32,.05,.88,.61),(0,-.31,.91,.48)]:
 ball('5d912d',x,y,z,w)
 for i in range(44):
  t=i*2.4;v=i/22-1;d=.44*w*m.sqrt(1-v*v)
  ball(r.choice(['a8bf34','729e24','91b634','ced94f'] if v>0 else ['508732','669624','8eae21']),x+cos(t)*d,y+sin(t)*d,z+v*.44*w,r.uniform(.14,.32)*w)
bush(-.1,.04,.08,.34);bloom(.18,0,.09,'fff4da')
save('tree')
for i in range(3):
 for j in range(3):
  box(r.choice(['ae9881','edd2a2','c6b5a2']),.39*(i-1),.39*(j-1),.048,.376,.372,.098,(0,0,r.uniform(-.045,.045)),.045)
save('path')
cyl('168589',0,0,.07,1.34,.135);cyl('41cad2',0,0,.136,1.26,.024)
for i in range(17):
 t=i*pi*2/17;ball(r.choice(['cab99e','847768','9e9b90']),.669*cos(t),.669*sin(t),.116,.292,.29,r.uniform(.22,.38))
for x,y in [(-.32,0),(-.24,.24),(.27,-.28)]:cyl('699f31',x,y,.162,.26,.026)
bloom(-.3,0,.212,'ff8099',.09);bush(0,.63,.22,.37)
for i in range(4):cyl('67912d',.14*i,.53,.32,.032,.46-i*.04);ball(oak,.14*i,.53,.55-i*.065,.067,.067,.197)
save('pond')
for i in range(4):box(oak,0,(i-1.5)*.256,.154,1.23,.249,.27)
for u in [-1,1]:box(dark,u*.478,0,.125,.09,1.14,.22)
for i in range(22):
 x=r.uniform(-.48,.48);y=r.uniform(-.41,.41);z=r.uniform(.4,.56)+y*.26
 ball(green,x,y,.3,.26,.22,.18);cyl('487529',x,y,z/2,.03,z);bloom(x,y,z,r.choice(['ff6b71','fff8cf','fc4367','b484eb','ffc024']),.097)
save('flower')
for z,w,h,c in [(.07,.54,.14,dark),(.17,.39,.09,gold),(.42,.17,.55,brick),(.7,.58,.1,dark),(.98,.43,.52,light),(1.25,.66,.095,brick),(1.34,.49,.095,brick),(1.42,.3,.09,oak)]:
 box(c,0,0,z,w,w,h)
for u in [-1,1]:
 for v in [-1,1]:box(dark,u*.22,v*.22,.98,.055,.055,.54)
for z in [.8,1.14]:box(oak,0,0,z,.49,.49,.032)
ball(gold,0,0,1.52,.155)
save('lantern')
for i in range(-5,6):
 t=i/5;z=.09+.28*(1-t*t)
 box(oak if i%2 else 'da8842',0,i*.145,z,.91,.145,.097,(-.61*t,0,0))
 for u in [-1,1]:
  box(dark,.415*u,i*.145,z-.065,.083,.17,.083,(-.61*t,0,0))
  box(brick,.415*u,i*.145,z+.37,.074,.17,.078,(-.61*t,0,0))
  if i%2==0:
   box(brick,.415*u,i*.145,z+.2,.078,.078,.453);ball(gold,.415*u,i*.145,z+.448,.092)
save('bridge')
for j in range(3):box('e1bf8c',0,-.05,.04+j*.07,1.43-j*.07,1.34-j*.1,.088)
box('eabc82',0,.09,.557,1.07,.8,.76);box(dark,0,-.34,.52,.51,.1,.61);box(light,0,-.4,.52,.36,.03,.53)
for x in [-.54,-.292,.292,.54]:
 for z,w,h,c in [(.274,.172,.105,'d7ae76'),(.596,.116,.58,iv),(.889,.182,.097,iv)]:cyl(c,x,-.466,z,w,h)
for y in [-.13,.2]:box(blue,.55,y,.57,.035,.22,.424)
box(iv,0,0,.96,1.34,1.21,.13);box(gold,0,0,1.044,1.39,1.24,.05)
ball(blue,0,0,1.064,.93,.93,.85)
for i in range(10):
 t=i*.6283
 for j in range(11):
  a=j*.14;ball(gold,.465*cos(t)*cos(a),.465*sin(t)*cos(a),1.064+.423*sin(a),.044,.044,.084)
cyl(gold,0,0,1.53,.15,.118);ball(gold,0,0,1.637,.133)
save('museum')
