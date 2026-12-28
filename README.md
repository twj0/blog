# twj0 的博客

基于 Hexo 7.3.0 和 AnZhiYu 1.6.15，保留现有主题定制。本站通过 GitHub Actions 部署到 [GitHub Pages](https://twj0.github.io/blog/)，也支持 Cloudflare Pages。

## 写作与预览

使用 Node.js 22 或更新版本，统一通过 npm 安装依赖：

```bash
npm ci
npm run dev
```

本地地址为 `http://localhost:4000/blog/`。新建文章：

```bash
npx hexo new "文章标题"
```

文章保存在 `source/_posts/`，需要 YAML front matter：

```yaml
---
title: 文章标题
date: 2026-12-28 10:00:00
tags:
  - 技术
---
```

## 配置与目录

| 位置 | 用途 |
| --- | --- |
| `_config.yml` | 站点信息、文章链接和 GitHub Pages 的 `/blog/` 路径 |
| `_config.anzhiyu.yml` | 个人主题设置：导航、头像、评论、壁纸等 |
| `_config.cloudflare.yml` | 与站点配置合并，仅覆盖 Cloudflare 的域名和 `/` 路径 |
| `source/` | 文章及个人 CSS、JavaScript |
| `scaffolds/` | 新文章和页面模板 |
| `themes/anzhiyu/` | 本地主题代码及默认设置 |
| `tools/` | 配置检查和构建结果检查 |
| `.github/workflows/` | GitHub Pages 部署与跨仓库文章同步 |

个人配置集中维护在根目录 `_config.anzhiyu.yml`。主题默认配置基于 1.6.15；部分列表置空，避免 Hexo 合并数组时把默认条目加入个人导航。

自定义资源在主题 `inject` 中使用 `/css/custom.css`、`/js/anzhiyu_wallpaper.js` 这样的站内路径，主题 helper 自动添加当前平台的 `root`，每个资源只加载一次。

`public/`、`db.json`、`node_modules/` 和 `.cache/` 是本地产物，不提交到 Git。

## 构建与检查

```bash
npm run check             # 配置与工具入口检查
npm run build             # 清理后生成 GitHub Pages 产物
npm run build:cloudflare  # 清理后生成 Cloudflare Pages 产物
npm run test-build        # 构建并检查两个平台
```

两种构建共用 `public/`，后一次构建会替换前一次的产物。检查会核对文章头信息与生成完整性、HTML 的 DOCTYPE、自定义资源路径、壁纸配置和归档页。终端出现 `ERROR` 时也需要处理：Hexo 某些文章处理失败时仍可能返回成功退出码。

## 部署

GitHub Pages：在仓库 Settings → Pages 中选择 **GitHub Actions**，推送到 `main` 或 `master` 后自动部署。工作流使用 Node.js 22、`npm ci` 和 `npm run build`。

Cloudflare Pages：连接此仓库，将构建命令设为 **`npm run build:cloudflare`**，输出目录设为 **`public`**，环境变量 `NODE_VERSION` 设为 **`22`**。修改 `_config.cloudflare.yml` 中的域名以匹配实际项目。旧的 `npx hexo generate --config _config.cloudflare.yml` 命令需要同步替换，因为该文件现在只有覆盖项。

文章同步工作流保留原有两个目标仓库。它使用仓库 Secret `SYNC_SSH_PRIVATE_KEY`；目标和分支在 `.github/workflows/sync-posts.yml` 中维护。

## 搜索引擎收录

所有博客页面通过 `_config.anzhiyu.yml` 的 `inject.head` 添加 `<meta name="robots" content="noindex, nofollow">`。首页、文章、标签和归档页均应用此规则，构建检查会验证每个 HTML 页面的设置。

`source/robots.txt` 允许抓取，让搜索引擎能够读取 `noindex`。不要同时用 `Disallow: /` 阻止爬虫读取页面；禁止抓取本身不能保证 URL 不出现在搜索结果中。GitHub Pages 的 `/blog/robots.txt` 也不能代替域名根目录的 `/robots.txt`。

此设置不影响 GitHub 仓库的搜索展示。它只请求遵守规则的搜索引擎不收录博客，不能限制公开访问。已经收录的 URL 需要等待重新抓取；希望加快处理时，可在 Google Search Console 或 Bing Webmaster Tools 中申请移除博客 URL。若需要限制谁能阅读，应另行配置访问控制，例如 Cloudflare Access。

## 主题维护

主题包含壁纸配置输出、资源路径处理等本地定制，依赖由根目录统一安装，无需再到主题目录执行 `npm install`。更新主题时先比较上游差异，保留定制并运行 `npm run test-build`。

主题遵循 [GPL-3.0](themes/anzhiyu/LICENSE)。历史文档和被移除的工具可从 Git 历史查阅。
