# Changelog

## 0.2.0 — 2026-12-15

- Restructured the Store around App Store-style navigation: **Today**, **Games**, **Apps**, and **Search**.
- Added category-chip sub-navigation for Games, Apps, and Search, plus a dedicated Search field.
- Today cards now load a README screenshot preview and sit on a translucent glass surface with a WebGL shader backdrop.
- Featured and detail headers use the same glass/shader treatment; library cards use per-plugin accent washes.
- Fixed the GitHub Release workflow packaging step and moved distribution to GitHub (`@Arthur0724/dsh-store`).

## 0.1.0 — 2026-12-15

Initial release.

- Adds a **Store** tab to the Plugins page.
- **All plugins** searches and filters the complete configured plugin index.
- **All plugins** opens with a featured plugin card, using the index's top compatible entry.
- **For you** builds an opt-in feed from recent DSH sessions, installed plugins and click feedback, using the configured model.
- Cards show the full package name when it differs from the display title, and GitHub stars / npm downloads when the index declares them.
- Plugin detail pages use an App Store-style header, stats, and a screenshots strip sourced from the plugin's README when available.
- Click feedback is stored locally; **Turn off and clear** removes it and the cached feed.
- Distributed from GitHub: install with `github:Arthur0724/dsh-store#v0.1.0`.
