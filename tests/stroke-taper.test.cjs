const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

class RecordedPath {
  commands = [];
  moveTo(...args) { this.commands.push(['move', ...args]); }
  lineTo(...args) { this.commands.push(['line', ...args]); }
  arc(...args) { this.commands.push(['arc', ...args]); }
  closePath() { this.commands.push(['close']); }
}

const { appendSpeedPoint, sampleSpeedWidth, speedStrokeProfile, roundedPenPaths } = runInNewContext(
  readFileSync(join(__dirname, '../app/assets/stroke-stabilizer.js'), 'utf8') +
    '\n({ appendSpeedPoint, sampleSpeedWidth, speedStrokeProfile, roundedPenPaths });',
  { Path2D: RecordedPath, clamp: (value, minimum, maximum) => Math.min(maximum, Math.max(minimum, value)) }
);

function trace({ zoom = 1, minimumWidth, tipTaper } = {}) {
  const state = { screen: { x: 0, y: 0 }, time: 0, speed: 0, width: 1, travel: 0, minimumWidth, tipTaper };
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

test('the speed nib narrows with movement and follows its own tip profile', () => {
  const stroke = trace({ minimumWidth: .26, tipTaper: false });
  for (let i = 1; i <= 20; i++) stroke.move(i * 6, i * 3);
  const { points } = stroke.profile();
  assert.equal(points[0].speedWidth, 1);
  assert(Math.abs(points.at(-1).speedWidth - .26) < .02);
});

test('the reusable live profile matches a fresh render as the stroke grows and changes speed', () => {
  const zoom = 2.4;
  const state = { screen: { x: 0, y: 0 }, time: 0, speed: 0, width: 1, travel: 0 };
  const points = [{ x: 0, y: 0, p: .65, speedWidth: 1 }];
  let time = 0;
  let previous;
  for (let i = 1; i < 400; i++) {
    time += i % 66 < 33 ? 3 : 50;
    const x = i * 6, y = Math.sin(i / 3) * 8;
    const speedWidth = sampleSpeedWidth(state, { x, y }, time);
    appendSpeedPoint(points, { x: x / zoom, y: y / zoom, p: .65, speedWidth }, zoom);
    const tail = i % 3 ? [{ ...points.at(-1), x: (x + 3) / zoom }] : [];
    const live = speedStrokeProfile(points, tail, state, zoom, true);
    const fresh = speedStrokeProfile(points, tail, { startWidth: state.startWidth, flick: state.flick }, zoom);
    assert.deepEqual(live, fresh);
    if (previous?.start === live.start) assert.equal(live.points, previous.points);
    previous = live;
  }
});

test('rounded pen samples a curve through a turn and keeps the tapered endpoints', () => {
  const points = [{ x: 0, y: 0, width: 0 }, { x: 12, y: 0, width: 4 }, { x: 12, y: 12, width: 0 }];
  const [outline] = roundedPenPaths(points, point => point.width, 0, points.length, 16);
  const centers = outline.commands.filter(([kind]) => kind === 'arc');
  assert(centers.some(([, x, y]) => x > 6 && x < 12 && y > 0 && y < 6));
  assert(!centers.some(([, x, y]) => x === 12 && y === 0));
  assert(!centers.some(([, x, y]) => (x === 0 && y === 0) || (x === 12 && y === 12)));
});

test('drawing a cached prefix and moving tip uses the same curves as replaying the stroke', () => {
  const points = Array.from({ length: 35 }, (_, i) => ({ x: i, y: Math.sin(i / 2), width: 1 + i / 18 }));
  const widthAt = point => point.width;
  const whole = roundedPenPaths(points, widthAt, 0, points.length, 16);
  const prefix = roundedPenPaths(points.slice(0, 21), widthAt, 0, 16, 16);
  const movingTip = roundedPenPaths(points.slice(11), widthAt, 5, points.length - 11, 16);
  assert.deepEqual([...prefix, ...movingTip].map(path => path.commands),
    Array.from(whole, path => path.commands));
});
