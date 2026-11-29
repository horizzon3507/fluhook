# Changelog

We follow [Semantic Versioning](https://semver.org/) and [Keep a Changelog](https://keepachangelog.com/). fluhook is a single web surface.

<details>
<summary>To see more about versioning, expand this.</summary>

Every version string starts with `v` (required), e.g. `v0.1.0-alpha`, `v0.2.0-stable`.

Here the installable surface is **Web** (the fluhook static web app).

| Part | What you install | Example |
| --- | --- | --- |
| **Web** | the fluhook web app | `v0.1.0-alpha` |

With one surface there is no `m` in the tag and no per-surface sections — just the version notes.

Each release heading is the version and date (`## v0.1.0-alpha · 28/11/2026`); under it, a short summary ends with a plain sentence like: "This version was made for Web with an alpha release channel on 28/11/2026 (v0.1.0-alpha)."

### What the channel suffix means

| Suffix | In plain words |
| --- | --- |
| **-alpha** | Very early. Expect missing pieces and lots of bugs. |
| **-beta** | Mostly there, but still rough. Fine to try; not the "official" install. |
| **-stable** | Ready for daily use. This is what we put on GitHub Releases. |

We only call something **stable** when we mean it.

</details>

## v0.1.0-alpha · 28/11/2026

First public cut of the Fluxer webhook builder, wearing fluxer.com's own visual identity. This version was made for Web with an alpha release channel on 28/11/2026 (v0.1.0-alpha).

- Design system extracted from fluxer.com itself: indigo/neutral scales, dark indigo surfaces with signature ledged cards, r3d bevelled controls, Radio Canada Big typeface, and the vivid indigo hero gradient.
- Message composer with content, webhook name and avatar overrides, and multi-embed editing (author, title, colour, grid fields, footer, images, thumbnail, timestamp) up to the API's ten-embed limit.
- Live preview rendered like a Fluxer channel message, with Markdown support: bold, italic, underline, strikethrough, clickable spoilers, inline code and code blocks, links, quotes, lists, headings and subtext.
- Send messages straight from the browser to any Fluxer instance webhook URL, then edit the sent message in place; webhook URLs are remembered locally for quick switching.
- Export and import message configs as JSON; drafts persist in localStorage. No accounts, no tracking.
- Named workspaces: keep several message drafts side by side, rename and switch between them, with everything persisted in localStorage. Export every workspace into a single fluhook JSON file and import it back anywhere.
- Interface localised into seven languages — English, Português, Español, Deutsch, Français, हिन्दी and Bahasa Indonesia — with browser-language detection and a header picker.
- Colour picking with the same popover component as the Fluxer app itself (HSB area, hue slider, reset), plus a Fluxer-inspired wave-hook logo.
- Identity overrides (webhook name and avatar) in their own card below the preview, and a friendlier red for destructive actions.
- Various other UI polish
