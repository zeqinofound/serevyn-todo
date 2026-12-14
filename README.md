<div align="center">

<img src="extension/icons/icon128.png" alt="沁简待办 · Serevyn Todo" width="96" height="96" />

<h1>沁简待办 · Serevyn Todo</h1>

<p><strong>纯净克制的流体光学 Chromium 待办清单扩展</strong><br/>零外部依赖 · 60/120fps 确定性物理弹簧 · 100% 纯本地隐私存储</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-3291FF?style=flat-square" alt="GPL-3.0 License" /></a>
  <img src="https://img.shields.io/badge/Manifest-V3-1D1D1F?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Local--Only-34C759?style=flat-square" alt="100% Local-Only" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-AF52DE?style=flat-square" alt="Zero Dependencies" />
  <a href="https://chromewebstore.google.com/detail/kaiielakbkbcmbgbjiajgbbpoifckhgl"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-Serevyn%20Todo-FF9500?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store" /></a>
</p>

<p>
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p>
  <a href="#-核心特性">核心特性</a> •
  <a href="#-视觉与交互预览">视觉预览</a> •
  <a href="#-浏览器适配">浏览器适配</a> •
  <a href="#-安装与使用">安装使用</a> •
  <a href="#-物理动效与零构建架构">架构参数</a> •
  <a href="#-隐私与权限承诺">隐私承诺</a> •
  <a href="#-开源协议">GPL-3.0</a>
</p>

<br/>

<img src="promo/x-post-hero-1920x1080.png" alt="沁简待办 Serevyn Todo 白天与夜间界面预览" width="100%" />

</div>

---

## ✨ 核心特性

- **100% 纯本地隐私存储**：所有待办事项、清单分组、截止提醒与界面偏好均保存在本机浏览器的 `chrome.storage.local` 中。**零云端上传、零外部服务器、零统计埋点、零网页读取权限**，支持随时一键导出/导入本地 `.json` 备份。
- **60/120fps 确定性物理弹簧引擎**：零第三方动画库，纯手写半隐式欧拉二阶阻尼弹簧引擎（`js/physics.js`），动画全程走纯 GPU `transform` 合成路径，静止时自动休眠至 `0% CPU`：
  - **分段筛选胶囊**（「全部 / 进行中 / 已完成」）：支持点击瞬滑与横向按住拖选，7px 拖拽死区防微抖误触。
  - **多清单横滑条**：支持鼠标上下滚轮直接转换为平滑横向滚动，自带边缘光学渐隐遮罩与连续跟手指示胶囊。
  - **底部状态与清理胶囊**：双菲涅尔高光毛玻璃胶囊 + 垂直里程表数字滚轮动效（新建递增、完成递减、切换清单联动）。
  - **零闪烁昼夜切换**：壳内纯 GPU 光学波纹扩散 + 全界面 260ms 同步色彩过渡，支持白天 / 夜间 / 跟随系统。
- **三种工作形态自由切换**：
  - **轻巧工具栏弹窗**：`380×476` 一屏直显完整界面，高缩放屏幕亦无外层滚动条。
  - **侧边栏常驻模式**：在偏好设置中一键切换，边浏览网页边管理待办。
  - **独立悬浮小窗**：在无原生侧栏或需要多空间并行的浏览器（如 Ego Lite）中独立悬停使用。
- **截止提醒与原生桌面通知**：支持一键快捷预设（`1 小时后` / `今天` / `明天 09:00`）与自定义时间，到期通过 `chrome.alarms` + 系统通知准时提醒，并在扩展图标上自动显示逾期角标。

---

## 🎨 视觉与交互预览

<div align="center">
  <img src="promo/x-motion-bento-1920x1080.png" alt="60fps 流体光学微交互六宫格" width="100%" />
  <p><sub>60fps 流体光学微交互：分段胶囊滑行 · 勾选光晕与删除线 · 昼夜主题过渡 · 搜索捏出清除 · 滚轮多清单 · 液态弹性按压</sub></p>
  <br/>
  <img src="store-assets/screenshot-2-modes-1280x800.png" alt="偏好设置与侧边栏常驻形态" width="100%" />
  <p><sub>偏好设置一屏全览（常驻侧栏按钮 / 独立悬浮小窗 / 滑动外观与语言胶囊 / 本地备份）与侧边栏常驻视图</sub></p>
</div>

---

## 🌐 浏览器适配

原生支持 **Windows** 与 **macOS** 下的主流 Chromium 内核浏览器（`minimum_chrome_version: 114`）：

| 浏览器 | 弹窗模式 | 原生侧边栏 | 独立悬浮小窗 | 专项适配细节 |
| :--- | :---: | :---: | :---: | :--- |
| **Google Chrome** | ✅ | ✅ | ✅ | 完整支持侧边栏与桌面原生提醒 |
| **Microsoft Edge** | ✅ | ✅ | ✅ | 专项适配 `300px+` 窄边栏流式排版，屏蔽内置输入框覆盖图标 |
| **Ego Lite** | ✅ | ↪️ 自动回退 | ✅ | 完整 WAI-ARIA 无障碍语义树（`role="checkbox"`），多空间并行小窗 |
| **Brave / Arc / Vivaldi** | ✅ | ✅ / ↪️ | ✅ | 开箱即用，自动识别原生侧栏能力 |

---

## 📦 安装与使用

### 方式一：通过 Chrome 应用商店安装（推荐）

前往 [Chrome Web Store — 沁简待办 (Serevyn Todo)](https://chromewebstore.google.com/detail/kaiielakbkbcmbgbjiajgbbpoifckhgl) 一键安装。

### 方式二：源码本地加载（15 秒，零构建步骤）

本项目采用 **零构建、零打包依赖** 的原生 Web 技术栈，克隆后即可直接加载运行：

```bash
git clone https://github.com/zeqinofound/serevyn-todo.git
```

1. 打开浏览器的扩展管理页面：
   - Chrome / Ego Lite：地址栏输入 `chrome://extensions/`
   - Microsoft Edge：地址栏输入 `edge://extensions/`
2. 开启右上角 **「开发者模式」**（Developer mode）。
3. 点击 **「加载已解压的扩展程序」**（Load unpacked），选择仓库内的 [`extension/`](extension) 目录即可使用。

---

## ⚙️ 物理动效与零构建架构

### 核心物理参数（[`extension/js/physics.js`](extension/js/physics.js)）

| 交互部件 | 物理模型 | 固有频率 `ω` | 阻尼比 `ζ` | 渲染优化路径 |
| :--- | :--- | :---: | :---: | :--- |
| **分段筛选 / 设置胶囊** | 二阶阻尼弹簧（像素空间） | `20` | `0.76` | 纯 GPU `translate3d + scale3d`，`7px` 拖拽死区 |
| **多清单横滑指示器** | 位置/宽度双弹簧 + 滚轮阻尼 | `20` / `25` | `0.74` / `0.88` | 竖向滚轮映射横向平滑滑动 |
| **液态弹性按钮** | 按压弹簧 + X/Y 异相微颤 | `16` / `17` / `12` | `0.60` / `0.42` / `0.34` | 单 RAF 调度器，静止自动停帧 |
| **勾选完成 / 底部滚轮** | 欠阻尼回弹 + 垂直数字槽 | `22` / `24` | `0.44` / `0.48` | `cardDomCache` 原地节点复用 |
| **拖拽排序** | 抬起缩放 + 兄弟卡片避让 | `21` | `0.78` | `contain: layout paint` 局部隔离 |

### 目录结构

```text
.
├── extension/                 # 扩展核心源码（可直接作为未打包扩展加载）
│   ├── manifest.json          # Manifest V3 清单配置
│   ├── background.js          # Service Worker：定时提醒、逾期角标、面板模式管理
│   ├── popup.html             # 380×476 轻巧工具栏弹窗
│   ├── sidepanel.html         # 侧边栏常驻与独立悬浮小窗视图
│   ├── styles.css             # 流体光学设计系统（白天/夜间双主题变量与动效）
│   ├── js/
│   │   ├── app.js             # 应用状态、DOM 节点复用渲染与交互逻辑
│   │   ├── physics.js         # 零依赖 60/120fps 确定性弹簧物理引擎
│   │   ├── storage.js         # 100% 纯本地存储封装与多视图防自回声同步
│   │   └── i18n.js            # 简体中文 / English 双语字典与时间格式化
│   ├── _locales/              # 浏览器原生多语言清单（zh_CN / en）
│   ├── icons/                 # 原创晶滴胶囊多尺寸矢量渲染图标（16~128px）
│   └── assets/                # 本地静态资源
├── store-assets/              # 商店展示截图与宣传图块
├── promo/                     # 1080p 60fps 宣传视频与社交配图
├── PRIVACY_POLICY.md          # 中英双语隐私权政策
├── DESIGN_SPEC.md             # 视觉与物理动效数值规范
└── LICENSE                    # GNU General Public License v3.0
```

---

## 🔒 隐私与权限承诺

详情请参阅 [PRIVACY_POLICY.md](PRIVACY_POLICY.md)。本扩展遵循最小权限原则，**未申请任何 `host_permissions` 或 `content_scripts`**：

| 权限 | 用途说明 | 是否联网 / 上传 |
| :--- | :--- | :---: |
| `storage` | 仅通过 `chrome.storage.local` 将待办与偏好保存在本机 | ❌ 绝不上传 |
| `sidePanel` | 按需开启浏览器原生侧边栏常驻模式 | ❌ 仅本地界面 |
| `alarms` | 在后台精确调度你设定的待办截止提醒时间 | ❌ 仅本地调度 |
| `notifications` | 到期时弹出系统原生桌面提醒通知 | ❌ 仅本地通知 |

---

## ❤️ 赞赏支持

沁简待办的所有功能 **100% 永久免费、开源且无任何广告**。如果这款小工具为你带来了片刻清净与效率，欢迎给项目点一颗 **Star ⭐**，或自愿请开发者喝杯咖啡：

<details>
<summary>点击展开微信赞赏码（纯自愿支持）</summary>
<br/>
<div align="center">
  <img src="extension/assets/tip-qr.jpg" alt="克里斯的赞赏码" width="240" />
</div>
</details>

---

## 📄 开源协议

本项目基于 **[GNU General Public License v3.0 (GPL-3.0)](LICENSE)** 开源协议发布。

你可以自由地使用、学习、修改与再分发本项目代码，前提是任何基于本项目的衍生作品或分发版本均须继续以 **GPL-3.0** 协议开源并保留原始版权声明。
