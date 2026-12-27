const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

const { appendSpeedPoint, sampleSpeedWidth, speedStrokeProfile } = runInNewContext(
  readFileSync(join(__dirname, '../app/assets/stroke-stabilizer.js'), 'utf8') +
    '\n({ appendSpeedPoint, sampleSpeedWidth, speedStrokeProfile });',
  { clamp: (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value)) }
);

function trace({ zoom = 1, minimumWidth } = {}) {
  const state = { screen: { x: 0, y: 0 }, time: 0, speed: 0, width: 1, travel: 0, minimumWidth };
  const points = [{ x: 0, y: 0, p: .65, speedWidth: 1 }];

  return {
    points,
    move(x, time) {
      const speedWidth = sampleSpeedWidth(state, { x, y: 0 }, time);
      appendSpeedPoint(points, { x: x / zoom, y: 0, p: .65, speedWidth }, zoom);
    },
    profile() {
      return speedStrokeProfile(points, [], state, zoom);
    }
  };
}

test('a tap and a slow stroke keep their normal width', () => {
  const stroke = trace();
  assert.equal(stroke.profile().points[0].speedWidth, 1);
  for (let i = 1; i <= 10; i++) stroke.move(i * 6, i * 60);
  assert(stroke.profile().points.every(point => point.speedWidth === 1));
});

test('a fast flick has pointed ends even after a pause and a one-pixel wobble', () => {
  for (const zoom of [1, 8.74, 12]) {
    const stroke = trace({ zoom });
    for (let i = 1; i <= 10; i++) stroke.move(i * 6, i * 3);

    const before = stroke.profile().points;
    assert.equal(before[0].speedWidth, 0);
    assert.equal(before.at(-1).speedWidth, 0);
    assert(before.some(point => point.speedWidth > .18));
    assert(before.every(point => point.speedWidth < .35), 'Fast takeoff stays fine past the initial point');

    stroke.move(61, 118);
    const after = stroke.profile().points;
    assert.equal(after.at(-1).speedWidth, 0);
    assert(stroke.points.at(-1).speedWidth < .35);
    assert(after.every(point => point.p === .65));
  }
});

test('a deliberate slowdown widens the line without narrowing its slow start', () => {
  const stroke = trace();
  let time = 0;
  for (let i = 1; i <= 12; i++) {
    time += i <= 4 || i >= 9 ? 60 : 3;
    stroke.move(i * 6, time);
  }
  const { points } = stroke.profile();
  assert.equal(points[0].speedWidth, 1);
  assert(points.some(point => point.speedWidth < .35));
  assert.equal(points.at(-1).speedWidth, 1);
});

test('a solid pen keeps a strong center through a fast stroke and tapers both tips', () => {
  const stroke = trace({ zoom: 4.3, minimumWidth: .72 });
  for (let i = 1; i <= 30; i++) stroke.move(i * 6, i * 3);
  stroke.move(181, 178);
  const { points } = stroke.profile();
  const body = points.filter(point => point.x * 4.3 >= 25 && point.x * 4.3 <= 156);
  assert(body.length > 15);
  assert(body.every(point => point.speedWidth >= .71 && point.speedWidth <= .73));
  assert.equal(points[0].speedWidth, 0);
  assert.equal(points.at(-1).speedWidth, 0);
});
