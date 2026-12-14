"use strict";

/**
 * Pure 100% Local Storage Layer for Serevyn Todo (沁简待办).
 *
 * Architecture & Privacy Guarantees:
 * - Uses `chrome.storage.local` exclusively — ZERO cloud sync, ZERO external network activity.
 * - Compatible out-of-the-box with Google Chrome, Microsoft Edge, Ego Lite, and all Chromium browsers.
 * - Real-time local state coordination across Popup, Persistent Side Panel, and Floating Companion Window
 *   on the same device, with per-instance self-echo suppression so active 60fps animations never stutter.
 */
(() => {
  const LOCAL_MIRROR_KEY = "serevyn_data_mirror_v1";
  const LOCAL_SETTINGS_KEY = "serevyn_local_settings_v1";

  // Seamless local migration from early local testing builds
  const LEGACY_MIRROR_KEY = "dewdrop_data_mirror_v1";
  const LEGACY_SETTINGS_KEY = "dewdrop_local_settings_v1";

  const INSTANCE_ID = `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  let lastOwnDataStamp = 0;
  let lastOwnSettingsStamp = 0;

  const extApi =
    typeof chrome !== "undefined" && chrome.storage
      ? chrome
      : typeof browser !== "undefined" && browser.storage
        ? browser
        : null;

  const hasLocalExtStorage = Boolean(extApi && extApi.storage && extApi.storage.local);

  function uid() {
    return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function createDefaultData() {
    const i18n = window.SerevynI18n || window.DewdropI18n;
    const t = i18n ? i18n.t : (k) => k;
    const now = Date.now();
    return {
      version: 1,
      updatedAt: now,
      activeListId: "inbox",
      lists: [
        { id: "inbox", name: t("listInbox"), i18nKey: "listInbox", color: "#3291FF", builtin: true },
        { id: "work", name: t("listWork"), i18nKey: "listWork", color: "#AF52DE", builtin: false },
        { id: "personal", name: t("listPersonal"), i18nKey: "listPersonal", color: "#34C759", builtin: false }
      ],
      todos: [
        {
          id: uid(),
          listId: "inbox",
          title: t("sampleTask1"),
          completed: false,
          dueAt: null,
          order: 0,
          createdAt: now - 3000
        },
        {
          id: uid(),
          listId: "inbox",
          title: t("sampleTask2"),
          completed: false,
          dueAt: now + 3600 * 1000 * 3,
          order: 1,
          createdAt: now - 2000
        },
        {
          id: uid(),
          listId: "inbox",
          title: t("sampleTask3"),
          completed: false,
          dueAt: null,
          order: 2,
          createdAt: now - 1000
        }
      ]
    };
  }

  function createDefaultSettings() {
    return {
      sidePanelMode: false, // OFF by default; manually toggled in Settings
      language: "auto",
      theme: "light",
      activeFilter: "all"
    };
  }

  function sanitizeData(data) {
    const clean = Object.assign({}, data);
    delete clean._needsSyncFlush;
    delete clean._isDefaultSeed;
    return clean;
  }

  function sanitizeSettings(raw) {
    const merged = Object.assign(createDefaultSettings(), raw || {});
    delete merged.syncEnabled;
    return merged;
  }

  async function loadAll() {
    if (!hasLocalExtStorage) {
      let data = null;
      let settings = null;
      try {
        const rawD = localStorage.getItem(LOCAL_MIRROR_KEY) || localStorage.getItem(LEGACY_MIRROR_KEY);
        if (rawD) data = JSON.parse(rawD);
        const rawS = localStorage.getItem(LOCAL_SETTINGS_KEY) || localStorage.getItem(LEGACY_SETTINGS_KEY);
        if (rawS) settings = JSON.parse(rawS);
      } catch (_e) {
        // ignore
      }
      settings = sanitizeSettings(settings);
      if (!data) {
        data = createDefaultData();
        localStorage.setItem(LOCAL_MIRROR_KEY, JSON.stringify(data));
      }
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(settings));
      return { data: sanitizeData(data), settings };
    }

    const localRes = await extApi.storage.local.get([
      LOCAL_MIRROR_KEY,
      LOCAL_SETTINGS_KEY,
      LEGACY_MIRROR_KEY,
      LEGACY_SETTINGS_KEY
    ]);

    const rawSettings =
      (localRes && localRes[LOCAL_SETTINGS_KEY]) ||
      (localRes && localRes[LEGACY_SETTINGS_KEY]) ||
      {};
    const settings = sanitizeSettings(rawSettings);

    const seedBatch = {};
    if (!localRes || !localRes[LOCAL_SETTINGS_KEY]) {
      settings._writer = INSTANCE_ID;
      seedBatch[LOCAL_SETTINGS_KEY] = settings;
    }

    let localData =
      (localRes && localRes[LOCAL_MIRROR_KEY]) ||
      (localRes && localRes[LEGACY_MIRROR_KEY]) ||
      null;

    if (!localData) {
      localData = createDefaultData();
      localData._writer = INSTANCE_ID;
      lastOwnDataStamp = localData.updatedAt;
      seedBatch[LOCAL_MIRROR_KEY] = localData;
    } else if (!localRes || !localRes[LOCAL_MIRROR_KEY]) {
      const migrated = sanitizeData(localData);
      migrated._writer = INSTANCE_ID;
      seedBatch[LOCAL_MIRROR_KEY] = migrated;
    }

    if (Object.keys(seedBatch).length > 0) {
      await extApi.storage.local.set(seedBatch);
    }

    return { data: sanitizeData(localData), settings };
  }

  async function saveData(data) {
    const now = Date.now();
    const clean = sanitizeData(data);
    clean.updatedAt = now > lastOwnDataStamp ? now : lastOwnDataStamp + 1;
    clean._writer = INSTANCE_ID;
    lastOwnDataStamp = clean.updatedAt;
    data.updatedAt = clean.updatedAt;

    if (!hasLocalExtStorage) {
      localStorage.setItem(LOCAL_MIRROR_KEY, JSON.stringify(clean));
      return;
    }

    await extApi.storage.local.set({ [LOCAL_MIRROR_KEY]: clean });
    if (extApi.runtime && extApi.runtime.sendMessage) {
      extApi.runtime.sendMessage({ type: "SEREVYN_RECONCILE_ALARMS" }).catch(() => {});
    }
  }

  async function saveSettings(settings) {
    const now = Date.now();
    const clean = sanitizeSettings(settings);
    clean._updatedAt = now > lastOwnSettingsStamp ? now : lastOwnSettingsStamp + 1;
    clean._writer = INSTANCE_ID;
    lastOwnSettingsStamp = clean._updatedAt;

    if (!hasLocalExtStorage) {
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(clean));
      return;
    }
    await extApi.storage.local.set({ [LOCAL_SETTINGS_KEY]: clean });
  }

  function subscribe(onExternalChange) {
    if (!hasLocalExtStorage) {
      window.addEventListener("storage", async () => {
        const res = await loadAll();
        onExternalChange(res);
      });
      return;
    }

    extApi.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      const dChange = changes[LOCAL_MIRROR_KEY];
      const sChange = changes[LOCAL_SETTINGS_KEY];
      if (!dChange && !sChange) return;

      const isOwnData =
        dChange &&
        dChange.newValue &&
        (dChange.newValue._writer === INSTANCE_ID ||
          dChange.newValue.updatedAt === lastOwnDataStamp);
      const isOwnSettings =
        sChange &&
        sChange.newValue &&
        (sChange.newValue._writer === INSTANCE_ID ||
          sChange.newValue._updatedAt === lastOwnSettingsStamp);

      if ((dChange ? isOwnData : true) && (sChange ? isOwnSettings : true)) {
        return; // Ignore self-echo so active 60fps UI animations are never interrupted
      }
      loadAll().then(onExternalChange);
    });
  }

  const storageApi = {
    uid,
    loadAll,
    saveData,
    saveSettings,
    subscribe
  };

  window.SerevynStorage = storageApi;
  window.DewdropStorage = storageApi;
})();
