# DSH Store

An App Store-inspired storefront for DSH plugins: **Today**, **Top**, **Library**, and **Search**.

## Open the Store

- Click **Plugin Store** in the left sidebar (the bag-and-sparkle icon beside **Context Insights** and **Plugins**). The Store opens in the right-sidebar panel beside your conversation, so the chat stays visible. The panel is resizable and scrolls independently.
- The Store is also available under **Plugins → Store**, which remains the fallback entry when the right sidebar is unavailable or no Session is open.
- If a Host does not provide the right sidebar, or no conversation can host it, the sidebar row opens the full Store page instead. On a Host without the right-sidebar service, the same full page is used automatically.

## Install

In DSH, open **Plugins → Add plugin** and use the spec:

```text
github:Arthur0724/dsh-store#v0.3.1
```

Or from the CLI:

```text
dsh plugin --profile desktop add "github:Arthur0724/dsh-store#v0.3.1"
```

Pin a tag or commit; the release tags are the stable coordinates. Following `main` is possible with `github:Arthur0724/dsh-store`, but unreleased pushes can change the code.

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
- Installing from the sidebar panel or the full detail opens a Store install dialog: confirm, watch pnpm run, cancel an install, approve pending build scripts and retry, and see whether a restart is required. The Plugins tab keeps using DSH's native install flow.

## Backward compatibility

The new sidebar and detail features are layered over the existing Store instead of replacing it:

- **Plugins → Store** is still registered and still uses the Plugins page's native install and open callbacks.
- The sidebar row opens the right-sidebar panel when the Host provides `sidebarRightTabs`. If that service is missing, or no conversation can host the panel, the row falls back to the full Store page. This keeps older Hosts working.
- The right-sidebar tab is optional: if its service is unavailable it is simply not registered; the rest of the Store still works.
- The detail page uses the built-in Markdown document component for pure Markdown READMEs and falls back to the bundled renderer for raw HTML images or when the built-in component is unavailable.
- README source reading is layered: the browser's jsDelivr/GitHub read is additive; the Host route (`POST /api/dsh-store/readme`) and the Host's detail document remain as fallbacks when a browser read fails or the README is not at the repository root. No Store entry point or the native Plugins-tab install flow depends on the new source reads.
- Existing local storage keys for clicks, consent, and the feed cache are unchanged. The new **Hide unavailable** preference uses its own key and defaults to on.
- The existing For you Host endpoint and request/response fields are unchanged. The custom install dialog accepts both the current Remote-wrapped `ChangeResult` and the older direct `ChangeResult` shape.
- The Store still requires DSH 0.3.0-rc.x. It degrades where optional services are absent rather than failing to load.

## Limits

- Requires the official **Custom plugin indexes** bundle and at least one configured index source. The Store browses the selected index; switch the index in the filter row when several indexes are configured.
- Today's For you feed needs a model configured in DSH. Without one it falls back to a popularity-ordered list with the original descriptions.
- Preview images and README content depend on each plugin's README. Some plugins do not include any images, and a README whose only images are logos/badges/sponsor tiles will not produce a card preview.
- Source README reading currently supports GitHub repository/homepage links. Direct browser reads try `README.md` / `readme.md` at the repository root on the `main` or `master` branch (then the pinned commit); READMEs elsewhere use the Host route's GitHub API read, and non-GitHub hosts fall back to the Host's detail document. The Host route caches successful reads for 30 minutes (up to 120 READMEs); the browser caches them for the session. Browser jsDelivr reads avoid GitHub API quota; the GitHub API fallbacks are rate-limited.
- Preview images load from the source repository or its jsDelivr mirror in the browser. If the source/CDN is unreachable, the card falls back to any Host detail images or shows no preview.
- **Hide unavailable** reflects the Store's install rules. An entry whose index metadata declares no compatible version is treated as unavailable; already-installed and built-in entries remain visible.
- The shader backdrop respects `prefers-reduced-motion`; without WebGL the glass panels and gradient fallbacks remain.
- The feed is local to this profile and browser; it does not share data with other users.

## Releasing

Update `version` and `CHANGELOG.md`, commit, then create and push a tag such as `v0.3.1`. The `Release` workflow runs the checks, creates the package tarball, and opens a GitHub Release for that tag. The `Check` workflow runs syntax and packaging checks on pushes and pull requests.
