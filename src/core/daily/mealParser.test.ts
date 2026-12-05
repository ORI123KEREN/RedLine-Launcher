import test from 'node:test';
import assert from 'node:assert/strict';
import { parseMealInput } from './mealParser';

test('parses Hebrew meal with explicit grams ("200ג חזה עוף ואורז") accurately', () => {
  const res = parseMealInput('200ג חזה עוף ואורז', 'he');
  assert.equal(res.confidence, 'exact');
  assert.equal(res.matchedItems.length, 2);
  // 200g chicken breast = 330 kcal, 62g P; default 180g rice = 234 kcal, 5g P -> ~564 kcal, ~67g P
  assert.ok(res.kcal >= 520 && res.kcal <= 610, `Expected 520-610 kcal, got ${res.kcal}`);
  assert.ok(res.proteinG >= 60 && res.proteinG <= 74, `Expected 60-74g protein, got ${res.proteinG}`);
});

test('parses Hebrew multi-item snack ("שייק חלבון ובננה") accurately', () => {
  const res = parseMealInput('שייק חלבון ובננה', 'he');
  assert.equal(res.matchedItems.length, 2);
  assert.ok(res.kcal >= 210 && res.kcal <= 260, `Expected 210-260 kcal, got ${res.kcal}`);
  assert.ok(res.proteinG >= 24 && res.proteinG <= 30, `Expected 24-30g protein, got ${res.proteinG}`);
});

test('parses Hebrew counted items ("3 ביצים וטוסט") accurately', () => {
  const res = parseMealInput('3 ביצים וטוסט', 'he');
  assert.equal(res.matchedItems.length, 2);
  assert.ok(res.kcal >= 350 && res.kcal <= 440, `Expected 350-440 kcal, got ${res.kcal}`);
  assert.ok(res.proteinG >= 22 && res.proteinG <= 30, `Expected 22-30g protein, got ${res.proteinG}`);
});

test('parses English meal strings ("protein shake" and "200g chicken breast and rice")', () => {
  const shake = parseMealInput('protein shake', 'en');
  assert.equal(shake.kcal, 130);
  assert.equal(shake.proteinG, 25);

  const plate = parseMealInput('200g chicken breast and rice', 'en');
  assert.equal(plate.matchedItems.length, 2);
  assert.ok(plate.kcal >= 520 && plate.kcal <= 610);
  assert.ok(plate.proteinG >= 60 && plate.proteinG <= 74);
});

test('handles unknown text gracefully without crashing or NaN', () => {
  const unknown = parseMealInput('מנת שף מסתורית xyz123', 'he');
  assert.equal(unknown.confidence, 'fallback');
  assert.ok(Number.isFinite(unknown.kcal) && unknown.kcal > 0);
  assert.ok(Number.isFinite(unknown.proteinG) && unknown.proteinG >= 0);

  const empty = parseMealInput('   ', 'en');
  assert.equal(empty.kcal, 0);
  assert.equal(empty.proteinG, 0);
});
