from pathlib import Path
import json
import numpy as np
from PIL import Image

ROOT = Path('D:/hsk/assets/source/world')
NAMES = ['chunk-start', 'chunk-bamboo', 'chunk-stream', 'chunk-teahouse', 'chunk-pagoda', 'chunk-mist']
CHECKS = ROOT / 'chunk-checks'
CHECKS.mkdir(exist_ok=True)

# Only resampling/blending existing AI-painted pixels; no shapes or art drawn.
source = np.asarray(Image.open(ROOT / 'chunk-originals/chunk-start-draft.png').convert('RGB'))[944:1024]
# Align the painted exit to x=768 and expand its worn shoulders to about 110px.
xx = np.arange(1536)
aligned = np.empty_like(source)
for y in range(len(source)):
    row = source[y].astype(int)
    sand = np.flatnonzero((row[:,0] > row[:,1]+15) & (row[:,2]>70) & (xx>650) & (xx<850))
    left,right = int(sand[0]),int(sand[-1])
    middle = (left+right)/2
    lookup = np.interp(xx, [0,650,720,768,816,886,1535], [0,left-48,left,middle,right,right+48,1535])
    for c in range(3):
        aligned[y,:,c] = np.interp(lookup, xx, source[y,:,c])

def shared_rows(start, count):
    index = (np.arange(start,start+count)+130) % 158
    index = np.where(index < 80, index, 158-index)
    return aligned[index].copy()

strip = shared_rows(-130,260)
Image.fromarray(strip).save(ROOT / 'chunks-seam-strip.png')
stops = json.loads(Path('D:/hsk/tmp/chunk-processing/stops-draft.json').read_text())

for name in NAMES:
    raw = Image.open(ROOT / 'chunk-originals' / f'{name}.png').convert('RGB')
    assert raw.size == (1536,1024), (name,raw.size)
    a = np.asarray(raw).copy().astype(float)
    yy,xxgrid = np.mgrid[:1024,:1536]
    protect = np.zeros((1024,1536))
    for cx,cy in stops[name]:
        distance = np.sqrt(((xxgrid-cx)/100)**2+((yy-cy)/80)**2)
        protect = np.maximum(protect,np.clip((1.25-distance)/0.25,0,1))
    protect[:130] = 0
    protect[-130:] = 0
    if name != 'chunk-start':
        target = shared_rows(0,240).astype(float)
        weight = np.r_[np.ones(130), (1+np.cos(np.linspace(0,np.pi,110)))/2]
        alpha = weight[:,None]*(1-protect[:240])
        a[:240] = a[:240]*(1-alpha[:,:,None])+target*alpha[:,:,None]
    if name != 'chunk-mist':
        target = shared_rows(-240,240).astype(float)
        weight = np.r_[(1-np.cos(np.linspace(0,np.pi,110)))/2, np.ones(130)]
        alpha = weight[:,None]*(1-protect[-240:])
        a[-240:] = a[-240:]*(1-alpha[:,:,None])+target*alpha[:,:,None]
    Image.fromarray(np.uint8(np.clip(a,0,255))).save(ROOT/f'{name}.png')

order = ['chunk-start','chunk-bamboo','chunk-stream','chunk-teahouse','chunk-pagoda','chunk-bamboo','chunk-mist']
stack = Image.new('RGB',(768,512*len(order)))
for i,name in enumerate(order):
    stack.paste(Image.open(ROOT/f'{name}.png').resize((768,512),Image.Resampling.LANCZOS),(0,i*512))
stack.save(ROOT/'chunks-stack-preview.png')

# Check every possible standard exit/entry, not only the preview sequence.
results = []
exits = [n for n in NAMES if n != 'chunk-mist']
entries = [n for n in NAMES if n != 'chunk-start']
for before in exits:
    b = np.asarray(Image.open(ROOT/f'{before}.png'))
    assert np.array_equal(b[-130:],strip[:130])
    for after in entries:
        t = np.asarray(Image.open(ROOT/f'{after}.png'))
        assert np.array_equal(t[:130],strip[130:])
        diff = np.abs(b[-1].astype(float)-t[0].astype(float))
        results.append({'from':before,'to':after,'boundary_mean_absolute_rgb_delta':round(float(diff.mean()),4)})

seams = Image.new('RGB',(768,6*200))
for i,(before,after) in enumerate(zip(order,order[1:])):
    crop = Image.new('RGB',(1536,400))
    crop.paste(Image.open(ROOT/f'{before}.png').crop((0,824,1536,1024)),(0,0))
    crop.paste(Image.open(ROOT/f'{after}.png').crop((0,0,1536,200)),(0,200))
    crop.save(CHECKS/f'seam-{i+1}-{before}-{after}.png')
    seams.paste(crop.resize((768,200),Image.Resampling.LANCZOS),(0,i*200))
seams.save(CHECKS/'seams-contact-sheet.png')
(CHECKS/'seam-validation.json').write_text(json.dumps({'size':[1536,1024], 'shared_strip':[1536,260], 'exact_shared_band_rows':130,'cosine_transition_rows':110,'pairs_checked':len(results),'pairs':results},indent=2)+'\n')
print(json.dumps({'chunks':len(NAMES),'all_pairs':len(results),'boundary_rgb_delta':results[0]['boundary_mean_absolute_rgb_delta']}))
