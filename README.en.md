<div align="center">

<img src="extension/icons/icon128.png" alt="Serevyn Todo" width="96" height="96" />

<h1>Serevyn Todo · 沁简待办</h1>

<p><strong>A restrained, fluid optical to-do extension for Chromium browsers</strong><br/>Zero Dependencies · 60/120fps Deterministic Spring Physics · 100% Local-Only Privacy</p>

<p>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-GPLv3-3291FF?style=flat-square" alt="GPL-3.0 License" /></a>
  <img src="https://img.shields.io/badge/Manifest-V3-1D1D1F?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Local--Only-34C759?style=flat-square" alt="100% Local-Only" />
  <img src="https://img.shields.io/badge/Dependencies-Zero-AF52DE?style=flat-square" alt="Zero Dependencies" />
  <a href="https://chromewebstore.google.com/detail/kaiielakbkbcmbgbjiajgbbpoifckhgl"><img src="https://img.shields.io/badge/Chrome%20Web%20Store-Serevyn%20Todo-FF9500?style=flat-square&logo=googlechrome&logoColor=white" alt="Chrome Web Store" /></a>
</p>

<p>
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p>
  <a href="#-key-features">Features</a> •
  <a href="#-visual-preview">Preview</a> •
  <a href="#-browser-compatibility">Browsers</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-physics--architecture">Architecture</a> •
  <a href="#-privacy--permissions">Privacy</a> •
  <a href="#-license">GPL-3.0</a>
</p>

<br/>

<img src="promo/x-post-hero-1920x1080.png" alt="Serevyn Todo Light & Dark Showcase" width="100%" />

</div>

---

## ✨ Key Features

- **100% Local-Only Privacy**: Every task, list group, reminder, and UI preference stays strictly inside your local browser (`chrome.storage.local`). **Zero cloud uploads, zero external servers, zero analytics, and zero webpage permissions**, with one-click local JSON export/import backup.
- **Deterministic 60/120fps Spring Physics**: Zero animation libraries—powered by a custom semi-implicit Euler spring engine (`js/physics.js`) running on a GPU compositor-only `transform` fast path that sleeps at `0% CPU` when idle:
  - **Segmented Filter Capsule** (`All / Active / Done`): Instant click gliding + horizontal pointer drag-scrubbing with a `7px` jitter deadzone.
  - **Horizontal Multi-List Strip**: Maps vertical mouse-wheel scrolling smoothly to horizontal gliding with optical edge fades.
  - **Sculpted Status & Clear Pills**: Dual-Fresnel frosted-glass footer pills with directional odometer counter rolls on task add, completion, and list switches.
  - **Flicker-Free Light & Dark Modes**: In-shell GPU radial optical bloom + synchronized 260ms multi-surface cross-dissolve (`Light / Dark / System`).
- **Three Flexible Surfaces**:
  - **Toolbar Popup**: Full-frame `380×476` layout engineered to fit cleanly without outer scrollbars even on DPI-scaled displays.
  - **Persistent Side Panel**: Dock tasks alongside open tabs via Preferences.
  - **Floating Companion Window**: Standalone window mode tailored for multi-space Chromium browsers like Ego Lite.
- **Native Due-Time Reminders**: One-tap presets (`In 1 hour` / `Today` / `Tomorrow 09:00`) or custom timestamps backed by `chrome.alarms`, native desktop notifications, and overdue toolbar badges.

---

## 🎨 Visual Preview

<div align="center">
  <img src="promo/x-motion-bento-1920x1080.png" alt="60fps Fluid Optical Micro-Interactions" width="100%" />
  <p><sub>60fps micro-interactions: Segmented capsule glide · Check halo & sweep strikethrough · Light/Dark morph · Pinch-out search clear · Wheel list strip · Liquid press</sub></p>
  <br/>
  <img src="store-assets/screenshot-2-modes-1280x800.png" alt="Preferences and Persistent Side Panel" width="100%" />
  <p><sub>Single-screen Preferences (Side Panel button, Floating Window, sliding Appearance/Language capsules, Local Backup) & Persistent Side Panel</sub></p>
</div>

---

## 🌐 Browser Compatibility

Crafted for **Windows** and **macOS** across Chromium browsers (`minimum_chrome_version: 114`):

| Browser | Popup | Side Panel | Floating Window | Notes |
| :--- | :---: | :---: | :---: | :--- |
| **Google Chrome** | ✅ | ✅ | ✅ | Full native Side Panel & desktop notification support |
| **Microsoft Edge** | ✅ | ✅ | ✅ | Narrow `300px+` Edge Sidebar responsive layout & clean input styling |
| **Ego Lite** | ✅ | ↪️ Auto-fallback | ✅ | Full WAI-ARIA `role="checkbox"` semantics + multi-space Companion Dock |
| **Brave / Arc / Vivaldi** | ✅ | ✅ / ↪️ | ✅ | Works out of the box with automatic surface detection |

---

## 📦 Installation

### Option 1: Chrome Web Store (Recommended)

Install directly from the [Chrome Web Store — Serevyn Todo](https://chromewebstore.google.com/detail/kaiielakbkbcmbgbjiajgbbpoifckhgl).

### Option 2: Load Unpacked from Source (15 Seconds, Zero Build)

Built with zero build tools and zero npm dependencies—clone and load directly:

```bash
git clone https://github.com/zeqinofound/serevyn-todo.git
```

1. Open `chrome://extensions/` (Chrome / Ego Lite) or `edge://extensions/` (Microsoft Edge).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the [`extension/`](extension) folder.

---

## ⚙️ Physics & Architecture

### Spring Parameters ([`extension/js/physics.js`](extension/js/physics.js))

| Control | Model | Natural Freq `ω` | Damping `ζ` | Optimization |
| :--- | :--- | :---: | :---: | :--- |
| **Segmented Capsules** | Pixel-space 2nd-order spring | `20` | `0.76` | GPU-only `translate3d + scale3d`, `7px` drag deadzone |
| **Multi-List Strip** | Position/width springs + wheel damping | `20` / `25` | `0.74` / `0.88` | Vertical wheel → smooth horizontal scroll |
| **Liquid Buttons** | Press spring + anisotropic X/Y wobble | `16` / `17` / `12` | `0.60` / `0.42` / `0.34` | Single RAF scheduler, `0%` idle CPU |
| **Check / Footer Counters** | Underdamped bloom + odometer slot | `22` / `24` | `0.44` / `0.48` | Keyed `cardDomCache` DOM reconciliation |
| **Drag Reordering** | Lift spring + sibling shift | `21` | `0.78` | `contain: layout paint` stream isolation |

---

## 🔒 Privacy & Permissions

Read the full [PRIVACY_POLICY.md](PRIVACY_POLICY.md). Serevyn Todo requests **zero `host_permissions`** and injects **zero `content_scripts`**:

| Permission | Purpose | Network / Upload |
| :--- | :--- | :---: |
| `storage` | Saves tasks and preferences locally via `chrome.storage.local` | ❌ None |
| `sidePanel` | Enables optional Persistent Side Panel mode in Preferences | ❌ Local UI only |
| `alarms` | Schedules user-configured task due-time reminders locally | ❌ Local only |
| `notifications` | Displays native desktop notifications when tasks come due | ❌ Local only |

---

## 📄 License

Licensed under the **[GNU General Public License v3.0 (GPL-3.0)](LICENSE)**.

You are free to use, study, modify, and redistribute this software under the terms of the GPL-3.0 license, provided that derivative works are also distributed under GPL-3.0 with original copyright notices preserved.
