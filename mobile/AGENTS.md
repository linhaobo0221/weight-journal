# 朝夕体重 / 朝晩体重 / Daily Weight Mobile 规约入口

`rules_language: zh-CN`

## 必读顺序

1. [仓库根规则](../AGENTS.md)。
2. [共通中文执行入口](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)。
3. 完整读取 [00 核心执行规则](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/00-core-rules.md)，按 [工程标准索引](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/README.md) 与执行入口读取必读和任务相关分册；跨 Feature、架构或高风险任务读取 `01`～`12` 全部正文。
4. 本文件的「当前项目事实」，作为本 App 的项目级补充规约。
5. 涉及新 UI 或动效时，完整读取 [字体强制规范](../docs/typography-requirements.md)、[新 UI 动画强制实现与验收规范](../docs/ui-animation-requirements.md) 及本次获批 Figma 节点。
6. 涉及业务数据、状态、持久化、统计或备份恢复时，完整读取 [本地数据与 SQLite 强制规范](../docs/local-data-requirements.md)。

规约依赖由本 workspace 声明，物理 hoist 到根 `node_modules` 不改变其所有权。依赖下载地址固定 Git Tag `v0.2.0`；该上游标签的 package 内部版本目前仍为 `0.1.0`，以下载地址和 lockfile 完整性为准。此标签没有通用 `AGENTS.md`，使用上述实际存在的 `AGENTS.zh-CN.md`，不修改上游包文件。

## 当前项目事实

2026-09-06 产品方批准清空旧实现与过期文档。本表记录空白启动基线，后续需求逐项建立，不恢复旧文档中的业务与架构假设。

| 项目 | 当前事实 |
| --- | --- |
| 1. 项目身份 | 朝夕体重 / 朝晩体重 / Daily Weight；workspace `mobile/`，package `weight-journal-mobile`；Expo `~57.0.19`、React Native `0.86.3`、React `19.2.3`、npm `11.11.0` workspaces；Expo managed。 |
| 2. 必读文档 | 本文件、上列共通规约、本地数据规范、字体规范与动画规范；本地存储和 SQLite 唯一数据事实源已确定，具体业务、schema、数据访问边界和键盘方案按对应任务建立；发布事实见三份保留配置。 |
| 3. 目录与别名 | 按需采用共通目录。`app/` 只放路由与 layout；页面放 `features/*/pages/`，默认导出；允许 `index.tsx`。`@/*` 指向 `mobile/*`，`@/assets/*` 指向 `mobile/assets/*`。 |
| 4. 路由导航 | 唯一业务入口 `/`，由根 `Slot` 渲染 `BlankPage`；当前没有 Tab、业务 Stack、Modal、重定向或业务路由常量。 |
| 5. Design Token | 新 UI 的全局 Token 尚未建立；空白页白色背景只是启动占位，不是获批产品颜色。 |
| 6. 字体语言 | 中文必须使用 Noto Sans SC，日文必须使用 Noto Sans JP，任何语言画面中的英文、拉丁字母和数字必须使用 Inter；混排按实际内容分段，语言选项按文字本身的语言匹配。字号与真实字重按获批 Figma，禁止用系统 fallback 替代正式字体；完整要求见字体规范。空白页无文案和字体加载；原生应用名的本地化文件保留。 |
| 7. 动效 | M01–M10、Reduce Motion、三语对应和新依赖批准要求以动画规范为准；当前空白页不播放业务动画。 |
| 8. 样式基础组件 | 使用 React Native `StyleSheet.create`；小型私有样式可同文件。当前仅 `BlankPage`，没有旧 theme、基础控件、表单、键盘或 loading 组件。 |
| 9. 共通组件目录 | 当前为空；复用与抽取按共通规则判断，不预先创建空目录或万能组件。 |
| 10. 图片与 SVG | 发布配置引用的 PNG、品牌 SVG 源文件及 `locales/` 保留。保留已有 SVG transformer、Metro 配置与类型声明；新 UI 资产须从获批 Figma 导出。 |
| 11. 数据与状态 | 所有用户数据只保存在设备本地；SQLite 是唯一业务数据事实源（single source of truth），持久化记录和设置以 SQLite 为准，界面状态、缓存和统计由其读取或派生。已有 `expo-sqlite` 依赖；具体 schema、迁移和访问边界按后续任务建立。旧数据层已删除，当前空白页尚未接入数据库运行逻辑；完整要求见本地数据规范。 |
| 12. 控制流 | 当前只有 Router → `BlankPage`，没有用户动作或业务副作用；后续按真实复杂度选择 Controller / Use Case / Model / Adapter 等边界。 |
| 13. 复用策略 | 先搜索 feature、shared、Token 与消费者；按相同语义和变化原因复用。已删除旧实现不作为强制复用候选。 |
| 14. 平台配置 | `app.json`、`eas.json`、`store.config.json` 保持原样；最低系统版本随现有 Expo 配置，具体设备矩阵待确定。空白页使用原生 `View` 与深色系统状态栏。 |
| 15. 性能 | 当前只关注空白启动；没有业务初始化、数据加载、列表或缓存。未来性能预算与目标设备按任务确定。 |
| 16. 测试 | 根 Vitest `4.1.11`、Node 环境；匹配 `mobile/**/*.test.{ts,tsx}`。旧测试和 mock 已移除；空白基线允许无测试文件，后续按行为和风险补测试。Component / E2E 工具未确定。 |
| 17. 安全隐私 | 产品原则为用户数据仅在本地，不上传服务器、云端或第三方，不进行自动云同步；SQLite 本地持久化选型已确认。空白页尚不读写业务数据或申请权限；新增 API、其他持久化方案、权限及 SDK 仍须明确授权。保留发布配置中的 plugin 不代表当前实现了对应功能。 |
| 18. 依赖 | 技术栈与现有依赖版本保留；Mobile 运行时依赖只声明在本 workspace，Biome / Vitest 位于根目录；新增依赖先获批准。 |
| 19. Figma | 新文件 `YCvqTu5HwjEMYf5p2YEwTO` 是获批 UI 来源；中日英同步。实现前读取完整目标节点、关键状态、变量、资源和对应动画。 |
| 20. 验证命令 | 根目录运行 `npm run check`、`npm run typecheck`、`npm test`、`npm run expo:config`；CI 为 `npm run ci`。按修改范围补双端 bundle 检查；模拟器与设备运行由产品方验收。 |
| 21. 禁止事项 | 不恢复旧业务代码与过期规则，不修改三份发布配置，不以空白页推导正式 UI，不自行添加业务能力、依赖或健康建议。 |
| 22. 已批准边界 | 允许全量删除旧实现并保留空白页；保留动画规范及其参数。已确认所有用户数据仅在本地、SQLite 为唯一业务数据事实源；本次仅更新文档，数据库运行逻辑由后续实现任务接入。原生模拟器与设备验收沿用产品方负责的决定；未来重建任务再更新对应项目事实。 |
