# Chrome / Edge / Ego Lite 全系 Chromium 安装与双商店上架资料包 (沁简待办 / Serevyn Todo v1.0.0)

> **当前状态**：已完成 **Google Chrome、Microsoft Edge、Ego Lite**（及 Brave / Arc / Vivaldi 等 Chromium 内核浏览器）全量适配、100% 纯本地隐私存储与商标非侵权加固。**同一个安装包 `dist/serevyn-todo-v1.0.0-cws.zip` 可同时直接提交至 Google Chrome Web Store 与 Microsoft Edge Add-ons 商店**。

---

## 一、在 Chrome / Microsoft Edge / Ego Lite 本地加载与体验（15 秒）

### 1. Google Chrome 或 Ego Lite 浏览器
1. 在地址栏输入 `chrome://extensions/` 并回车。
2. 开启右上角 **「开发者模式」(Developer mode)**。
3. 点击 **「加载已解压的扩展程序」(Load unpacked)**，选择目录：`d:\worksapce\agy\dewdrop-todo\extension`（若已加载过直接点卡片右下角 **刷新 `↻`**）。
4. **Ego Lite 专属体验**：
   - 在 Ego Lite 多空间（Spaces）并行自动化场景下，既可使用轻巧弹窗，也可在「偏好设置」中点击 **「独立悬浮小窗打开」**，将待办清单以无边框小窗独立悬停在桌面一侧，完全不与 Ego Lite 左侧空间栏冲突。
   - 所有任务复选框与操作按钮均注入完整 WAI-ARIA 语义节点（`role="checkbox"` + `aria-checked`），与 Ego Lite 的无障碍语义树快照 100% 兼容。

### 2. Microsoft Edge 浏览器
1. 在 Edge 地址栏输入 `edge://extensions/` 并回车。
2. 在左侧栏开启 **「开发人员模式」(Developer mode)**。
3. 点击右上角 **「加载解压缩的扩展」(Load unpacked)**，选择同一目录：`d:\worksapce\agy\dewdrop-todo\extension`。
4. **Edge 专属体验**：
   - 完美适配 Edge 右侧 **边栏（Sidebar）**，即使将边栏拖拽缩窄至 `310px` 窄屏，设置胶囊与时间选择器也会自动流式排布，零横向裁切。

---

## 二、已打包就绪的商店提交文件清单

| 用途 | 文件路径 | 规格校验 |
| :--- | :--- | :--- |
| **通用商店上传压缩包** | `dist/serevyn-todo-v1.0.0-cws.zip` | POSIX 正斜杠路径、Manifest V3、零多余系统文件 |
| **商店应用图标** | `store-assets/store-icon-128x128.png` | `128×128` 原创晶滴胶囊图标 |
| **商店详情展示图 1** | `store-assets/screenshot-1-hero-1280x800.png` | `1280×800` 24-bit 无透明通道 PNG（符合 CWS / Edge 强制规范） |
| **商店详情展示图 2** | `store-assets/screenshot-2-modes-1280x800.png` | `1280×800` 24-bit 无透明通道 PNG（符合 CWS / Edge 强制规范） |
| **小型宣传图块 (Small Promo Tile)** | `store-assets/promo-tile-440x280.png` | `440×280` 24-bit 无透明通道 PNG |
| **中英双语隐私权政策** | `PRIVACY_POLICY.md` | 100% 纯本地存储隐私声明 |

---

## 三、Chrome Web Store 后台填写文案（零第三方商标词风险，直接复制粘贴）

后台地址：`https://chrome.google.com/webstore/devconsole`（需已注册 Google Chrome Web Store 开发者账号，一次性注册费 \$5）。
- **账号身份（Trader / Non-Trader 欧盟数字服务法声明）**：选择 **Non-Trader（非交易者）** 完全合规——本扩展为个人独立开发的免费作品，**全部功能 100% 永久免费无付费墙**，仅在偏好设置底部提供非强制、纯自愿的静态本地赞赏码（无任何商品售卖、订阅或商业广告合同关系）。

### 1. 商品详情 (Store Listing)

- **类别 (Category)**：`Productivity`（生产工具 / 效率）
- **语言**：内置 `_locales/zh_CN` 与 `_locales/en` 双语自适应，中文区自动展示「沁简待办」，英文区自动展示「Serevyn Todo」。

#### 简体中文详细说明 (Detailed Description - zh_CN)
```text
沁简待办 (Serevyn Todo) 是一款追求纯净、克制与隐私安全的轻量待办清单扩展，原生适配 Chrome、Microsoft Edge、Ego Lite 等 Chromium 浏览器（支持 Windows 与 macOS）。

摒弃繁杂装饰与冗余层级，采用通透的流体光学界面与确定性 60fps 物理弹簧交互，让每一次记录、筛选与勾选都干净利落：

• 100% 纯本地存储，极致隐私：所有待办仅保存在本机浏览器本地（chrome.storage.local），零外部服务器、零云端上传、零数据收集、零网页读取权限，支持一键本地 JSON 导出与导入备份。
• 三种形态自由切换：默认以轻巧工具栏弹窗打开；可在偏好设置中按需开启「侧边栏常驻模式」或一键开启「独立悬浮小窗」，一边浏览网页一边整理待办。
• 60fps 物理弹簧手感：分段筛选胶囊平滑拉伸滑动、鼠标滚轮横向滑览多清单、底部状态胶囊数字滚动动效、输入时弹性捏出的搜索清除圆钮、按住抬起的平滑拖拽排序。
• 白天与夜间双模式：支持一键切换浅色/深色主题或跟随系统外观。
• 截止时间与桌面提醒：支持一键预设（1 小时后 / 今天 / 明天 09:00）及自定义日期时间，到期通过系统原生通知准时提醒。
• 完全免费，纯粹无广告：所有功能 100% 永久免费开放（偏好设置内附可选的纯自愿开发者赞赏码，绝无任何功能限制或弹窗打扰）。
```

#### English Detailed Description (en)
```text
Serevyn Todo is a restrained, 100% local-only task manager crafted for Google Chrome, Microsoft Edge, Ego Lite, and Chromium browsers on Windows and macOS.

Built with generous whitespace, crisp fluid optical surfaces, and deterministic 60fps spring physics—every control performs one clear action without visual clutter:

• 100% Local-Only Privacy: Every task stays strictly inside your local browser (chrome.storage.local). Zero cloud uploads, zero external servers, zero analytics, and zero webpage permissions, with built-in local JSON export/import backup.
• Popup, Persistent Side Panel & Floating Window: Opens as a fast toolbar Popup by default. Enable "Persistent Side Panel" or launch a standalone Floating Window anytime in Preferences.
• Tactile 60fps Spring Motion: Velocity-stretched optical filter capsule (All / Active / Done), horizontal mouse-wheel multi-list strip, rolling numeric status pills, pinch-out search clear button, and smooth pointer drag-and-drop reordering.
• Light & Dark Modes: Instant one-click Day/Night theme toggle or automatic system appearance tracking.
• Due-Time Reminders: One-tap presets (In 1 hour / Today / Tomorrow 09:00) or custom date & time with native desktop notifications.
• 100% Free & Ad-Free: Every feature is completely free forever (an optional, strictly voluntary developer tip QR code is tucked inside Preferences with zero paywalls or prompts).
```

---

### 2. 隐私权实践标签页 (Privacy Tab — 快速过审关键)

本扩展**未申请任何 `host_permissions` 或 `content_scripts`**，通常属于最快过审通道：

#### 单一用途说明 (Single Purpose Description)
```text
Manage personal to-do lists, custom list groups, and scheduled due-time reminders locally in the browser toolbar popup, side panel, or companion window.
```

#### 权限理由说明 (Permission Justifications)
- **`storage` Justification**：
  ```text
  Used exclusively to store the user's to-do items, custom list groups, and UI preferences locally on the user's device via chrome.storage.local. No data is transmitted externally.
  ```
- **`sidePanel` Justification**：
  ```text
  Allows the user to optionally enable Persistent Side Panel mode in Preferences to view and manage tasks alongside open browser tabs.
  ```
- **`alarms` Justification**：
  ```text
  Used to schedule user-configured due-date and time reminders for individual to-do tasks so alerts trigger accurately in the background.
  ```
- **`notifications` Justification**：
  ```text
  Used to display a native desktop reminder notification when a scheduled to-do task reaches its user-specified due time.
  ```
- **远程代码 (Are you using remote code?)**：选择 **No, I am not using remote code**。
- **数据使用情况披露 (Data Usage)**：所有收集用户数据勾选项**全部不勾选**，勾选最下方 3 项合规承诺即可直接提交审核。

---

## 四、附：Microsoft Edge Add-ons 官方商店免费同步上架（\$0 注册费）

1. 访问微软合作伙伴中心：`https://partner.microsoft.com/dashboard/microsoftedge/overview`（个人 Microsoft 账号**免费 \$0 注册**，无年费）。
2. 点击 **Create new extension**，直接上传**同一个压缩包**：`dist/serevyn-todo-v1.0.0-cws.zip`。
3. 图标与 `1280×800` / `440×280` 宣传图同样直接上传 `store-assets/` 目录下的对应图片，说明文案复用上方中英文简介即可直接提审。
