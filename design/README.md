# Social card
The active card is `public/social-card.png` (3000 × 1500). It uses the full-frame ocean from `src/components/Ocean.tsx` at 3.2 seconds, with a 1000 × 500 viewport, canvas scale and device pixel ratio of 3, a #9ee9d9 background and the white `public/logo.svg` centered at 132 CSS pixels. Update the image version in `index.html` when replacing it.

## Previous design

The following instructions recreate the previous card and overwrite the active PNG.

`social-card.svg` was the editable source for `public/social-card.png` (1200 × 630).
It uses the existing fluhook logo, palette, and bundled Radio Canada Big font.
The PNG is committed so builds and social crawlers need no renderer or fonts.

With [librsvg](https://gitlab.gnome.org/GNOME/librsvg) installed, regenerate from the repository root:

```sh
(cd design && FONTCONFIG_FILE="$PWD/fonts.conf" rsvg-convert social-card.svg -o ../public/social-card.png)
```

The subshell aligns the working directory with the Fontconfig file, so older
Fontconfig versions that ignore `prefix="relative"` also find the bundled font.
If the image changes, update its dimensions and alternative text in `index.html`
as needed.

If Pango renders missing glyphs with WOFF2, unpack the Latin face in a temporary
directory and point Fontconfig at the resulting TTF before rendering.

```sh
fonts=$(mktemp -d)
cp public/fonts/RadioCanadaBig-latin.woff2 "$fonts/"
(cd "$fonts" && woff2_decompress RadioCanadaBig-latin.woff2)
printf '<fontconfig><dir>%s</dir></fontconfig>\n' "$fonts" > "$fonts/fonts.conf"
FONTCONFIG_FILE="$fonts/fonts.conf" rsvg-convert design/social-card.svg -o public/social-card.png
```
