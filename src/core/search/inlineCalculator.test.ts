import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateExpression } from './inlineCalculator';

test('evaluates standard arithmetic expressions accurately', () => {
  assert.equal(evaluateExpression('25*4')?.value, 100);
  assert.equal(evaluateExpression('25*4')?.formatted, '100');
  assert.equal(evaluateExpression('(10+5)/3')?.value, 5);
  assert.equal(evaluateExpression('(10+5)/3')?.formatted, '5');
  assert.equal(evaluateExpression('3.5 + 2.5 * 2')?.value, 8.5);
  assert.equal(evaluateExpression('-10 + 4')?.value, -6);
  assert.equal(evaluateExpression('12 × 3 ÷ 4')?.value, 9);
});

test('returns null safely on invalid inputs, division by zero, and non-math text', () => {
  assert.equal(evaluateExpression('10/0'), null);
  assert.equal(evaluateExpression('2+*3'), null);
  assert.equal(evaluateExpression('(10+5'), null);
  assert.equal(evaluateExpression('abc'), null);
  assert.equal(evaluateExpression('alert(1)'), null);
  assert.equal(evaluateExpression('12345'), null); // Plain number without operator shouldn't trigger calculator
  assert.equal(evaluateExpression(''), null);
});
