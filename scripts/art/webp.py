"""Turns out/*.png into the WebP files in public. Needs Pillow.
Key shadows are baked in: as CSS filters they made scrolling stutter."""
import glob, os, sys
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); PUBLIC = os.path.join(HERE, '../../public')
SCENES = {'everest': 'everestmq', 'events': 'microservices', 'dish': 'dishgenie', 'otp': 'otp', 'llm': 'llm', 'hire': 'hire'}
for f in glob.glob(os.path.join(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'out'), '*.png')):
    name = os.path.basename(f)[:-4]; im = Image.open(f)
    if name.startswith('scene-'):
        im.convert('RGB').save(f'{PUBLIC}/art/{SCENES[name[6:]]}.webp', quality=86, method=6)
    elif '-' in name and im.mode == 'RGBA':
        a = Image.new('L', im.size); a.paste(im.getchannel('A').point(lambda v: v * 0.42), (0, 14))
        sh = Image.new('RGBA', im.size, (16, 22, 28, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(10)))
        sh.alpha_composite(im); sh.save(f'{PUBLIC}/keys/{name}.webp', quality=84, method=6)
