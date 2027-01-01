# /dev/null

> 我刚才想说啥来着？

一个安静的角落。<https://notguigao-afk.github.io/>

---

Hugo 生成，PaperMod 打底，剩下的都是自己的。窗边的水彩书桌能开灯，也能从黑洞捞出一篇旧文。点放大镜或按 /，可以搜标题、正文和 AI 边批。字体、插画和搜索索引都放在本站。

没什么宏大叙事，只是一些不想被忘掉的东西。

## 本地跑起来

```bash
git clone --recurse-submodules <repo-url>
hugo server -D
```

## 部署

推到 `main`，GitHub Actions 自己会把它送到该去的地方。

## 年刊

[《占个位子》](https://notguigao-afk.github.io/rewind/2026/) 收录建站至 2026 年底的 48 篇文章，包括六篇旧文。各期在 `content/rewind/年份/` 下独立保存正文、封面和样式。篇目按首次入站年份选取，按原文落款排序，写入当期的 `posts` 清单。以后补录旧文时，往期编号保持不变。

## AI 边批

每篇文章末尾有独立署名的 AI 边批，保存在 `data/annotations.toml`。新文章需要补写对应边批和真实的模型／effort 署名，详见 `docs/brand-notes.md`。

构建后运行 `python3 scripts/ux_invariants.py`（Python 3.11+），检查页面与边批是否完整。
