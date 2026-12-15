# DSH Store

A small, opinionated storefront for DSH plugins.

Open **Plugins → Store**.

## Install

In DSH, open **Plugins → Add plugin** and use the spec:

```text
github:Arthur0724/dsh-store#v0.1.0
```

Or from the CLI:

```text
dsh plugin --profile desktop add "github:Arthur0724/dsh-store#v0.1.0"
```

Pin a tag or commit; the release tags are the stable coordinates. Following `main` is possible with `github:Arthur0724/dsh-store`, but unreleased pushes can change the code.

- **All plugins** searches and filters the whole configured plugin index. It uses the same index data as the Discover tab, but keeps each card short. Cards show the scoped package name when it differs from the display title, plus GitHub stars and npm downloads when the index declares those numbers.
- On the default **All plugins** view, the top compatible plugin appears in a featured card. A plugin's detail page loads screenshots from its README when available.
- **For you** is opt-in. While it is on, the Host reads up to 10 recent session titles and user messages, removes code blocks and obvious secrets, and sends shortened excerpts to your configured model to build a work profile. A second model call ranks plugin candidates using that profile, installed plugin names, clicked plugin titles, and catalogue descriptions. The plugin stores the generated feed, profile summary, and click metadata locally; it does not store raw session text.
- Clicking a plugin opens its details. While **For you** is on, clicks in the Store are recorded locally and used to rank later recommendations.
- **Clear history** removes the locally stored clicks and cached recommendations.

## Limits

- Requires the official **Custom plugin indexes** bundle and at least one configured index source. The Store browses the selected index; switch the index in the filter row when several indexes are configured.
- For you needs a model configured in DSH. Without one it falls back to a popularity-ordered list with the original descriptions.
- The feed is local to this profile and browser; it does not share data with other users.

## Releasing

Update `version` and `CHANGELOG.md`, commit, then create and push a tag such as `v0.1.1`. The `Release` workflow runs the checks, creates the package tarball, and opens a GitHub Release for that tag. The `Check` workflow runs syntax and packaging checks on pushes and pull requests.
