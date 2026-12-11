from pathlib import Path
import hashlib,json
from PIL import Image
import numpy as np

root=Path('D:/hsk/assets/source/world')
tmp=Path('D:/hsk/tmp/chunk-processing')
initial=json.loads((tmp/'prompts-initial.json').read_text(encoding='utf-8'))
selected=json.loads((tmp/'prompts-selected.json').read_text(encoding='utf-8'))
coords=json.loads((root/'chunks.json').read_text(encoding='utf-8'))
refs=['public/art/world/village-map.webp','public/art/world/deco-house.webp']
assets=[]
attempts={'chunk-start':2,'chunk-bamboo':3,'chunk-stream':2,'chunk-teahouse':3,'chunk-pagoda':2,'chunk-mist':1}
for name,data in coords['chunks'].items():
    path=root/f'{name}.png'
    im=Image.open(path)
    assert im.size==(1536,1024)
    points=data['stops']
    assert len(points)==(0 if name=='chunk-mist' else 3)
    assert all(490<=p['x']<=1046 and 190<=p['y']<=830 for p in points)
    assert [p['y'] for p in points]==sorted(p['y'] for p in points)
    history=[initial[name]]
    if name in selected['histories']:
        history+=selected['histories'][name]
    elif name!='chunk-mist':
        history.append(selected['finalPrompts'][name])
    # The seam blend must leave the playable sand and stone rim untouched.
    original=np.asarray(Image.open(root/'chunk-originals'/f'{name}.png'))
    final=np.asarray(im)
    for p in points:
        x,y=p['x'],p['y']
        assert np.array_equal(original[y-48:y+49,x-55:x+56],final[y-48:y+49,x-55:x+56]),name
    assets.append({'file':path.name,'date':'2026-12-11','prompt':selected['finalPrompts'][name],'prompt_history':history,'references':refs+([f'assets/source/world/chunk-originals/{name}-draft.png (generated edit target)'] if name!='chunk-mist' else []),'attempts':attempts[name],'selected_generated_original':f'assets/source/world/chunk-originals/{name}.png','pixel_size':list(im.size),'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'stops':points})
section={'date':'2026-12-11','mode':'built-in image_gen','use_case':'stylized-concept','scope':'Six painted source-map chunks only; no application source changes or integration.','style_references':refs,'assets':assets,'coordinates':{'file':'chunks.json','origin':'top-left','units':'pixels','order':'top-to-bottom along trail','measurement':'Inspected fifteen 220x180 full-resolution clearing crops and full images; approximate visual centres, typically within 3 pixels.','crops':'chunk-checks/clearing-crops.png'},'seam_processing':{'tool':'Python 3.14 + Pillow + NumPy','shared_strip':'chunks-seam-strip.png','size':[1536,260],'source':'chunk-originals/chunk-start-draft.png, rows 944..1023, existing AI-painted meadow and straight trail','method':'Resample each painted source row horizontally to align sandy trail centre at x768, with 96px sandy core and worn grass shoulders about110px total. Mirror-repeat clean source rows vertically. Every standard top130 rows is exactly strip rows130..259; every standard bottom130 rows is exactly strip rows0..129. Each joins the original interior with a110-row raised-cosine alpha ramp. Feathered protection mattes preserve clearing sand and rims within the transition area. No vector or code-drawn art.','exceptions':['chunk-start top left as generated: plain meadow, no entry trail','chunk-mist bottom left as generated: white morning mist'],'validation_file':'chunk-checks/seam-validation.json','valid_ordered_pairs_checked':25,'visual_review':'All six preview joins reviewed in the seam contact sheet; full-resolution seam crop and final stack inspected. No visible boundary line. All fifteen clearing crops inspected; playable centres unchanged by processing.'},'preview':{'file':'chunks-stack-preview.png','size':[768,3584],'order':['chunk-start','chunk-bamboo','chunk-stream','chunk-teahouse','chunk-pagoda','chunk-bamboo','chunk-mist']},'usage_documentation':'ENDLESS_CHUNKS.md','verification':'Six1536x1024 PNGs decode;5x3 empty clearing centres, zero on mist; centres inside central gameplay band and y190..830; exact shared band comparisons for all25 valid ordered pairs; visual review for depth, empty centres, no text/people/tiger. Browser QA does not apply to source art only.'}
path=root/'prompts.json'
original_text=path.read_text(encoding='utf-8')
prior=json.loads(original_text)
assert 'endless_chunks' not in prior
# Preserve all existing manifest bytes/content, only append the requested key.
updated=original_text.rstrip()[:-1].rstrip()+',\n  "endless_chunks": '+json.dumps(section,ensure_ascii=False,indent=2).replace('\n','\n  ')+'\n}\n'
decoded=json.loads(updated)
assert all(decoded[k]==v for k,v in prior.items())
path.write_text(updated,encoding='utf-8')
print(json.dumps({'files':len(assets),'stop_count':sum(len(a['stops']) for a in assets),'existing_manifest_keys_preserved':True,'file_sizes':{a['file']:a['bytes'] for a in assets}},indent=2))
