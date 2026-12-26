# 汇能智能三维模型 · 第三方声明

本仓库通过同版本 `huineng-platform` 安装依赖。以下版本取自该仓库的 `package-lock.json`。还原后，锁文件位于 `汇能智能/` 下。HSL-NC 和 HSL-Commercial 不改变这些组件原有的许可。

| 引用位置 | 组件及版本 | 许可与署名 |
| --- | --- | --- |
| `src/twin/viewer.ts`、`geometryParts.ts`、`exportModel.ts` | `three` 0.180.0，含 OrbitControls、RoundedBoxGeometry、GLTFExporter | MIT · Copyright © 2010-2025 three.js authors |
| `src/twin/` 下的 Vue 组件 | `vue` 3.5.47 | MIT · Copyright (c) 2018-present, Yuxi (Evan) You |
| `src/twin/TwinViewport.vue` 等组件 | `lucide-vue-next` 0.468.0 | [Lucide](https://lucide.dev/license) 贡献者（2022，ISC），含 Cole Bemis 的 Feather 部分（2013–2022，MIT） |
| `scripts/render-twin.mjs` 生成 WebP 预览 | `vite` 6.4.6、`playwright-core` 1.66.0 | 分别为 MIT、Apache-2.0 |

分发含上述库或图标的前端时，随包保留对应的版权、许可及声明。可从组装后 `node_modules/` 中各包的 `LICENSE` 或 `LICENSE.md` 取得。若同时分发 Playwright，另保留适用的 `NOTICE` 和 `ThirdPartyNotices.txt`。

`内部资料/三维模型/` 保存两份 Blender 工程文件。仓库未附 Blender 程序。上表记录看板和渲染脚本的依赖，不据此认定工程文件、预览图或其中素材的许可。
