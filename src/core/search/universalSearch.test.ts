import test from 'node:test';
import assert from 'node:assert/strict';
import { runUniversalSearch } from './universalSearch';
import { SEED_CONTACTS, SEED_INSTALLED_APPS, createInitialAppConfigs } from '../data/seedData';
import { makeAppKey, type ResolvedApp } from '../model/types';

function makeApps(customLabels: Record<string, string> = {}): ResolvedApp[] {
  const configs = createInitialAppConfigs();
  return SEED_INSTALLED_APPS.map((app) => {
    const appKey = makeAppKey(app.packageName, app.userSerialNumber);
    const config = {
      ...configs[appKey],
      customLabel: customLabels[appKey] ?? null,
    };
    return {
      ...app,
      appKey,
      displayLabel: config.customLabel || app.label,
      config,
    };
  });
}

test('matches YouTube and Waze via Hebrew keyboard typo queries', () => {
  const apps = makeApps();

  const ytRes = runUniversalSearch({
    query: 'טםואו',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(ytRes.apps[0]?.app.label, 'YouTube');
  assert.equal(ytRes.apps[0]?.source, 'layout_prefix');

  // Tolerant blind-typing typo from spec ("טםומג" -> YouTube)
  const ytTypoRes = runUniversalSearch({
    query: 'טםומג',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(ytTypoRes.apps[0]?.app.label, 'YouTube');

  const wazeRes = runUniversalSearch({
    query: "'שזק",
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(wazeRes.apps[0]?.app.label, 'Waze');
  assert.equal(wazeRes.apps[0]?.source, 'layout_exact');
});

test('ranks direct matches above layout-corrected matches and honors custom renamed labels', () => {
  const ytKey = makeAppKey('com.google.android.youtube', 0);
  const apps = makeApps({ [ytKey]: 'שלום טיוב' });

  const customRes = runUniversalSearch({
    query: 'akuo',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(customRes.apps[0]?.app.appKey, ytKey);
  assert.equal(customRes.contacts[0]?.contact.name, 'שלום כהן');

  const directVsLayout = runUniversalSearch({
    query: 'waze',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(directVsLayout.apps[0]?.source, 'exact');
  assert.ok(directVsLayout.apps[0].score > 65);
});

test('gates contacts search cleanly on READ_CONTACTS permission and always provides web fallback', () => {
  const apps = makeApps();

  const denied = runUniversalSearch({
    query: 'שלום',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: false,
  });
  assert.equal(denied.contacts.length, 0);
  assert.equal(denied.webSearchQuery, 'שלום');

  const granted = runUniversalSearch({
    query: 'שלום',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(granted.contacts.length, 1);
  assert.equal(granted.contacts[0].contact.name, 'שלום כהן');
});

test('includes inline calculator result inside universal search', () => {
  const apps = makeApps();
  const res = runUniversalSearch({
    query: '(10+5)/3',
    apps,
    contacts: SEED_CONTACTS,
    contactsPermissionGranted: true,
  });
  assert.equal(res.calculator?.formatted, '5');
  assert.equal(res.webSearchQuery, '(10+5)/3');
});
