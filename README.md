<h1 align="center">开源星球 · OpenPlanet</h1>

<p align="center">用中文发现 200 个 GitHub 开源项目。10 个分类，每个项目都有用途介绍和上手建议。</p>

<p align="center">
  <strong><a href="https://abczxcqwqqcom-rgb.github.io/OpenPlanet/">🌐 打开开源星球 ↗</a></strong>
  &nbsp; · &nbsp;
  <a href="https://abczxcqwqqcom-rgb.github.io/OpenPlanet/#today">今日推荐</a>
  &nbsp; · &nbsp;
  <a href="https://abczxcqwqqcom-rgb.github.io/OpenPlanet/#ranking">热门排行</a>
</p>

[![打开开源星球。首页提供中文搜索、分类筛选和项目卡片。](docs/desktop.webp)](https://abczxcqwqqcom-rgb.github.io/OpenPlanet/)

<p align="center">
  <a href="docs/mobile.webp">手机首页</a>
  &nbsp; · &nbsp;
  <a href="docs/today.webp">推荐页截图</a>
  &nbsp; · &nbsp;
  <a href="docs/detail.webp">项目详情</a>
  &nbsp; · &nbsp;
  <a href="docs/dark.webp">深色模式</a>
</p>

## 从一个问题开始

| 想做什么 | 搜索词 | 可以试试 |
| --- | --- | --- |
| 把手机照片发到电脑 | 手机传文件 | LocalSend |
| 把两份讲义合成一份 | PDF 合并 | PDFsam Basic |
| 提取截图里的文字 | 图片转文字 | PaddleOCR、Tesseract OCR |
| 录制一段课程 | 录屏 直播 | OBS Studio |
| 从零学习算法 | 中文 算法 | Hello 算法 |

按 `/` 快速搜索，点项目卡片查看「如何上手」和官方入口。点击书签加入「我的收藏」。在分类栏点「更多」可以找到开源游戏、自部署服务等分类。

## 每天看什么

- [今日推荐](https://abczxcqwqqcom-rgb.github.io/OpenPlanet/#today) 每天按北京时间轮换 10 个项目，每个分类 1 个。每类优先从近 90 天有推送的项目中选取累计 Star 数前 7 名，按日期轮换。如果整个分类都没有近期推送，则从该类的 Star 总榜中轮换。
- [热门排行](https://abczxcqwqqcom-rgb.github.io/OpenPlanet/#ranking) 按本站收录项目的累计 GitHub Star 数排序。最近更新指仓库最近一次推送的日期。
- [发现](https://abczxcqwqqcom-rgb.github.io/OpenPlanet/) 默认按编辑精选顺序展示，也支持按 Star 数、最近更新和名称排序。

## 数据更新和隐私

[定时任务](https://github.com/abczxcqwqqcom-rgb/OpenPlanet/actions/workflows/daily.yml) 计划每天北京时间 06:23 运行，GitHub 排队可能延迟。任务读取公开仓库的 Star 数、主要语言和最近推送时间，检查改名、归档及数据完整性，测试通过后更新 [src/stats.json](src/stats.json)。更新失败时保留上次通过验证的数据。页面底部显示实际采集日期。

网页版先展示内置数据，打开时从本仓库的 `raw.githubusercontent.com` 地址检查更新，页面持续打开时每小时再检查一次。浏览器会缓存完整的新数据。网络不可用时仍可使用缓存或内置版本。直接从本地打开下载的单文件 HTML 时使用内置数据。

搜索和筛选都在本地完成。收藏、主题和数据缓存保存在当前浏览器的 localStorage 中，清除站点数据会清除这些记录。网站无需登录，不会修改你的 GitHub Star。访问第三方网站或下载软件前，请核对来源、系统要求和许可条款。

## 开发和打包

使用 Node.js 22.12 或以上版本，项目已在 Node.js 24 上验证。

```sh
npm ci
npm run dev
```

- `npm test` 验证目录内容、搜索、排行、收藏筛选、每日轮换和数据校验。
- `npm run build` 将页面、数据、字体、图标和插画打包到 `dist/index.html`。
- `npm run preview` 在本地预览构建结果。如果浏览器限制打开本地 HTML 文件，可以用此方式预览。

## 维护项目

在 [src/catalog.js](src/catalog.js) 中更新项目说明、关键词和官网。图标使用 [src/logos](src/logos) 下不带扩展名的文件名，或 [src/drawings.js](src/drawings.js) 中的图形名称。新增项目或修改仓库地址后，用已登录的 [GitHub CLI](https://cli.github.com/) 依次执行以下命令。

```sh
npm run refresh
npm test
npm run build
```

脚本通过 GitHub GraphQL API 分批读取仓库信息，全部成功后才会写入数据文件。仓库迁移、归档或停用时，先检查对应条目再重新运行。单独构建已有数据无需 GitHub CLI。也可以在 Actions 中手动运行「刷新 GitHub 项目数据」。

## 发布

源码保存在 `main` 分支。GitHub Pages 从 [gh-pages 分支](https://github.com/abczxcqwqqcom-rgb/OpenPlanet/tree/gh-pages)根目录发布。只有统计数据更新时，网页可以直接读取新数据。修改界面、项目目录或图标后，请重新构建，把 `dist/index.html` 发布到 `gh-pages` 根目录，并保留 `.nojekyll`。可在 [Actions](https://github.com/abczxcqwqqcom-rgb/OpenPlanet/actions) 查看部署结果。

如需将网站发布到自己的仓库，请同步修改 [src/snapshot.js](src/snapshot.js) 的数据地址和本文中的网站链接。第三方资源与许可见 [NOTICES.txt](NOTICES.txt)。
