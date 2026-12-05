import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalAdvisorReply,
  buildLocalFallbackBlueprint,
  buildRedlineExportProfile,
  generateSetupCode,
} from './profileExport';
import { INITIAL_ONBOARDING_STATE, SIX_STEP_ORDER } from './onboardingStore';

test('generates deterministic RL2-XXXX-XXXX setup code', () => {
  const codeA = generateSetupCode(INITIAL_ONBOARDING_STATE);
  const codeB = generateSetupCode(INITIAL_ONBOARDING_STATE);
  assert.equal(codeA, codeB);
  assert.match(codeA, /^RL2-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
});

test('defines the complete 6-step Personal OS onboarding sequence', () => {
  assert.deepEqual(SIX_STEP_ORDER, [
    'identity',
    'focus',
    'fuel',
    'training',
    'wardrobe',
    'blueprint',
  ]);
});

test('builds kotlinx.serialization-ready redline_profile.json schema with all 6-step sections', () => {
  const exported = buildRedlineExportProfile(INITIAL_ONBOARDING_STATE);
  assert.equal(exported.version, '2.0.0');
  assert.equal(exported.identity.preferredAppLanguage, 'en');
  assert.equal(exported.modules.focus, true);
  assert.equal(exported.focus.dailyBudgetMinutes, 150);
  assert.ok(exported.nutrition.targets.dailyCaloriesKcal > 1500);
  assert.equal(exported.training.dailyPushUpsGoal, 100);
  assert.equal(exported.training.pushUpsSetPlan, '5 × 20 reps');
  assert.equal(exported.healthSync.source, 'health_connect');
  assert.equal(exported.healthSync.dailyStepsGoal, 8000);
  assert.equal(exported.healthSync.autoSleepRecoveryAlert, true);
  assert.ok(exported.healthSync.metrics.includes('sleep'));
  assert.ok(exported.wardrobe.items.length > 0);
  assert.equal(exported.aiConfig.tone, 'tactical_direct');
  assert.ok(exported.setupCode.startsWith('RL2-'));
});

test('generates rich zero-cost local 4-pillar Blueprint and advisor replies tailored to user state', () => {
  const bp = buildLocalFallbackBlueprint(INITIAL_ONBOARDING_STATE);
  assert.ok(bp.focusBullets.length >= 3);
  assert.ok(bp.nutritionMeals.length >= INITIAL_ONBOARDING_STATE.nutrition.mealsPerDay);
  assert.equal(bp.trainingPushUpsPlan, '100 reps/day → 5 × 20 reps');
  assert.ok(bp.trainingBullets.length >= 3);
  assert.ok(bp.trainingBullets.some((b) => b.includes('Health Connect')));
  assert.ok(bp.outfitItems.length >= 3);

  const reply = buildLocalAdvisorReply(
    INITIAL_ONBOARDING_STATE,
    'I went 300 kcal over on YouTube — how do I reset?'
  );
  assert.ok(reply.includes('Auto-Zen'));
});
