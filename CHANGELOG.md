# Changelog

## 0.3.0 — 2026-12-15

- Replaced **Games** and **Apps** with **Top** and **Library**, kept **Today** and **Search**, and added a multi-card Today board: a large hero recommendation, a side recommendation, further picks, and **Show more picks**.
- Restored an obvious **Plugin Store** row in the left sidebar. Selecting it opens the Store in the right-sidebar panel beside the conversation; older Hosts and Hosts without a live Session fall back to the full Store page. The **Plugins → Store** tab remains.
- Added README screenshot previews to cards and a full README detail view. Opening a card follows the plugin's source-code link (for example its GitHub repository) and renders the repository README with images, tables, links, and code. If the source site cannot be read, the Host's detail document is used.
- Added a Host README route (`POST /api/dsh-store/readme`) that reads GitHub READMEs, resolves relative images and links, and maps relative images to the jsDelivr CDN for display.
- Use the built-in DSH Markdown document renderer when available, with a bundled safe Markdown renderer as fallback.
- Removed the "Preview unavailable" placeholder. Cards without a preview drop the preview section entirely; the Today hero uses a blurred category-coloured backdrop behind a contained screenshot.
- Added a persisted **Hide unavailable** toggle, on by default, to Today, Top, Library, and Search, with a hidden-count status line. Installed and built-in entries remain visible.
- Made colour semantic: category tones drive card washes, previews, category chips, badges, and shaders; install/update/incompatible states use status colours; Top ranks use gold, silver, and bronze.
- Title parsing now strips `@author/` and repository-owner prefixes from the main title, keeps the package name underneath, and removes author rows so the plugin spotlight stays on the plugin itself.
- Fixed narrow-window and side-panel layout: wrapping tab and category rows, container-query breakpoints, safer grid minimums, and an independent scroll container for the side panel and full-page fallback.
- Fixed the custom install dialog to use the Host's `installBundle` options, handle Remote-wrapped and legacy `ChangeResult` failures, approval of pending build scripts, cancellation, and restart notices.
- Backward-compatible structure: the Plugins tab, existing storage keys, For you endpoint, and full-page Store remain; the right-sidebar and built-in Markdown features are optional and fall back cleanly.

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
