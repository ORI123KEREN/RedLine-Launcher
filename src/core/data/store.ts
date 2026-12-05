import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  AppConfigEntity,
  FolderEntity,
  InstalledApp,
  LauncherSettings,
  RedlineBreachEntity,
  ResolvedApp,
  UsageSessionEntity,
} from '../model/types';
import { makeAppKey } from '../model/types';
import type { OnboardingState } from '../onboarding/types';
import {
  createInitialAppConfigs,
  INITIAL_SETTINGS,
  SEED_CONTACTS,
  SEED_CONTACTS_EN,
  SEED_FOLDERS,
  SEED_INSTALLED_APPS,
} from './seedData';

const STORAGE_KEY = 'redline_launcher_stage1_db_v3';

export interface RedlinePersistedState {
  installedApps: InstalledApp[];
  appConfigs: Record<string, AppConfigEntity>;
  folders: FolderEntity[];
  settings: LauncherSettings;
  /** Pre-wired for Stage 2 live tracking */
  usageSessions: UsageSessionEntity[];
  /** Pre-wired for Stage 2 breaches */
  redlineBreaches: RedlineBreachEntity[];
}

function loadInitialState(): RedlinePersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RedlinePersistedState>;
      const loadedApps =
        Array.isArray(parsed.installedApps) && parsed.installedApps.length > 0
          ? parsed.installedApps
          : SEED_INSTALLED_APPS;
      const hasRedlineHub = loadedApps.some((a) => a.packageName === 'com.redline.hub');
      const mergedApps = hasRedlineHub
        ? loadedApps
        : [SEED_INSTALLED_APPS[0], ...loadedApps];

      const mergedSettings: LauncherSettings = {
        ...INITIAL_SETTINGS,
        ...(parsed.settings ?? {}),
        language: 'en',
        activeModules: {
          ...INITIAL_SETTINGS.activeModules,
          ...(parsed.settings?.activeModules ?? {}),
          focus: true,
        },
        quietInboxKeywords: Array.isArray(parsed.settings?.quietInboxKeywords)
          ? parsed.settings.quietInboxKeywords
          : INITIAL_SETTINGS.quietInboxKeywords,
        advancedSettings: {
          ...INITIAL_SETTINGS.advancedSettings,
          ...(parsed.settings?.advancedSettings ?? {}),
        },
      };

      return {
        installedApps: mergedApps,
        appConfigs:
          parsed.appConfigs && typeof parsed.appConfigs === 'object'
            ? { ...createInitialAppConfigs(), ...parsed.appConfigs }
            : createInitialAppConfigs(),
        folders: Array.isArray(parsed.folders) ? parsed.folders : SEED_FOLDERS,
        settings: mergedSettings,
        usageSessions: Array.isArray(parsed.usageSessions) ? parsed.usageSessions : [],
        redlineBreaches: Array.isArray(parsed.redlineBreaches) ? parsed.redlineBreaches : [],
      };
    }
  } catch {
    // Fallback cleanly to seed state if storage is unavailable or corrupted
  }
  return {
    installedApps: SEED_INSTALLED_APPS,
    appConfigs: createInitialAppConfigs(),
    folders: SEED_FOLDERS,
    settings: INITIAL_SETTINGS,
    usageSessions: [],
    redlineBreaches: [],
  };
}

export function useRedlineStore() {
  const [state, setState] = useState<RedlinePersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const resolvedApps = useMemo<ResolvedApp[]>(() => {
    const isHe = state.settings.language === 'he';
    return state.installedApps.map((app) => {
      const appKey = makeAppKey(app.packageName, app.userSerialNumber);
      const config: AppConfigEntity = state.appConfigs[appKey] ?? {
        packageName: app.packageName,
        userSerialNumber: app.userSerialNumber,
        customLabel: null,
        isFavorite: false,
        favoriteOrder: 999,
        folderId: null,
        dailyLimitMinutes: null,
        isMutedNotification: false,
        lastLaunchedMs: 0,
      };
      const baseLabel = isHe && app.labelHe ? app.labelHe : app.label;
      return {
        ...app,
        appKey,
        displayLabel: config.customLabel?.trim() || baseLabel,
        config,
      };
    });
  }, [state.installedApps, state.appConfigs, state.settings.language]);

  const appsByKey = useMemo(() => {
    const map = new Map<string, ResolvedApp>();
    for (const app of resolvedApps) {
      map.set(app.appKey, app);
    }
    return map;
  }, [resolvedApps]);

  const favorites = useMemo(() => {
    return resolvedApps
      .filter((a) => a.config.isFavorite)
      .sort((a, b) => a.config.favoriteOrder - b.config.favoriteOrder)
      .slice(0, 10);
  }, [resolvedApps]);

  const recentApps = useMemo(() => {
    return resolvedApps
      .filter((a) => a.config.lastLaunchedMs > 0)
      .sort((a, b) => b.config.lastLaunchedMs - a.config.lastLaunchedMs)
      .slice(0, 4);
  }, [resolvedApps]);

  const updateSettings = useCallback((patch: Partial<LauncherSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch, language: 'en' },
    }));
  }, []);

  const recordAppLaunch = useCallback((appKey: string) => {
    setState((prev) => {
      const existing = prev.appConfigs[appKey];
      if (!existing) return prev;
      return {
        ...prev,
        appConfigs: {
          ...prev.appConfigs,
          [appKey]: {
            ...existing,
            lastLaunchedMs: Date.now(),
          },
        },
      };
    });
  }, []);

  const toggleFavorite = useCallback((appKey: string): boolean => {
    let success = true;
    setState((prev) => {
      const existing = prev.appConfigs[appKey];
      if (!existing) return prev;

      if (existing.isFavorite) {
        return {
          ...prev,
          appConfigs: {
            ...prev.appConfigs,
            [appKey]: { ...existing, isFavorite: false },
          },
        };
      }

      const currentFavs = Object.values(prev.appConfigs).filter((c) => c.isFavorite);
      if (currentFavs.length >= 10) {
        success = false;
        return prev;
      }

      const maxOrder = currentFavs.reduce((max, c) => Math.max(max, c.favoriteOrder), -1);
      return {
        ...prev,
        appConfigs: {
          ...prev.appConfigs,
          [appKey]: {
            ...existing,
            isFavorite: true,
            favoriteOrder: maxOrder + 1,
          },
        },
      };
    });
    return success;
  }, []);

  const reorderFavorite = useCallback((appKey: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const favKeys = Object.entries(prev.appConfigs)
        .filter(([, cfg]) => cfg.isFavorite)
        .sort(([, a], [, b]) => a.favoriteOrder - b.favoriteOrder)
        .map(([k]) => k);

      const idx = favKeys.indexOf(appKey);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= favKeys.length) return prev;

      const swapped = [...favKeys];
      [swapped[idx], swapped[targetIdx]] = [swapped[targetIdx], swapped[idx]];

      const nextConfigs = { ...prev.appConfigs };
      swapped.forEach((k, order) => {
        nextConfigs[k] = { ...nextConfigs[k], favoriteOrder: order };
      });
      return { ...prev, appConfigs: nextConfigs };
    });
  }, []);

  const renameApp = useCallback((appKey: string, customLabel: string | null) => {
    setState((prev) => {
      const existing = prev.appConfigs[appKey];
      if (!existing) return prev;
      const cleaned = customLabel?.trim() || null;
      return {
        ...prev,
        appConfigs: {
          ...prev.appConfigs,
          [appKey]: { ...existing, customLabel: cleaned },
        },
      };
    });
  }, []);

  const setDailyLimit = useCallback((appKey: string, minutes: number | null) => {
    setState((prev) => {
      const existing = prev.appConfigs[appKey];
      if (!existing) return prev;
      return {
        ...prev,
        appConfigs: {
          ...prev.appConfigs,
          [appKey]: { ...existing, dailyLimitMinutes: minutes },
        },
      };
    });
  }, []);

  const assignAppToFolder = useCallback((appKey: string, folderId: string | null) => {
    setState((prev) => {
      const existing = prev.appConfigs[appKey];
      if (!existing) return prev;
      return {
        ...prev,
        appConfigs: {
          ...prev.appConfigs,
          [appKey]: { ...existing, folderId },
        },
      };
    });
  }, []);

  const uninstallApp = useCallback((appKey: string) => {
    setState((prev) => {
      const target = prev.installedApps.find(
        (a) => makeAppKey(a.packageName, a.userSerialNumber) === appKey
      );
      if (!target || target.isSystemApp) return prev;

      const nextInstalled = prev.installedApps.filter(
        (a) => makeAppKey(a.packageName, a.userSerialNumber) !== appKey
      );
      const nextConfigs = { ...prev.appConfigs };
      delete nextConfigs[appKey];

      const nextSettings = { ...prev.settings };
      if (nextSettings.leftCornerShortcutKey === appKey) nextSettings.leftCornerShortcutKey = null;
      if (nextSettings.rightCornerShortcutKey === appKey) nextSettings.rightCornerShortcutKey = null;

      return {
        ...prev,
        installedApps: nextInstalled,
        appConfigs: nextConfigs,
        settings: nextSettings,
      };
    });
  }, []);

  const createFolder = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => {
      const id = `folder_${Date.now()}`;
      const next: FolderEntity = {
        id,
        name: trimmed,
        isFavorite: false,
        sortOrder: prev.folders.length,
      };
      return {
        ...prev,
        folders: [...prev.folders, next],
      };
    });
  }, []);

  const deleteFolder = useCallback((folderId: string) => {
    setState((prev) => {
      const nextConfigs: Record<string, AppConfigEntity> = {};
      for (const [k, cfg] of Object.entries(prev.appConfigs)) {
        nextConfigs[k] = cfg.folderId === folderId ? { ...cfg, folderId: null } : cfg;
      }
      return {
        ...prev,
        folders: prev.folders.filter((f) => f.id !== folderId),
        appConfigs: nextConfigs,
      };
    });
  }, []);

  const applyOnboardingProfile = useCallback((onboarding: OnboardingState) => {
    setState((prev) => {
      const nextConfigs = { ...prev.appConfigs };
      const packageMap: Record<string, string> = {
        youtube: makeAppKey('com.google.android.youtube', 0),
        chrome: makeAppKey('com.android.chrome', 0),
      };

      for (const [id, appKey] of Object.entries(packageMap)) {
        const existing = nextConfigs[appKey];
        if (!existing) continue;
        const isBlocked = onboarding.focus.blockedApps.includes(id as 'youtube' | 'chrome');
        const cap = onboarding.focus.perAppLimitsMinutes[id as 'youtube' | 'chrome'];
        nextConfigs[appKey] = {
          ...existing,
          dailyLimitMinutes: isBlocked ? (cap ?? 30) : null,
          isMutedNotification: isBlocked,
        };
      }

      const nightSchedule = onboarding.focus.schedules.find((s) => s.id === 'night');
      const mappedThemeMode =
        onboarding.identity.visualTheme === 'clean_light' ? 'light' : 'dark';
      const mappedAmoled = onboarding.identity.visualTheme === 'amoled_black';

      return {
        ...prev,
        appConfigs: nextConfigs,
        settings: {
          ...prev.settings,
          language: 'en',
          clockFormat: onboarding.identity.clockFormat,
          themeMode: mappedThemeMode,
          batterySaverEnabled: mappedAmoled,
          showScreenTimeBar: true,
          dailyBudgetMinutes: onboarding.focus.dailyBudgetMinutes,
          nightLockTime: nightSchedule?.start || onboarding.identity.bedTime || prev.settings.nightLockTime,
          quietInboxKeywords:
            onboarding.focus.quietInboxKeywords.length > 0
              ? [...onboarding.focus.quietInboxKeywords]
              : prev.settings.quietInboxKeywords,
          awarenessQuestion:
            onboarding.focus.awarenessQuestion.trim() || prev.settings.awarenessQuestion,
          activeModules: {
            focus: true,
            nutrition: onboarding.modules.nutrition,
            wardrobe: onboarding.modules.wardrobe,
          },
          advancedSettings: {
            ...prev.settings.advancedSettings,
            strictZeroBypass: onboarding.focus.strictness === 'strict_zero_bypass',
            localDnsVpnBlocker: onboarding.focus.blockDistractingWebsites,
          },
          profileAppliedFromSetup: true,
        },
      };
    });
  }, []);

  const resetAllData = useCallback(() => {
    const fresh: RedlinePersistedState = {
      installedApps: SEED_INSTALLED_APPS,
      appConfigs: createInitialAppConfigs(),
      folders: SEED_FOLDERS,
      settings: INITIAL_SETTINGS,
      usageSessions: [],
      redlineBreaches: [],
    };
    setState(fresh);
  }, []);

  const localizedContacts = useMemo(
    () => (state.settings.language === 'he' ? SEED_CONTACTS : SEED_CONTACTS_EN),
    [state.settings.language]
  );

  const localizedFolders = useMemo(() => {
    const isHe = state.settings.language === 'he';
    return state.folders.map((folder) => {
      if (folder.id === 'folder_comm' && (folder.name === 'Communication' || folder.name === 'תקשורת')) {
        return { ...folder, name: isHe ? 'תקשורת' : 'Communication' };
      }
      if (
        folder.id === 'folder_transit' &&
        (folder.name === 'Navigation & Transit' || folder.name === 'ניווט ותנועה')
      ) {
        return { ...folder, name: isHe ? 'ניווט ותנועה' : 'Navigation & Transit' };
      }
      return folder;
    });
  }, [state.folders, state.settings.language]);

  return {
    state: { ...state, folders: localizedFolders },
    resolvedApps,
    appsByKey,
    favorites,
    recentApps,
    contacts: localizedContacts,
    updateSettings,
    applyOnboardingProfile,
    recordAppLaunch,
    toggleFavorite,
    reorderFavorite,
    renameApp,
    setDailyLimit,
    assignAppToFolder,
    uninstallApp,
    createFolder,
    deleteFolder,
    resetAllData,
  };
}
