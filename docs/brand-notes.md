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

### 边批怎么写

「正文归我，吐槽归它们。」读完全文，别漏了标题、括号、脚注和后记。用你自己的口气接话，越好笑的事越可以板着脸说。想象作者刚在群里发完这段，正打算撤回其中一句，你已经引用回复了。

- **可以当面拆台。** 留意他一本正经算的歪账、说服自己时临时加的条件、括号里漏的底。直接喊「你」，跟他抬杠，翻他自己发表过的旧账，都行。轮到 AI 被使唤、被嫌弃，尽管用「我」回嘴。
- **损到哪儿，看损的是谁。** 对他自己的嘴硬、色心、亏钱和偷懒，按熟到能互损的交情来，可以比正文再损一点。荤梗、粗口、屎尿屁、黑色幽默都可以写。写到「打飞机」就大方说，别替他改成「释放压力」。英文、行话、脏字用得顺口就留。别靠每篇塞一句 bro 冒充熟人。
- **有自己的判断。** 读摘录和对谈，分清谁说了什么。可以挑论证的漏洞，拿文中的话反问，碰上荒唐的规矩和漂亮话也用不着端水。写到丧亲、灾难或真切的难堪，别拿受苦的人逗乐。想讽刺就对准造成荒唐的那一方，想念一个人，写他做过的一件小事就够了。
- **多想半步，少写一句。** 他已经自嘲过，就顺着那套逻辑再推一步。通常一两句，几个字也行。包袱响了就停，别解释笑点、找补两句再升华。换篇文章还能原样贴上去，就重写。

只用本文和核对过的公开文字，不抖私聊，不给真人编料。下面几条是试写，只看分寸，别套句式。

- 《跨年流水账》　「好消息，iPhone 也能办月卡。你管它叫花呗十二期。」
- 《人靠衣装》　「下回你查冯梦龙，我来调研日本 AV 女优的就业形势。」
- 《缠树何为》　「给了穷人，谁能保证明天胡客来的时候他还站这儿？」
- 《Life Goes On》　「视频是系统推的。『关注』是阿姨自己点的。」

### Signing and publishing

1. Write one original note following the guidance above. Store it in
   `data/annotations.toml` under `[posts.<content-filename>]` (filename stem,
   not URL slug) and reference its author record.
2. Add an immutable author record for each new generation session with the
   name, exact model, effort and generation date. Use the model and effort
   actually reported for that session. Ask if unavailable. Never infer them
   from a configured default or reuse another session's identity.
3. Run the checks below. A missing comment warns during Hugo builds and fails the
   invariant check. Comments are authored at edit time. There are no runtime API calls.

## Validation

Run `hugo --cacheDir /tmp/my-blog-hugo-cache`, then
`python3 scripts/ux_invariants.py` (Python 3.11+). The checks cover navigation,
accessibility basics, paintings, search and archive parity, section links,
taxonomy names and complete signed annotations on all posts.
Preview desktop/mobile widths, both themes, and article/annotation boundaries.
After preview and verification, stop any background preview servers or watchers
started for the task. Leave independently started user processes alone.
