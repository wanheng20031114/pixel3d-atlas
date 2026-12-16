// Shared capture data. Columns: id, frames per second, focus X/Y (%), image aspect ratio.
const chapters = [
  [
    ["normal", 24, 38, 69, 1.544],
    ["leaves", 24, 72, 46, 1.5636363636363637],
    ["branch", 6, 54, 83, 1.4867256637168142],
    ["noise", 0, 64, 34, 1.5419354838709678],
  ],
  [
    ["rays", 12, 44, 43, 1.3384615384615384],
    ["cloud", 6, 36, 58, 1.781954887218045],
    ["edge", 8, 47, 53, 1.3524590163934427],
    ["shade", 8, 73, 53, 2.1067961165048543],
    ["soft", 0, 46, 26, 1.7422680412371134],
  ],
  [
    ["foam", 24, 39, 53, 1.8481012658227849],
    ["rise", 12, 55, 21, 1.813664596273292],
    ["mirror", 24, 72, 70, 1.7272727272727273],
    ["through", 24, 65, 56, 2.1],
    ["refraction", 24, 29, 54, 3.0377358490566038],
    ["wake", 30, 46, 62, 1.3380281690140845],
  ],
  [
    ["raincover", 60, 44, 22, 1.4680851063829787],
    ["rainpace", 60, 47, 45, 1.5240963855421688],
    ["trails", 24, 34, 55, 1.3941605839416058],
    ["impact", 24, 70, 48, 1.7241379310344827],
    ["rings", 24, 25, 27, 2.278409090909091],
    ["exposure", 30, 68, 28, 1.5769230769230769],
  ],
  [
    ["color", 12, 30, 37, 1.3884892086330936],
    ["bands", 0, 50, 53, 1.5419354838709678],
    ["print", 0, 56, 33, 1.3524590163934427],
    ["mist", 0, 42, 26, 1.6935483870967742],
    ["moss", 0, 42, 43, 1.303370786516854],
  ],
  [
    ["pan", 24, 34, 59, 1.40625],
    ["projection", 0, 74, 72, 2.6384615384615384],
    ["pixels", 0, 47, 24, 1.3524590163934427],
    ["supersample", 0, 43, 58, 1.646341463414634],
    ["msaa", 0, 64, 34, 1.1839080459770115],
    ["resolve", 0, 50, 55, 2.0526315789473686],
    ["spacing", 0, 38, 78, 1.52],
  ],
  [
    ["box", 24, 50, 29, 1.1066666666666667],
    ["press", 0, 56, 48, 1.5542168674698795],
    ["locator", 0, 56, 45, 1.39568345323741],
    ["cutaway", 0, 52, 46, 1.2427745664739884],
    ["clock", 24, 40, 56, 2.0],
  ],
];

const weatherIcons = ['sunset','moon','rain','sun'];
const factor = {print:36, bands:9, soft:8, msaa:4, color:12, noise:6, branch:7, refraction:10, raincover:12, impact:10, exposure:10, trails:10, spacing:5};
const holdAt = {normal:31, color:33, shade:8, edge:1, rays:34, cloud:42, leaves:12, branch:24, foam:26, rise:20, mirror:15, through:30, refraction:38, rings:39, impact:12, rainpace:25, raincover:44, trails:5, exposure:37, wake:33, pan:4, box:24, clock:36};
const plates = chapters.flatMap((items,c)=>items.map(([key,fps,x,y,ratio],i)=>({
  key, fps, c, i, focus:[x,y], ratio,
  initial:holdAt[key] || 0, gain:factor[key] || 3,
  path: assetURL(key + (fps?'.webp':'.png'))
})));
