> **Superseded on 2026-12-01** by the v2 look in `../README.md`. Kept for history only.

# Character assets: Zhen's AI guide character

These are the approved character assets. Their use on the new site is not decided yet; the new design (OpenDesign) decides it.
Nothing in this folder depends on any page or scene: the life-tree site that used them was removed on 2026-12-01.

## Identity and look (approved)

The character has:
- dark tea-brown, half-up wavy hair with a **black bow**;
- a **sakura-pink knit cardigan** with a white collar and a black placket with gold buttons;
- a **black tweed A-line skirt**;
- black **Mary Janes**;
- a warm smile.

She may carry a small black quilted shoulder bag (present pose).

- **Identity reference:** Zhen's photo, Canva media `MAHcZdsIZ7I`. **Never publish, ship or commit the photo.**
- **Labelling:** this is an AI-generated image. Any public use should keep the site credit: "Created with AI assistance. Directed, reviewed and validated by Zhen Jia."

## Files

| File | What | Size | Source |
|---|---|---|---|
| `sheet/character-sheet-v2.png` | **Approved character sheet**: face close-up plus front, side and back views | 3000×2000 | Canva `MAHcZtQMF-0` (original 1776×896, 2:1), exported via design `DAHcerohQrY` on a 3:2 page, so the edges may be slightly cropped. For the exact original, download `MAHcZtQMF-0` in the Canva app. |
| `sheet/character-sheet-v2-thumb.png` | Small thumbnail of the same sheet, from the review page | 200 px | Canva thumbnail |
| `originals/guide-wave-original.png` | Waving pose, full body, as generated (plain grey background) | 1584×2448 | Canva `MAHcbAzgxcE`, exported via design `DAHceqWU2O4` page 2 at 3× |
| `originals/guide-present-original.png` | Presenting pose (open palm), full body, as generated (plain grey background) | 1584×2448 | Canva `MAHcbKlI5Do`, exported via design `DAHceqWU2O4` page 3 at 3× |
| `cutouts/guide-wave.png` | Waving pose, **transparent background** | 485×1240 | Canva cut-out `MAHcbHS-zYM`, re-cut locally (see notes) |
| `cutouts/guide-present.png` | Presenting pose, **transparent background** | 520×1247 | Canva cut-out `MAHcbNgcynY`, re-cut locally |
| `avatar/guide-avatar.png` | Round head-and-shoulders avatar on soft pink, **transparent outside the circle** | 1253×1254 | Canva `MAHcbE8nmpg`, re-cut locally |
| `web/guide-avatar-256.webp` | Web size of the avatar (alpha) | 256×256 | from `avatar/` |
| `web/guide-wave-640.webp`, `web/guide-present-640.webp` | Web sizes of the cut-outs (alpha) | 640 px tall | from `cutouts/` |

### Superseded; do not use
These are kept only as Canva IDs for history:
- character sheet v1, with a pearl-white tweed jacket: `MAHcZQ_Tj8Y`;
- round-1 keyframes: `MAHcZUIkhb0` (home welcome), `MAHcZVATdqA` (explaining the product UI), `MAHcZnu_8rg` (character in the 3D garden; the scene concept is cancelled).

## Generation prompts (exact text sent to Canva AI, 2026-11-30)

All three generations used `imageReferences = [MAHcZtQMF-0]`, the approved sheet.

**Waving pose**: aspect ratio `PORTRAIT_2_3` → `MAHcbAzgxcE`
> 继续生成：Same character as the reference sheet (dark tea-brown half-up hair with a black bow, sakura-pink knit cardigan with white collar, black tweed A-line skirt, black Mary Janes). Full-body, standing, friendly smile, one hand raised in a welcoming wave, as a website tour guide. Warm hand-painted anime illustration style with soft cel shading, matching a sunlit storybook scene. Plain flat light-grey background, whole figure in frame, no text, no other characters.

**Presenting pose**: aspect ratio `PORTRAIT_2_3` → `MAHcbKlI5Do`
> 继续生成：Same character as the reference sheet (dark tea-brown half-up hair with a black bow, sakura-pink knit cardigan with white collar, black tweed A-line skirt, black Mary Janes). Full-body, three-quarter view, gesturing with an open palm to the side as if presenting something, cheerful expression, as a website tour guide. Warm hand-painted anime illustration style with soft cel shading. Plain flat light-grey background, whole figure in frame, no text, no other characters.

**Avatar**: aspect ratio `SQUARE_1_1` → `MAHcbE8nmpg`
> 继续生成：Same character as the reference sheet (dark tea-brown half-up hair with a black bow, sakura-pink knit cardigan with white collar). Head-and-shoulders portrait, facing the viewer, warm friendly smile, for a round chat avatar. Warm hand-painted anime illustration style with soft cel shading. Plain flat soft pink background, centred, no text.

**Results vs. prompts:** the prompts asked for an "anime, cel shading" style, but the results came out closer to the sheet's semi-realistic illustration style. Zhen accepted them as on-model.

**Character sheet v2 (`MAHcZtQMF-0`):** it was generated in an earlier session from Zhen's photo plus two style reference images, using the full prompt Zhen supplied. That prompt text was not saved in the repository; it is in Canva's generation history for `MAHcZtQMF-0`.

## Processing notes
- **Exporting from Canva:** the connector cannot download media directly. Assets are placed in a Canva design and exported with `export-design`, which re-renders them at the design's page size. Export at 3× or more for originals.
- **Transparency:** Canva's PNG export flattened the cut-outs' transparency into a light checkerboard. The cut-outs here were re-made locally: every near-white, low-saturation pixel connected to the image border was removed, the mask eroded by 1 px, and the edge feathered 0.8 px.
  - One known flaw: a small light patch remains inside the bag strap on `guide-present`.
  - For a perfect cut-out, download the Canva cut-out directly in the Canva app with "transparent background".

## Generating more poses
1. In Canva AI image generation, use `MAHcZtQMF-0` as the image reference.
2. Repeat the identity description from the prompts above.
3. Ask for a plain flat background so the cut-out is clean.
4. Do not name films or studios in prompts; it tripped the safety filter before.
