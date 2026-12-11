"""Cut, align and verify imagegen paintings. No procedural character painting."""
from pathlib import Path
import json
import math
import hashlib
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parent
SIZE = (1024, 1024)

def clean(image):
    image = image.convert('RGBA')
    a = np.array(image)
    # Remove the generator's almost invisible detached alpha dust.
    a[a[:, :, 3] <= 8] = 0
    return Image.fromarray(a)

full = clean(Image.open(ROOT / 'originals/full-working-frame.png'))
body_paint = clean(Image.open(ROOT / 'originals/body-working-frame.png'))
blink_paint = clean(Image.open(ROOT / 'originals/blink-generated.png').resize(SIZE, Image.Resampling.LANCZOS))

def polygon(points, feather=0):
    mask = Image.new('L', SIZE)
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask.filter(ImageFilter.GaussianBlur(feather)) if feather else mask

def rounded(box, radius):
    mask = Image.new('L', SIZE)
    ImageDraw.Draw(mask).rounded_rectangle(box, radius, fill=255)
    return mask

def cut(image, mask):
    result = image.copy()
    result.putalpha(ImageChops.multiply(image.getchannel('A'), mask))
    return result

def union(*masks):
    result = Image.new('L', SIZE)
    for m in masks:
        result = ImageChops.lighter(result, m)
    return result

# Every mask uses the original painting frame; rounded caps take existing painted
# torso pixels as hidden joint overlap, rather than synthesizing new fur in code.
tail_mask = union(polygon([(0,320),(281,320),(281,517),(315,546),(337,576),(325,601),(294,613),(267,589),(240,570),(0,570)]), rounded((281,555,348,616),32))
scarf_mask = polygon([(283,400),(435,400),(491,481),(522,525),(550,542),(551,563),(518,560),(492,550),(458,551),(410,539),(352,525),(309,510),(277,502)])
head_mask = polygon([(420,210),(870,210),(870,552),(790,555),(741,574),(712,587),(671,591),(631,585),(586,577),(541,562),(516,548),(484,526),(469,483),(420,453)])

back_near_mask = union(rounded((269,621,377,743), 51), polygon([(275,679),(377,680),(374,721),(355,748),(344,777),(354,791),(365,842),(238,851),(246,777),(263,731)]))
front_near_mask = union(rounded((482,618,580,758), 47), polygon([(483,673),(580,673),(575,779),(596,800),(599,850),(472,850),(477,757)]))
back_far_mask = union(rounded((378,667,444,755), 32), polygon([(378,706),(444,706),(440,768),(465,795),(462,832),(359,833),(367,778)]))
front_far_mask = union(rounded((609,657,691,754), 39), polygon([(609,701),(691,693),(688,773),(723,804),(723,842),(608,842),(605,776)]))

def feather_joint(mask, start, end):
    soft = mask.filter(ImageFilter.GaussianBlur(7))
    y = np.arange(1024)[:,None]
    blend = np.repeat(np.clip((y-start)/(end-start),0,1),1024,axis=1)
    return Image.fromarray(np.uint8(np.array(soft)*(1-blend)+np.array(mask)*blend))

back_near_mask = feather_joint(back_near_mask,635,702)
front_near_mask = feather_joint(front_near_mask,631,704)

torso_mask = polygon([(320,556),(383,536),(477,537),(505,529),(546,551),(584,568),(640,574),(692,572),(744,558),(745,622),(708,687),(689,713),(660,730),(608,741),(543,741),(480,738),(416,740),(357,736),(316,722),(290,699),(275,670),(274,625),(288,583)])
torso_mask = torso_mask.filter(ImageFilter.GaussianBlur(1))
# Keep the source visible torso exactly. The generated underpainting is used
# beneath the moving leg footprints, where neutral legs fully occlude it.
registered_body = Image.new('RGBA',SIZE)
registered_body.alpha_composite(body_paint.crop((0,0,1024,657)))
registered_body.alpha_composite(body_paint.crop((0,657,1024,766)).resize((1024,83),Image.Resampling.LANCZOS),(0,657))
body = registered_body.copy()
visible_body_mask = torso_mask
for occluder in [head_mask,scarf_mask,tail_mask,back_near_mask,front_near_mask,back_far_mask,front_far_mask]:
    visible_body_mask = ImageChops.multiply(visible_body_mask,ImageChops.invert(occluder))
visible_body_mask = visible_body_mask.filter(ImageFilter.GaussianBlur(9))
visible_body_mask = ImageChops.multiply(visible_body_mask,registered_body.getchannel('A').filter(ImageFilter.MinFilter(11)))
body.alpha_composite(cut(full,visible_body_mask))
# Preserve source color at the feathered upper limb joints; replacement belly
# painting begins lower down, completely underneath the opaque neutral limbs.
upper_joints = union(rounded((269,621,377,699),45),rounded((482,618,580,701),45)).filter(ImageFilter.GaussianBlur(12))
upper_joints = ImageChops.multiply(upper_joints,registered_body.getchannel('A').filter(ImageFilter.MinFilter(11)))
body.alpha_composite(cut(full,upper_joints))

# The original tail and scarf nearly touch. Remove scarf-colored pixels from
# that tiny crossing; this is color-based cutting, not painting.
tail_pixels = np.array(full)
yy,xx = np.indices((1024,1024))
red_crossing = (xx>277)&(yy<515)&(tail_pixels[:,:,0].astype(float)>2*tail_pixels[:,:,1].astype(float))&(tail_pixels[:,:,0]>150)
tail_array = np.array(tail_mask)
tail_array[red_crossing] = 0
tail_mask = Image.fromarray(tail_array)

parts = {
    'leg-back-far': cut(full, back_far_mask),
    'leg-front-far': cut(full, front_far_mask),
    'tail': cut(full, tail_mask),
    'body': body,
    'leg-back-near': cut(full, back_near_mask),
    'leg-front-near': cut(full, front_near_mask),
    'scarf-end': cut(full, scarf_mask),
    'head': cut(full, head_mask),
}
parts['scarf-end'] = cut(parts['scarf-end'],ImageChops.invert(head_mask))
cloth_stub = Image.new('RGBA',SIZE)
cloth_stub.alpha_composite(full.crop((500,565,558,605)),(500,525))
cloth_stub = cut(cloth_stub,rounded((500,525,558,565),19))
cloth_stub.alpha_composite(parts['scarf-end'])
parts['scarf-end'] = cloth_stub
head_pixels = np.array(parts['head'])
scarf_on_head = (xx<600)&(yy>535)&(head_pixels[:,:,0].astype(float)>2*head_pixels[:,:,1].astype(float))&(head_pixels[:,:,0]>150)
head_pixels[scarf_on_head] = 0
parts['head'] = Image.fromarray(head_pixels)
# The moving head needs the painted collar pixels beneath its neck as a hidden
# rounded attachment. They match the stationary collar in neutral position.
neck_stub = cut(full,rounded((520,548,725,635),30))
stub_array = np.array(neck_stub)
stub_array[:,:,3] = np.uint8(stub_array[:,:,3]*np.clip((638-np.arange(1024)[:,None])/14,0,1))
neck_stub = Image.fromarray(stub_array)
neck_stub.alpha_composite(parts['head'])
parts['head'] = neck_stub
order = list(parts)
pivots = {'leg-back-far': (412,716), 'leg-front-far': (650,707),
          'tail': (311,582), 'body': (505,730), 'leg-back-near': (326,679),
          'leg-front-near': (535,675), 'scarf-end': (516,547), 'head': (665,579)}

def stack(layers):
    result = Image.new('RGBA', SIZE)
    for name in order:
        result.alpha_composite(layers[name])
    return result

# Blink edit drift is registered by matching the two local cream eye sockets.
# Only the eye interiors enter the original head; all silhouette pixels stay exact.
blink = parts['head'].copy()
eye_regions = [(589,411,697,515),(713,391,792,490)]
for box in eye_regions:
    # Generated image is slightly smaller and higher than the source frame.
    # Local eye patch registration is adjusted after visual review.
    source_box = (box[0]-8,box[1]-7,box[2]-8,box[3]-7)
    patch = blink_paint.crop(source_box).resize((box[2]-box[0],box[3]-box[1]))
    mask = Image.new('L', patch.size)
    ImageDraw.Draw(mask).ellipse((3,3,patch.width-4,patch.height-4), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(5))
    blink.paste(patch, box[:2], mask)
blink.putalpha(parts['head'].getchannel('A'))
parts['head-blink'] = blink

# One shared affine transform: visible silhouette 70% of canvas width and
# near paws on y=900. Applied identically to every layer and pivot.
source_bounds = full.getbbox()
scale = 720 / (source_bounds[2] - source_bounds[0])
tx = 152 - source_bounds[0] * scale
ty = 900 - source_bounds[3] * scale
def register(image):
    return clean(image.transform(SIZE, Image.Transform.AFFINE,
                           (1/scale,0,-tx/scale,0,1/scale,-ty/scale),
                           Image.Resampling.BICUBIC))
full = register(full)
parts = {name:register(im) for name,im in parts.items()}
pivots = {name:[round(x*scale+tx,2),round(y*scale+ty,2)] for name,(x,y) in pivots.items()}
pivots['head-blink'] = pivots['head']

full.save(ROOT / 'tiger-full.png')
for name, image in parts.items():
    image.save(ROOT / f'{name}.png')
neutral = stack(parts)
angles = {'leg-back-far':20, 'leg-front-far':-20, 'leg-back-near':-20,
          'leg-front-near':20, 'tail':12}
moving = {name:im.rotate(angles.get(name,0), Image.Resampling.BICUBIC,
                        center=tuple(pivots[name])) for name,im in parts.items()}
walk = stack(moving)
sheet = Image.new('RGBA',(3072,1024),(135,173,66,255))
for i,im in enumerate([full,neutral,walk]):
    sheet.alpha_composite(im,(1024*i,0))
draw = ImageDraw.Draw(sheet)
for i,label in enumerate(['A | full painting','B | neutral layer stack','C | legs +/-20 degrees; tail +12 degrees']):
    draw.text((1024*i+30,30),label,fill=(40,62,20),font_size=25)
sheet.convert('RGB').save(ROOT / 'tiger-rig-composite.png')
blink_sheet = Image.new('RGBA',(2048,1024),(135,173,66,255))
blink_sheet.alpha_composite(neutral)
blink_parts = dict(parts,head=parts['head-blink'])
blink_sheet.alpha_composite(stack(blink_parts),(1024,0))
blink_sheet.convert('RGB').save(ROOT / 'blink-check.png')
layer_sheet = Image.new('RGBA',(2048,1024),(135,173,66,255))
layer_draw = ImageDraw.Draw(layer_sheet)
for i,name in enumerate(order):
    layer_sheet.alpha_composite(parts[name].resize((512,512),Image.Resampling.LANCZOS),((i%4)*512,(i//4)*512))
    layer_draw.text(((i%4)*512+10,(i//4)*512+10),name,fill=(40,62,20),font_size=18)
layer_sheet.convert('RGB').save(ROOT / 'layers-check.png')
stress_sheet = Image.new('RGBA',(2048,1024),(135,173,66,255))
joint_intersections = {}
for i,sign in enumerate([-1,1]):
    pose = {name:im.rotate(sign*({'head':6,'scarf-end':-6}.get(name,angles.get(name,0))),
                          Image.Resampling.BICUBIC,center=tuple(pivots[name])) for name,im in parts.items()}
    stress_sheet.alpha_composite(stack(pose),(1024*i,0))
    body_alpha = np.array(parts['body'])[:,:,3]>128
    joint_intersections[str(sign)] = {name:int(((np.array(pose[name])[:,:,3]>128)&body_alpha).sum())
                                     for name in order if name!='body'}
stress_sheet.convert('RGB').save(ROOT/'stress-check.png')
diff = np.abs(np.array(full).astype(int)-np.array(neutral).astype(int))
visible = np.maximum(np.array(full)[:,:,3],np.array(neutral)[:,:,3])>16
report = {'canvas':[1024,1024], 'files':{},
          'neutral_mean_absolute_channel_error_visible':round(float(diff[visible].mean()),4),
          'neutral_pixels_differing_over_16':int((diff.max(axis=2)>16).sum())}
report['joint_overlap_pixels_at_both_stress_poses'] = joint_intersections
report['blink_alpha_identical'] = bool(np.array_equal(np.array(parts['head'])[:,:,3],np.array(parts['head-blink'])[:,:,3]))
for name,im in [('tiger-full',full),*parts.items()]:
    arr = np.array(im)
    assert im.size == SIZE and im.mode == 'RGBA'
    assert all(arr[y,x,3]==0 for x,y in [(0,0),(1023,0),(0,1023),(1023,1023)])
    assert not ((arr[:,:,0]==255)&(arr[:,:,1]==0)&(arr[:,:,2]==255)&(arr[:,:,3]>0)).any()
    report['files'][name] = {'size':list(im.size),'mode':im.mode,'bbox':im.getbbox(),
                            'zero_alpha_pixels':int((arr[:,:,3]==0).sum()),
                            'sha256':hashlib.sha256((ROOT/f'{name}.png').read_bytes()).hexdigest()}
assert report['blink_alpha_identical']
assert all(count>100 for pose in joint_intersections.values() for count in pose.values())
rig = {'version':1,'canvas':list(SIZE),'coordinate_system':'top-left origin; +x right; +y down; pivots in canvas pixels',
       'ground_line_y':900,'bounding_box':full.getbbox(),'bounding_box_format':'left, top, right exclusive, bottom exclusive',
       'draw_order':order,'layers':{name:{'file':f'{name}.png','pivot':pivots[name],
       'draw_order':order.index(name if name!='head-blink' else 'head'),
       **({'replaces':'head'} if name=='head-blink' else {})} for name in parts},
       'preview_rotations_degrees':angles}
(ROOT/'rig.json').write_text(json.dumps(rig,indent=2),encoding='utf-8')
(ROOT/'validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='files'}))
