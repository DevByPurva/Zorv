import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveTheme } from '../.test-dist/ui/theme.js';

test('a saved theme wins over the system preference', () => {
  assert.equal(resolveTheme('dark', true), 'dark');
  assert.equal(resolveTheme('light', false), 'light');
});

test('without a saved theme the system preference is used', () => {
  assert.equal(resolveTheme(null, true), 'light');
  assert.equal(resolveTheme(null, false), 'dark');
});

test('an unknown saved value is ignored', () => {
  assert.equal(resolveTheme('purple', true), 'light');
  assert.equal(resolveTheme('', false), 'dark');
});
