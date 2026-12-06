# Social card

`social-card.svg` is the editable source for `public/social-card.png` (1200 × 630).
It uses the existing fluhook logo, palette, and bundled Radio Canada Big font.
The PNG is committed so builds and social crawlers need no renderer or fonts.

With [librsvg](https://gitlab.gnome.org/GNOME/librsvg) installed, regenerate from the repository root:

```sh
FONTCONFIG_FILE="$PWD/design/fonts.conf" rsvg-convert design/social-card.svg -o public/social-card.png
```

The Fontconfig file loads the bundled font for a consistent export. If the image
changes, update its dimensions and alternative text in `index.html` as needed.
