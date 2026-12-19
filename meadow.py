exec(open('models.py').read().split("box(dark,0,0,.07")[0])
cam.location.z=7.06;aim(cam,(0,0,0));cam.data.ortho_scale=11.9
s.render.resolution_x=s.render.resolution_y=1536;s.cycles.samples=26
for z,w,h,c in [(-.75,7.83,.18,'703b21'),(-.64,7.94,.11,'cc8644'),(-.408,7.86,.39,'a45a2a'),(-.26,7.92,.065,'f2b763'),(-.17,7.96,.13,'a86b38'),(-.09,7.84,.19,'8ca834')]:
 box(c,0,0,z,w,w,h,(0,0,0),.095)
 mat=mats[c];mat.use_nodes=True;N=mat.node_tree.nodes;L=mat.node_tree.links.new
 tex=N.new('ShaderNodeTexNoise');tex.inputs['Scale'].default_value=5 if z==-.09 else 2.8
 mapping=N.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(1,1,.1 if z==-.09 else 8)
 L(N.new('ShaderNodeTexCoord').outputs['Generated'],mapping.inputs[0]);L(mapping.outputs[0],tex.inputs[0])
 ramp=N.new('ShaderNodeValToRGB');e=ramp.color_ramp.elements;e[0].position=.22;e[1].position=.77
 e[0].color=(.075,.164,.02,1) if z==-.09 else [a*.62 for a in mat.diffuse_color[:3]]+[1]
 e[1].color=(.53,.73,.095,1) if z==-.09 else [a*1.28 for a in mat.diffuse_color[:3]]+[1]
 L(tex.outputs[0],ramp.inputs[0]);L(ramp.outputs[0],N.get('Principled BSDF').inputs[0])
 bump=N.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.38;bump.inputs['Distance'].default_value=.05;L(tex.outputs[0],bump.inputs['Height']);L(bump.outputs[0],N.get('Principled BSDF').inputs['Normal'])
def pine(x,y,h):
 cyl(dark,x,y,h*.22,.13,h*.44)
 for i,c in enumerate(['275645','39815a','629d53']):
  b.ops.mesh.primitive_cone_add(vertices=12,radius1=h*(.273-.043*i),radius2=.02,depth=h*.5,location=(x,y,h*(.465+.17*i)))
  o=b.context.object
  if c not in mats:ball(c,x,y,.12,.09)
  o.data.materials.append(mats[c]);mod=o.modifiers.new('soft','BEVEL');mod.width=.04;mod.segments=3
for i in range(4):
 for j in range(29):
  t=-3.79+j*.27+r.uniform(-.07,.07);a=3.77+r.uniform(-.07,.12)
  x,y=[(-a,t),(t,a),(a,t),(t,-a)][i]
  ball(r.choice(['98b42f','759827','b4bf42']),x,y,-.026,.49,.49,r.choice([.18,.25,.31]))
  if i<2 and j in [1,3,4,13,22,24,27]:pine(x,y,r.uniform(.75,1.51))
  elif r.random()<.34:
   ball(r.choice(['9f9076','b8a78a','90826c']),x,y,.072,.36,.39,.355)
  elif r.random()<.64:
   ball(r.choice(['508134','7d971e','aac329']),x,y,.134,.43,.43,.37)
   for n in range(3):bloom(x+r.uniform(-.15,.15),y+r.uniform(-.14,.14),.274+r.uniform(-.02,.071),r.choice(['fff8dc','ff7292','ffb515','c396ea']),.058)
for j in range(760):
 x,y=r.uniform(-3.62,3.62),r.uniform(-3.62,3.62)
 ball(r.choice(['96b437','cfce56','7ba72e','bbca36']),x,y,.001,.048,.052,.074)
for x,y in [(-3.68,-1.42),(-1.42,3.7),(3.64,1.9),(-2.35,-3.7)]:
 cyl(dark,x,y,.39,.105,.73)
 for k in range(31):
  a=k*2.4;d=r.uniform(.08,.42);h=r.uniform(.66,.92)-.42*d
  ball(r.choice(["fe9180","f57b78","ffa69f","ffc8a4"]),x+d*sin(a),y+d*cos(a),h,.31,.32,.31)
  if k%2:bloom(x+d*sin(a),y+d*cos(a),h+.133,"ffe9c9",.052)
save('meadow')
