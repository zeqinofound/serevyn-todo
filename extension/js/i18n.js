"use strict";

(() => {
  const DICT = {
    zh_CN: {
      appTitle: "沁简待办",
      searchPlaceholder: "搜索待办…",
      clearSearch: "清除搜索",
      filterAll: "全部",
      filterActive: "进行中",
      filterDone: "已完成",
      addPlaceholder: "添加待办…",
      addBtnTitle: "添加待办",
      dueBtnTitle: "设置截止提醒",
      settingsTitle: "设置",
      themeToDarkTitle: "切换至夜间模式",
      themeToLightTitle: "切换至白天模式",
      themeLabel: "外观主题",
      themeAuto: "跟随系统",
      themeLight: "白天",
      themeDark: "夜间",
      newListBtnTitle: "新建清单",
      listInbox: "收件箱",
      listWork: "工作",
      listPersonal: "个人",
      allLists: "全部清单",
      newListSheetTitle: "新建清单",
      newListPlaceholder: "清单名称（如：阅读、购物）",
      listColorLabel: "清单色彩",
      cancel: "取消",
      create: "创建",
      save: "保存",
      close: "关闭",
      deleteListConfirm: "删除此清单后，其中的待办将移入「收件箱」。确定删除？",
      deleteListTitle: "删除此清单",
      emptyAllTitle: "一片清净",
      emptyAllSub: "在上方输入并按回车，记录下一件重要的事",
      emptyActiveTitle: "全部完成了",
      emptyActiveSub: "当前清单没有待处理的事项",
      emptyDoneTitle: "暂无已完成事项",
      emptyDoneSub: "勾选完成的待办会收纳在这里",
      emptySearchTitle: "未找到匹配待办",
      emptySearchSub: "尝试换一个关键词搜索",
      footerRemaining: "{n} 项待办",
      footerUnit: "项待办",
      footerAllClear: "今日事毕",
      clearCompleted: "清理已完成 ({n})",
      clearCompletedLabel: "清理已完成",
      duePopoverTitle: "截止提醒",
      dueIn1Hour: "1 小时后",
      dueTonight: "今天 {time}",
      dueTomorrowMorning: "明天 09:00",
      dueCustomLabel: "自定义日期与时间",
      dueApplyCustom: "设定提醒",
      dueClear: "移除提醒",
      todayPrefix: "今天",
      tomorrowPrefix: "明天",
      yesterdayPrefix: "昨天",
      overdueTag: "已逾期",
      editTaskTitle: "双击或点击编辑",
      reminderActionTitle: "截止提醒",
      deleteActionTitle: "删除",
      dragActionTitle: "按住拖拽排序",
      settingsHeader: "偏好设置",
      doneBtn: "完成",
      sidePanelLabel: "侧边栏常驻模式",
      sidePanelDescOff: "当前为轻巧弹窗模式；点击按钮可切换为浏览器侧边栏常驻",
      sidePanelDescOn: "当前已开启侧边栏常驻；点击按钮可切回工具栏轻巧弹窗",
      sidePanelBtnEnable: "开启常驻侧栏",
      sidePanelBtnDisable: "切回弹窗模式",
      popoutWindowBtn: "独立悬浮小窗打开",
      popoutWindowHint: "适合 Ego Lite 多空间并行或双屏置顶使用",
      langLabel: "界面语言",
      langAuto: "跟随系统",
      langZh: "简体中文",
      langEn: "English",
      privacyBadgeText: "100% 纯本地存储 · 零外部服务器 · 零网页读取权限",
      backupLabel: "本地数据备份",
      exportBtn: "导出 JSON",
      importBtn: "导入 JSON",
      tipSupportLabel: "赞赏支持",
      tipSupportDesc: "全部功能永久免费 · 纯自愿赞赏支持独立开发",
      tipSupportBtn: "赞赏码",
      tipModalTitle: "赞赏开发者",
      tipModalSub: "微信扫一扫自愿赞赏 · 感谢每一份喜爱与鼓励",
      toastSidePanelOn: "已开启侧边栏常驻模式",
      toastSidePanelOff: "已切回工具栏弹窗模式",
      toastPopoutOpened: "已在独立悬浮小窗中打开",
      toastExported: "已导出本地备份文件",
      toastImported: "成功导入待办数据",
      toastImportErr: "备份文件格式无效",
      sampleTask1: "滑动分段筛选胶囊体验 60fps 流体弹簧",
      sampleTask2: "按住右侧手柄平滑拖拽调整顺序",
      sampleTask3: "纯本地隐私存储，完美适配 Chrome / Edge / Ego Lite"
    },
    en: {
      appTitle: "Serevyn",
      searchPlaceholder: "Search tasks…",
      clearSearch: "Clear search",
      filterAll: "All",
      filterActive: "Active",
      filterDone: "Done",
      addPlaceholder: "Add a task…",
      addBtnTitle: "Add task",
      dueBtnTitle: "Set due reminder",
      settingsTitle: "Settings",
      themeToDarkTitle: "Switch to Dark Mode",
      themeToLightTitle: "Switch to Light Mode",
      themeLabel: "Appearance",
      themeAuto: "System",
      themeLight: "Light",
      themeDark: "Dark",
      newListBtnTitle: "New list",
      listInbox: "Inbox",
      listWork: "Work",
      listPersonal: "Personal",
      allLists: "All Lists",
      newListSheetTitle: "New List",
      newListPlaceholder: "List name (e.g. Reading, Trips)",
      listColorLabel: "Accent Color",
      cancel: "Cancel",
      create: "Create",
      save: "Save",
      close: "Close",
      deleteListConfirm: "Tasks in this list will be moved to Inbox. Delete list?",
      deleteListTitle: "Delete list",
      emptyAllTitle: "All Clear",
      emptyAllSub: "Type above and press Enter to capture your next focus",
      emptyActiveTitle: "Nothing Pending",
      emptyActiveSub: "Every task in this list is checked off",
      emptyDoneTitle: "No Completed Tasks",
      emptyDoneSub: "Checked items will rest quietly here",
      emptySearchTitle: "No Matches",
      emptySearchSub: "Try searching with a different keyword",
      footerRemaining: "{n} remaining",
      footerUnit: "remaining",
      footerAllClear: "All done",
      clearCompleted: "Clear done ({n})",
      clearCompletedLabel: "Clear done",
      duePopoverTitle: "Due Reminder",
      dueIn1Hour: "In 1 hour",
      dueTonight: "Today {time}",
      dueTomorrowMorning: "Tomorrow 09:00",
      dueCustomLabel: "Custom Date & Time",
      dueApplyCustom: "Set Reminder",
      dueClear: "Remove Reminder",
      todayPrefix: "Today",
      tomorrowPrefix: "Tomorrow",
      yesterdayPrefix: "Yesterday",
      overdueTag: "Overdue",
      editTaskTitle: "Double-click or click to edit",
      reminderActionTitle: "Due reminder",
      deleteActionTitle: "Delete",
      dragActionTitle: "Drag to reorder",
      settingsHeader: "Preferences",
      doneBtn: "Done",
      sidePanelLabel: "Persistent Side Panel",
      sidePanelDescOff: "Currently in toolbar Popup mode; click to dock in the Side Panel",
      sidePanelDescOn: "Persistent Side Panel is active; click to switch back to Popup",
      sidePanelBtnEnable: "Enable Side Panel",
      sidePanelBtnDisable: "Switch to Popup",
      popoutWindowBtn: "Open Floating Window",
      popoutWindowHint: "Ideal alongside Ego Lite Spaces or split-screen workflows",
      langLabel: "Language",
      langAuto: "System",
      langZh: "简体中文",
      langEn: "English",
      privacyBadgeText: "100% Local-Only Storage · Zero Servers · Zero Webpage Permissions",
      backupLabel: "Local Backup",
      exportBtn: "Export JSON",
      importBtn: "Import JSON",
      tipSupportLabel: "Appreciation",
      tipSupportDesc: "100% free forever · Voluntary tip for indie development",
      tipSupportBtn: "Tip QR",
      tipModalTitle: "Support the Developer",
      tipModalSub: "Scan via WeChat for a voluntary tip · Thank you!",
      toastSidePanelOn: "Persistent Side Panel mode enabled",
      toastSidePanelOff: "Switched back to toolbar Popup mode",
      toastPopoutOpened: "Opened in floating companion window",
      toastExported: "Local backup JSON exported",
      toastImported: "Tasks imported successfully",
      toastImportErr: "Invalid backup JSON file",
      sampleTask1: "Glide across the 60fps fluid optical filter tabs",
      sampleTask2: "Drag the right grip to reorder smoothly",
      sampleTask3: "100% local privacy — crafted for Chrome, Edge & Ego Lite"
    }
  };

  function detectIsMac() {
    const urlParams = new URLSearchParams(window.location.search);
    const simPlatform = urlParams.get("platform");
    if (simPlatform === "mac") return true;
    if (simPlatform === "win") return false;

    const uaDataPlat =
      navigator.userAgentData && navigator.userAgentData.platform
        ? navigator.userAgentData.platform
        : "";
    const plat = `${uaDataPlat} ${navigator.platform || ""} ${navigator.userAgent || ""}`;
    return /Mac|iPhone|iPad|iPod/i.test(plat);
  }

  function detectBrowserLocale() {
    let raw = "en";
    try {
      const extApi = typeof chrome !== "undefined" ? chrome : (typeof browser !== "undefined" ? browser : null);
      if (extApi && extApi.i18n && extApi.i18n.getUILanguage) {
        raw = extApi.i18n.getUILanguage();
      } else if (navigator.language) {
        raw = navigator.language;
      }
    } catch (_e) {
      raw = navigator.language || "en";
    }
    return /^zh/i.test(raw) ? "zh_CN" : "en";
  }

  let currentPreference = "auto";
  let activeLocale = detectBrowserLocale();
  const isMac = detectIsMac();

  function setLanguagePreference(pref) {
    currentPreference = pref || "auto";
    if (currentPreference === "zh_CN" || currentPreference === "en") {
      activeLocale = currentPreference;
    } else {
      activeLocale = detectBrowserLocale();
    }
    document.documentElement.lang = activeLocale === "zh_CN" ? "zh-CN" : "en";
    document.documentElement.dataset.platform = isMac ? "mac" : "win";
  }

  function t(key, vars) {
    const table = DICT[activeLocale] || DICT.zh_CN;
    let str = table[key] !== undefined ? table[key] : (DICT.en[key] || key);
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, String(v));
      }
    }
    return str;
  }

  function formatDueTimestamp(ts) {
    if (!ts) return "";
    const d = new Date(ts);
    const now = new Date();
    const pad = (n) => (n < 10 ? `0${n}` : String(n));
    const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const dayDiff = Math.round((startOfTarget - startOfToday) / 86400000);

    if (dayDiff === 0) return `${t("todayPrefix")} ${hm}`;
    if (dayDiff === 1) return `${t("tomorrowPrefix")} ${hm}`;
    if (dayDiff === -1) return `${t("yesterdayPrefix")} ${hm}`;

    if (activeLocale === "zh_CN") {
      return `${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
    }
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${months[d.getMonth()]} ${d.getDate()}, ${hm}`;
  }

  setLanguagePreference("auto");

  const api = {
    t,
    isMac,
    getLocale: () => activeLocale,
    getPreference: () => currentPreference,
    setLanguagePreference,
    formatDueTimestamp
  };

  window.SerevynI18n = api;
  window.DewdropI18n = api;
})();
