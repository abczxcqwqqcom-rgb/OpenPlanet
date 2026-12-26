<h1 align="center">开源星球 · OpenPlanet</h1>

<p align="center">10 个分类，50 个精选 GitHub 项目。按用途搜索，查看中文介绍和上手建议。</p>

<p align="center">
  <strong><a href="https://abczxcqwqqcom-rgb.github.io/OpenPlanet/">🌐 在线体验开源星球 ↗</a></strong>
  &nbsp; · &nbsp;
  <a href="docs/mobile.webp">手机首页</a>
  &nbsp; · &nbsp;
  <a href="docs/detail.webp">项目详情</a>
  &nbsp; · &nbsp;
  <a href="docs/dark.webp">深色模式</a>
</p>

[![点击打开开源星球。首页提供中文搜索、分类筛选和项目卡片。](docs/desktop.webp)](https://abczxcqwqqcom-rgb.github.io/OpenPlanet/)

## 从一个问题开始

- 想把手机上的照片发给电脑？搜「手机传文件」，打开 LocalSend 卡片查看连接方法。
- 想录制一段课程？搜「录屏 直播」，查看 OBS Studio 的上手建议。
- 想找中文算法教程？搜「中文 算法」，打开 Hello 算法的在线教材。

点击卡片右上角的书签，将项目加入「我的收藏」。按 `/` 可以快速搜索。用「更多」展开全部分类，或试试顶部的随机探索。

## 数据和隐私

第一版包含 10 个分类、50 个项目。精选推荐按编辑顺序展示，热门排行按收录项目的 GitHub Star 总数排序。数据采集日期见页面底部，最近更新依据 GitHub 仓库的推送日期。简介和上手建议由本站整理，访问第三方网站前请核对来源、系统要求和许可条款。

浏览器直接读取内置的项目快照。收藏和主题偏好保存在当前浏览器的 localStorage 里，不需要登录 GitHub，不会修改你的 GitHub Star。清除站点数据会清除这些设置。

## 开发和打包

使用 Node.js 22.12 或以上版本，项目已在 Node.js 24 上验证。

```sh
npm ci
npm run dev
```

- `npm test` 验证目录内容、搜索、排序与收藏筛选。
- `npm run build` 将页面、数据、字体、图标和插画打包到 `dist/index.html`，可部署到任意静态网站。
- `npm run preview` 在本地预览构建结果。浏览器若限制本地 HTML 文件，请使用此方式。

## 更新项目

在 [src/catalog.js](src/catalog.js) 中修改项目说明、关键词和官网，或参照已有条目增加项目。图标使用 [src/logos](src/logos) 下的文件名，不带扩展名。没有对应品牌图标时会使用通用图形。

如需刷新仓库统计信息，先安装 [GitHub CLI](https://cli.github.com/) 并登录有权读取这些公开项目的账号，然后执行以下命令。

```sh
npm run refresh
npm test
npm run build
```

脚本通过 GitHub GraphQL API 获取仓库数据，全部成功后才会覆盖 [src/stats.json](src/stats.json)。若出现改名、迁移或归档，先核对仓库地址并更新目录。发布新版时使用重新生成的 HTML。浏览这个网站或使用已有快照构建时无需 GitHub CLI。

第三方资源与许可见 [NOTICES.txt](NOTICES.txt)。

## 发布方式

本仓库用 `main` 保存源码，GitHub Pages 从 [`gh-pages` 分支](https://github.com/abczxcqwqqcom-rgb/OpenPlanet/tree/gh-pages)的根目录发布。修改源码后，运行测试和构建，将新生成的 `dist/index.html` 更新到 `gh-pages` 根目录，保留 `.nojekyll`。可在 [Actions](https://github.com/abczxcqwqqcom-rgb/OpenPlanet/actions) 查看部署结果。
