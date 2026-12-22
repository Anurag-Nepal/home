import bpy, math, random, os, sys
from mathutils import Vector
HERE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')
SLATE,STONE,CLAY='#25313c','#ddd8ce','#99563a'
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]+[1]
def reset(w,h,samples,film):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.use_adaptive_sampling=True; s.cycles.max_bounces=6
    s.render.resolution_x,s.render.resolution_y=w,h; s.render.film_transparent=film; s.render.threads_mode='FIXED'; s.render.threads=int(os.environ.get('TH','10'))
    s.view_settings.view_transform='Standard'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA' if film else 'RGB'
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.8,.86,.95,1); W.node_tree.nodes['Background'].inputs[1].default_value=.35
    return s
_m={}
def mat(hexc,rough=.5,coat=0,bump=.0):
    k=(hexc,rough,coat,bump); m=bpy.data.materials.new(str(k)); m.use_nodes=True; n=m.node_tree; b=n.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.15
    if bump:
        t=n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=140; u=n.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.01
        n.links.new(t.outputs['Fac'],u.inputs['Height']); n.links.new(u.outputs['Normal'],b.inputs['Normal'])
    return m
def add(name,data,m=None,loc=(0,0,0),rot=(0,0,0),scale=(1,1,1),parent=None):
    o=bpy.data.objects.new(name,data); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot; o.scale=scale
    if m: data.materials.clear(); data.materials.append(m)
    if parent: o.parent=parent
    return o
def area(loc,target,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=col; o=add('l',l,loc=loc); o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def camera(loc,target,lens=85,shift=(0,0)):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.shift_x,c.shift_y=shift; o=add('c',c,loc=loc); o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def rings(rs,close_top=True):
    n=len(rs[0]); v=[p for r in rs for p in r]; f=[]
    for i in range(len(rs)-1):
        for j in range(n): a,b=i*n+j,i*n+(j+1)%n; f.append((a,b,b+n,a+n))
    if close_top: f.append(tuple((len(rs)-1)*n+j for j in range(n)))
    m=bpy.data.meshes.new('m'); m.from_pydata(v,[],f); m.shade_smooth(); return m
def rr(half,r,z,seg=10,dish=0,full=1):
    p=[]; r=min(r,half)
    for q in range(4):
        cx=(half-r)*(1 if q in(0,3) else -1); cy=(half-r)*(1 if q<2 else -1)
        for i in range(seg+1):
            a=math.pi/2*(q+i/seg); x,y=cx+r*math.cos(a),cy+r*math.sin(a); p.append((x,y,z-dish*(1-min(1,(x*x+y*y)/(full*full)))))
    return p
def keymesh(wide=1):
    R=[rr(.5,.09,0)]; H=.4; top=.4
    for t in (.03,.1,.3,.6,.85): R.append(rr(.5+(top+.02-.5)*t**.85,.09+.03*t,H*t*.94))
    f=.05
    for i in range(1,8):
        a=math.pi/2*i/7; R.append(rr(top+.012-f*(1-math.cos(a)),.12,H-f+f*math.sin(a)))
    for k in (.95,.85,.7,.5,.3,.12,.02): h=(top+.012-f)*k; R.append(rr(h,max(.12*k,.001),H,dish=.028,full=.42))
    if wide>1: R=[[(x+math.copysign((wide-1)/2,x),y,z) for x,y,z in r] for r in R]
    return rings(R)
KTOP=.4-.028
def logo(name,m,size,depth=.02,parent=None):
    before=set(bpy.data.objects); bpy.ops.import_curve.svg(filepath=HERE+f'logos/{name}.svg'); new=[o for o in bpy.data.objects if o not in before and o.type=='CURVE']
    pts=[]
    bpy.context.view_layer.update()
    for o in new:
        for c in o.bound_box: pts.append(o.matrix_world@Vector(c))
    x0,x1=min(p.x for p in pts),max(p.x for p in pts); y0,y1=min(p.y for p in pts),max(p.y for p in pts); k=size/max(x1-x0,y1-y0)
    e=add('e',None,loc=(0,0,KTOP),parent=parent)
    for o in new:
        o.data.dimensions='2D'; o.data.fill_mode='BOTH'; o.data.resolution_u=16; o.data.extrude=(depth+.012)/k; o.data.bevel_depth=.0035/k; o.data.bevel_resolution=2
        o.data.materials.clear(); o.data.materials.append(m); o.parent=e; o.scale=[s*k for s in o.scale]; o.location=((o.location.x-(x0+x1)/2)*k,(o.location.y-(y0+y1)/2)*k,.0)
    return e
def legend(text,m,width,parent=None):
    c=bpy.data.curves.new('t','FONT'); c.body=text; c.font=bpy.data.fonts.load(HERE+'anek.ttf',check_existing=True); c.align_x='CENTER'; c.align_y='CENTER'; c.extrude=.1; c.materials.append(m)
    o=add('t',c,parent=parent); bpy.context.view_layer.update(); w=o.dimensions.x; k=.72 if len(text)==1 else min(width/w,.3 if width<1 else .62); c.extrude=.03/k; c.bevel_depth=.0025/k; o.scale=(k,k,k); o.location=(0,0,KTOP+.0); return o
def key(name,cap,ink,loc=(0,0,0),rot=0,size=1,ks=.5,text=None,wide=1):
    e=add('k',None,loc=loc,rot=(0,0,rot),scale=(size,)*3)
    add('cap',keymesh(wide),mat(cap,.48,.0,.12),parent=e); m=mat(ink,.4,.15)
    legend(text,m,.6 if wide==1 else 2.0,e) if text else logo(name,m,ks,parent=e); return e
def render(path): bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
