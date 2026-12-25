// Run: node test.mjs
// Tests the code inside index.html, without a browser. The photos are drawn here, so no pictures are kept in the repo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';

const file = f => new URL(f, import.meta.url);
const text = f => readFileSync(file(f), 'utf8'), json = f => JSON.parse(text(f));
const html = text('index.html'), [, reader, app] = html.split('<script>').map(s => s.split('</script>')[0]);
// the second script needs a page, so only its colour functions are taken: from one marker up to the next
const part = (from, to) => {
  const i = app.indexOf(from), j = app.indexOf(to, i);
  assert(i >= 0 && j > i, `index.html has changed, test.mjs cannot find: ${from} ... ${to}`);
  return app.slice(i, j);
};
let pens = {}; // set id -> [[number, hex]]
const {findPalette, readPalette, fixBlack, inGamut, INK, lum, rgbOf, lab, dist, shareOut} = new Function('inSet',
  reader + part('const hex=', '// --- pen colours') + part('function shareOut', '// For every list row') +
  'return{findPalette,readPalette,fixBlack,inGamut,INK,lum,rgbOf,lab,dist,shareOut}')(s => pens[s]);
const diff = (a, b) => dist(lab(a), lab(b));
const mean = v => v.reduce((a, b) => a + b, 0) / v.length;

const COLOURS = ['#1d1d1d', '#7a1f2b', '#d9343f', '#f0803c', '#f5c842', '#a9c24a', '#3f8f55', '#2f9c9c', '#4aa3dc', '#34509e', '#7d5bab', '#e58ab5'];
// 1 2 3 4 5 6 7 8 9 0 a b, each 3 x 5 dots, row by row. Drawn 25 px high on a 72 px swatch: from about 30 px on,
// characters this bold are taken for gaps and the palette is read as 24 swatches.
const DIGITS = ['010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111', '111101101101111', '000011101101011', '100110101101110'];
// A photo of a palette strip: slightly grey, unevenly lit paper with noise, a white character printed on every swatch.
// angle: direction of the strip in degrees; glare: index of a swatch with sparkling reflections.
function photo({colours = COLOURS, angle = 0, glare = -1} = {}) {
  const width = 1400, height = 1400, data = new Uint8ClampedArray(width * height * 4), size = 72, step = 90;
  const cos = Math.cos(angle * Math.PI / 180), sin = Math.sin(angle * Math.PI / 180), rgb = colours.map(rgbOf);
  let seed = 1;
  const random = () => (seed = seed * 48271 % 2147483647) / 2147483647;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const t = (x - width / 2) * cos + (y - height / 2) * sin + step * colours.length / 2, s = (y - height / 2) * cos - (x - width / 2) * sin;
    const i = Math.floor(t / step), u = t - i * step - step / 2;
    const swatch = i >= 0 && i < colours.length && Math.abs(u) < size / 2 && Math.abs(s) < size / 2;
    const mark = swatch && Math.abs(u) < 7.5 && Math.abs(s) < 12.5 && DIGITS[i][Math.floor((s + 12.5) / 5) * 3 + Math.floor((u + 7.5) / 5)] === '1';
    const light = .82 + .1 * x / width, noise = 6 * random() - 3, spark = swatch && i === glare ? 120 * random() : 0;
    for (let c = 0; c < 3; c++) data[4 * (y * width + x) + c] = (swatch && !mark ? rgb[i][c] : 255) * light + noise + spark;
    data[4 * (y * width + x) + 3] = 255;
  }
  return {data, width, height};
}
const readPhoto = im => {
  const found = findPalette(im);
  assert(found, 'no palette found');
  const {a, b} = found, forward = Math.abs(b.x - a.x) > Math.abs(b.y - a.y) ? a.x < b.x : a.y < b.y;
  return forward ? readPalette(im, a, b) : readPalette(im, b, a);
};

for (const angle of [0, 7, 90])
  test(`finds and reads a palette without taps, strip at ${angle} degrees`, () => {
    const cells = readPhoto(photo({angle}));
    assert.equal(cells.length, COLOURS.length);
    cells.forEach((c, i) => {
      assert(diff(c.hex, COLOURS[i]) < 3, `swatch ${i + 1}: read ${c.hex}, drawn ${COLOURS[i]}`);
      assert(!c.glare, `swatch ${i + 1}: false glare warning`);
    });
  });

test('finds no palette on a blank page', () => assert.equal(findPalette(photo({colours: []})), null));

test('warns about glare only on the swatch that has it', () => {
  const cells = readPhoto(photo({glare: 6}));
  assert.deepEqual(cells.flatMap((c, i) => c.glare ? [i] : []), [6]);
});

test('black correction: grey becomes black, other colours get darker, never lighter', () => {
  const before = ['#504c47', '#ab6657', '#fec096', '#a794cd'], cells = before.map(hex => ({hex}));
  assert(fixBlack(cells) > .06);
  assert.equal(cells[0].hex, INK);
  cells.forEach((c, i) => assert(lum(rgbOf(c.hex)) < lum(rgbOf(before[i])), `${before[i]} became ${c.hex}`));
  assert(diff(cells[1].hex, '#a65f50') < .5, `brown became ${cells[1].hex}`); // how far it goes: BLACK, tuned on real photos
});

test('black correction: leaves a palette without black alone', () => {
  const cells = [{hex: '#d9343f'}, {hex: '#f5c842'}];
  assert.equal(fixBlack(cells), null);
  assert.deepEqual(cells, [{hex: '#d9343f'}, {hex: '#f5c842'}]);
});

test('a channel brighter than the paper does not change the hue', () => assert.deepEqual(inGamut([1.5, .3, .6]), [1, .3 / 1.5, .6 / 1.5]));

// The same palette read from two real photos in different light, before the black correction.
test('two good photos of one palette give nearly the same colours', () => {
  const read = s => {
    const cells = s.split(' ').map(h => ({hex: '#' + h}));
    fixBlack(cells);
    return cells.map(c => c.hex);
  };
  const a = read('615c52 737168 f6c9a4 aa6a5d 654740 804948 be625a d77a60 eb9072 fdbd94 fdd7b6 ffc4bf ffa09b ff97a7 ff899a f66965 d46662 885b56 e27c6d ff8875 ff9e7f ffbe6f ffef49 cb9f7a cae77c b2ab6f b6c48f eaf4fc d5d2ec b7a4d8 aa7bab ce71b5 d27cbe');
  const b = read('504c47 6d6d66 f7c8a2 ab6657 63423b 7c4140 c15c55 da735a ee9070 fec096 fddabc ffc5c0 ffa099 ff96a6 ff8598 f85b59 d15652 7a4540 dd6656 ff7863 ff906a ffb55b ffea23 bf8a61 bede5a a09751 abb87a e9f3f9 d0cde9 a794cd 916793 b8609e bd69a8');
  const d = a.map((h, i) => diff(h, b[i]));
  assert(mean(d) < 1.8, `mean difference ${mean(d).toFixed(2)}`); // 1.4 when this test was written
  assert(Math.max(...d) < 3.5, `largest difference ${Math.max(...d).toFixed(2)}`); // 2.5
});

test('every field gets its own pen, with the least total difference', () => {
  pens = {t: [['1', '#d9343f'], ['2', '#e04a50'], ['3', '#b02030'], ['4', '#f0803c'], ['5', '#3f8f55']]};
  const fields = ['#d9343f', '#da3640', '#dc3c46', '#f0803c'], got = shareOut(fields, 't');
  assert.equal(new Set(got).size, fields.length);
  const cost = order => order.reduce((s, n, i) => s + diff(fields[i], pens.t.find(p => p[0] === n)[1]) ** 2, 0);
  const orders = (left, n) => n ? left.flatMap(x => orders(left.filter(y => y !== x), n - 1).map(o => [x, ...o])) : [[]];
  const best = Math.min(...orders(pens.t.map(p => p[0]), fields.length).map(cost));
  assert(Math.abs(cost(got) - best) < 1e-6, `cost ${cost(got)}, best possible ${best}`);
});

test('fields share a pen only when there are too few pens', () => {
  pens = {t: [['1', '#d9343f'], ['2', '#3f8f55']]};
  const got = shareOut(['#d9343f', '#3f8f55', '#408f56'], 't');
  assert.deepEqual([got[0], got[1], got[2]], ['1', '2', '2']);
});

// The maker's graphic and the painted card number these nine Languo pens differently.
const RENUMBERED = {'201*': '201', '202*': '202', '203*': '203', 201: '281', 202: '282', 203: '283', 205: '285', 206: '286', 209: '289'};
test('pen files are complete and both colour sources have the same pens', () => {
  for (const [name, count] of [['guangna360', 360], ['languo144', 144]]) {
    const maker = json(name + '.json'), photos = json(name + '-zdjecia.json');
    assert.equal(Object.keys(maker).length, count, name);
    assert.deepEqual(Object.keys(photos).sort(), Object.keys(maker).map(n => name === 'languo144' && RENUMBERED[n] || n).sort(), name);
    for (const hex of [...Object.values(maker).map(v => v.hex), ...Object.values(photos)]) assert.match(hex, /^#[0-9a-f]{6}$/, name);
  }
});

test('everything the app loads is saved for offline use', () => {
  const files = [...text('sw.js').match(/FILES=\[(.*?)\]/)[1].matchAll(/'(.*?)'/g)].map(m => m[1]);
  for (const f of files) assert(existsSync(file(f)), `sw.js lists a missing file: ${f}`);
  const loaded = [...html.matchAll(/['"]([\w-]+\.(?:json|webmanifest|png|js|css))['"]/g)].map(m => m[1]).filter(f => f !== 'sw.js');
  assert(loaded.length > 4);
  for (const f of loaded) assert(files.includes(f), `not in FILES in sw.js: ${f}`);
});
