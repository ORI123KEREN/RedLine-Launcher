import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLocalAdvisorReply,
  buildLocalFallbackBlueprint,
  buildRedlineExportProfile,
  generateSetupCode,
} from './profileExport';
import {
  getActiveOnboardingSteps,
  INITIAL_ONBOARDING_STATE,
} from './onboardingStore';

test('generates deterministic RL2-XXXX-XXXX setup code', () => {
  const codeA = generateSetupCode(INITIAL_ONBOARDING_STATE);
  const codeB = generateSetupCode(INITIAL_ONBOARDING_STATE);
  assert.equal(codeA, codeB);
  assert.match(codeA, /^RL2-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
});

test('builds kotlinx.serialization-ready redline_profile.json schema with all required top-level keys', () => {
  const exported = buildRedlineExportProfile(INITIAL_ONBOARDING_STATE, 'en');
  assert.equal(exported.version, '2.0.0');
  assert.equal(exported.modules.focus, true);
  assert.equal(exported.focus.dailyBudgetMinutes, 150);
  assert.ok(exported.nutrition.targets.dailyCaloriesKcal > 1500);
  assert.ok(exported.wardrobe.items.length > 0);
  assert.equal(exported.aiConfig.tone, 'tactical_direct');
  assert.ok(exported.setupCode.startsWith('RL2-'));
});

test('dynamically skips Fuel and/or Wardrobe steps when toggled OFF', () => {
  const allOn = getActiveOnboardingSteps({ focus: true, nutrition: true, wardrobe: true });
  assert.deepEqual(allOn, ['modules', 'focus', 'fuel', 'wardrobe', 'ai', 'blueprint']);

  const focusOnly = getActiveOnboardingSteps({ focus: true, nutrition: false, wardrobe: false });
  assert.deepEqual(focusOnly, ['modules', 'focus', 'ai', 'blueprint']);

  const focusAndFuel = getActiveOnboardingSteps({ focus: true, nutrition: true, wardrobe: false });
  assert.deepEqual(focusAndFuel, ['modules', 'focus', 'fuel', 'ai', 'blueprint']);
});

test('generates rich zero-cost local Blueprint and advisor replies tailored to user state', () => {
  const bpHe = buildLocalFallbackBlueprint(INITIAL_ONBOARDING_STATE, 'he');
  assert.ok(bpHe.focusBullets.length >= 3);
  assert.ok(bpHe.nutritionMeals.length === INITIAL_ONBOARDING_STATE.nutrition.mealsPerDay);
  assert.ok(bpHe.outfitItems.length >= 3);

  const replyEn = buildLocalAdvisorReply(
    INITIAL_ONBOARDING_STATE,
    'I went 300 kcal over on YouTube — how do I reset?',
    'en'
  );
  assert.ok(replyEn.includes('Auto-Zen'));
});
