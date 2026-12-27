const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const { runInNewContext } = require('node:vm');

const { penStyles, penStyleFor, profiledWidth } = runInNewContext(
  readFileSync(join(__dirname, '../app/assets/pen-styles.js'), 'utf8') +
    '\n({ penStyles, penStyleFor, profiledWidth });'
);

test('pen presets have distinct responses at the same size', () => {
  const signatures = Object.values(penStyles).map(style => JSON.stringify({
    widths: [.15, .6, .95].map(p => profiledWidth({ size: 10 }, style, { p })),
    speed: style.speed,
    nib: style.nib,
    square: style.square,
    stamp: style.stamp,
    density: style.density,
    opacity: style.opacity
  }));
  assert.equal(signatures.length, 22);
  assert.equal(new Set(signatures).size, signatures.length);
  assert.equal(penStyleFor('toString'), null);
});

test('a spring nib reacts more to pressure than a fineliner and a speed nib reacts faster than India Ink', () => {
  const low = { p: .15 };
  const high = { p: .9 };
  const op = { size: 10 };
  const lowPressureWidth = style => profiledWidth(op, style, low) / profiledWidth(op, style, high);
  assert(lowPressureWidth(penStyles.mangaNib) < .10);
  assert(lowPressureWidth(penStyles.fineliner) > .80);
  assert(penStyles.speedNib.speed < penStyles.ink.speed / 2);
  assert.equal(profiledWidth(op, penStyles.velvet, { p: .7, speedWidth: 0 }), 0);
});
