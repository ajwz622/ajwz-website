> **Superseded on 2026-12-02** by the v3 pose set in `../README.md`. Kept for history.

# Character assets: Zhen's AI avatar (v2, 2026-12-01)

These are the approved character assets supplied by Zhen on 2026-12-01. The background was already removed by Zhen.

**Look**
- warm-brown, curly high ponytail with a black ribbon bow;
- pink-and-black striped cropped jacket (track-jacket style) over a white top;
- black utility skirt with buckles and straps;
- glowing ice-blue wrist cuffs;
- cream-and-black lace-up boots;
- a holographic network in her hand, and a small laptop.

The style is girlish + cyberpunk, matching the site.

**Labelling:** this is an AI-generated image. Any public use should keep the site's credit line, which says the avatar is an AI-generated likeness.

## Files

| File | What | Size |
|---|---|---|
| `sheet/character-sheet-v2-transparent.webp` | The full character sheet, as supplied (alpha): close-up, front, side and back | 1774×887 |
| `avatar/avatar-v2.webp` | Head-and-shoulders portrait on pink, as supplied | 1254×1254 |
| `poses/closeup.png` | Close-up cut from the sheet: smiling, touching a holographic network | 840×887 |
| `poses/front.png` | Front, full body, holding a laptop | 284×887 |
| `poses/side.png` | Side view, full body | 201×853 |
| `poses/back.png` | Back view, full body | 228×863 |
| `web/avatar-256.webp` | Round avatar for the site (root card, chat launcher) | 256×256 |
| `web/pose-*.webp` | Web versions of the poses (alpha), used by the chat avatar | — |

- **How the poses were made:** they are cut automatically from the sheet's alpha channel. The close-up and front figures touch through the holographic network, so they were split at the column with the least content (x = 840).
- **How the chat avatar uses them:** it shows one pose at a time and animates it per reply:
  - greet: front, hop;
  - smile: close-up;
  - check the laptop: front, with a holographic scan;
  - think: side;
  - talk: front, with a gentle bob.

## Superseded

The previous look (pink knit cardigan, tweed skirt; generated in Canva on 2026-11-30) is kept in `v1-superseded/` with its prompts and Canva IDs. Do not use it on the site.
