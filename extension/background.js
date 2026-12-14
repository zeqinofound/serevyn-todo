"use strict";

const ALARM_PREFIX = "serevyn_due_";
const LEGACY_ALARM_PREFIX = "dewdrop_due_";

const LOCAL_MIRROR_KEY = "serevyn_data_mirror_v1";
const LOCAL_SETTINGS_KEY = "serevyn_local_settings_v1";
const LEGACY_MIRROR_KEY = "dewdrop_data_mirror_v1";
const LEGACY_SETTINGS_KEY = "dewdrop_local_settings_v1";

let companionDockWinId = null;
let lastAppliedPanelMode = null;

function hasNativeSidePanelApi() {
  return Boolean(
    typeof chrome !== "undefined" &&
      chrome.sidePanel &&
      typeof chrome.sidePanel.setOptions === "function" &&
      typeof chrome.sidePanel.setPanelBehavior === "function"
  );
}

async function loadLocalData() {
  const localRes = await chrome.storage.local.get([LOCAL_MIRROR_KEY, LEGACY_MIRROR_KEY]);
  let localData =
    (localRes && localRes[LOCAL_MIRROR_KEY]) ||
    (localRes && localRes[LEGACY_MIRROR_KEY]) ||
    null;

  if (localData && (!localRes || !localRes[LOCAL_MIRROR_KEY])) {
    const clean = Object.assign({}, localData);
    delete clean._needsSyncFlush;
    delete clean._isDefaultSeed;
    await chrome.storage.local.set({ [LOCAL_MIRROR_KEY]: clean });
    return clean;
  }
  return localData;
}

async function openOrFocusCompanionDock() {
  try {
    if (!chrome.windows || !chrome.windows.create) return false;
    if (companionDockWinId !== null && chrome.windows.update) {
      try {
        await chrome.windows.update(companionDockWinId, { focused: true });
        return true;
      } catch (_e) {
        companionDockWinId = null;
      }
    }
    const url =
      chrome.runtime && chrome.runtime.getURL
        ? chrome.runtime.getURL("sidepanel.html?surface=dock")
        : "sidepanel.html?surface=dock";
    const created = await chrome.windows.create({
      url,
      type: "popup",
      width: 392,
      height: 650,
      focused: true
    });
    if (created && typeof created.id === "number") {
      companionDockWinId = created.id;
    }
    return true;
  } catch (err) {
    console.warn("[Serevyn] Companion dock window warning:", err);
    return false;
  }
}

if (typeof chrome !== "undefined" && chrome.windows && chrome.windows.onRemoved) {
  chrome.windows.onRemoved.addListener((winId) => {
    if (winId === companionDockWinId) {
      companionDockWinId = null;
    }
  });
}

async function applyPanelMode(sidePanelEnabled, force = false) {
  const enabled = Boolean(sidePanelEnabled);
  if (!force && lastAppliedPanelMode === enabled) {
    return;
  }
  lastAppliedPanelMode = enabled;
  let nativePanelConfigured = false;

  if (hasNativeSidePanelApi()) {
    try {
      await chrome.sidePanel.setOptions({
        path: "sidepanel.html",
        enabled
      });
      await chrome.sidePanel.setPanelBehavior({
        openPanelOnActionClick: enabled
      });
      nativePanelConfigured = true;
    } catch (err) {
      console.warn("[Serevyn] Native sidePanel unavailable in this Chromium shell, using dock fallback:", err);
      nativePanelConfigured = false;
    }
  }

  try {
    if (chrome.action && chrome.action.setPopup) {
      const canHandleActionClick = Boolean(chrome.action.onClicked && chrome.action.onClicked.addListener);
      const shouldClearPopup = enabled && (nativePanelConfigured || canHandleActionClick);
      await chrome.action.setPopup({
        popup: shouldClearPopup ? "" : "popup.html"
      });
    }
  } catch (err) {
    console.warn("[Serevyn] Failed to update action popup:", err);
  }
}

if (typeof chrome !== "undefined" && chrome.action && chrome.action.onClicked) {
  chrome.action.onClicked.addListener(async (tab) => {
    if (hasNativeSidePanelApi() && chrome.sidePanel.open && tab && typeof tab.windowId === "number") {
      try {
        await chrome.sidePanel.open({ windowId: tab.windowId });
        return;
      } catch (_e) {
        // Fallback to companion dock window for custom Chromium shells (e.g. Ego Lite Space frames)
      }
    }
    await openOrFocusCompanionDock();
  });
}

async function reconcileAlarms(prefetchedData) {
  try {
    const existing = await chrome.alarms.getAll();
    const clearPromises = existing
      .filter(
        (a) =>
          a &&
          typeof a.name === "string" &&
          (a.name.startsWith(ALARM_PREFIX) || a.name.startsWith(LEGACY_ALARM_PREFIX))
      )
      .map((a) => chrome.alarms.clear(a.name));
    await Promise.all(clearPromises);

    const data = prefetchedData !== undefined ? prefetchedData : await loadLocalData();
    if (!data || !Array.isArray(data.todos)) return;

    const now = Date.now();
    for (const todo of data.todos) {
      if (!todo.completed && todo.dueAt && todo.dueAt > now && !todo.notifiedAt) {
        await chrome.alarms.create(`${ALARM_PREFIX}${todo.id}`, {
          when: todo.dueAt
        });
      }
    }
  } catch (err) {
    console.warn("[Serevyn] Reconcile alarms warning:", err);
  }
}

async function updateOverdueBadge(prefetchedData) {
  try {
    const data = prefetchedData !== undefined ? prefetchedData : await loadLocalData();
    if (!data || !Array.isArray(data.todos)) {
      await chrome.action.setBadgeText({ text: "" });
      return;
    }
    const now = Date.now();
    const overdueCount = data.todos.filter(
      (t) => !t.completed && t.dueAt && t.dueAt <= now
    ).length;

    if (overdueCount > 0) {
      await chrome.action.setBadgeBackgroundColor({ color: "#FF3B30" });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ color: "#FFFFFF" });
      }
      await chrome.action.setBadgeText({
        text: overdueCount > 99 ? "99+" : String(overdueCount)
      });
    } else {
      await chrome.action.setBadgeText({ text: "" });
    }
  } catch (err) {
    console.warn("[Serevyn] Badge update warning:", err);
  }
}

async function reconcileAllLocal() {
  const latest = await loadLocalData();
  await Promise.all([reconcileAlarms(latest), updateOverdueBadge(latest)]);
}

async function initializeExtension() {
  const localSettings = await chrome.storage.local.get([LOCAL_SETTINGS_KEY, LEGACY_SETTINGS_KEY]);
  const raw =
    (localSettings && localSettings[LOCAL_SETTINGS_KEY]) ||
    (localSettings && localSettings[LEGACY_SETTINGS_KEY]) ||
    {};
  const settings = Object.assign({ sidePanelMode: false }, raw);
  delete settings.syncEnabled;
  if (!localSettings || !localSettings[LOCAL_SETTINGS_KEY]) {
    await chrome.storage.local.set({ [LOCAL_SETTINGS_KEY]: settings });
  }
  await applyPanelMode(Boolean(settings.sidePanelMode), true);
  await reconcileAllLocal();
}

chrome.runtime.onInstalled.addListener(() => {
  initializeExtension();
});

chrome.runtime.onStartup.addListener(() => {
  initializeExtension();
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== "local") return;

  if (changes[LOCAL_SETTINGS_KEY]) {
    const prev = changes[LOCAL_SETTINGS_KEY].oldValue;
    const next = changes[LOCAL_SETTINGS_KEY].newValue || {};
    const nextMode = Boolean(next.sidePanelMode);
    const prevMode =
      prev && typeof prev.sidePanelMode === "boolean" ? prev.sidePanelMode : lastAppliedPanelMode;
    // CRITICAL: Never call chrome.action.setPopup / chrome.sidePanel.setOptions on theme/filter/lang writes!
    // Calling setPopup while popup HWND is open causes browser toolbar & Windows DWM taskbar flicker.
    if (nextMode !== prevMode) {
      applyPanelMode(nextMode);
    }
  }

  if (changes[LOCAL_MIRROR_KEY]) {
    const nextData = changes[LOCAL_MIRROR_KEY].newValue;
    reconcileAlarms(nextData);
    updateOverdueBadge(nextData);
  }
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || typeof msg !== "object") return false;

  if (msg.type === "SEREVYN_OPEN_COMPANION_DOCK") {
    openOrFocusCompanionDock()
      .then((opened) => sendResponse({ ok: opened }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (msg.type === "SEREVYN_SET_PANEL_MODE") {
    applyPanelMode(Boolean(msg.enabled))
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  if (msg.type === "SEREVYN_RECONCILE_ALARMS") {
    reconcileAllLocal()
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: String(err) }));
    return true;
  }

  return false;
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm || !alarm.name || !alarm.name.startsWith(ALARM_PREFIX)) return;
  const todoId = alarm.name.slice(ALARM_PREFIX.length);
  const data = await loadLocalData();
  if (!data || !Array.isArray(data.todos)) return;

  const todo = data.todos.find((t) => t.id === todoId);
  if (!todo || todo.completed) {
    await updateOverdueBadge(data);
    return;
  }

  const list = Array.isArray(data.lists)
    ? data.lists.find((l) => l.id === todo.listId)
    : null;
  const title =
    chrome.i18n.getMessage("reminderNotificationTitle") || "Serevyn Todo";
  const contextMessage = list ? list.name : "";

  try {
    await chrome.notifications.create(`serevyn_notif_${todo.id}_${Date.now()}`, {
      type: "basic",
      iconUrl: "icons/icon128.png",
      title,
      message: todo.title,
      contextMessage,
      priority: 2
    });
  } catch (err) {
    console.warn("[Serevyn] Notification error:", err);
  }

  await updateOverdueBadge(data);
});

chrome.notifications.onClicked.addListener(async (notifId) => {
  chrome.notifications.clear(notifId);
});
