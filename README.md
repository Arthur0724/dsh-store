# DSH Store

An App Store-style storefront for DSH plugins: **Today**, **Games**, **Apps**, and **Search**.

Open **Plugins → Store**.

## Install

In DSH, open **Plugins → Add plugin** and use the spec:

```text
github:Arthur0724/dsh-store#v0.2.0
```

Or from the CLI:

```text
dsh plugin --profile desktop add "github:Arthur0724/dsh-store#v0.2.0"
```

Pin a tag or commit; the release tags are the stable coordinates. Following `main` is possible with `github:Arthur0724/dsh-store`, but unreleased pushes can change the code.

- **Today** is the opt-in For you feed. The Host reads up to 10 recent session titles and user messages, removes code blocks and obvious secrets, and sends shortened excerpts to your configured model to build a work profile. A second model call ranks plugin candidates using that profile, installed plugin names, clicked plugin titles, and catalogue descriptions. Cards show a "Why for you" explanation, a README screenshot preview when available, and a shader-lit glass surface. The generated feed, profile summary, and click metadata are stored locally; raw session text is not stored by the plugin.
- **Games** shows game and fun matches from the selected index, with category chips for narrowing the list.
- **Apps** is the full plugin library with category sub-navigation. On the default view, the top compatible plugin appears in a featured card.
- **Search** provides a dedicated search field and category filters over the whole index.
- Cards show the full scoped package name when it differs from the display title, plus GitHub stars and npm downloads when the index declares those numbers. Each card carries a subtle accent wash, and the featured, Today, and detail surfaces use translucent glass panels and a WebGL shader backdrop.
- Plugin detail pages load a screenshots strip from the plugin's README and use the same glass/shader header.
- Clicking a plugin opens its details. While **Today** personalization is on, clicks in the Store are recorded locally and used to rank later recommendations.
- **Turn off and clear** removes the locally stored clicks and cached recommendations.

## Limits

- Requires the official **Custom plugin indexes** bundle and at least one configured index source. The Store browses the selected index; switch the index in the filter row when several indexes are configured.
- **Games** is a live `game` search over the index with category filters; the index does not expose a separate game-genre taxonomy.
- Today's For you feed needs a model configured in DSH. Without one it falls back to a popularity-ordered list with the original descriptions.
- Preview images and screenshots come from each plugin's README; some plugins do not include any.
- The shader backdrop respects `prefers-reduced-motion`; without WebGL the glass panels and gradient fallbacks remain.
- The feed is local to this profile and browser; it does not share data with other users.

## Releasing

Update `version` and `CHANGELOG.md`, commit, then create and push a tag such as `v0.1.1`. The `Release` workflow runs the checks, creates the package tarball, and opens a GitHub Release for that tag. The `Check` workflow runs syntax and packaging checks on pushes and pull requests.
