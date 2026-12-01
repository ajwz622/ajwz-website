# Character assets: Zhen's AI avatar (current: v3, 2026-12-02)

These are the poses supplied by Zhen on 2026-12-02. The look is the same as v2: curly high ponytail with a black bow, pink-and-black striped cropped jacket, black utility skirt, glowing ice-blue cuffs, cream-and-black boots. Each pose has a transparent background.

The images are AI-generated. Any public use should keep the credit line, which says the avatar is an AI-generated likeness.

## Files

| Folder | What |
|---|---|
| `v3/source/` | Originals as supplied: `think`, `search` (laptop), `wave`, `happy` (jump), `holo` (hologram debugging), `confused` (palm up), `pout` (hands on hips), `sad`, `front`, `side`, `back`, `closeup`, `avatar` (square portrait on pink) |
| `v3/web/pose-*.webp` | Each pose cropped to the figure, plus 2 % padding, max 1000 px tall, alpha WebP. The chat avatar loads the 8 animated poses, plus `pose-wave-arm.webp` (wave forearm layer). |
| `v3/web/avatar-256.webp` | Round avatar: root card and chat launcher |
| `v3/web/poses.json` | Sizes of the web poses |
| `v1-superseded/`, `v2-superseded/` | Earlier looks, kept for history. Do not use. |

## How the chat avatar moves

The chat avatar is **2.5D**, not a 3D model.

**The engine:** `makePuppet` in `site/index.html` draws each pose on a 24×64 WebGL grid and bends it every frame:
- **breathing:** the chest widens and the shoulders lift;
- **body sway:** pivots at the feet;
- **head:** a slow tilt, plus rhythmic nods while talking, pivoting at the neck;
- **wave:** the forearm and hand are a separate layer (`pose-wave-arm.webp`) that swings around the elbow. The base image `pose-wave.webp` has that forearm removed and the gap filled, so the hair and jacket stay still;
- **hops:** for greet, happy and pout.

When the pose changes, the old and new images cross-fade over 0.35 s.

**Pivots:** the neck and elbow points per pose are in `POSES`. Each one was measured on the cropped web image, using a 10 % grid.

**Moods** (`MOODS` maps the chat's moods to an image and a set of motion amounts):

| Mood | When | Image |
|---|---|---|
| greet | opening the chat, "hi" | wave |
| talk | while answering, AI topics | holo |
| scan | fact questions | search |
| think | situation questions | think |
| smile | compliments, thanks | happy |
| confused | questions it can't answer | confused |
| pout | hobbies, "are you a bot?" | pout |
| bye | saying goodbye | sad |

**Fallbacks:**
- **Reduced motion:** the poses still change but don't move.
- **No WebGL:** a static image swap.

A true 3D model (rigged mesh) would need an image-to-3D service or a 3D artist; see HANDOFF.md.
