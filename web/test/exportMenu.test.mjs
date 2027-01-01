import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextMenuItemIndex } from '../.test-dist/ui/exportMenu.js';

test('getNextMenuItemIndex handles ArrowDown, ArrowUp, Home, End, and wrapping', () => {
  assert.equal(getNextMenuItemIndex(-1, 2, 'ArrowDown'), 0);
  assert.equal(getNextMenuItemIndex(-1, 2, 'ArrowUp'), 1);
  assert.equal(getNextMenuItemIndex(0, 2, 'ArrowDown'), 1);
  assert.equal(getNextMenuItemIndex(1, 2, 'ArrowDown'), 0);
  assert.equal(getNextMenuItemIndex(0, 2, 'ArrowUp'), 1);
  assert.equal(getNextMenuItemIndex(1, 2, 'ArrowUp'), 0);
  assert.equal(getNextMenuItemIndex(1, 3, 'Home'), 0);
  assert.equal(getNextMenuItemIndex(0, 3, 'End'), 2);
  assert.equal(getNextMenuItemIndex(0, 2, 'Enter'), null);
  assert.equal(getNextMenuItemIndex(0, 0, 'ArrowDown'), null);
});
