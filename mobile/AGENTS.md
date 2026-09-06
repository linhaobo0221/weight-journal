# 朝夕体重 / 朝晩体重 / Daily Weight Mobile 规约入口

`rules_language: zh-CN`

## 必读顺序

1. [仓库根规则](../AGENTS.md)。
2. [共通中文执行入口](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)。
3. 完整读取 [00 核心执行规则](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/00-core-rules.md)，按 [工程标准索引](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/README.md) 与执行入口读取必读和任务相关分册；跨 Feature、架构或高风险任务读取 `01`～`12` 全部正文。
4. 本文件的「当前项目事实」，作为本 App 的项目级补充规约。
5. 完整读取 [App 开发流程与交付边界](../docs/app-development-workflow.md)。组件与样式必须分文件；数据库实施前必须说明设计和变动时间点；默认只做静态与双端 bundle 检查。
6. 涉及新 UI 或动效时，完整读取 [字体强制规范](../docs/typography-requirements.md)、[新 UI 动画强制实现与验收规范](../docs/ui-animation-requirements.md) 及本次获批 Figma 节点。
7. 涉及业务数据、状态、持久化、统计或备份恢复时，完整读取 [本地数据与 SQLite 强制规范](../docs/local-data-requirements.md) 与对应功能的数据设计；引导的当前方案见 [欢迎与语言选择开发记录](../docs/onboarding-implementation.md)。

规约依赖由本 workspace 声明，物理 hoist 到根 `node_modules` 不改变其所有权。依赖下载地址固定 Git Tag `v0.2.0`；该上游标签的 package 内部版本目前仍为 `0.1.0`，以下载地址和 lockfile 完整性为准。此标签没有通用 `AGENTS.md`，使用上述实际存在的 `AGENTS.zh-CN.md`，不修改上游包文件。

## 当前项目事实

2026-09-06 从获批空白基线重建欢迎页与语言选择页。本表记录当前实现；后续需求逐项建立，不恢复旧文档中的业务与架构假设。视觉与实际运行由产品方验收。

| 项目 | 当前事实 |
| --- | --- |
| 1. 项目身份 | 朝夕体重 / 朝晩体重 / Daily Weight；workspace `mobile/`，package `weight-journal-mobile`；Expo `~57.0.19`、React Native `0.86.3`、React `19.2.3`、npm `11.11.0` workspaces；Expo managed。 |
| 2. 必读文档 | 本文件、上列共通规约、App 开发流程、本地数据规范、字体规范、动画规范及当前功能文档。数据库操作前先说明设计与变动时点；发布事实见三份保留配置。 |
| 3. 目录与别名 | 按需采用共通目录。`app/` 只放路由与 layout；页面放 `features/*/pages/`，默认导出；允许 `index.tsx`。`@/*` 指向 `mobile/*`，`@/assets/*` 指向 `mobile/assets/*`。 |
| 4. 路由导航 | / 为 WelcomePage，/language 为 LanguagePage；使用公开 expo-router/js-stack 自定义 M02。路由常量在 onboarding/constants/routes.ts。没有 Tab；语言页“下一步”在单位页实现前禁用。 |
| 5. Design Token | shared/constants/designTokens.ts 存放中文 Figma 基准颜色、间距、字号行高和圆角；三语共用。字体资源和动画参数各有独立常量文件。 |
| 6. 字体语言 | Noto Sans SC / Noto Sans JP / Inter 的真实 400、500、700 本地字体由 AppBootstrap 加载；正式文字等待加载完成。AppText 按实际语言及字符片段分配字体，数字和拉丁字母使用 Inter。页面翻译位于 shared/i18n/translations/，原生 locales/ 保留。 |
| 7. 动效 | 欢迎 M01 与欢迎↔语言 M02 已接入，参数及 Reduce Motion 见动画规范；连续动画在专用 Hook，导航插值在独立样式文件。原生实际播放待产品方验收；其他 M 项未实施。 |
| 8. 样式基础组件 | React Native StyleSheet.create 只能放独立 .styles.ts；组件文件不含样式声明或静态样式对象，小型私有样式也必须拆分。动态构造见 App 开发流程。 |
| 9. 共通组件目录 | shared/ui/ 下有 AppText 与 PrimaryButton；引导标题、选项、步骤条、晨昏图形与滚动结构保留在 feature。按同语义、同状态合同抽取，不制造万能组件。 |
| 10. 图片与 SVG | 发布配置引用的 PNG、品牌 SVG 源文件及 `locales/` 保留。保留已有 SVG transformer、Metro 配置与类型声明；新 UI 资产须从获批 Figma 导出。 |
| 11. 数据与状态 | SQLite 仍为唯一持久化业务事实源。当前引导只用 OnboardingDraftProvider 的内存草稿；每步不落库，返回保留，重启清空。当前无数据库运行逻辑、表或迁移；最终完成页实施前先说明完整 schema，最终单事务提交全部设置。 |
| 12. 控制流 | 点击开始直接导航；语言点击直接更新引导草稿，由系统 locale 与草稿派生三语呈现，无持久化副作用。后续最终提交单独建立权威事务编排入口；不创建空转 Use Case / Repository。 |
| 13. 复用策略 | 先搜索 feature、shared、Token 与消费者；按相同语义和变化原因复用。已删除旧实现不作为强制复用候选。 |
| 14. 平台配置 | app.json、eas.json、store.config.json 及引用资源保持原样；真实 safe area 位于导航动画外，使用深色系统状态栏，不绘制设备示意 UI。原生运行与视觉由产品方确认。 |
| 15. 性能 | 启动加载已有包内的九份字体资源；无数据库启动查询。M01 使用 Reanimated，M02 使用原生 Animated 插值，不逐帧更新 React state。真实启动耗时与帧率尚未验收。 |
| 16. 测试 | 根 Vitest 4.1.11、Node 环境，匹配 mobile/**/*.test.{ts,tsx}。本轮保留语言解析、混排字体、转场模型的纯逻辑测试文件，但按产品方“仅静态与 bundle”要求未执行运行型测试。Component / E2E 工具未新增。 |
| 17. 安全隐私 | 用户业务数据仅在本地，不上传或自动同步；SQLite 选型已确认。当前仅内存引导草稿，不读写业务数据库或申请权限；保留发布 plugin 不代表实现了相关功能。 |
| 18. 依赖 | 技术栈与现有依赖版本保留；Mobile 运行时依赖只声明在本 workspace，Biome / Vitest 位于根目录；新增依赖先获批准。 |
| 19. Figma | 新文件 YCvqTu5HwjEMYf5p2YEwTO 是获批来源。以后只给中文节点时，Codex 自行找日英对应页，读取原文更新三语翻译；三语共用中文视觉基准。六个当前节点映射见欢迎与语言选择开发记录。 |
| 20. 验证命令 | Codex 默认仅 npm run check、npm run typecheck 与 iOS/Android expo export bundle。不得默认执行 npm run ci 扩大检查；不做原生编译、模拟器、实机或浏览器画面检查。实际运行及视觉验收由产品方负责。 |
| 21. 禁止事项 | 不恢复旧业务代码与过期规则，不修改三份发布配置，不以空白页推导正式 UI，不自行添加业务能力、依赖或健康建议。 |
| 22. 已批准边界 | 欢迎、语言选择及相互跳转的三语重建；样式必须分文件，数据库设计与写入时点须先说明，检查限静态及双端 bundle。连续引导采用最终统一事务提交，本轮前两页不建立持久化 schema。单位及后续页另行实施。 |
