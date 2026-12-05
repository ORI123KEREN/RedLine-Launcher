import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRedlineExportProfile,
  generateSetupCode,
} from './profileExport';
import { INITIAL_ONBOARDING_STATE } from './onboardingStore';

test('generates deterministic RL2-XXXX-XXXX setup code', () => {
  const codeA = generateSetupCode(INITIAL_ONBOARDING_STATE);
  const codeB = generateSetupCode(INITIAL_ONBOARDING_STATE);
  assert.equal(codeA, codeB);
  assert.match(codeA, /^RL2-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
});

test('builds kotlinx.serialization-ready redline_profile.json schema with all required top-level keys', () => {
  const exported = buildRedlineExportProfile(INITIAL_ONBOARDING_STATE, 'en');
  assert.equal(exported.version, '2.0.0');
  assert.ok(exported.focus.dailyBudgetMinutes === 150);
  assert.ok(exported.nutrition.targets.dailyCaloriesKcal > 1500);
  assert.ok(exported.wardrobe.items.length > 0);
  assert.equal(exported.aiConfig.tone, 'tactical_direct');
  assert.ok(exported.setupCode.startsWith('RL2-'));
});
