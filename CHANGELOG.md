# Changelog

## 0.6.0 — 2026-12-24

- **Renamed the package, plugin row, and Web client module to `plugin-store`.** The GitHub repository and install tags remain `Arthur0724/dsh-store`. The new name is a clean marketplace identity (similar to `dsh-market`) and no longer contains the repository-specific `dsh-store-arthur0724` suffix. Install specs, tarball names, the Cordis row, and the client module id all use `plugin-store`; the old `@Arthur0724/dsh-store` and `dsh-store-arthur0724` names are retired and documented as such. API routes (`/api/dsh-store/*`), CSS class names, and local-storage keys (`dsh-store:v1:*`) are intentionally preserved so existing Store settings, cached feed data, and unfinished install tasks carry over.
- **Registry selector and automatic fallback for unreachable npm mirrors.** The install confirmation now offers **Auto (recommended)**, **Official npm registry**, and **Mainland China mirror**. Auto first uses the DSH-resolved registry, then retries the other public registry when the failure is registry-attributable (`ERR_PNPM_META_FETCH_FAIL`, timeouts, DNS/`ENOTFOUND`, mirror 5xx). Entries that pin a public registry also get the other public registry as a fallback; private/custom pinned registries are never replayed against public registries. Explicit Official/Mirror choices override the entry's registry. While retrying, the task row names the registry and reason; on failure it lists the registries tried; on success via fallback it names the registry that worked. This addresses installs failing while a mirror such as `registry.npmmirror.com` is temporarily unreachable even though the package exists on `registry.npmjs.org`.
- **Discovery and submission.** The `plugin-store` entry is prepared for the dsh.so marketplace and the dsh-market/awesome-dsh-plugin catalogue; the GitHub repo and all existing install routes remain unchanged.
- Verified with registry fallback scenarios in the install-task suite (mirror down → official retry, explicit official/mirror, private pinned registry never retried publicly, registry RPC unwrap/failure/timeout, preserving elapsed time), plus the existing background-install and UI scenarios.

## 0.5.1 — 2026-12-15

- **Pre-install validation for Git entries.** Before starting pnpm, the Store checks the pinned commit for a root `package.json` with a `dsh.bundle` manifest via raw GitHub, jsDelivr, and the GitHub contents API. Repositories that are not DSH plugins are rejected cleanly as **Not a DSH plugin** instead of surfacing pnpm's raw dependency-alias error. When metadata cannot be reached, the check fails open and the Host installer decides.
- This catches index entries such as **DeepSeek-Reasonix**, a terminal coding agent whose pinned commit (`cd20bb50…`) has no root `package.json` (404 on raw GitHub and jsDelivr). It cannot be installed as a DSH plugin on any drive; the error's `C:\...` path was the DSH profile, not the cause.
- Non-plugin failures offer only **Dismiss** (not a pointless retry), and the task row explains that the index entry itself is broken rather than blaming the drive or Store.
- Verified with manager scenarios for missing `package.json`, missing `dsh.bundle`, valid manifests, GitHub contents API fallback, and network fail-open, plus a browser scenario rejecting a DeepSeek-Reasonix-style entry before `installBundle` is called.

## 0.5.0 — 2026-12-15

- **Renamed the package and plugin to `dsh-store-arthur0724`.** DSH's install parser requires lowercase, URL-safe registry names; the previous `@Arthur0724/dsh-store` name was rejected as “not a package name the registry accepts”. `package.json`, the Cordis row name, and the Web client module id now use the valid unscoped name. The GitHub repository and install tags are unchanged.
- **Install documentation now matches the supported routes.** README lists the GitHub spec (`github:Arthur0724/dsh-store#v0.5.0`), the release tarball URL, and the bare plugin name once npm publication or a dsh.so listing is available. It also documents that the old uppercase name is retired and must not be entered in **Plugins → Add plugin**.
- Added Git-install troubleshooting for `ERR_PNPM_GIT_RESOLVE_FAILED`: a broken global `url.*.insteadOf` GitHub mirror rewrite can make pnpm unable to resolve an otherwise valid repository; direct GitHub access through the configured proxy or the release tarball avoids it.
- Reinstalling under the new name is required; the old profile dependency `@Arthur0724/dsh-store` should be removed. No runtime feature behaviour changed from 0.4.1.

## 0.4.1 — 2026-12-15

- **Automatic npm fallback for Git sources that cannot be prepared.** When a Git-sourced plugin's prepare step refuses a source install — for example, `billion-context`'s `dist-ready` check because the repository has no built `dist/` — the Store retries once with the published npm package at the same version (`name@version`). The Downloads row explains the switch, done/failed states distinguish the fallback result, and a failed fallback does not loop. Pending build-script approval is still offered first for Git sources.
- **Explicitly drive- and path-independent.** The Store never embeds or assumes the DSH program path, profile path, or a drive letter; installs target the active DSH profile through the Host's plugin manager. README now documents that DSH installed on `D:` or another drive can legitimately use a `C:\Users\...\.dsh` profile and pnpm store, and logs showing those paths are expected.
- Fixed npm-source and generic-error installs so they never take the Git fallback path; only source-prepare refusal signals trigger it.
- Verified with manager scenarios for automatic fallback, pending approval before fallback, no-loop fallback failure, and npm-source/non-prepare non-fallback, plus a browser UI fallback scenario and the existing regression suite.

## 0.4.0 — 2026-12-15

- **Background installs.** Confirming an install now closes the dialog and runs in the background on every Store surface (sidebar panel, full Store page, and **Plugins → Store**). You can keep browsing cards, open plugin details, switch tabs, and scroll while pnpm runs.
- **Sticky Downloads dock with live progress.** Each task shows the plugin, its stage, a progress bar, package counts when pnpm reports them, elapsed time, and the latest log line. Host install phases and streamed pnpm output drive the bar: `added/total` package counts give a determinate percentage, while connecting, Git preparation/builds, retries, and applying use labelled indeterminate stages. `Preparing package…` is expected for Git plugins with install scripts because pnpm exposes no byte totals; the elapsed timer and log line show activity.
- **Install queue.** Starting another install while one is running queues it; it starts automatically when the current task settles. Busy cards and detail actions show **Installing…** and are disabled.
- **Approval, failure, retry, and cancellation in the dock.** Blocked install scripts are listed with **Allow scripts and retry**; failures show the Host diagnostic with **Try again** and **Dismiss**; running tasks can be cancelled and queued tasks removed. Completion and restart-required results are reported per task.
- **Resilient background state.** Unfinished tasks persist in `dsh-store:v1:install-tasks` and reattach with `waitForInstall` after a Store close/reopen or browser reload; requests the Host no longer remembers (for example after a DSH restart) are reported as **Install status unknown** instead of vanishing.
- **Compatibility.** The installer prefers the background manager whenever `remote.pluginManager` exists, still accepts Remote-wrapped and legacy direct `ChangeResult` replies and `pendingBuilds` from failed results or Remote errors, and keeps the native install callback as a fallback for older Hosts. The Plugins page's official plugin-manager dialogs (outside the Store tab) are unchanged.
- Verified with task-state tests (progress phases, split log chunks, queueing, approval, cancel, retry, restore, missing manager/events) and a browser UI harness (confirm, background browsing, queue, sticky dock at multiple widths, approval, cancel, error/retry, and reload recovery).

## 0.3.1 — 2026-12-15

- **Previews are now real README images everywhere.** Cards and the Today hero read the source repository README directly in the browser from the jsDelivr GitHub mirror (`main`, `master`, then the pinned commit), so previews no longer depend on the Host's raw-GitHub access or the unauthenticated GitHub API quota. The Host README route, a browser GitHub API read, and the Host detail document remain as fallbacks.
- **Better preview selection.** Preview extraction now ranks screenshots, demos, preview art, and interface images ahead of logos, badges, sponsor/partner tiles, avatars, contributor widgets, and social badges. Cards show the strongest image plus the preview count; the full README with all images opens in the detail view. Preview sections still disappear entirely when no usable image exists.
- **HTML images render.** READMEs that place their screenshots in raw HTML `<img>` / `<picture>` tags now use the bundled renderer instead of the built-in Markdown component that omits raw HTML. Pure Markdown READMEs keep the built-in renderer.
- **No hard crop on card images.** Card previews and the Today hero use a contained image over a blurred copy of the same image, so the whole screenshot is visible.
- **Source metadata carried through.** `primaryVersion.source` (repository URL and commit) now survives indexing into Store cards and Today picks, enabling the commit fallback and consistent README values across cards and detail.
- Host README cache raised to 30 minutes / 120 entries; browser reads are cached for the session.
- README updated with the image pipeline, fallbacks, and limits.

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
