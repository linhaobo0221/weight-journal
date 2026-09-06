# 朝夕体重 / 朝晩体重 / Daily Weight Codex 入口

`rules_language: zh-CN`

本仓库使用 React Native、Expo 与 Expo Router，所有移动端代码位于 `mobile/`。2026-09-06 产品方批准移除旧实现，以可启动的空白页作为新 UI 重建起点。

生成或修改 `mobile/` 代码前，必须按顺序完整读取：

1. 本文件
2. [mobile/AGENTS.md](mobile/AGENTS.md)
3. `mobile/AGENTS.md` 指定的 `react-native-code-rules` 核心规则、工程标准分册与当前项目事实
4. [App 开发流程与交付边界](docs/app-development-workflow.md)：组件与样式分文件、数据库设计先说明、三语 Figma 查找及检查范围
5. 涉及新 UI 或动效时，完整读取 [字体强制规范](docs/typography-requirements.md)、[新 UI 动画强制实现与验收规范](docs/ui-animation-requirements.md) 及本次获批 Figma 节点
6. 涉及业务数据、状态、持久化、统计或备份恢复时，完整读取 [本地数据与 SQLite 强制规范](docs/local-data-requirements.md) 与对应功能的数据方案

## 仓库边界

- 根目录只放 workspace 管理、仓库级工具链、lockfile、文档和配置；使用 npm workspaces。
- React Native / Expo 代码、运行时依赖、资源和测试只放在 `mobile/`。
- Biome、Vitest 等仓库级工具声明在根目录 `devDependencies`；业务代码不得依赖根目录工具包。
- 共通规约由 `mobile/package.json` 固定到 Git Tag `v0.2.0`；不得复制或直接修改已安装包的规则正文。
- 本次重建保留技术栈与已有依赖；旧业务、数据层、UI、测试及过期文档已移除，不作为新实现的要求。
- 核心数据原则已确认：所有用户数据只保存在设备本地，SQLite 是唯一业务数据事实源（single source of truth）；界面状态、缓存和派生统计均以 SQLite 为准，不上传用户数据或进行自动云同步。完整要求见本地数据规范。
- `mobile/app.json`、`mobile/eas.json`、`mobile/store.config.json` 是产品方明确要求保持原样的发布配置；其引用的图标、启动图和本地化文件也必须保持有效。
- 正式 UI 以新 Figma 文件 `YCvqTu5HwjEMYf5p2YEwTO` 的获批节点为视觉事实源。空白页只是启动占位，不是设计基线。
- 字体为强制要求：中文使用 Noto Sans SC，日文使用 Noto Sans JP，任何语言画面中的英文、拉丁字母和数字使用 Inter；混排必须逐段设置，语言选项按文字本身的语言匹配。完整规则见字体规范。
- 动画规范是后续新 UI 交付的必需要求；新增动画依赖须先获得产品方明确 approve。
- 本地 SQLite 持久化选型已获批准；未经明确批准，不新增第三方依赖、真实 API、其他持久化方案、Analytics 或健康建议规则。
- 组件与样式必须分文件；静态和动态样式构造放对应 .styles.ts，连续动画绑定放专用 Hook。小型样式同样适用，不采用共通规约中的同文件例外。
- 数据库操作实施前，必须先向产品方说明并在功能文档记录表结构、约束、迁移、读写边界、数据库变动时间点、事务及失败处理。连续引导逐步编辑草稿，最终完成统一事务保存；不得每步写入正式设置。
- 后续产品方只提供中文 Figma 节点时，Codex 自行查找同文件日英对应页并更新三语翻译；三语共用中文稿的设计参数。完整流程见 App 开发流程。
- Codex 默认只执行静态检查及 iOS、Android bundle 检查；不做原生编译、模拟器、实机或浏览器画面检查。运行与视觉验收由产品方负责，不能把 bundle 通过当成原生验收通过。
