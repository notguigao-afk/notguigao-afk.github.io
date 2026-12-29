# Brand notes — `/dev/null`

A personal journal with conversational prose, reflective essays, technical
curiosity and occasional deadpan humor. The same waterfront study appears
on the home and About pages, in daylight and after dark.

## Palette and typography

| Role | Light | Dark |
| --- | --- | --- |
| Paper | `#fcf9f2` | `#191d28` |
| Secondary surface | `#fffdf8` | `#222633` |
| Ink | `#312a28` | `#f4e8d5` |
| Secondary ink | `#675d56` | `#d5cbbf` |
| Accent | `#704f69` | `#dfb5d3` |
| Rule | `#ded6c8` | `#41424a` |

Reading typography retains the serif character and scale of the Pages manuscript,
with a cross-platform font update on 2026-10-23 after Android rendering feedback.
Noto Serif SC is the primary face for both Chinese and Latin reading text. Noto
Sans SC is the UI face. Both are self-hosted variable WOFF2 fonts in `static/fonts/`,
with their original Unicode subsets declared in `assets/css/extended/fonts.css`.
The browser downloads only the subsets needed for the page. Do not reintroduce
Mac-only local faces ahead of the web fonts or runtime Google Fonts requests.
See `static/fonts/README.md` for sources and the SIL Open Font License files.

Web body is 16px (12pt), title 32px (24pt), explicit body line height 1.65,
paragraph gap 1em, maximum reading width 40rem. Regular text uses real weight 400
and headings/emphasis real weight 700. The serif font supports 400–700 and UI font
400–600. Multiline article titles use line height 1.42 to 1.45. The short epigraph keeps
its intentional 1.55 rhythm. Font rasterization can still differ across systems.
The original inline italics, bold statements, and italic closing paragraphs in Crush
must survive import. Do not replace author emphasis with invented blockquotes.
Preserve italic emphasis, including synthesized CJK slant where no italic face
exists. All article words and paragraph boundaries stay intact.

For mainland-sensitive references, the author prefers English terms (or a clear
emoji abstraction when appropriate) without Chinese glosses. Apply only necessary
replacements and preserve the argument. Mark any translated or altered direct
quotation so it is not presented as a verbatim excerpt.

Keep PaperMod's variables bridged on `html:root[data-theme="dark"]` and the
auto-dark media rule. The existing `--imp-*` variable names remain stable.

## Layout

- Keep one header with the five main links, search and theme controls. The
  header breaks into two rows on narrow screens. The desktop frame is 69rem.
- The desk opens the home page. A taped note sits alongside the six latest
  posts. On smaller screens the note follows the second post.
- Both desk paintings use the same pair of buttons. The lamp changes the
  lighting and the black hole draws a random post. Adjust the percentage
  positions in `tab-panels.css` when changing the composition. The WebP files
  in `assets/desk/` are fingerprinted by Hugo.
- The three categories have individual illustrations. Moments show the
  complete post and a signed annotation by a calendar leaf. Gleanings can be
  filtered by format. The full archive groups posts by month and category.
- Keep 44px controls, visible keyboard focus, the skip link and reduced motion.
  All reading and navigation links work as ordinary HTML without JavaScript.

## Reading and discovery

For new posts use the front matter field `presentation` to set the reading
style where needed. Supported values are `essay`, `notes`, `moment`, `dialogue`,
`poem`, `excerpt` and `epigraph`. The override table in `data/editions.toml`
covers earlier posts by filename. Otherwise the category determines the style.
An article with three or more second-level headings gets a collapsible
table of contents linked to the actual heading IDs.

Hugo builds a local, fingerprinted search index from published posts.
Search (the slash key), random reading and changing the margin note share a
single request, made on first use. Search covers titles, dates, categories,
the author's prose and signed notes. Query text stays in the browser.

## AI marginalia

Each published post has a short, original comment after the body, labeled
“AI 边批”. It is distinct from the author's prose, summaries, and RSS body.
The moments stream also shows the same signed comment after each complete note.

`data/annotations.toml` stores comments by content filename and references an
immutable author record containing name, exact model, effort, and generation date.
The current record is **Codex / GPT-6.1 Sol · Ultra**, with model and effort supplied
by the user for the generation session. A different generation session should add
its own author record instead of rewriting the identity on existing comments.

When adding a post:

1. Read the complete article and write a specific, short comment. Favor deadpan
   observations and comic logic; for bereavement or disaster, use a gentler response.
2. Add the comment under `[posts.<content-filename>]` and reference its author record.
3. Use the model/effort actually reported for that session. Ask if unavailable;
   never infer them from a configured default or copy another generation's identity.
4. Run the checks below. A missing comment warns during Hugo builds and fails the
   invariant check. Comments are authored at edit time; there are no runtime API calls.

## Validation

Run `hugo --cacheDir /tmp/my-blog-hugo-cache`, then
`python3 scripts/ux_invariants.py` (Python 3.11+). The checks cover navigation,
accessibility basics, paintings, search and archive parity, section links,
taxonomy names and complete signed annotations on all posts.
Preview desktop/mobile widths, both themes, and article/annotation boundaries.
After preview and verification, stop any background preview servers or watchers
started for the task. Leave independently started user processes alone.
