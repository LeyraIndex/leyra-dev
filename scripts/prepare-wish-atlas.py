import json
import pathlib
import sys
import unicodedata
from PIL import Image, ImageOps

# Generate the local atlas from an asset directory with icon-index.json (the
# optional third output of prepare-wish-items.mjs) and icons/<icon>.png.
# Run from the repository root with Pillow installed.
# Build from public Genshin item icons. Bundle one common image so the browser
# never contacts an image service with a user's individual wish history.
root=pathlib.Path(sys.argv[1])
catalog=json.load(open(root/'icon-index.json'))
columns=20
cell=48
frames=[]
positions={}
ids={}
names={}
slug=lambda name: ''.join(c for c in unicodedata.normalize('NFKD',name).lower() if c in 'abcdefghijklmnopqrstuvwxyz0123456789')
for item in catalog:
 name=item['icon']
 if name not in positions:
  try:
   with Image.open(root/'icons'/(name+'.png')) as raw:
    image=ImageOps.contain(raw.convert('RGBA'), (cell-2,cell-2), Image.Resampling.LANCZOS)
  except (OSError,ValueError):
   continue
  positions[name]=len(frames)
  frames.append(image)
 index=positions[name]
 ids[item['id']]=index
 key=slug(item['name'])
 if key in names and names[key]!=index:
  names[key]=None
 else:
  names[key]=index
rows=max(2,(len(frames)+columns-1)//columns)
sprite=Image.new('RGBA',(columns*cell,rows*cell))
for i,image in enumerate(frames):
 x,y=(i%columns)*cell,(i//columns)*cell
 sprite.paste(image,(x+(cell-image.width)//2,y+(cell-image.height)//2))
sprite.save('assets/wish-item-icons.webp', quality=81, method=6, alpha_quality=90)
with open('js/wish-item-icons.mjs','w') as f:
 f.write('// Public item metadata: genshin-db 5.2.15 (MIT). Artwork: HoYoverse, sourced via Enka/HoYoverse.\n')
 f.write(f'export const wishIconColumns = {columns}, wishIconRows = {rows};\n')
 for label,data in [('ids', ids),('names',names)]:
  f.write('const '+label+' = '+json.dumps(data, separators=(',',':'))+';\n')
 f.write("""
export function wishItemPosition(wish) {
  if (!wish) return null;
  const slug = typeof wish.name === 'string' ? wish.name.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g, '') : '';
  return (Object.hasOwn(ids, wish.itemId) ? ids[wish.itemId] : null) ??
    (Object.hasOwn(names, slug) ? names[slug] : null);
}
""")
print(len(frames),'icon frames,',rows,'rows')
