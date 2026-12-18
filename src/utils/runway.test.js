import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRunwaySlots,
  computeDepthTransform,
  getCircularDepth,
  wrapIndex,
} from './runway.js';

test('buildRunwaySlots doubles short category lists for deep horizon rendering', () => {
  const threeItems = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const slots = buildRunwaySlots(threeItems);
  assert.equal(slots.length, 6);
  assert.equal(slots[3].product.id, 'a');

  const nineItems = Array.from({ length: 9 }, (_, i) => ({ id: `p-${i}` }));
  assert.equal(buildRunwaySlots(nineItems).length, 9);
});

test('getCircularDepth wraps around loop boundary continuously', () => {
  assert.equal(wrapIndex(-1, 6), 5);
  assert.equal(getCircularDepth(0, 0, 6), 0);
  const exiting = getCircularDepth(5, 5.2, 6);
  assert.ok(exiting < 0 && exiting > -0.3);
  assert.equal(getCircularDepth(0, 5, 6), 1);
});

test('computeDepthTransform produces crisp front hero and progressively blurred receding cards', () => {
  const focal = computeDepthTransform(0);
  const second = computeDepthTransform(1);
  const far = computeDepthTransform(3);

  assert.equal(focal.visible, true);
  assert.equal(focal.scale, 1);
  assert.equal(focal.blurPx, 0);
  assert.ok(second.xPx > focal.xPx);
  assert.ok(second.scale < focal.scale);
  assert.ok(second.blurPx > focal.blurPx);
  assert.ok(far.blurPx > second.blurPx);
  assert.ok(far.zIndex < second.zIndex);
});
