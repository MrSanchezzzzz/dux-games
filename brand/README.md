# DUX Games Studio — brand kit

Everything here is drawn by one script: `node brand/build.mjs`. Change a colour or a shape there and every file follows,
including the copies the site uses in `public/assets/`.

**The idea.** *Dux* is Latin for "leader". The D is a mallard drake's head, and the games are ducklings swimming behind it.

| Need | File |
| --- | --- |
| Avatar (YouTube, Discord, TikTok, X) | `social/avatar-800.png` |
| YouTube banner | `social/youtube-banner-2560x1440.png` |
| YouTube video watermark | `social/youtube-watermark-150.png` |
| X / wide header | `social/header-1500x500.png` (or `-3000x1000`) |
| Link preview | `social/share-card-1200x630.png` |
| App / store developer icon | `icon/dux-icon-512.png`, `-1024.png` |
| Favicon | `icon/dux-favicon-16/32/48.png` |
| Logo, small (the duck) | `small/` |
| Logo, medium (stacked) | `medium/dux-medium-*`; just the word: `medium/dux-word-*` |
| Logo, long (one line) | `long/` |

Every logo comes as SVG and PNG in four versions: `color` for light, yellow or blue grounds, `on-dark`, `black`, `white`.

| Colour | Hex | Where it's from | Use |
| --- | --- | --- | --- |
| Duckling yellow | `#FFC928` | down | the main ground |
| Mallard green | `#0B5B47` | head | logo, buttons |
| Bill orange | `#FF7A1F` | bill | the one small accent |
| Breast plum | `#7A2E3A` | breast | logo, details |
| Down cream | `#FFF8E7` | neck ring | light text, soft grounds |
| Pond blue | `#4FB0D3` | water | scenes |
| Ink | `#10231D` | — | text |

Bright green for dark grounds: `#17A37D`. Type: Gabarito (headings) and Figtree (text), both free on Google Fonts.

- Below 32 px use the favicon drawing: no pupil, thicker neck ring.
- Keep free space around the logo of at least the height of its neck-and-breast stripes.
- Don't put the `color` logo on green or black; that's what `on-dark` is for.
