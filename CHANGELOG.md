# Changelog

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
