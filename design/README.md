# Social card

`social-card.svg` is the editable source for `public/social-card.png` (1200 × 630).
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
