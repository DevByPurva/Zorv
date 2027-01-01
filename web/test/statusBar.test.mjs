import test from 'node:test';
import assert from 'node:assert/strict';
import { EditorState } from '@codemirror/state';
import { formatCounts, formatPosition } from '../.test-dist/ui/statusBar.js';

test('position is one-based and follows the moving end of a selection', () => {
  const doc = 'one\ntwo';
  assert.equal(formatPosition(EditorState.create({ doc })), 'Ln 1, Col 1');
  assert.equal(formatPosition(EditorState.create({ doc, selection: { anchor: 0, head: 6 } })), 'Ln 2, Col 3');
  assert.equal(formatPosition(EditorState.create({ doc: 'hi 👋', selection: { anchor: 5 } })), 'Ln 1, Col 5');
});

test('counts words and characters', () => {
  assert.equal(formatCounts(''), 'Words: 0, Characters: 0');
  assert.equal(formatCounts("# Don't  stop\n- नमस्ते 2"), 'Words: 4, Characters: 24');
});

test('an emoji is one character and not a word', () => {
  assert.equal(formatCounts('hi 👋'), 'Words: 1, Characters: 4');
});
