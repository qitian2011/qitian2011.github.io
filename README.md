# 齐天博客

个人技术博客，记录 AI、编程、科技与网络的实践，也把踩过的坑整理成能直接照着做的教程。

**在线阅读 → [qitian2011.github.io](https://qitian2011.github.io/)**

[![Deploy to GitHub Pages](https://github.com/qitian2011/qitian2011.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/qitian2011/qitian2011.github.io/actions/workflows/deploy.yml)

## 已发布

- [UsbEAm Hosts Editor 使用说明（附官方下载）](https://qitian2011.github.io/posts/usbeam-hosts-editor/) —— 测延迟、测速、写 hosts，以及为什么代理开着的时候它经常白忙一场
- [Steam 下载 0 KB/s：关掉代理后反而更慢的排查全过程](https://qitian2011.github.io/posts/steam-download-slow/) —— 从下载日志定位到 WinINET 残留代理地址

## 技术栈

| 项目 | 说明 |
| --- | --- |
| [Astro](https://astro.build/) 5 | 静态站点生成，默认零 JS，按需水合 |
| [Fuwari](https://github.com/saicaca/fuwari) | 博客主题，提供布局、搜索、目录、代码高亮 |
| Svelte 5 | 交互组件（主题切换、归档面板、搜索） |
| Tailwind CSS 3 | 原子化样式，配色由单一 `--hue` 派生 |
| Pagefind | 构建时生成全文搜索索引 |
| pnpm 9.14.4 | 包管理器，版本由 `packageManager` 字段锁定 |

## 本地开发

需要 Node 20+ 和 pnpm。

```bash
pnpm install
pnpm dev        # 开发服务器，默认 http://localhost:4321
pnpm build      # 构建 + 生成搜索索引，产物在 dist/
pnpm preview    # 预览构建结果
```

## 目录结构

```
├─ .github/workflows/deploy.yml   # 推送 main 后自动构建并发布到 Pages
├─ public/                        # 原样拷贝的静态资源
├─ src/
│  ├─ assets/images/              # 会被 Astro 压缩优化的图片
│  ├─ components/                 # 布局与 UI 组件
│  ├─ content/
│  │  ├─ posts/                   # 文章（Markdown）
│  │  └─ spec/                    # 关于页等固定页面
│  ├─ layouts/                    # 页面骨架
│  ├─ pages/                      # 路由，文件名即路径（tutorials.astro → /tutorials/）
│  ├─ plugins/                    # rehype / remark 插件
│  ├─ styles/                     # Stylus 与全局样式
│  ├─ i18n/                       # 界面文案
│  └─ config.ts                   # 站点配置中心
└─ astro.config.mjs               # 站点 URL 与集成配置
```

## 写一篇新文章

在 `src/content/posts/` 下新建 `.md`，文件名即 URL（`xxx.md` → `/posts/xxx/`）。也可以用 `pnpm new-post 文章标题` 生成模板。

```yaml
---
title: 文章标题
published: 2026-11-28
description: 一句话摘要，会出现在列表和搜索结果里
tags: [标签一, 标签二]
category: 教程
draft: false
---
```

- `category` 写 **教程** 的文章会自动出现在 `/tutorials/` 页面，其它分类归入归档页的筛选列表
- `draft: true` 的文章在生产构建时会被跳过

支持的写作语法（提示块、代码块属性、GitHub 卡片、KaTeX 公式）见站内文章《写作语法速查》。

## 站点配置

标题、副标题、导航栏、头像、社交链接、主题色相都集中在 `src/config.ts`。

主题色相由 `themeColor.hue`（OKLCH 色相角）控制；`fixed: true` 时强制使用配置值，并忽略浏览器本地存储里的旧色相。

## 部署

推送到 `main` 后由 GitHub Actions 自动完成：

```
pnpm install → pnpm build → 上传 dist 产物 → 发布到 GitHub Pages
```

仓库的 Pages 发布源设为 **GitHub Actions**（`build_type: workflow`），不是分支直出。因此 **不要把 `dist/` 提交进仓库**，它已在 `.gitignore` 中。

## 一点约定

- 全站中文，界面文案在 `src/i18n/languages/zh_CN.ts`
- 正文只写具体步骤和验证过的参数，不写「某某技术很强大」这类看完还是不会动的句子
- 需要构建优化的图片放 `src/assets/images/`；需要原样输出的放 `public/`

## 版权

文章内容版权归作者所有，未经许可请勿转载。站点基于 [Fuwari](https://github.com/saicaca/fuwari)（MIT）构建，主题部分的许可随上游。

---

<sub>本仓库的 `README` 同时作为站点源码说明。主题的完整上游文档见 [docs/](docs/)。</sub>

