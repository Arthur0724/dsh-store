# Plugin Store

An App Store-inspired storefront for DSH plugins: **Today**, **Top**, **Library**, **Search**, background installs with a live progress dock, automatic registry fallback when a mirror is unreachable, and automatic npm fallback when a Git source cannot be prepared.

## Open the Store

- Click **Plugin Store** in the left sidebar (the bag-and-sparkle icon beside **Context Insights** and **Plugins**). The Store opens in the right-sidebar panel beside your conversation, so the chat stays visible. The panel is resizable and scrolls independently.
- The Store is also available under **Plugins → Store**, which remains the fallback entry when the right sidebar is unavailable or no Session is open.
- If a Host does not provide the right sidebar, or no conversation can host it, the sidebar row opens the full Store page instead. On a Host without the right-sidebar service, the same full page is used automatically.

## Install

The package and plugin name is **`plugin-store`**. The GitHub repository is still [`Arthur0724/dsh-store`](https://github.com/Arthur0724/dsh-store). Earlier releases used `@Arthur0724/dsh-store` (rejected by DSH's registry-name parser because of the uppercase scope) and then `dsh-store-arthur0724`; both are retired. To upgrade, remove the old dependency or Cordis row and install `plugin-store` from the spec below. Store settings, feedback, cached feed data, and unfinished install tasks keep their existing local-storage keys, so they carry over.

In DSH, open **Plugins → Add plugin** and use the GitHub spec:

```text
github:Arthur0724/dsh-store#v0.6.0
```

Or from the CLI:

```text
dsh plugin --profile desktop add "github:Arthur0724/dsh-store#v0.6.0"
```

Or install the release tarball directly when Git access is inconvenient:

```text
https://github.com/Arthur0724/dsh-store/releases/download/v0.6.0/plugin-store-0.6.0.tgz
```

Pin a tag or commit; the release tags are the stable coordinates. Following `main` is possible with `github:Arthur0724/dsh-store`, but unreleased pushes can change the code. Once the package is published to npm or the dsh.so listing is approved, the bare name `plugin-store` can be used in **Plugins → Add plugin** as well; until then use the GitHub spec or the release tarball.

If a GitHub install fails with `ERR_PNPM_GIT_RESOLVE_FAILED` or `cannot find`, first check `git ls-remote https://github.com/Arthur0724/dsh-store.git` from the machine running DSH. A dead global `url.*.insteadOf` GitHub mirror rewrite or a proxy that cannot reach GitHub will block pnpm's Git resolution even though the repository exists; remove the broken rewrite (or use a working proxy) and retry. The release tarball above bypasses Git entirely. If an npm install fails with `ERR_PNPM_META_FETCH_FAIL` / `ENOTFOUND` for a mirror, see **Registry selection and fallback** under Background installs.

### Install locations and drives

DSH may be installed on any drive. The Store is path-agnostic: it never reads or embeds the DSH program path or a drive letter. Installs go through the Host's plugin manager into the active DSH profile (`<DSH data home>/profiles/<profile>`), not into the DSH program directory. On Windows the default data home is `%USERPROFILE%\.dsh`, which can be on a different drive than the program; pnpm's store and cache locations are likewise controlled by pnpm/DSH configuration. Logs that show a `C:\...` profile or pnpm-store path reflect those configured locations, not an assumption about where DSH is installed; moving DSH to `D:` does not by itself move its profile or pnpm store.

## What's inside

### Today

The opt-in **For you** feed reads up to 10 recent session titles and user messages, removes code blocks and obvious secrets, and sends shortened excerpts to your configured model to build a work profile. A second model call ranks plugin candidates using that profile, installed plugin names, clicked plugin titles, and catalogue descriptions.

- A Today batch fills a bento-style board: one large hero recommendation, a side recommendation, and a row of further picks. **Show more picks** reveals the rest of the batch.
- Every recommendation explains **What it does** and **Why for you**.
- **Refresh suggestions** rebuilds the batch; **Turn off and clear** removes the locally stored clicks and cached recommendations.
- The generated feed, profile summary, and click metadata are stored locally; raw session text is not stored by the plugin.

### Top and Library

- **Top** shows the first 12 available entries from the selected index, in index order, with gold, silver, and bronze rank badges for the first three and a **Hide unavailable** filter. Category chips narrow the list.
- **Library** shows the full catalogue with category chips, a sort control, an index selector, and **Load more** pagination.
- **Search** has a dedicated search field plus the same category, sort, index, and unavailable filters.

### Hide unavailable

The **Hide unavailable** toggle is on by default and is remembered per browser. It hides entries that cannot be installed on the current DSH version (and entries without an installable version), matching the Store's install rules. Already-installed and built-in entries stay visible. The status line reports how many were hidden, and turning the toggle off brings them back. The same toggle appears on Today, Top, Library, and Search.

### Cards and previews

- Cards pull real preview images from the plugin's README. The Store reads the README from the source repository's jsDelivr mirror (GitHub) in the browser first, so card previews do not depend on the Host's raw-GitHub access or unauthenticated GitHub API quota. If that fails, it falls back to the Host README route, a browser GitHub API read, and finally the Host detail document.
- Preview selection ranks screenshots, demos, preview art, and interface images ahead of logos, badges, sponsor/partner tiles, avatars, contributor widgets, and social badges. Up to 12 preview images are collected; the strongest one is shown on the card with an **N previews** / **1 preview** badge, and the detail view renders the full README with all images.
- If no usable preview image is found, the **preview section is removed entirely**; there is no "Preview unavailable" placeholder. A card without a preview stays compact and text-led.
- Both card previews and the Today hero render the contained image (`object-fit: contain`) over a blurred, colour-matched copy of the same image, so the full picture is visible without hard cropping.
- Images are handled whether they are Markdown `![]()` images or raw HTML `<img>` / `<picture>` tags, which many READMEs use for screenshot galleries. Pure Markdown READMEs use the built-in DSH Markdown renderer; READMEs containing raw HTML images switch to the bundled safe renderer so those pictures are not dropped.
- A category's colour is meaningful across the Store: it drives card washes, preview backdrops, the category chip, the category badge, the title treatment, and the detail shader. The mapping includes themes, models, memory/context, files, office, developer tools, web, media, fun, workbench, security, finance, and messaging categories.
- Plugin identity: if a title carries an `@author/` or repository-owner prefix (for example `@MeteorNOX/DeepSeek-Balance-Whale-Widget`), the prefix is stripped from the main title and the readable name is shown as the heading. The package name sits underneath in small mono type. Author rows are omitted, because the plugin itself is the focus.
- Status colours are semantic: **Install** is the primary action, installed/built-in entries use **Open** (green for installed, neutral for built-in), updates use **Update available** (amber), and incompatible entries use **Not compatible** (red).

### Full detail

Clicking any card opens the full detail view inside the Store, in the same panel or tab.

- The header shows the icon, title, package name, version, stars, downloads, category, and the install/open action.
- Long descriptions are fetched from the plugin's source code link (for example its GitHub repository) when one is available. In the browser the Store first reads the README from the jsDelivr GitHub mirror (main, then master, then the pinned commit), then tries the Host README route, then a browser GitHub API read, and finally the Host's plugin detail document. A **README from GitHub** label identifies the source.
- The README is rendered with images, tables, lists, blockquotes, code blocks, and links. Raw HTML images are preserved by the bundled renderer; pure Markdown uses the built-in DSH renderer when available. The bundled renderer never injects raw HTML.
- Relative README images resolve against the source repository or its jsDelivr mirror, and images hosted in the README load directly in the browser. Absolute links open normally; the Host README fallback also rewrites relative links to source pages.
- Source code and homepage links are available at the top of the detail, so you can always go deeper into the repository yourself.
- Installing from any Store surface opens a short confirmation and then runs in the background; the sticky **Downloads** dock shows stages, package counts, elapsed time, and the latest log line. See **Background installs and progress** below.

### Background installs and progress

- Confirming an install closes the Store dialog and starts the install as a background task. The **Downloads** dock stays at the top of the Store while you keep browsing cards, open a full detail view, switch tabs, or scroll. The install continues if you close and reopen the Store panel.
- Tasks run one at a time. Starting another install while one is running adds it to the queue; queued tasks start automatically when the current one finishes. Cards and detail actions for busy plugins show **Installing…** and are disabled.
- Each task row shows the plugin, its current stage (**Connecting**, **Downloading packages**, **Preparing package**, **Installing**, **Applying changes**, **Cancelling**), a progress bar, package counts when pnpm reports them, elapsed time, and the latest log line. When pnpm reports a total and an added count, the bar and percentage are determinate. During connecting, Git preparation/build steps, and retries, the bar is an animated indeterminate bar with a stage label instead of a made-up percentage.
- pnpm does not expose byte-level download totals, so this is a package- and phase-based progress indicator, not a byte meter. Git-hosted plugins with install/prepare scripts can spend most of their install time in **Preparing package…**; the elapsed timer and streamed log line show that work is still happening.
- Build-script approval stays in the task row: blocked scripts are listed, and **Allow scripts and retry** re-runs the install with those scripts allowed. Failures show the Host's diagnostic plus **Try again** and **Dismiss**; **Cancel install** asks the Host to stop a running task, while queued tasks are removed immediately. Successful tasks show **Installed** or a restart hint.
- **Automatic npm fallback for unusable Git sources.** If a Git-sourced plugin fails because its prepare/build step refuses a source install — for example, a repository whose built `dist/` exists only in the npm tarball — the Store retries once with the published npm package (`name@version`) and labels the task accordingly. Pending build-script approval is still offered first; if the fallback also fails, the error is shown without looping. This covers entries such as `billion-context`, where an index can pin a Git commit while the usable files are published through npm.
- **Pre-install check for Git entries.** Before invoking the Host installer, the Store checks the pinned Git commit for a root `package.json` with a `dsh.bundle` manifest, trying raw GitHub, jsDelivr, and then the GitHub contents API. Entries that are not DSH plugins — for example a terminal coding agent miscategorized in an index — are rejected with **Not a DSH plugin** and a broken-index explanation without running pnpm. If none of the metadata sources can be reached, the check is skipped and the Host installer decides.
- **Registry selection and fallback.** The install confirmation includes a **Registry** selector with three choices: **Auto (recommended)**, **Official npm registry (`registry.npmjs.org`)**, and **Mainland China mirror (`registry.npmmirror.com`)**. Auto first uses the registry DSH resolves for this profile, then — only when the failure is attributable to registry access (metadata fetch errors, timeouts, DNS/`ENOTFOUND`, mirror 5xx, or an explicit 404 on the package) — retries the other public registry. A registry pinned by the entry (for example `registry.npmmirror.com`) is respected and, when public, also gets the other public registry as a fallback. Private or custom registries pinned by an entry are **never** replayed against public registries; in that case Auto stays on the pinned registry. Choosing Official or Mirror explicitly overrides the entry's registry and tries the chosen registry first, then the other one. The choice is remembered in the browser (`dsh-store:v1:install-registry`). While a second attempt runs, the row says which registry is being retried and why; on failure it lists the registries tried; on success via fallback it names the registry that worked. DSH's own **Plugins → Add plugin** dialog keeps its independent registry dropdown.
- Unfinished tasks are saved in local storage (`dsh-store:v1:install-tasks`). Reopening the Store reattaches them; after a browser reload the Store rejoins an in-flight Host request with `waitForInstall`. Only unfinished tasks are persisted. If the Host no longer knows the request (for example, DSH restarted), the row reports **Install status unknown** rather than pretending it failed or succeeded.
- The Store uses this background installer on all of its own surfaces — the sidebar panel, the full Store page, and **Plugins → Store** — whenever the Host exposes the plugin-manager remote. The Plugins page's own plugin manager dialogs (outside this Store tab) keep DSH's native install flow. Older Hosts without the remote fall back to the native install callback where available; without streamed Host events, the task still settles through the Remote reply but shows only its final state.

## Backward compatibility

The new sidebar and detail features are layered over the existing Store instead of replacing it:

- **Plugins → Store** is still registered. On Hosts with the plugin-manager remote it uses the Store's background installer too; older Hosts fall back to the Plugins page's native install callback.
- The sidebar row opens the right-sidebar panel when the Host provides `sidebarRightTabs`. If that service is missing, or no conversation can host the panel, the row falls back to the full Store page. This keeps older Hosts working.
- The right-sidebar tab is optional: if its service is unavailable it is simply not registered; the rest of the Store still works.
- The detail page uses the built-in Markdown document component for pure Markdown READMEs and falls back to the bundled renderer for raw HTML images or when the built-in component is unavailable.
- README source reading is layered: the browser's jsDelivr/GitHub read is additive; the Host route (`POST /api/dsh-store/readme`) and the Host's detail document remain as fallbacks when a browser read fails or the README is not at the repository root. No Store entry point or the native plugin-manager installer (outside the Store) depends on the new source reads.
- Existing local storage keys for clicks, consent, feed cache, **Hide unavailable**, and unfinished background tasks (`dsh-store:v1:install-tasks`) are unchanged. The install registry selector uses its own key (`dsh-store:v1:install-registry`).
- The existing For you Host endpoint and request/response fields are unchanged. The custom install dialog accepts both the current Remote-wrapped `ChangeResult` and the older direct `ChangeResult` shape.
- The background installer accepts both Remote-wrapped and legacy direct `ChangeResult` replies and reads `pendingBuilds` from both a failed result and a Remote error. Older Hosts without a remote install manager keep the native install fallback.
- Git-source failures that clearly indicate an unprepared source install trigger a single npm fallback; other errors remain terminal until retried, and npm-sourced installs never take the fallback path.
- Registry fallback is limited to registry-attributable failures and to public registries. A package/source error (for example a prepare-script refusal), an authentication error, or a custom private registry pinned by an entry is not retried against a public registry. Explicit Official/Mirror choices and the DSH default remain available for the user to override the entry's registry.
- Git entries are checked for a `dsh.bundle` manifest before the Host installer runs. The check fails open when metadata cannot be fetched, so an offline CDN cannot block a valid plugin; pnpm/Host errors still surface if a valid-looking package fails later.
- The Store still requires DSH 0.3.0-rc.x. It degrades where optional services are absent rather than failing to load.

## Limits

- Requires the official **Custom plugin indexes** bundle and at least one configured index source. The Store browses the selected index; switch the index in the filter row when several indexes are configured.
- Today's For you feed needs a model configured in DSH. Without one it falls back to a popularity-ordered list with the original descriptions.
- Preview images and README content depend on each plugin's README. Some plugins do not include any images, and a README whose only images are logos/badges/sponsor tiles will not produce a card preview.
- Source README reading currently supports GitHub repository/homepage links. Direct browser reads try `README.md` / `readme.md` at the repository root on the `main` or `master` branch (then the pinned commit); READMEs elsewhere use the Host route's GitHub API read, and non-GitHub hosts fall back to the Host's detail document. The Host route caches successful reads for 30 minutes (up to 120 READMEs); the browser caches them for the session. Browser jsDelivr reads avoid GitHub API quota; the GitHub API fallbacks are rate-limited.
- Preview images load from the source repository or its jsDelivr mirror in the browser. If the source/CDN is unreachable, the card falls back to any Host detail images or shows no preview.
- **Hide unavailable** reflects the Store's install rules. An entry whose index metadata declares no compatible version is treated as unavailable; already-installed and built-in entries remain visible.
- Install progress is stage- and package-based, not byte-based. Git preparation/builds and other long silent steps show an indeterminate bar, elapsed time, and the latest log line; remaining-time estimates are not shown.
- Automatic npm fallback is deliberately narrow: it triggers once for a Git-source failure that reports an unprepared source install (`dist-ready`, `ERR_PNPM_PREPARE_PACKAGE`, or a prepare refusal that points at the published package). Other Git failures show their error; install the npm package manually from **Plugins → Add plugin** if the repository is not installable from source.
- Registry fallback cannot repair a package that is genuinely absent from both registries or a broken index entry. It covers unreachable/slow mirrors and registry-level metadata errors; when both public registries fail, the task shows the original diagnostic and the registries tried. A private or custom registry pinned by an entry is never sent to public registries automatically.
- Some index entries are not DSH plugins at all. For example, the main dsh.so index has listed **DeepSeek-Reasonix**, a terminal coding agent whose pinned commit has no root `package.json`; installing it through DSH cannot work on any drive. The Store's preflight labels such entries **Not a DSH plugin** instead of letting pnpm fail. That is an index-entry problem, not a profile-location problem; the profile and pnpm store still live wherever DSH/pnpm are configured (often on `C:` while the program is on `D:`).
- Background installs run in the DSH Host while the DSH app is open. Closing DSH stops them. Unfinished tasks survive a browser reload only when the Host still remembers the request; after a Host restart the task reports an unknown status.
- Live stage/log streaming relies on the Host's `plugin-manager` events. Older Hosts without that event stream still complete installs through the Remote reply, but without live progress detail.
- The shader backdrop respects `prefers-reduced-motion`; without WebGL the glass panels and gradient fallbacks remain.
- The feed is local to this profile and browser; it does not share data with other users.

## Releasing

Update `version` and `CHANGELOG.md`, commit, then create and push a tag such as `v0.6.0`. The `Release` workflow runs the checks, creates the package tarball, and opens a GitHub Release for that tag. The `Check` workflow runs syntax and packaging checks on pushes and pull requests.
