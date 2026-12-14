"use strict";

(() => {
  const { t, setLanguagePreference, formatDueTimestamp } =
    window.SerevynI18n || window.DewdropI18n;
  const {
    Spring1D,
    loop,
    attachLiquidButton,
    createSegmentedCapsule,
    createFluidToggle,
    createPinchClear,
    createFluidListIndicator,
    animateDirectionalSlide
  } = window.DewdropPhysics;
  const { uid, loadAll, saveData, saveSettings, subscribe } =
    window.SerevynStorage || window.DewdropStorage;

  const surfaceParam = new URLSearchParams(window.location.search).get("surface");
  const surface = surfaceParam || document.documentElement.dataset.surface || "popup";
  const FILTER_ORDER = ["all", "active", "done"];
  const THEME_ORDER = ["auto", "light", "dark"];
  const LANG_ORDER = ["auto", "zh_CN", "en"];
  const collapseTimers = new Map();

  const state = {
    data: null,
    settings: null,
    filter: "all", // 'all' | 'active' | 'done'
    searchQuery: "",
    stagedDueAt: null,
    dueTarget: null, // { type: 'composer' } | { type: 'todo', todoId }
    selectedSwatchColor: "#3291FF",
    editingTodoId: null,
    justAddedTodoId: null,
    isDragging: false,
    currentWindowId: null
  };

  // Cache current Chrome window ID on startup so chrome.sidePanel.open() can run synchronously in user gesture
  if (typeof chrome !== "undefined" && chrome.windows && chrome.windows.getCurrent) {
    chrome.windows.getCurrent((win) => {
      if (win && typeof win.id === "number") {
        state.currentWindowId = win.id;
      }
    });
  }

  // DOM References
  const els = {
    appShell: document.getElementById("appShell"),
    activeListDot: document.getElementById("activeListDot"),
    appTitle: document.getElementById("appTitle"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    listStripViewport: document.getElementById("listStripViewport"),
    listStrip: document.getElementById("listStrip"),
    listActiveThumb: document.getElementById("listActiveThumb"),
    openNewListBtn: document.getElementById("openNewListBtn"),
    searchInput: document.getElementById("searchInput"),
    searchClearBtn: document.getElementById("searchClearBtn"),
    filterCapsule: document.getElementById("filterCapsule"),
    filterThumb: document.getElementById("filterThumb"),
    tabAll: document.getElementById("tabAll"),
    tabActive: document.getElementById("tabActive"),
    tabDone: document.getElementById("tabDone"),
    composerForm: document.getElementById("composerForm"),
    composerInput: document.getElementById("composerInput"),
    composerDueBtn: document.getElementById("composerDueBtn"),
    composerDueText: document.getElementById("composerDueText"),
    composerSubmitBtn: document.getElementById("composerSubmitBtn"),
    todoStream: document.getElementById("todoStream"),
    todoList: document.getElementById("todoList"),
    emptyState: document.getElementById("emptyState"),
    emptyTitle: document.getElementById("emptyTitle"),
    emptySub: document.getElementById("emptySub"),
    remainingCapsule: document.getElementById("remainingCapsule"),
    remainingDot: document.getElementById("remainingDot"),
    remainingCountSlot: document.getElementById("remainingCountSlot"),
    remainingCountVal: document.getElementById("remainingCountVal"),
    remainingLabel: document.getElementById("remainingLabel"),
    clearCompletedBtn: document.getElementById("clearCompletedBtn"),
    clearCompletedText: document.getElementById("clearCompletedText"),
    clearCompletedBadge: document.getElementById("clearCompletedBadge"),
    clearCompletedCountVal: document.getElementById("clearCompletedCountVal"),
    sheetBackdrop: document.getElementById("sheetBackdrop"),
    dueSheet: document.getElementById("dueSheet"),
    dueSheetTitle: document.getElementById("dueSheetTitle"),
    closeDueSheetBtn: document.getElementById("closeDueSheetBtn"),
    preset1Hour: document.getElementById("preset1Hour"),
    presetTonight: document.getElementById("presetTonight"),
    presetTomorrow: document.getElementById("presetTomorrow"),
    dueCustomLabel: document.getElementById("dueCustomLabel"),
    customDueInput: document.getElementById("customDueInput"),
    applyCustomDueBtn: document.getElementById("applyCustomDueBtn"),
    clearDueBtn: document.getElementById("clearDueBtn"),
    newListSheet: document.getElementById("newListSheet"),
    newListSheetTitle: document.getElementById("newListSheetTitle"),
    closeNewListBtn: document.getElementById("closeNewListBtn"),
    newListForm: document.getElementById("newListForm"),
    newListNameInput: document.getElementById("newListNameInput"),
    listColorLabel: document.getElementById("listColorLabel"),
    colorSwatches: document.getElementById("colorSwatches"),
    cancelNewListBtn: document.getElementById("cancelNewListBtn"),
    createNewListBtn: document.getElementById("createNewListBtn"),
    settingsDrawer: document.getElementById("settingsDrawer"),
    settingsHeaderTitle: document.getElementById("settingsHeaderTitle"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    sidePanelLabel: document.getElementById("sidePanelLabel"),
    sidePanelDesc: document.getElementById("sidePanelDesc"),
    sidePanelActionBtn: document.getElementById("sidePanelActionBtn"),
    sidePanelActionText: document.getElementById("sidePanelActionText"),
    popoutRowDivider: document.getElementById("popoutRowDivider"),
    popoutDockRow: document.getElementById("popoutDockRow"),
    popoutWindowHint: document.getElementById("popoutWindowHint"),
    popoutDockBtn: document.getElementById("popoutDockBtn"),
    themeLabel: document.getElementById("themeLabel"),
    themePillGroup: document.getElementById("themePillGroup"),
    themeThumb: document.getElementById("themeThumb"),
    optThemeAuto: document.getElementById("optThemeAuto"),
    optThemeLight: document.getElementById("optThemeLight"),
    optThemeDark: document.getElementById("optThemeDark"),
    langLabel: document.getElementById("langLabel"),
    langPillGroup: document.getElementById("langPillGroup"),
    langThumb: document.getElementById("langThumb"),
    optLangAuto: document.getElementById("optLangAuto"),
    optLangZh: document.getElementById("optLangZh"),
    optLangEn: document.getElementById("optLangEn"),
    privacyShieldText: document.getElementById("privacyShieldText"),
    backupLabel: document.getElementById("backupLabel"),
    exportDataBtn: document.getElementById("exportDataBtn"),
    importDataBtn: document.getElementById("importDataBtn"),
    importFileInput: document.getElementById("importFileInput"),
    tipSupportLabel: document.getElementById("tipSupportLabel"),
    tipSupportDesc: document.getElementById("tipSupportDesc"),
    openTipModalBtn: document.getElementById("openTipModalBtn"),
    tipSupportBtnText: document.getElementById("tipSupportBtnText"),
    tipModalBackdrop: document.getElementById("tipModalBackdrop"),
    tipModalCard: document.getElementById("tipModalCard"),
    tipModalTitle: document.getElementById("tipModalTitle"),
    closeTipModalBtn: document.getElementById("closeTipModalBtn"),
    tipModalSub: document.getElementById("tipModalSub"),
    themeOpticalWave: document.getElementById("themeOpticalWave"),
    glassToast: document.getElementById("glassToast")
  };

  const footerState = {
    initialized: false,
    listId: null,
    remaining: null,
    completed: null,
    lastListDir: 1
  };
  const activeSpringActors = new WeakMap();
  const cardDomCache = new Map();
  let filterSaveTimer = null;
  let themeSaveTimer = null;
  let activeIconRotActor = null;

  let capsuleCtrl = null;
  let themeCapsuleCtrl = null;
  let langCapsuleCtrl = null;
  let listIndicatorCtrl = null;
  let pinchClearCtrl = null;
  let toastTimer = null;
  let settingsCloseTimer = null;
  let sheetCloseTimer = null;
  let tipModalCloseTimer = null;
  let themeTransTimer = null;
  let langSwitchTimer = null;
  const darkMediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  /**
   * Guarantee Popup NEVER triggers an outer browser window scrollbar on any Windows/macOS DPI scaling.
   * Pure CSS (body height: 476px + .app-shell max-height: 100vh) handles dynamic HWND clamping cleanly.
   */
  function syncPopupViewportFit() {
    if (capsuleCtrl) capsuleCtrl.refresh();
    if (themeCapsuleCtrl) themeCapsuleCtrl.refresh();
    if (langCapsuleCtrl) langCapsuleCtrl.refresh();
    if (listIndicatorCtrl) listIndicatorCtrl.refresh(false);
  }

  function resolveEffectiveTheme(themePref) {
    if (themePref === "dark") return "dark";
    if (themePref === "light") return "light";
    return darkMediaQuery && darkMediaQuery.matches ? "dark" : "light";
  }

  function applyTheme(themePref, animateIcon = false) {
    const pref = themePref || "light";
    const effective = resolveEffectiveTheme(pref);
    document.documentElement.dataset.theme = effective;

    if (els.themeToggleBtn) {
      const isDark = effective === "dark";
      const moonSvg = els.themeToggleBtn.querySelector(".icon-moon");
      const sunSvg = els.themeToggleBtn.querySelector(".icon-sun");
      if (moonSvg) moonSvg.classList.toggle("is-hidden", isDark);
      if (sunSvg) sunSvg.classList.toggle("is-hidden", !isDark);

      const label = isDark ? t("themeToLightTitle") : t("themeToDarkTitle");
      els.themeToggleBtn.title = label;
      els.themeToggleBtn.setAttribute("aria-label", label);

      if (animateIcon) {
        if (activeIconRotActor) {
          activeIconRotActor.cancelled = true;
          if (moonSvg) moonSvg.style.transform = "";
          if (sunSvg) sunSvg.style.transform = "";
        }
        const activeIcon = isDark ? sunSvg : moonSvg;
        if (activeIcon) {
          const rotSpring = new Spring1D(-38, 18, 0.54);
          rotSpring.setTarget(0);
          const actor = {
            cancelled: false,
            update(dt) {
              if (this.cancelled) return false;
              const m = rotSpring.step(dt);
              if (m) {
                const deg = rotSpring.value;
                const sc = 1 - Math.abs(deg) / 140;
                activeIcon.style.transform = `rotate(${deg.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
                return true;
              }
              activeIcon.style.transform = "";
              return false;
            }
          };
          activeIconRotActor = actor;
          loop.add(actor);
        }
      }
    }

    if (themeCapsuleCtrl) {
      const idx = Math.max(0, THEME_ORDER.indexOf(pref));
      themeCapsuleCtrl.setActiveIndex(idx, !animateIcon);
      themeCapsuleCtrl.refresh();
    } else if (els.themePillGroup) {
      els.themePillGroup.querySelectorAll(".lang-pill-opt").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.theme === pref);
      });
    }

    if (langCapsuleCtrl) langCapsuleCtrl.refresh();
    if (capsuleCtrl) capsuleCtrl.refresh();
    if (listIndicatorCtrl) listIndicatorCtrl.refresh(true);
  }

  /**
   * 100% Flicker-Free In-Shell GPU Optical Wave + Synchronized 60fps Surface Dissolve
   * (Avoids root view-transition CopyOutputRequest & WS_POPUP DWM swapchain resets on Windows!)
   */
  function triggerAnimatedThemeChange(nextPref, originEl) {
    const prevEffective = document.documentElement.dataset.theme || "light";
    const nextEffective = resolveEffectiveTheme(nextPref);

    document.documentElement.classList.add("is-theme-transitioning");
    clearTimeout(themeTransTimer);

    if (prevEffective !== nextEffective && els.themeOpticalWave && els.appShell) {
      const shellRect = els.appShell.getBoundingClientRect();
      let cx = shellRect.width - 52;
      let cy = 26;
      if (originEl && typeof originEl.getBoundingClientRect === "function") {
        const rect = originEl.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          cx = rect.left - shellRect.left + rect.width * 0.5;
          cy = rect.top - shellRect.top + rect.height * 0.5;
        }
      }
      const endRadius = Math.ceil(
        Math.hypot(
          Math.max(cx, shellRect.width - cx),
          Math.max(cy, shellRect.height - cy)
        )
      );
      const wave = els.themeOpticalWave;
      const d = endRadius * 2;
      wave.classList.remove("is-rippling", "is-to-dark", "is-to-light");
      wave.style.width = `${d}px`;
      wave.style.height = `${d}px`;
      wave.style.left = `${(cx - endRadius).toFixed(1)}px`;
      wave.style.top = `${(cy - endRadius).toFixed(1)}px`;
      void wave.offsetWidth;
      wave.classList.add(nextEffective === "dark" ? "is-to-dark" : "is-to-light", "is-rippling");
    }

    applyTheme(nextPref, true);

    themeTransTimer = setTimeout(() => {
      document.documentElement.classList.remove("is-theme-transitioning");
      if (els.themeOpticalWave) {
        els.themeOpticalWave.classList.remove("is-rippling");
      }
    }, 340);
  }

  function animateLanguageSwitch() {
    if (!els.appShell) return;
    els.appShell.classList.remove("is-lang-switching");
    void els.appShell.offsetWidth;
    els.appShell.classList.add("is-lang-switching");
    clearTimeout(langSwitchTimer);
    langSwitchTimer = setTimeout(() => {
      els.appShell.classList.remove("is-lang-switching");
    }, 230);
  }

  if (darkMediaQuery && darkMediaQuery.addEventListener) {
    darkMediaQuery.addEventListener("change", () => {
      if (state.settings && state.settings.theme === "auto") {
        triggerAnimatedThemeChange("auto", els.themeToggleBtn);
      }
    });
  }

  function updateSidePanelButtonUI(animateBounce = false) {
    const isOn = Boolean(state.settings && state.settings.sidePanelMode);
    if (els.sidePanelDesc) {
      els.sidePanelDesc.textContent = isOn ? t("sidePanelDescOn") : t("sidePanelDescOff");
    }
    if (els.sidePanelActionBtn) {
      els.sidePanelActionBtn.classList.toggle("is-active", isOn);
      els.sidePanelActionBtn.setAttribute("aria-pressed", isOn ? "true" : "false");
    }
    if (els.sidePanelActionText) {
      els.sidePanelActionText.textContent = isOn ? t("sidePanelBtnDisable") : t("sidePanelBtnEnable");
    }
    if (animateBounce && els.sidePanelActionBtn) {
      const sp = new Spring1D(0.91, 22, 0.52);
      sp.setTarget(1);
      loop.add({
        update(dt) {
          const m = sp.step(dt);
          if (m) {
            els.sidePanelActionBtn.style.transform = `scale3d(${sp.value.toFixed(4)}, ${sp.value.toFixed(4)}, 1)`;
            return true;
          }
          els.sidePanelActionBtn.style.transform = "";
          return false;
        }
      });
    }
  }

  function animateStreamTransition(direction = 1) {
    const target = !els.emptyState.classList.contains("is-hidden")
      ? els.emptyState
      : els.todoList;
    animateDirectionalSlide(target, direction);
  }

  function showToast(msg) {
    if (!els.glassToast) return;
    els.glassToast.textContent = msg;
    els.glassToast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.glassToast.classList.add("is-hidden");
    }, 2100);
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || "#3291FF").replace("#", "");
    const num = parseInt(clean, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function getActiveList() {
    if (!state.data || !Array.isArray(state.data.lists)) return null;
    return (
      state.data.lists.find((l) => l.id === state.data.activeListId) ||
      state.data.lists[0] ||
      null
    );
  }

  function applyTranslations() {
    els.appTitle.textContent = t("appTitle");
    els.openSettingsBtn.title = t("settingsTitle");
    els.openSettingsBtn.setAttribute("aria-label", t("settingsTitle"));
    els.openNewListBtn.title = t("newListBtnTitle");
    els.openNewListBtn.setAttribute("aria-label", t("newListBtnTitle"));

    els.searchInput.placeholder = t("searchPlaceholder");
    els.searchClearBtn.title = t("clearSearch");
    els.searchClearBtn.setAttribute("aria-label", t("clearSearch"));

    els.tabAll.textContent = t("filterAll");
    els.tabActive.textContent = t("filterActive");
    els.tabDone.textContent = t("filterDone");

    els.composerInput.placeholder = t("addPlaceholder");
    els.composerDueBtn.title = t("dueBtnTitle");
    els.composerDueBtn.setAttribute("aria-label", t("dueBtnTitle"));
    els.composerSubmitBtn.title = t("addBtnTitle");
    els.composerSubmitBtn.setAttribute("aria-label", t("addBtnTitle"));

    els.dueSheetTitle.textContent = t("duePopoverTitle");
    els.closeDueSheetBtn.setAttribute("aria-label", t("close"));
    els.preset1Hour.textContent = t("dueIn1Hour");
    const tonightHour = getSmartTonightHour();
    els.presetTonight.textContent = t("dueTonight", { time: `${tonightHour}:00` });
    els.presetTomorrow.textContent = t("dueTomorrowMorning");
    els.dueCustomLabel.textContent = t("dueCustomLabel");
    els.applyCustomDueBtn.textContent = t("dueApplyCustom");
    els.clearDueBtn.textContent = t("dueClear");

    els.newListSheetTitle.textContent = t("newListSheetTitle");
    els.closeNewListBtn.setAttribute("aria-label", t("close"));
    els.newListNameInput.placeholder = t("newListPlaceholder");
    els.listColorLabel.textContent = t("listColorLabel");
    els.cancelNewListBtn.textContent = t("cancel");
    els.createNewListBtn.textContent = t("create");

    els.settingsHeaderTitle.textContent = t("settingsHeader");
    els.closeSettingsBtn.textContent = t("doneBtn");
    els.sidePanelLabel.textContent = t("sidePanelLabel");
    updateSidePanelButtonUI(false);
    if (els.popoutWindowHint) els.popoutWindowHint.textContent = t("popoutWindowHint");
    if (els.popoutDockBtn) els.popoutDockBtn.textContent = t("popoutWindowBtn");
    els.themeLabel.textContent = t("themeLabel");
    els.optThemeAuto.textContent = t("themeAuto");
    els.optThemeLight.textContent = t("themeLight");
    els.optThemeDark.textContent = t("themeDark");
    els.langLabel.textContent = t("langLabel");
    els.optLangAuto.textContent = t("langAuto");
    els.optLangZh.textContent = t("langZh");
    els.optLangEn.textContent = t("langEn");
    if (els.privacyShieldText) els.privacyShieldText.textContent = t("privacyBadgeText");
    els.backupLabel.textContent = t("backupLabel");
    els.exportDataBtn.textContent = t("exportBtn");
    els.importDataBtn.textContent = t("importBtn");
    if (els.tipSupportLabel) els.tipSupportLabel.textContent = t("tipSupportLabel");
    if (els.tipSupportDesc) els.tipSupportDesc.textContent = t("tipSupportDesc");
    if (els.tipSupportBtnText) els.tipSupportBtnText.textContent = t("tipSupportBtn");
    if (els.tipModalTitle) els.tipModalTitle.textContent = t("tipModalTitle");
    if (els.closeTipModalBtn) els.closeTipModalBtn.setAttribute("aria-label", t("close"));
    if (els.tipModalSub) els.tipModalSub.textContent = t("tipModalSub");
    if (els.clearCompletedText) els.clearCompletedText.textContent = t("clearCompletedLabel");
    if (state.data) renderFooter({ skipAnimation: true });

    const isDark = document.documentElement.dataset.theme === "dark";
    const toggleTip = isDark ? t("themeToLightTitle") : t("themeToDarkTitle");
    els.themeToggleBtn.title = toggleTip;
    els.themeToggleBtn.setAttribute("aria-label", toggleTip);
    if (capsuleCtrl) capsuleCtrl.refresh();
    if (themeCapsuleCtrl) themeCapsuleCtrl.refresh();
    if (langCapsuleCtrl) langCapsuleCtrl.refresh();
    if (listIndicatorCtrl) listIndicatorCtrl.refresh(false);
  }

  function getSmartTonightHour() {
    const h = new Date().getHours();
    if (h < 18) return 18;
    if (h < 21) return 21;
    return 23;
  }

  function updateComposerDueChip() {
    if (state.stagedDueAt) {
      els.composerDueBtn.classList.add("has-due");
      els.composerDueText.textContent = formatDueTimestamp(state.stagedDueAt);
    } else {
      els.composerDueBtn.classList.remove("has-due");
      els.composerDueText.textContent = "";
    }
  }

  function normalizeOrdersForList(listId) {
    const listTodos = state.data.todos
      .filter((item) => item.listId === listId)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    listTodos.forEach((item, idx) => {
      item.order = idx;
    });
  }

  function getFilteredTodos() {
    if (!state.data) return [];
    const activeList = getActiveList();
    const listId = activeList ? activeList.id : "inbox";
    const q = state.searchQuery.trim().toLowerCase();

    return state.data.todos
      .filter((item) => item.listId === listId)
      .filter((item) => {
        if (state.filter === "active") return !item.completed;
        if (state.filter === "done") return Boolean(item.completed);
        return true;
      })
      .filter((item) => {
        if (!q) return true;
        return (item.title || "").toLowerCase().includes(q);
      })
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  function getListDisplayName(list) {
    if (list.i18nKey) return t(list.i18nKey);
    if (list.id === "inbox") return t("listInbox");
    if (list.id === "work" && (list.name === "工作" || list.name === "Work")) return t("listWork");
    if (list.id === "personal" && (list.name === "个人" || list.name === "Personal")) {
      return t("listPersonal");
    }
    return list.name;
  }

  function renderLists(animateThumb = false) {
    if (!state.data) return;
    const activeList = getActiveList();
    if (activeList) {
      document.documentElement.style.setProperty("--list-accent", activeList.color || "#3291FF");
      els.activeListDot.style.background = activeList.color || "#3291FF";
      els.activeListDot.style.boxShadow = `0 0 0 3px ${hexToRgba(activeList.color || "#3291FF", 0.16)}`;
    }

    // Reconcile .list-pill DOM nodes in place (preserving #listActiveThumb & #openNewListBtn)
    const existingMap = new Map();
    els.listStrip.querySelectorAll(".list-pill").forEach((el) => {
      existingMap.set(el.dataset.listId, el);
    });

    const validIds = new Set(state.data.lists.map((l) => l.id));
    for (const [id, el] of existingMap.entries()) {
      if (!validIds.has(id)) {
        el.remove();
        existingMap.delete(id);
      }
    }

    let activePillEl = null;

    for (const list of state.data.lists) {
      const isActive = Boolean(activeList && list.id === activeList.id);
      const activeCount = state.data.todos.filter(
        (item) => item.listId === list.id && !item.completed
      ).length;

      let pill = existingMap.get(list.id);
      if (!pill) {
        pill = document.createElement("button");
        pill.type = "button";
        pill.className = "list-pill";
        pill.dataset.listId = list.id;

        const dot = document.createElement("span");
        dot.className = "list-pill-dot";
        pill.appendChild(dot);

        const label = document.createElement("span");
        label.className = "list-pill-label";
        pill.appendChild(label);

        pill.addEventListener("click", async () => {
          const targetId = pill.dataset.listId;
          if (state.data.activeListId === targetId) return;
          const prevIdx = state.data.lists.findIndex((l) => l.id === state.data.activeListId);
          const nextIdx = state.data.lists.findIndex((l) => l.id === targetId);
          const dir = nextIdx >= prevIdx ? 1 : -1;
          footerState.lastListDir = dir;

          state.data.activeListId = targetId;
          renderLists(true);
          renderTodos();
          animateStreamTransition(dir);
          await saveData(state.data);
        });
        attachLiquidButton(pill, { pressScale: 0.96 });
      }

      // Ensure exact list ordering inside single-row #listStrip
      els.listStrip.appendChild(pill);

      pill.classList.toggle("is-active", isActive);
      const dotEl = pill.querySelector(".list-pill-dot");
      if (dotEl) dotEl.style.background = list.color || "#3291FF";

      const labelEl = pill.querySelector(".list-pill-label");
      if (labelEl) labelEl.textContent = getListDisplayName(list);

      let countEl = pill.querySelector(".list-pill-count");
      if (activeCount > 0) {
        if (!countEl) {
          countEl = document.createElement("span");
          countEl.className = "list-pill-count";
          const remExisting = pill.querySelector(".list-pill-remove");
          if (remExisting) {
            pill.insertBefore(countEl, remExisting);
          } else {
            pill.appendChild(countEl);
          }
        }
        countEl.textContent = String(activeCount);
      } else if (countEl) {
        countEl.remove();
      }

      let removeSpan = pill.querySelector(".list-pill-remove");
      if (!list.builtin && isActive) {
        if (!removeSpan) {
          removeSpan = document.createElement("span");
          removeSpan.className = "list-pill-remove";
          removeSpan.innerHTML = `
            <svg width="9" height="9" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M2.5 2.5l7 7M9.5 2.5l-7 7"></path>
            </svg>
          `;
          removeSpan.addEventListener("click", async (e) => {
            e.stopPropagation();
            if (window.confirm(t("deleteListConfirm"))) {
              for (const td of state.data.todos) {
                if (td.listId === list.id) {
                  td.listId = "inbox";
                }
              }
              state.data.lists = state.data.lists.filter((l) => l.id !== list.id);
              state.data.activeListId = "inbox";
              normalizeOrdersForList("inbox");
              renderLists(true);
              renderTodos();
              animateStreamTransition(-1);
              await saveData(state.data);
            }
          });
          pill.appendChild(removeSpan);
        }
        removeSpan.title = t("deleteListTitle");
      } else if (removeSpan) {
        removeSpan.remove();
      }

      if (isActive) activePillEl = pill;
    }

    if (listIndicatorCtrl && activePillEl) {
      listIndicatorCtrl.moveToPill(activePillEl, !animateThumb);
    }
  }

  function buildTodoCardElement(todo, listAccent, canDrag, isEntering, isOverdue, dueText) {
    const card = document.createElement("div");
    card.className = `todo-card${todo.completed ? " is-done" : ""}${isEntering ? " is-entering" : ""}`;
    card.dataset.id = todo.id;
    card.style.setProperty("--card-accent", listAccent);
    if (isEntering) {
      card.addEventListener(
        "animationend",
        () => {
          card.classList.remove("is-entering");
        },
        { once: true }
      );
    }

    // 1. Fluid Check Circle (Semantic ARIA role="checkbox" for Ego Lite Accessibility Tree & Screen Readers)
    const checkBtn = document.createElement("button");
    checkBtn.type = "button";
    checkBtn.className = "check-circle";
    checkBtn.setAttribute("role", "checkbox");
    checkBtn.setAttribute("aria-checked", todo.completed ? "true" : "false");
    checkBtn.setAttribute("aria-label", todo.title);
    checkBtn.innerHTML = `
      <svg width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2.8 7.3 5.7 10.2 11.3 4.2" pathLength="1"></path>
      </svg>
    `;
    checkBtn.addEventListener("click", () => toggleTodoComplete(todo.id, checkBtn, card));
    card.appendChild(checkBtn);

    // 2. Task Content Body
    const body = document.createElement("div");
    body.className = "todo-body";

    if (state.editingTodoId === todo.id) {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "todo-edit-input";
      input.value = todo.title;
      input.maxLength = 240;

      const commit = async () => {
        if (state.editingTodoId !== todo.id) return;
        state.editingTodoId = null;
        const nextVal = input.value.trim();
        if (nextVal && nextVal !== todo.title) {
          todo.title = nextVal;
          await saveData(state.data);
        }
        renderTodos();
      };

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
        } else if (e.key === "Escape") {
          state.editingTodoId = null;
          renderTodos();
        }
      });
      input.addEventListener("blur", commit);
      body.appendChild(input);
      requestAnimationFrame(() => {
        input.focus();
        input.select();
      });
    } else {
      const titleEl = document.createElement("div");
      titleEl.className = "todo-title";
      titleEl.title = t("editTaskTitle");
      const titleSpan = document.createElement("span");
      titleSpan.className = "todo-title-text";
      titleSpan.textContent = todo.title;
      titleEl.appendChild(titleSpan);
      titleEl.addEventListener("dblclick", () => {
        state.editingTodoId = todo.id;
        renderTodos();
      });
      body.appendChild(titleEl);
    }

    if (todo.dueAt) {
      const meta = document.createElement("div");
      meta.className = "todo-meta";
      const dueChip = document.createElement("span");
      dueChip.className = `due-chip${isOverdue ? " is-overdue" : ""}`;
      dueChip.innerHTML = `
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="8.5"></circle>
          <path d="M12 7.5V12l2.8 1.6"></path>
        </svg>
        <span>${dueText}</span>
      `;
      meta.appendChild(dueChip);
      body.appendChild(meta);
    }

    card.appendChild(body);

    // 3. Hover Micro-Actions (Reminder, Delete, Drag Grip)
    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const dueActionBtn = document.createElement("button");
    dueActionBtn.type = "button";
    dueActionBtn.className = "card-action-btn";
    dueActionBtn.title = t("reminderActionTitle");
    dueActionBtn.setAttribute("aria-label", t("reminderActionTitle"));
    dueActionBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="8.5"></circle>
        <path d="M12 7.5V12l2.8 1.6"></path>
      </svg>
    `;
    dueActionBtn.addEventListener("click", () => openDueSheet({ type: "todo", todoId: todo.id }));
    actions.appendChild(dueActionBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "card-action-btn is-danger";
    delBtn.title = t("deleteActionTitle");
    delBtn.setAttribute("aria-label", t("deleteActionTitle"));
    delBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 6h18M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6m2 0v13a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6h12z"></path>
      </svg>
    `;
    delBtn.addEventListener("click", () => deleteTodo(todo.id, card));
    actions.appendChild(delBtn);

    if (canDrag) {
      const dragBtn = document.createElement("button");
      dragBtn.type = "button";
      dragBtn.className = "card-action-btn drag-handle";
      dragBtn.title = t("dragActionTitle");
      dragBtn.setAttribute("aria-label", t("dragActionTitle"));
      dragBtn.innerHTML = `
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="5.5" cy="3.5" r="1.2"></circle>
          <circle cx="10.5" cy="3.5" r="1.2"></circle>
          <circle cx="5.5" cy="8" r="1.2"></circle>
          <circle cx="10.5" cy="8" r="1.2"></circle>
          <circle cx="5.5" cy="12.5" r="1.2"></circle>
          <circle cx="10.5" cy="12.5" r="1.2"></circle>
        </svg>
      `;
      dragBtn.addEventListener("pointerdown", (e) => startSpringDrag(e, card, getFilteredTodos()));
      actions.appendChild(dragBtn);
    }

    card.appendChild(actions);
    return card;
  }

  function renderTodos() {
    if (!state.data || state.isDragging) return;
    const activeList = getActiveList();
    const listAccent = (activeList && activeList.color) || "#3291FF";
    const items = getFilteredTodos();
    const canDrag = state.searchQuery.trim() === "" && items.length > 1;
    const now = Date.now();

    // Prune deleted IDs from cache
    const allTodoIds = new Set(state.data.todos.map((it) => it.id));
    for (const cachedId of cardDomCache.keys()) {
      if (!allTodoIds.has(cachedId)) {
        cardDomCache.delete(cachedId);
      }
    }

    if (items.length === 0) {
      els.emptyState.classList.remove("is-hidden");
      if (state.searchQuery.trim()) {
        els.emptyTitle.textContent = t("emptySearchTitle");
        els.emptySub.textContent = t("emptySearchSub");
      } else if (state.filter === "active") {
        els.emptyTitle.textContent = t("emptyActiveTitle");
        els.emptySub.textContent = t("emptyActiveSub");
      } else if (state.filter === "done") {
        els.emptyTitle.textContent = t("emptyDoneTitle");
        els.emptySub.textContent = t("emptyDoneSub");
      } else {
        els.emptyTitle.textContent = t("emptyAllTitle");
        els.emptySub.textContent = t("emptyAllSub");
      }
    } else {
      els.emptyState.classList.add("is-hidden");
    }

    const desiredNodes = [];
    const localeTag = t("deleteActionTitle");

    for (const todo of items) {
      const isEntering = state.justAddedTodoId === todo.id;
      if (isEntering) {
        state.justAddedTodoId = null;
      }
      const isEditing = state.editingTodoId === todo.id;
      const isOverdue = Boolean(todo.dueAt && !todo.completed && todo.dueAt <= now);
      const dueText = todo.dueAt ? formatDueTimestamp(todo.dueAt) : "";
      const sig = `${todo.title}\u0001${todo.completed ? 1 : 0}\u0001${dueText}\u0001${isOverdue ? 1 : 0}\u0001${listAccent}\u0001${canDrag ? 1 : 0}\u0001${isEditing ? 1 : 0}\u0001${localeTag}`;

      const cached = cardDomCache.get(todo.id);
      let cardEl;
      if (
        cached &&
        cached.sig === sig &&
        !isEntering &&
        !isEditing &&
        cached.el.dataset.deleting !== "1" &&
        !cached.el.classList.contains("is-collapsing")
      ) {
        cardEl = cached.el;
        cardEl.classList.remove("is-entering");
      } else {
        cardEl = buildTodoCardElement(todo, listAccent, canDrag, isEntering, isOverdue, dueText);
        cardDomCache.set(todo.id, { el: cardEl, sig });
      }
      desiredNodes.push(cardEl);
    }

    // Minimal in-place DOM reconciliation (0 teardown/re-allocation for unchanged cards!)
    const desiredSet = new Set(desiredNodes);
    for (const child of Array.from(els.todoList.children)) {
      if (!desiredSet.has(child)) {
        child.remove();
      }
    }
    for (let i = 0; i < desiredNodes.length; i++) {
      const node = desiredNodes[i];
      const currentAtPos = els.todoList.children[i];
      if (currentAtPos !== node) {
        els.todoList.insertBefore(node, currentAtPos || null);
      }
    }

    renderFooter();
  }

  function pulseElementSpring(el, startScale = 0.9, omega = 23, zeta = 0.48, impulse = 2.4) {
    if (!el) return;
    const prevActor = activeSpringActors.get(el);
    if (prevActor) prevActor.cancelled = true;

    const sp = new Spring1D(startScale, omega, zeta);
    sp.setTarget(1);
    if (impulse !== 0) sp.impulse(impulse);

    const actor = {
      cancelled: false,
      update(dt) {
        if (this.cancelled) return false;
        const m = sp.step(dt);
        if (m) {
          el.style.transform = `scale3d(${sp.value.toFixed(4)}, ${sp.value.toFixed(4)}, 1)`;
          return true;
        }
        el.style.transform = "";
        return false;
      }
    };
    activeSpringActors.set(el, actor);
    loop.add(actor);
  }

  function rollOdometerSlot(slotEl, currEl, prevNum, nextNum, dir) {
    if (!slotEl || !currEl) return;
    slotEl.querySelectorAll(".odometer-exit").forEach((n) => n.remove());

    const exitSpan = document.createElement("span");
    exitSpan.className = `odometer-exit ${dir >= 0 ? "roll-out-up" : "roll-out-down"}`;
    exitSpan.setAttribute("aria-hidden", "true");
    exitSpan.textContent = String(prevNum);
    slotEl.appendChild(exitSpan);

    currEl.classList.remove("roll-in-up", "roll-in-down");
    currEl.textContent = String(nextNum);
    void currEl.offsetWidth;
    currEl.classList.add(dir >= 0 ? "roll-in-up" : "roll-in-down");

    setTimeout(() => {
      if (exitSpan.isConnected) exitSpan.remove();
      currEl.classList.remove("roll-in-up", "roll-in-down");
    }, 290);
  }

  function renderFooter(opts = {}) {
    if (!state.data) return;
    const skipAnim = Boolean(opts.skipAnimation) || !footerState.initialized;
    const activeList = getActiveList();
    const listId = activeList ? activeList.id : "inbox";
    const listColor = (activeList && activeList.color) || "#3291FF";
    const listTodos = state.data.todos.filter((item) => item.listId === listId);
    const remaining = listTodos.filter((item) => !item.completed).length;
    const completed = listTodos.length - remaining;

    const prevRem = footerState.remaining;
    const prevComp = footerState.completed;
    const listChanged = footerState.initialized && footerState.listId !== listId;

    if (els.remainingDot && remaining > 0) {
      els.remainingDot.style.background = listColor;
      els.remainingDot.style.boxShadow = `0 0 0 2.5px ${hexToRgba(listColor, 0.18)}`;
    }

    // 1. Bottom-Left Status Capsule (Remaining Count + All-Clear Morph + Directional Roll)
    const isAllClear = remaining === 0;
    const wasAllClear = prevRem === 0;
    if (els.remainingCapsule) {
      els.remainingCapsule.classList.toggle("is-all-clear", isAllClear);
      els.remainingCapsule.setAttribute(
        "aria-label",
        isAllClear ? t("footerAllClear") : t("footerRemaining", { n: remaining })
      );
    }

    if (els.remainingLabel) {
      const nextUnitText = isAllClear ? t("footerAllClear") : t("footerUnit");
      const modeSwapped = !skipAnim && wasAllClear !== isAllClear;
      els.remainingLabel.textContent = nextUnitText;
      if (modeSwapped) {
        els.remainingLabel.classList.remove("is-mode-swapping");
        void els.remainingLabel.offsetWidth;
        els.remainingLabel.classList.add("is-mode-swapping");
      }
    }

    if (els.remainingCountVal) {
      if (skipAnim) {
        els.remainingCountVal.textContent = String(remaining);
      } else if (!isAllClear) {
        if (wasAllClear) {
          // 0 -> N: roll new count upward & bloom capsule
          els.remainingCountVal.classList.remove("roll-in-up", "roll-in-down");
          els.remainingCountVal.textContent = String(remaining);
          void els.remainingCountVal.offsetWidth;
          els.remainingCountVal.classList.add("roll-in-up");
          pulseElementSpring(els.remainingCapsule, 0.90, 23, 0.48, 2.5);
        } else if (remaining !== prevRem) {
          const dir = remaining > prevRem ? 1 : -1;
          rollOdometerSlot(
            els.remainingCountSlot,
            els.remainingCountVal,
            prevRem,
            remaining,
            dir
          );
          if (dir > 0) {
            pulseElementSpring(els.remainingCapsule, 0.92, 23, 0.46, 2.8);
          } else {
            pulseElementSpring(els.remainingCapsule, 0.95, 21, 0.56, 0);
          }
        } else if (listChanged) {
          // List changed with equal nonzero count: roll with list slide direction
          rollOdometerSlot(
            els.remainingCountSlot,
            els.remainingCountVal,
            prevRem,
            remaining,
            footerState.lastListDir
          );
          pulseElementSpring(els.remainingCapsule, 0.94, 21, 0.56, 1.4);
        }
      } else if (!wasAllClear || listChanged) {
        // N -> 0 (All Clear!) or switching onto an empty list
        els.remainingCountVal.textContent = "0";
        pulseElementSpring(els.remainingCapsule, 0.91, 22, 0.50, 2.2);
      }
    }

    // 2. Bottom-Right Clear Completed Capsule (Spring In/Out + Badge Directional Roll & Pop)
    if (els.clearCompletedText) {
      els.clearCompletedText.textContent = t("clearCompletedLabel");
    }

    if (completed > 0) {
      els.clearCompletedBtn.classList.remove("is-empty");
      els.clearCompletedBtn.setAttribute("aria-hidden", "false");
      els.clearCompletedBtn.tabIndex = 0;
      els.clearCompletedBtn.setAttribute(
        "aria-label",
        t("clearCompleted", { n: completed })
      );

      if (skipAnim) {
        if (els.clearCompletedCountVal) {
          els.clearCompletedCountVal.textContent = String(completed);
        }
      } else if (prevComp === 0 || prevComp === null) {
        // 0 -> M: pill springs into view via CSS + digit rolls upward + badge pops
        if (els.clearCompletedCountVal) {
          els.clearCompletedCountVal.classList.remove("roll-in-up", "roll-in-down");
          els.clearCompletedCountVal.textContent = String(completed);
          void els.clearCompletedCountVal.offsetWidth;
          els.clearCompletedCountVal.classList.add("roll-in-up");
        }
        pulseElementSpring(els.clearCompletedBadge, 0.72, 24, 0.44, 3.6);
      } else if (completed !== prevComp) {
        const dir = completed > prevComp ? 1 : -1;
        rollOdometerSlot(
          els.clearCompletedBadge,
          els.clearCompletedCountVal,
          prevComp,
          completed,
          dir
        );
        if (dir > 0) {
          pulseElementSpring(els.clearCompletedBadge, 0.78, 24, 0.44, 3.8);
        } else {
          pulseElementSpring(els.clearCompletedBadge, 0.90, 21, 0.56, 0);
        }
      } else if (listChanged) {
        rollOdometerSlot(
          els.clearCompletedBadge,
          els.clearCompletedCountVal,
          prevComp,
          completed,
          footerState.lastListDir
        );
        pulseElementSpring(els.clearCompletedBadge, 0.88, 22, 0.52, 2.0);
      }
    } else {
      els.clearCompletedBtn.classList.add("is-empty");
      els.clearCompletedBtn.setAttribute("aria-hidden", "true");
      els.clearCompletedBtn.tabIndex = -1;
    }

    footerState.initialized = true;
    footerState.listId = listId;
    footerState.remaining = remaining;
    footerState.completed = completed;
  }

  function renderAll(animateListThumb = false) {
    renderLists(animateListThumb);
    updateComposerDueChip();
    renderTodos();
  }

  async function toggleTodoComplete(todoId, checkBtn, cardEl) {
    const todo = state.data.todos.find((item) => item.id === todoId);
    if (!todo) return;

    if (collapseTimers.has(todoId)) {
      clearTimeout(collapseTimers.get(todoId));
      collapseTimers.delete(todoId);
    }

    todo.completed = !todo.completed;
    todo.completedAt = todo.completed ? Date.now() : null;
    cardEl.classList.toggle("is-done", todo.completed);
    checkBtn.setAttribute("aria-checked", todo.completed ? "true" : "false");
    const dueChipEl = cardEl.querySelector(".due-chip");
    if (dueChipEl) {
      const nowOverdue = Boolean(todo.dueAt && !todo.completed && todo.dueAt <= Date.now());
      dueChipEl.classList.toggle("is-overdue", nowOverdue);
    }
    cardDomCache.delete(todoId);

    if (todo.completed) {
      // Trigger concentric accent halo ripple
      checkBtn.classList.remove("is-popping");
      void checkBtn.offsetWidth;
      checkBtn.classList.add("is-popping");

      // Underdamped iOS spring pop-bloom (dips to 0.72, overshoots ~1.18, settles at 1.0)
      const popSpring = new Spring1D(0.72, 22, 0.44);
      popSpring.setTarget(1);
      popSpring.impulse(5.2);

      // Subtle tactile card micro-settle
      const cardSpring = new Spring1D(0.986, 20, 0.65);
      cardSpring.setTarget(1);

      loop.add({
        update(dt) {
          const m1 = popSpring.step(dt);
          const m2 = cardSpring.step(dt);
          if (m1) {
            checkBtn.style.transform = `scale3d(${popSpring.value.toFixed(4)}, ${popSpring.value.toFixed(4)}, 1)`;
          } else {
            checkBtn.style.transform = "";
          }
          if (m2 && !cardEl.classList.contains("is-collapsing")) {
            cardEl.style.transform = `scale3d(${cardSpring.value.toFixed(4)}, ${cardSpring.value.toFixed(4)}, 1)`;
          } else if (!cardEl.classList.contains("is-collapsing")) {
            cardEl.style.transform = "";
          }
          return m1 || m2;
        }
      });
    } else {
      checkBtn.classList.remove("is-popping");
      const uncheckSpring = new Spring1D(0.84, 19, 0.62);
      uncheckSpring.setTarget(1);
      loop.add({
        update(dt) {
          const m = uncheckSpring.step(dt);
          if (m) {
            checkBtn.style.transform = `scale3d(${uncheckSpring.value.toFixed(4)}, ${uncheckSpring.value.toFixed(4)}, 1)`;
            return true;
          }
          checkBtn.style.transform = "";
          return false;
        }
      });
    }

    renderLists(true);
    renderFooter();
    await saveData(state.data);

    const shouldExitView =
      (state.filter === "active" && todo.completed) ||
      (state.filter === "done" && !todo.completed);

    if (shouldExitView) {
      const timer = setTimeout(() => {
        collapseTimers.delete(todoId);
        if (!cardEl.isConnected) return;
        const h = cardEl.offsetHeight;
        const hasNext = Boolean(cardEl.nextElementSibling);
        const hasPrev = Boolean(cardEl.previousElementSibling);
        cardEl.style.height = `${h}px`;
        void cardEl.offsetHeight;
        cardEl.classList.add("is-collapsing");
        cardEl.style.height = "0px";
        cardEl.style.paddingTop = "0px";
        cardEl.style.paddingBottom = "0px";
        if (hasNext) {
          cardEl.style.marginBottom = "-6px";
        } else if (hasPrev) {
          cardEl.style.marginTop = "-6px";
        }
        cardEl.style.opacity = "0";
        cardEl.style.transform = "translate3d(10px, 0, 0) scale(0.96)";

        setTimeout(() => {
          if (cardEl.isConnected) {
            cardEl.remove();
          }
          if (els.todoList.querySelectorAll(".todo-card").length === 0) {
            renderTodos();
          }
        }, 245);
      }, 410);
      collapseTimers.set(todoId, timer);
    }
  }

  function animateCardDeleteCollapse(cardEl, onDone, delayMs = 0) {
    if (!cardEl || !cardEl.isConnected) {
      if (onDone) onDone();
      return;
    }
    cardEl.dataset.deleting = "1";
    const startCollapse = () => {
      if (!cardEl.isConnected) {
        if (onDone) onDone();
        return;
      }
      const h = cardEl.offsetHeight;
      const hasNext = Boolean(cardEl.nextElementSibling);
      const hasPrev = Boolean(cardEl.previousElementSibling);
      cardEl.style.height = `${h}px`;
      void cardEl.offsetHeight;
      cardEl.classList.add("is-deleting");
      cardEl.style.backgroundColor = "rgba(255, 59, 48, 0.08)";
      cardEl.style.opacity = "0";
      cardEl.style.transform = "translate3d(0, -10px, 0) scale3d(0.94, 0.88, 1)";
      cardEl.style.height = "0px";
      cardEl.style.paddingTop = "0px";
      cardEl.style.paddingBottom = "0px";
      if (hasNext) {
        cardEl.style.marginBottom = "-6px";
      } else if (hasPrev) {
        cardEl.style.marginTop = "-6px";
      }

      setTimeout(() => {
        if (cardEl.isConnected) {
          cardEl.remove();
        }
        if (onDone) onDone();
      }, 260);
    };

    if (delayMs > 0) {
      setTimeout(startCollapse, delayMs);
    } else {
      startCollapse();
    }
  }

  async function deleteTodo(todoId, cardEl) {
    if (cardEl && cardEl.dataset.deleting === "1") return;
    if (collapseTimers.has(todoId)) {
      clearTimeout(collapseTimers.get(todoId));
      collapseTimers.delete(todoId);
    }

    state.data.todos = state.data.todos.filter((item) => item.id !== todoId);
    const activeList = getActiveList();
    if (activeList) normalizeOrdersForList(activeList.id);
    renderLists(true);
    renderFooter();

    if (cardEl && cardEl.isConnected) {
      animateCardDeleteCollapse(cardEl, () => {
        if (els.todoList.querySelectorAll(".todo-card").length === 0) {
          renderTodos();
          animateStreamTransition(1);
        }
      });
    } else {
      renderTodos();
    }

    await saveData(state.data);
  }

  /**
   * 60fps Deterministic Spring Drag-and-Drop Reordering (DESIGN_SPEC.md: ω=21, ζ=0.78)
   */
  function startSpringDrag(e, draggedCard, visibleItems) {
    if (e.button !== 0 || state.isDragging) return;
    e.preventDefault();
    state.isDragging = true;

    const cards = Array.from(els.todoList.querySelectorAll(".todo-card"));
    const startIdx = cards.indexOf(draggedCard);
    if (startIdx === -1) {
      state.isDragging = false;
      return;
    }

    const rects = cards.map((c) => c.getBoundingClientRect());
    const gap = 8;
    const shiftDistance = rects[startIdx].height + gap;
    const startY = e.clientY;
    let currentTargetIdx = startIdx;

    // Sibling spring offsets
    const siblingSprings = cards.map(() => new Spring1D(0, 21, 0.78));
    const liftSpring = new Spring1D(1, 18, 0.65);
    liftSpring.setTarget(1.022);

    let dragDy = 0;
    draggedCard.classList.add("is-dragging");

    const dragActor = {
      update(dt) {
        let anyMoving = liftSpring.step(dt);
        const s = liftSpring.value;
        draggedCard.style.transform = `translate3d(0, ${dragDy.toFixed(2)}px, 0) scale3d(${s.toFixed(4)}, ${s.toFixed(4)}, 1)`;

        for (let i = 0; i < cards.length; i++) {
          if (i === startIdx) continue;
          const m = siblingSprings[i].step(dt);
          if (m) anyMoving = true;
          const y = siblingSprings[i].value;
          cards[i].style.transform = y !== 0 ? `translate3d(0, ${y.toFixed(2)}px, 0)` : "";
        }
        return state.isDragging || anyMoving;
      }
    };
    loop.add(dragActor);

    function onMove(ev) {
      dragDy = ev.clientY - startY;
      const draggedCenterY = rects[startIdx].top + rects[startIdx].height * 0.5 + dragDy;

      let nextIdx = startIdx;
      for (let i = 0; i < rects.length; i++) {
        const mid = rects[i].top + rects[i].height * 0.5;
        if (i < startIdx && draggedCenterY < mid) {
          nextIdx = Math.min(nextIdx, i);
        } else if (i > startIdx && draggedCenterY > mid) {
          nextIdx = Math.max(nextIdx, i);
        }
      }

      if (nextIdx !== currentTargetIdx) {
        currentTargetIdx = nextIdx;
        for (let i = 0; i < cards.length; i++) {
          if (i === startIdx) continue;
          let offset = 0;
          if (startIdx < currentTargetIdx && i > startIdx && i <= currentTargetIdx) {
            offset = -shiftDistance;
          } else if (startIdx > currentTargetIdx && i >= currentTargetIdx && i < startIdx) {
            offset = shiftDistance;
          }
          siblingSprings[i].setTarget(offset);
        }
      }
      loop.add(dragActor);
    }

    async function onUp() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      draggedCard.classList.remove("is-dragging");
      state.isDragging = false;

      if (currentTargetIdx !== startIdx) {
        // Reorder visible items slice and map back into full list order cleanly
        const prevOrders = visibleItems.map((it) => it.order ?? 0).sort((a, b) => a - b);
        const reordered = visibleItems.slice();
        const [moved] = reordered.splice(startIdx, 1);
        reordered.splice(currentTargetIdx, 0, moved);
        reordered.forEach((item, idx) => {
          item.order = prevOrders[idx] !== undefined ? prevOrders[idx] : idx;
        });
        const activeList = getActiveList();
        if (activeList) normalizeOrdersForList(activeList.id);
        await saveData(state.data);
      }

      cards.forEach((c) => {
        c.style.transform = "";
      });
      renderTodos();
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  }

  // Due Reminder Sheet Controls
  function toLocalDatetimeInputValue(ts) {
    const d = ts ? new Date(ts) : new Date(Date.now() + 3600 * 1000);
    const pad = (n) => (n < 10 ? `0${n}` : String(n));
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function openDueSheet(target) {
    state.dueTarget = target;
    let existingDue = null;
    if (target.type === "composer") {
      existingDue = state.stagedDueAt;
    } else if (target.type === "todo") {
      const td = state.data.todos.find((i) => i.id === target.todoId);
      existingDue = td ? td.dueAt : null;
    }

    const tonightHour = getSmartTonightHour();
    els.presetTonight.textContent = t("dueTonight", { time: `${tonightHour}:00` });
    els.customDueInput.value = toLocalDatetimeInputValue(existingDue);
    els.clearDueBtn.classList.toggle("is-hidden", !existingDue);

    clearTimeout(sheetCloseTimer);
    els.sheetBackdrop.classList.remove("is-closing", "is-hidden");
    els.newListSheet.classList.remove("is-closing");
    els.newListSheet.classList.add("is-hidden");
    els.dueSheet.classList.remove("is-closing", "is-hidden");
  }

  function closeAllSheets(immediate = false) {
    state.dueTarget = null;
    clearTimeout(sheetCloseTimer);

    const anyOpen =
      !els.dueSheet.classList.contains("is-hidden") ||
      !els.newListSheet.classList.contains("is-hidden");

    if (immediate || !anyOpen) {
      els.sheetBackdrop.classList.remove("is-closing");
      els.dueSheet.classList.remove("is-closing");
      els.newListSheet.classList.remove("is-closing");
      els.sheetBackdrop.classList.add("is-hidden");
      els.dueSheet.classList.add("is-hidden");
      els.newListSheet.classList.add("is-hidden");
      return;
    }

    els.sheetBackdrop.classList.add("is-closing");
    if (!els.dueSheet.classList.contains("is-hidden")) {
      els.dueSheet.classList.add("is-closing");
    }
    if (!els.newListSheet.classList.contains("is-hidden")) {
      els.newListSheet.classList.add("is-closing");
    }

    sheetCloseTimer = setTimeout(() => {
      els.sheetBackdrop.classList.remove("is-closing");
      els.dueSheet.classList.remove("is-closing");
      els.newListSheet.classList.remove("is-closing");
      els.sheetBackdrop.classList.add("is-hidden");
      els.dueSheet.classList.add("is-hidden");
      els.newListSheet.classList.add("is-hidden");
    }, 195);
  }

  async function applyDueTimestamp(ts) {
    if (!state.dueTarget) return;
    if (state.dueTarget.type === "composer") {
      state.stagedDueAt = ts;
      updateComposerDueChip();
    } else if (state.dueTarget.type === "todo") {
      const td = state.data.todos.find((i) => i.id === state.dueTarget.todoId);
      if (td) {
        td.dueAt = ts;
        td.notifiedAt = null;
        await saveData(state.data);
        renderTodos();
      }
    }
    closeAllSheets();
  }

  function openNewListSheet() {
    clearTimeout(sheetCloseTimer);
    els.newListNameInput.value = "";
    els.sheetBackdrop.classList.remove("is-closing", "is-hidden");
    els.dueSheet.classList.remove("is-closing");
    els.dueSheet.classList.add("is-hidden");
    els.newListSheet.classList.remove("is-closing", "is-hidden");
    requestAnimationFrame(() => els.newListNameInput.focus());
  }

  async function openFloatingCompanionDock() {
    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
      try {
        const res = await chrome.runtime.sendMessage({ type: "SEREVYN_OPEN_COMPANION_DOCK" });
        if (res && res.ok) {
          showToast(t("toastPopoutOpened"));
          return true;
        }
      } catch (_e) {
        // fallback to window.open below
      }
    }
    window.open(
      "sidepanel.html?surface=dock",
      "serevyn_companion_dock",
      "popup=yes,width=392,height=650"
    );
    showToast(t("toastPopoutOpened"));
    return true;
  }

  // Settings & Manual Persistent Side Panel Mode Action Button Handler
  async function handleSidePanelActionClick() {
    const enabled = !Boolean(state.settings && state.settings.sidePanelMode);
    state.settings.sidePanelMode = enabled;
    updateSidePanelButtonUI(true);

    if (enabled && surface === "popup") {
      let openedNativeSidePanel = false;
      if (
        typeof chrome !== "undefined" &&
        chrome.sidePanel &&
        typeof chrome.sidePanel.open === "function"
      ) {
        try {
          chrome.sidePanel.setOptions({ path: "sidepanel.html", enabled: true });
          if (state.currentWindowId !== null) {
            await chrome.sidePanel.open({ windowId: state.currentWindowId });
            openedNativeSidePanel = true;
          }
        } catch (_e) {
          openedNativeSidePanel = false;
        }
      }
      if (!openedNativeSidePanel && typeof chrome !== "undefined" && chrome.runtime) {
        openFloatingCompanionDock().catch(() => {});
      }
    }

    await saveSettings(state.settings);

    if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.sendMessage) {
      chrome.runtime
        .sendMessage({ type: "SEREVYN_SET_PANEL_MODE", enabled: Boolean(enabled) })
        .catch(() => {});
    }

    showToast(enabled ? t("toastSidePanelOn") : t("toastSidePanelOff"));
  }

  function wireEvents() {
    // Attach Liquid Button physics to static buttons
    document.querySelectorAll(".liquid-btn").forEach((btn) => attachLiquidButton(btn));

    if (surface === "dock") {
      if (els.popoutRowDivider) els.popoutRowDivider.classList.add("is-hidden");
      if (els.popoutDockRow) els.popoutDockRow.classList.add("is-hidden");
    } else if (els.popoutDockBtn) {
      els.popoutDockBtn.addEventListener("click", () => {
        openFloatingCompanionDock();
      });
    }

    // Single-Row Horizontal Fluid Liquid Glass List Strip (vertical wheel -> horizontal glide)
    listIndicatorCtrl = createFluidListIndicator(
      els.listStrip,
      els.listActiveThumb,
      els.listStripViewport
    );

    // Segmented Filter Capsule (with persistent activeFilter memory & iOS directional slide)
    capsuleCtrl = createSegmentedCapsule(
      els.filterCapsule,
      els.filterThumb,
      [els.tabAll, els.tabActive, els.tabDone],
      (idx) => {
        const prevIdx = Math.max(0, FILTER_ORDER.indexOf(state.filter));
        const nextFilter = FILTER_ORDER[idx] || "all";
        state.filter = nextFilter;
        renderTodos();
        if (idx !== prevIdx) {
          animateStreamTransition(idx > prevIdx ? 1 : -1);
        }
        if (state.settings) {
          state.settings.activeFilter = nextFilter;
          clearTimeout(filterSaveTimer);
          filterSaveTimer = setTimeout(() => {
            saveSettings(state.settings);
          }, 220);
        }
      }
    );

    // Search Bar Pinch-Out Clear Button
    pinchClearCtrl = createPinchClear(els.searchClearBtn, null);

    const syncSearchUI = () => {
      state.searchQuery = els.searchInput.value;
      const focused = document.activeElement === els.searchInput;
      pinchClearCtrl.setHasText(state.searchQuery.length > 0, focused);
      renderTodos();
    };

    els.searchInput.addEventListener("input", syncSearchUI);
    els.searchInput.addEventListener("focus", () => {
      pinchClearCtrl.setHasText(els.searchInput.value.length > 0, true);
    });
    els.searchInput.addEventListener("blur", () => {
      pinchClearCtrl.setHasText(els.searchInput.value.length > 0, false);
    });
    els.searchClearBtn.addEventListener("click", () => {
      els.searchInput.value = "";
      syncSearchUI();
      els.searchInput.focus();
    });

    // Task Composer Submission
    els.composerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const title = els.composerInput.value.trim();
      if (!title) {
        els.composerInput.focus();
        return;
      }
      const activeList = getActiveList();
      const listId = activeList ? activeList.id : "inbox";

      // Insert new task at top of list (order 0, shift existing down)
      const listTodos = state.data.todos.filter((it) => it.listId === listId);
      listTodos.forEach((it) => {
        it.order = (it.order ?? 0) + 1;
      });

      const newId = uid();
      state.justAddedTodoId = newId;
      state.data.todos.push({
        id: newId,
        listId,
        title,
        completed: false,
        dueAt: state.stagedDueAt || null,
        order: 0,
        createdAt: Date.now()
      });

      els.composerInput.value = "";
      state.stagedDueAt = null;
      renderAll(true);
      await saveData(state.data);
    });

    els.composerDueBtn.addEventListener("click", () => {
      openDueSheet({ type: "composer" });
    });

    // Clear Completed (with smooth staggered card deletion collapse)
    els.clearCompletedBtn.addEventListener("click", async () => {
      const activeList = getActiveList();
      const listId = activeList ? activeList.id : "inbox";
      const doneCards = Array.from(els.todoList.querySelectorAll(".todo-card.is-done"));

      state.data.todos = state.data.todos.filter(
        (item) => !(item.listId === listId && item.completed)
      );
      normalizeOrdersForList(listId);
      renderLists(true);
      renderFooter();

      if (doneCards.length > 0) {
        let remaining = doneCards.length;
        doneCards.forEach((c, idx) => {
          animateCardDeleteCollapse(
            c,
            () => {
              remaining -= 1;
              if (remaining <= 0 && els.todoList.querySelectorAll(".todo-card").length === 0) {
                renderTodos();
                animateStreamTransition(1);
              }
            },
            idx * 28
          );
        });
      } else {
        renderTodos();
      }

      await saveData(state.data);
    });

    // Due Reminder Presets
    els.sheetBackdrop.addEventListener("click", closeAllSheets);
    els.closeDueSheetBtn.addEventListener("click", closeAllSheets);

    els.preset1Hour.addEventListener("click", () => {
      applyDueTimestamp(Date.now() + 3600 * 1000);
    });

    els.presetTonight.addEventListener("click", () => {
      const d = new Date();
      d.setHours(getSmartTonightHour(), 0, 0, 0);
      if (d.getTime() <= Date.now()) {
        d.setTime(Date.now() + 1800 * 1000);
      }
      applyDueTimestamp(d.getTime());
    });

    els.presetTomorrow.addEventListener("click", () => {
      const d = new Date();
      d.setDate(d.getDate() + 1);
      d.setHours(9, 0, 0, 0);
      applyDueTimestamp(d.getTime());
    });

    els.applyCustomDueBtn.addEventListener("click", () => {
      const raw = els.customDueInput.value;
      if (!raw) return;
      const parsed = new Date(raw).getTime();
      if (!Number.isNaN(parsed)) {
        applyDueTimestamp(parsed);
      }
    });

    els.clearDueBtn.addEventListener("click", () => {
      applyDueTimestamp(null);
    });

    // New List Creation
    els.openNewListBtn.addEventListener("click", openNewListSheet);
    els.closeNewListBtn.addEventListener("click", closeAllSheets);
    els.cancelNewListBtn.addEventListener("click", closeAllSheets);

    els.colorSwatches.querySelectorAll(".color-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        els.colorSwatches.querySelectorAll(".color-swatch").forEach((s) => {
          s.classList.remove("is-selected");
        });
        sw.classList.add("is-selected");
        state.selectedSwatchColor = sw.dataset.color || "#3291FF";
      });
    });

    els.newListForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = els.newListNameInput.value.trim();
      if (!name) {
        els.newListNameInput.focus();
        return;
      }
      const newId = `list_${uid()}`;
      state.data.lists.push({
        id: newId,
        name,
        color: state.selectedSwatchColor || "#3291FF",
        builtin: false
      });
      state.data.activeListId = newId;
      closeAllSheets();
      renderAll(true);
      animateStreamTransition(1);
      await saveData(state.data);
    });

    // Settings Drawer Action Button & 60fps Sliding Capsules (Appearance Theme + Interface Language)
    if (els.sidePanelActionBtn) {
      els.sidePanelActionBtn.addEventListener("click", () => {
        handleSidePanelActionClick();
      });
    }

    const themeBtns = [els.optThemeAuto, els.optThemeLight, els.optThemeDark];
    themeCapsuleCtrl = createSegmentedCapsule(
      els.themePillGroup,
      els.themeThumb,
      themeBtns,
      (idx) => {
        const pref = THEME_ORDER[idx] || "light";
        state.settings.theme = pref;
        triggerAnimatedThemeChange(pref, themeBtns[idx]);
        clearTimeout(themeSaveTimer);
        themeSaveTimer = setTimeout(() => {
          saveSettings(state.settings);
        }, 180);
      }
    );

    const langBtns = [els.optLangAuto, els.optLangZh, els.optLangEn];
    langCapsuleCtrl = createSegmentedCapsule(
      els.langPillGroup,
      els.langThumb,
      langBtns,
      async (idx) => {
        const pref = LANG_ORDER[idx] || "auto";
        state.settings.language = pref;
        setLanguagePreference(pref);
        await saveSettings(state.settings);
        animateLanguageSwitch();
        applyTranslations();
        renderAll(false);
      }
    );

    // Quick Top-Bar Day / Night Mode Toggle (100% flicker-free GPU optical wave + surface morph)
    els.themeToggleBtn.addEventListener("click", () => {
      const curEffective = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      const nextTheme = curEffective === "dark" ? "light" : "dark";
      state.settings.theme = nextTheme;
      triggerAnimatedThemeChange(nextTheme, els.themeToggleBtn);
      clearTimeout(themeSaveTimer);
      themeSaveTimer = setTimeout(() => {
        saveSettings(state.settings);
      }, 180);
    });

    function openTipModal() {
      if (!els.tipModalCard || !els.tipModalBackdrop) return;
      clearTimeout(tipModalCloseTimer);
      els.tipModalBackdrop.classList.remove("is-closing", "is-hidden");
      els.tipModalCard.classList.remove("is-closing", "is-hidden");
    }

    function closeTipModal(immediate = false) {
      if (!els.tipModalCard || !els.tipModalBackdrop) return;
      if (
        els.tipModalCard.classList.contains("is-hidden") ||
        els.tipModalCard.classList.contains("is-closing")
      ) {
        return;
      }
      clearTimeout(tipModalCloseTimer);
      if (immediate) {
        els.tipModalBackdrop.classList.remove("is-closing");
        els.tipModalCard.classList.remove("is-closing");
        els.tipModalBackdrop.classList.add("is-hidden");
        els.tipModalCard.classList.add("is-hidden");
        return;
      }
      els.tipModalBackdrop.classList.add("is-closing");
      els.tipModalCard.classList.add("is-closing");
      tipModalCloseTimer = setTimeout(() => {
        els.tipModalBackdrop.classList.remove("is-closing");
        els.tipModalCard.classList.remove("is-closing");
        els.tipModalBackdrop.classList.add("is-hidden");
        els.tipModalCard.classList.add("is-hidden");
      }, 195);
    }

    if (els.openTipModalBtn) {
      els.openTipModalBtn.addEventListener("click", openTipModal);
    }
    if (els.closeTipModalBtn) {
      els.closeTipModalBtn.addEventListener("click", () => closeTipModal(false));
    }
    if (els.tipModalBackdrop) {
      els.tipModalBackdrop.addEventListener("click", () => closeTipModal(false));
    }

    function openSettingsDrawer() {
      clearTimeout(settingsCloseTimer);
      updateSidePanelButtonUI(false);
      els.settingsDrawer.classList.remove("is-closing", "is-hidden");

      const themeIdx = Math.max(0, THEME_ORDER.indexOf(state.settings.theme || "light"));
      const langIdx = Math.max(0, LANG_ORDER.indexOf(state.settings.language || "auto"));
      themeCapsuleCtrl.setActiveIndex(themeIdx, true);
      langCapsuleCtrl.setActiveIndex(langIdx, true);
      requestAnimationFrame(() => {
        themeCapsuleCtrl.refresh();
        langCapsuleCtrl.refresh();
      });
    }

    function closeSettingsDrawer() {
      if (
        els.settingsDrawer.classList.contains("is-hidden") ||
        els.settingsDrawer.classList.contains("is-closing")
      ) {
        return;
      }
      closeTipModal(true);
      clearTimeout(settingsCloseTimer);
      els.settingsDrawer.classList.add("is-closing");

      const isDark = document.documentElement.dataset.theme === "dark";
      const toggleTip = isDark ? t("themeToLightTitle") : t("themeToDarkTitle");
      els.themeToggleBtn.title = toggleTip;
      els.themeToggleBtn.setAttribute("aria-label", toggleTip);
      if (capsuleCtrl) capsuleCtrl.refresh();

      settingsCloseTimer = setTimeout(() => {
        els.settingsDrawer.classList.remove("is-closing");
        els.settingsDrawer.classList.add("is-hidden");
      }, 210);
    }

    els.openSettingsBtn.addEventListener("click", openSettingsDrawer);
    els.closeSettingsBtn.addEventListener("click", closeSettingsDrawer);

    // Export & Import JSON Backup
    els.exportDataBtn.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const dateStr = new Date().toISOString().slice(0, 10);
      a.href = url;
      a.download = `serevyn-todo-backup-${dateStr}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(t("toastExported"));
    });

    els.importDataBtn.addEventListener("click", () => {
      els.importFileInput.click();
    });

    els.importFileInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.lists) || !Array.isArray(parsed.todos)) {
            throw new Error("Invalid schema");
          }
          if (!parsed.lists.some((l) => l.id === "inbox")) {
            parsed.lists.unshift({
              id: "inbox",
              name: t("listInbox"),
              color: "#3291FF",
              builtin: true
            });
          }
          parsed.activeListId = parsed.activeListId || "inbox";
          state.data = parsed;
          await saveData(state.data);
          renderAll();
          showToast(t("toastImported"));
        } catch (_err) {
          showToast(t("toastImportErr"));
        } finally {
          els.importFileInput.value = "";
        }
      };
      reader.readAsText(file);
    });
  }

  async function init() {
    syncPopupViewportFit();
    window.addEventListener("resize", syncPopupViewportFit);

    wireEvents();
    const loaded = await loadAll();
    state.data = loaded.data;
    state.settings = loaded.settings;

    const savedFilter = state.settings.activeFilter || "all";
    const savedFilterIdx = Math.max(0, FILTER_ORDER.indexOf(savedFilter));
    state.filter = FILTER_ORDER[savedFilterIdx];

    setLanguagePreference(state.settings.language || "auto");
    applyTheme(state.settings.theme || "light", false);
    applyTranslations();
    updateSidePanelButtonUI(false);
    themeCapsuleCtrl.setActiveIndex(
      Math.max(0, THEME_ORDER.indexOf(state.settings.theme || "light")),
      true
    );
    langCapsuleCtrl.setActiveIndex(
      Math.max(0, LANG_ORDER.indexOf(state.settings.language || "auto")),
      true
    );
    capsuleCtrl.setActiveIndex(savedFilterIdx, true);
    renderAll(false);
    if (els.todoStream) els.todoStream.scrollTop = 0;
    syncPopupViewportFit();

    // Real-time local synchronization across Popup, Side Panel, and Floating Companion Window
    subscribe((updated) => {
      if (state.isDragging || state.editingTodoId) return;
      state.data = updated.data;
      state.settings = updated.settings;

      const extFilter = state.settings.activeFilter || "all";
      const extIdx = Math.max(0, FILTER_ORDER.indexOf(extFilter));
      state.filter = FILTER_ORDER[extIdx];
      capsuleCtrl.setActiveIndex(extIdx, true);

      setLanguagePreference(state.settings.language || "auto");
      applyTheme(state.settings.theme || "light", false);
      applyTranslations();
      updateSidePanelButtonUI(false);
      themeCapsuleCtrl.setActiveIndex(
        Math.max(0, THEME_ORDER.indexOf(state.settings.theme || "light")),
        true
      );
      langCapsuleCtrl.setActiveIndex(
        Math.max(0, LANG_ORDER.indexOf(state.settings.language || "auto")),
        true
      );
      renderAll(false);
    });
  }

  init();
})();
