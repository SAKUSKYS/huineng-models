# 汇能智能三维模型

**© 2026 SAKUSKY · 非商业许可**　[许可范围](LICENSE) · [非商业条款](LICENSES/HSL-NC-1.0.md) · [商业条款](LICENSES/HSL-Commercial-1.0.md) · [第三方声明](THIRD_PARTY_NOTICES.md)

自有代码及资料按 HSL-NC 1.0 授权个人学习、非商业研究和本地修改。商业使用、对外分发及生产部署须另行取得授权。第三方内容适用原许可。

> HSL 1.1 预备修订：[新版非商业条款](LICENSES/HSL-NC-1.1.md) · [新版商业条款](LICENSES/HSL-Commercial-1.1.md) · [发布切换说明](LICENSES/HSL-1.1-ADOPTION.md) · [贡献指南](CONTRIBUTING.md)。尚未正式生效，当前授权不变。商业许可请通过项目官方联系渠道申请，也可在 Issues 发起不含敏感材料的联系请求。

本仓库保存三维看板代码、设备预览和 Blender 源文件。与同版本的 huineng-platform 配套使用。

## 还原目录

在开发工作目录中将平台工程放到“汇能智能”下，按下表合并文件。保留同名目录内的其他文件。

| 仓库路径 | 原始位置及还原目标 |
| --- | --- |
| `src/twin/` | `汇能智能/src/twin/` |
| `public/twin-preview/` | `汇能智能/public/twin-preview/` |
| `public/twin-tiles/` | `汇能智能/public/twin-tiles/` |
| `scripts/render-twin.mjs` | `汇能智能/scripts/render-twin.mjs` |
| `内部资料/三维模型/` | `内部资料/三维模型/` |

完成合并并安装平台依赖后，可在 `汇能智能/` 下运行 `node scripts/render-twin.mjs` 从前端模型重新生成两组 WebP 图片。默认使用 Edge，也可通过 `HUINENG_TEST_BROWSER` 指定兼容浏览器的可执行文件。

Blender 源文件保留正式保存版本，排除自动备份。`内部资料/` 与 `汇能智能/` 同级，可与同版本的 huineng-docs 合并。


[六仓还原步骤与脚本](https://github.com/SAKUSKYS/huineng-platform/tree/dev-20261226.4/workspace) · 许可快照 `dev-20261226.4`
