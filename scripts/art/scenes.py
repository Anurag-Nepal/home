from lib import *
import addon_utils
which,w,smp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); random.seed(7)
s=reset(w,round(w*5/7),smp,False); addon_utils.enable('io_curve_svg')
def floor(col):
    m=mat(col,.95); P=[(-40,0),(8,0)]+[(8+9*math.sin(a),9-9*math.cos(a)) for a in [math.pi/2*i/16 for i in range(1,17)]]+[(17,60)]; v=[(x,y,z) for y,z in P for x in (-70,70)]; me=bpy.data.meshes.new('f'); me.from_pydata(v,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(P)-1)]); me.shade_smooth(); add('f',me,m)
def cube(b=.05):
    r=[]; h=.46; f=b
    for i in range(6): a=math.pi/2*i/5; r.append(rr(h-f*math.sin(math.pi/2-a)*0-f*(1-math.sin(a)),.09,-h+f*(1-math.cos(a)),5))
    for i in range(6): a=math.pi/2*i/5; r.append(rr(h-f*(1-math.cos(a)),.09,h-f+f*math.sin(a),5))
    m=rings(r); return m
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=6; c.use_fill_caps=True; sp=c.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,q in zip(sp.bezier_points,pts): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'
    c.materials.append(m); return add('t',c)
def ball(loc,r,m,scale=(1,1,1),rot=(0,0,0),data=[]):
    if not data:
        me=bpy.data.meshes.new('b'); import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1); bm.to_mesh(me); me.shade_smooth(); data.append(me)
    o=add('b',data[0].copy(),m,loc=loc,rot=rot,scale=[r*k for k in scale]); return o
def lathe(prof,n=96):
    R=[[(r*math.cos(2*math.pi*j/n),r*math.sin(2*math.pi*j/n),z) for j in range(n)] for r,z in prof]; return rings(R)

if which=='everest':
    floor('#2b3843')
    shades=[mat(c,.6) for c in ('#40505d','#4b5c69','#566875','#637582')]; snow=mat('#ebe5d9',.55); hot=mat(CLAY,.5)
    base=cube(); meshes={}
    def put(x,y,z,m):
        k=m.name
        if k not in meshes: meshes[k]=base.copy(); meshes[k].materials.append(m)
        add('q',meshes[k],loc=(x,y,z+.46))
    G=add('G',None,rot=(0,0,math.radians(33)))
    def put(x,y,z,m):
        k=m.name
        if k not in meshes: meshes[k]=base.copy(); meshes[k].materials.append(m)
        add('q',meshes[k],loc=(x,y,z+.46),parent=G)
    H={}; N=11
    for x in range(-N,N+1):
        for y in range(-N,N+1):
            f=lambda cx,cy,h,k,p: h*math.exp(-(math.hypot(x-cx,y-cy)/k)**p)
            h=max(f(0,0,12.6,4.3,1.12),f(-5,3.5,7.2,3.3,1.3),f(5,-3.6,7.6,3.4,1.3),f(5.5,4,5,3,1.5),f(-4,-4,4.2,3,1.5))+random.uniform(-.45,.45)
            H[x,y]=int(round(h)) if h>.75 else 0
    H[0,0]=13
    for (x,y),h in H.items():
        for z in range(h):
            if z<h-1 and all(H.get((x+a,y+b),0)>z for a,b in((1,0),(-1,0),(0,-1),(0,1))): continue
            m=hot if (x,y,z)==(0,0,12) else snow if z>=8 or (z==h-1 and z>=4 and random.random()<(z-2)/6) else random.choice(shades[:2] if z<2 else shades[1:])
            put(x,y,z,m)
    for i in range(5): put(-5-i*1.35,-11.5,0,hot if i==0 else snow)
    area((-16,-10,22),(0,0,4),9,6800,(1,.96,.9)); area((18,-6,10),(0,0,3),10,1300,(.8,.9,1))
    camera((0,-40,19),(.1,0,5.9),60)
if which=='events':
    floor('#d6d0c4')
    P=[(-4.7,1.75,'spring'),(-2.55,-1.35,'keycloak'),(0,1.55,'redis'),(2.5,-1.4,'kafka'),(4.75,1.65,'gear')]
    pipe,hot=mat('#8d979d',.4,.3),mat(CLAY,.35,.3)
    for i,((x0,y0,_),(x1,y1,_)) in enumerate(zip(P,P[1:])):
        c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=.085; c.bevel_resolution=6; sp=c.splines.new('POLY'); sp.points.add(1); sp.points[0].co=(x0,y0,.42,1); sp.points[1].co=(x1,y1,.42,1); c.materials.append(pipe); add('t',c)
        for t in ((.5,) if i==0 else (.43,.57) if i<3 else (.4,.5,.6)): ball((x0+(x1-x0)*t,y0+(y1-y0)*t,.42),.21,hot)
    for (x,y,n),a in zip(P,(-7,5,-4,8,-6)): key(n,CLAY if n=='gear' else '#33424f','#e9e3d7',loc=(x,y,0),rot=math.radians(a),size=2.35,ks=.6)
    area((-7,5,9),(0,0,0),5,900,(1,.97,.92)); area((8,-4,7),(0,0,0),6,300,(.86,.93,1)); area((0,-8,6),(0,0,0),6,200)
    camera((0,-10.5,16),(.02,.12,.1),54)
if which=='dish':
    floor('#2b3843'); clay=mat(CLAY,.32,.6); white=mat('#f0ebe0',.5); yolk=mat('#c07f55',.35,.4); carrot=mat('#ad6341',.45,.2); leaf=mat('#7f8e98',.6); red=mat('#8c4327',.25,.7); rice=mat('#ece5d8',.45,.1)
    add('bowl',lathe([(.9,0),(1.0,.0),(1.02,.18),(1.5,.45),(2.1,1.0),(2.45,1.65),(2.52,1.95),(2.48,2.0),(2.40,1.95),(2.3,1.6),(1.9,1.0),(.02,.9)]),clay)
    top=lambda r:1.72+.85*(1-(r/2.3)**2)
    add('mound',lathe([(2.33,1.6)]+[(r,top(r)-.07) for r in (2.2,1.9,1.5,1.0,.5,.02)]),rice)
    g=[]
    import bmesh
    me=bpy.data.meshes.new('r'); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); bm.to_mesh(me); me.shade_smooth(); me.materials.append(rice)
    for _ in range(3600):
        r=2.3*math.sqrt(random.random()); a=random.uniform(0,6.283); add('g',me,loc=(r*math.cos(a),r*math.sin(a),top(r)+random.uniform(-.06,.05)),rot=(random.uniform(-.5,.5),random.uniform(-.5,.5),random.uniform(0,3.14)),scale=(.125,.05,.047))
    def disc(r,h,m,loc,rot): add('d',lathe([(.01,0),(r*.92,0),(r,.03),(r,h-.03),(r*.92,h),(.01,h)],40),m,loc=loc,rot=rot)
    for a,r in ((.4,1.75),(1.2,1.5),(2.6,1.65),(3.4,1.45),(5.9,1.6)): disc(.27,.11,carrot,(r*math.cos(a),r*math.sin(a),top(r)+.02),(random.uniform(-.5,.5),random.uniform(-.5,.5),0))
    for a,r in ((.0,.95),(2.0,1.0),(4.0,1.9),(5.0,1.75),(3.0,.8),(5.5,1.0)): o=lathe([(.12,0),(.16,.02),(.16,.07),(.12,.09),(.07,.07),(.07,.02),(.12,0)],30); add('ring',o,red,loc=(r*math.cos(a),r*math.sin(a),top(r)+.06),rot=(random.uniform(-.5,.5),random.uniform(-.5,.5),0),scale=(1.25,1.25,1.25))
    def halfegg(loc,rot):
        e=add('e',None,loc=loc,rot=rot,scale=(.62,.5,.5)); p=[(.01,-1)]+[(math.cos(t),math.sin(t)) for t in [-math.pi/2+math.pi/2*i/16 for i in range(1,17)]]+[(.93,.05),(.01,.05)]; add('w',lathe(p,64),white,parent=e)
        y=ball((0.06,0,.04),.52,yolk,(1,1,.32)); y.parent=e
    halfegg((-.45,-1.05,2.55),(.62,-.16,.3)); halfegg((.75,-1.0,2.56),(.6,.2,-.35))
    # raw ingredients in the air above
    def carrotobj(loc,rot,k):
        e=add('c',None,loc=loc,rot=rot,scale=(k,)*3); prof=[(.01,-1.5),(.07,-1.46)]
        for i in range(1,15): t=i/14; prof.append((.09+.30*t**.75+(.012 if i%3==0 else 0),-1.42+2.0*t))
        prof+=[(.33,.68),(.2,.74),(.01,.72)]; add('cb',lathe(prof,48),carrot,parent=e)
        for i in range(6): 
            a=i*1.05; o=tube([(0,0,.68),(.12*math.cos(a),.12*math.sin(a),1.0),(.34*math.cos(a),.34*math.sin(a),1.42)],.045,leaf); o.parent=e
    carrotobj((-2.35,.5,4.3),(.35,.75,.2),.92)
    ball((.15,.4,5.0),.56,white,(1,1,1.3),(.3,.35,0))
    pts=[(-1.0,0,.25),(-.5,0,-.02),(.1,0,-.05),(.65,0,.2),(1.0,0,.62)]; c=tube(pts,.2,red); 
    for q,rad in zip(c.data.splines[0].bezier_points,(1.0,1.15,.95,.6,.08)): q.radius=rad
    c.location=(2.4,.4,4.1); c.rotation_euler=(.2,.35,.3); c.scale=(.98,)*3
    st=tube([(-1.0,0,.25),(-1.18,0,.36),(-1.32,0,.56)],.06,leaf); st.location=c.location; st.rotation_euler=c.rotation_euler
    for dx in (0,.32): 
        o=tube([(2.95+dx,-1.5,.09),(3.75+dx,2.6,.09)],.085,mat('#8d979d',.45))
    area((-7,-5,11),(0,0,2),5,1150,(1,.95,.88)); area((8,-3,6),(0,0,2),6,420,(.82,.9,1)); area((0,9,8),(0,0,3),6,600)
    camera((0,-17,9.3),(.2,0,2.72),68)
if which=='otp':
    # the six digit code from the article, with the Spring Security shield it unlocks
    floor('#2b3843'); P=[(-3.05,.05),(0,-.1),(3.0,.1),(-2.95,-2.95),(.1,-3.1),(3.1,-2.9)]
    for (x,y),d,a in zip(P,'482913',(-6,4,-3,5,-5,7)): key('',CLAY if d=='3' else '#d6d0c4','#f1ece1' if d=='3' else SLATE,loc=(x,y,-.22 if d=='3' else 0),rot=math.radians(a),size=2.6,text=d)
    key('springsecurity','#4b5c69','#ece7dc',loc=(.15,3.5,0),rot=math.radians(-8),size=3.4,ks=.6)
    area((-9,6,12),(0,0,0),6,2300,(1,.97,.92)); area((9,-5,8),(0,0,0),7,520,(.86,.93,1))
    camera((0,-13.5,19.5),(.05,.2,.1),59)
if which=='llm':
    # a local model: Spring AI talks to Ollama, which runs in Docker
    floor('#d6d0c4'); pipe,hot=mat('#8d979d',.4,.3),mat(CLAY,.35,.3); P=[(-3.6,2.3,'spring','#33424f',2.5),(1.0,.2,'ollama',CLAY,4.3),(-3.0,-2.6,'docker','#33424f',2.5)]
    for x,y,*_ in (P[0],P[2]):
        c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=.1; sp=c.splines.new('POLY'); sp.points.add(1); sp.points[0].co=(x,y,.45,1); sp.points[1].co=(1,.2,.45,1); c.materials.append(pipe); add('t',c)
        for t in (.36,.47): ball((x+(1-x)*t,y+(.2-y)*t,.45),.24,hot)
    for (x,y,n,col,k),a in zip(P,(-8,5,9)): key(n,col,'#ece7dc',loc=(x,y,0),rot=math.radians(a),size=k,ks=.6)
    area((-8,6,11),(0,0,0),6,1250,(1,.97,.92)); area((9,-5,8),(0,0,0),7,330,(.86,.93,1))
    camera((0,-12,18),(-.35,.0,.2),62)
if which=='hire':
    # a small keyboard with one key worth pressing
    floor('#d6d0c4'); u=2.55; rows=[['java','springboot','postgresql'],['kafka','redis','docker']]
    for r,row in enumerate(rows):
        for i,n in enumerate(row): light=(r+i)%2; key(n,'#ece6da' if light else '#33424f',SLATE if light else '#ece7dc',loc=((i-1)*u,2.75-r*u,0),rot=math.radians((-2,1.5,-1,2,-1.5,1)[r*3+i]),size=2.4,ks=.6)
    key('',CLAY,'#f3efe6',loc=(0,2.75-2*u,-.12),size=2.4,text='Hire me',wide=3.1)
    area((-8,6,11),(0,0,0),6,1250,(1,.97,.92)); area((9,-5,8),(0,0,0),7,330,(.86,.93,1))
    camera((-3.5,-13,18),(0,.05,.1),66)
render(f'{HERE}out/scene-{which}.png')
