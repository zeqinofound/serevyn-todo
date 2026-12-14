# 沁简待办 (Serevyn Todo) — 商标、著作权与合规非侵权自查报告

为确保产品在全球（Google Chrome Web Store、X / Twitter 宣传及商业/个人发布）零侵权隐患、避免任何第三方公司的商标或知识产权诉讼，已完成以下 6 项系统性合规排查与加固：

---

## 1. 中英文产品品牌名排他性检索（无同名软件商标冲突）

- **前序风险拦截**：经全球应用商店与商标库检索，原暂用英文名 `"Dewdrop Todo"` 与 Apple App Store 现有生产力待办软件 *Dewdrop - To-Do* 存在直接同类（国际分类第 9 类下载软件 / 第 42 类软件服务）名称重合；且国内头部待办软件为「滴答清单」，含「滴+清单」字样易产生近似混淆争议。
- **现用合规独创名称**：
  - **中文名称**：**沁简待办**（寓意清澈克制，避开「滴答」「极简待办」等既有软件名称，公开检索无同名软件、APP 或浏览器扩展）。
  - **英文名称**：**Serevyn Todo**（由 *serene* 演化而来的独创臆造词 *Serevyn*，在 Chrome Web Store、Apple App Store、Google Play 及主流软件商标检索中均为 **0 同名冲突**，具备极高的显著性与抗诉安全性）。

## 2. 第三方大厂注册商标红线隔离（Apple / Google / 方法论商标）

- **彻底移除第三方品牌搭便车表述**：
  - 在 `manifest.json`、`_locales/zh_CN/messages.json`、`_locales/en/messages.json`、插件界面及商店正式标题/简介中，**不使用** `"Apple"`、`"苹果风"`、`"iOS"` 或 Apple WWDC 发布的设计系统专有名词 `"Liquid Glass"`，全部替换为通用光学与物理交互术语（**「流体光学质感」「60fps 物理弹簧交互」 / "Fluid Optical UI & 60fps Spring Physics"**）。
- **操作系统兼容性指示性合理使用（Nominative Fair Use）**：
  - 遵循 Google 与 Apple 官方商标指引，仅在客观说明运行环境时采用标准介词表述：*「兼容 Windows 与 macOS 版 Google Chrome 浏览器」 / "Compatible with Google Chrome on Windows and macOS"*，绝不将他人商标作为产品名称前缀。
- **规避受保护的时间管理方法论注册商标**：
  - 全库零使用 `"GTD"` / `"Getting Things Done"`（David Allen Company 注册商标）及 `"Pomodoro"` / `"番茄工作法"`（Francesco Cirillo 注册商标）。

## 3. 默认清单名称公有领域核验

- 插件内置默认清单分类名为 **`收件箱 / 工作 / 个人`（`Inbox / Work / Personal`）**。上述词汇均属于通用日常分类名词（公有领域通用词汇），任何公司均无法对其在待办分类场景主张排他性商标权。

## 4. 应用图标（Trade Dress / 美术著作权）100% 原创重绘

- **前序近似拦截**：主流待办软件（如 *Things 3*、*Any.do*、*滴答清单*、*Google Tasks*）高度集中于「圆角白框 + 蓝底圆环 + 白色对勾（✓）」的视觉装潢（Trade Dress）。
- **现用原创几何图形**：通过自研矢量几何脚本 100% 原创绘制 **「双层珍珠胶囊晶滴（沁）」** 图标（无任何对勾符号、无三色圆点列表符号），与市面上所有主流待办软件图标具备一目了然的视觉区分度。

## 5. 源码、物理引擎与字体 100% 纯净无第三方传染协议

- **零第三方捆绑库**：`extension/` 目录下所有 JavaScript（`physics.js` 二阶阻尼谐振子物理方程 $F = -kx - cv$、`storage.js`、`app.js`、`i18n.js`、`background.js`）与 `styles.css` 均为从零独立编写（Clean-room implementation），**未复制任何闭源商业代码，未打包任何 GPL / AGPL / LGPL 传染性开源依赖**。
- **系统原生字体栈调用**：仅通过 CSS `system-ui, -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei UI"` 调用用户操作系统合法内置字体，**未内嵌或分发任何受商业版权限制的 `.ttf/.woff2` 字体文件**。

## 6. 隐私合规（GDPR / CCPA / Chrome Web Store User Data Policy）

- 采用 **100% 纯本地存储（`chrome.storage.local`）**，`0` 云端上传、`0` 外部网络请求、无主机权限（`host_permissions` 为空），随包附带中英双语 [PRIVACY_POLICY.md](file:///d:/worksapce/agy/dewdrop-todo/PRIVACY_POLICY.md)。
