# fluhook brand kit

**Night desert, one light.** fluhook is the React Bits Dune palette made product: warm dark sand, streaks of spice light falling through it. Everything is quiet so the light can work. Type is white; the warmth lives in surfaces and in the orange, never in the text.

## Logo

The double wave and hook (`public/favicon.svg`): a plain `~` swell above a hooked `~`. The only survivor of the original Fluxer-inspired identity — treat it as heritage, never redraw it to match anything else.

## Color

| Token | Value | Use |
| --- | --- | --- |
| Spice | `#fb923c` | The one accent, from the React Bits Dune wave. Primary actions, the active mark, the falling light. Sparingly — one light source per view |
| Spice hover | `#fdba74` | Hover of the above |
| Night sand | `#0d0b09` | Page background |
| Surface 1 / 2 | `#1a1713` / `#231e19` | Cards and raised areas, defined by thin borders, never shadows |
| Ink strong / copy / faint | `#ffffff` / `#e8e6e3` / `#6b6862` | Text is white and neutral — never cream, never tinted. Warmth lives in the surfaces and the light, not in the type |

Rules: orange is never a background wash, never a gradient, never decoration for its own sake — it marks what is interactive or alive. Success is green, danger is red, both desaturated into the deep.

## Type

Inter Variable. Display tight (`-0.02em`), bold, sentence case. UI features `cv05 cv11 ss01`. Monospace only for URLs, tokens and code.

## Motion

Motion answers to the hand, never performs on its own — except the sea, which is alive by definition.

- Press feedback `scale(0.97)` at 140ms, `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` on everything interactive
- UI transitions under 300ms; entrances from `scale(0.95)` + opacity, never scale(0)
- The GooeyNav is the one indulgence: workspaces melt into each other because switching context should feel like water moving
- The MicroSlats sea rolls slowly (`swell`, scale 2.2): ember slats `#4a2a15`, lantern glint `#f68b3c` on the crests, heavy fog. The cursor may stir it; the sea never demands attention

## Voice

Short sentences. No em-dashes in headings. Says what things do: "Send message", not "Execute webhook". Errors tell you the fix. Never cute in destructive moments.

## Don'ts

- No shadows-as-depth, no bevels, no glassmorphism stacks
- No purple or indigo anywhere — that was the old skin
- No second accent color; if something needs emphasis, it's type weight or space
- No emoji in UI copy
