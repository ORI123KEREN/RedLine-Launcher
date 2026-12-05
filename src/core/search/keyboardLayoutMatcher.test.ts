import test from 'node:test';
import assert from 'node:assert/strict';
import {
  convertEnglishToHebrew,
  convertHebrewToEnglish,
  convertOppositeLayout,
} from './keyboardLayoutMatcher';

test('converts Hebrew QWERTY keys to English accurately', () => {
  assert.equal(convertHebrewToEnglish('טםואו'), 'youtu');
  assert.equal(convertHebrewToEnglish("'שזק"), 'waze');
  assert.equal(convertHebrewToEnglish('דפםאןכט'), 'spotify');
  assert.equal(convertHebrewToEnglish('בירםצק'), 'chrome');
});

test('converts English QWERTY keys to Hebrew accurately (inverse map)', () => {
  assert.equal(convertEnglishToHebrew('akuo'), 'שלום');
  assert.equal(convertEnglishToHebrew('bugv'), 'נועה');
  assert.equal(convertEnglishToHebrew('ubv'), 'ונה');
});

test('convertOppositeLayout auto-detects dominant script', () => {
  assert.equal(convertOppositeLayout('טםואו'), 'youtu');
  assert.equal(convertOppositeLayout("'שזק"), 'waze');
  assert.equal(convertOppositeLayout('akuo'), 'שלום');
  assert.equal(convertOppositeLayout('   '), null);
  assert.equal(convertOppositeLayout('12345'), null);
});
