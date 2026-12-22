from lib import *
import addon_utils; 
names=sys.argv[1].split(','); px=int(sys.argv[2]); smp=int(sys.argv[3])
TEXT={'netty':'Netty','protobuf':'Protobuf'}
for n in names:
    base,var=n.split(':'); reset(px,px,smp,True); addon_utils.enable('io_curve_svg')
    cap,ink={'stone':('#d6d0c4',SLATE),'slate':('#33424f','#ece7dc'),'clay':(CLAY,'#f3efe6')}[var]
    key(base,cap,ink,rot=math.radians(-10),text=TEXT.get(base),ks=.58 if base not in('java','mysql') else .64)
    area((-2.2,1.8,3.2),(0,0,.3),2.2,95,(1,.97,.92)); area((2.6,-1.2,1.6),(0,0,.2),1.6,22,(.85,.92,1)); area((0,-3,2.5),(0,0,.3),2.5,30)
    camera((0,-3.3,5.9),(0,-.01,.17),165); render(f'{HERE}out/{base}-{var}.png')
