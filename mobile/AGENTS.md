# 朝夕体重 / 朝晩体重 / Daily Weight Mobile 规约入口

`rules_language: zh-CN`

## 必读顺序

1. [仓库根规则](../AGENTS.md)。
2. [共通中文执行入口](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)。
3. 完整读取 [00 核心执行规则](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/00-core-rules.md)，按 [工程标准索引](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/README.md) 与执行入口读取必读和任务相关分册；跨 Feature、架构或高风险任务读取 `01`～`12` 全部正文。
4. 本文件的「当前项目事实」，作为本 App 的项目级补充规约。
5. 完整读取 [App 开发流程与交付边界](../docs/app-development-workflow.md)。组件与样式必须分文件；数据库实施前必须说明设计和变动时间点；页面级切换必须使用 slide；不得使用 InteractionManager；默认只做静态与双端 bundle 检查。
6. 涉及新 UI 或动效时，完整读取 [字体强制规范](../docs/typography-requirements.md)、[新 UI 动画强制实现与验收规范](../docs/ui-animation-requirements.md) 及本次获批 Figma 节点。
7. 涉及业务数据、状态、持久化、统计或备份恢复时，完整读取 [本地数据与 SQLite 强制规范](../docs/local-data-requirements.md) 与对应功能的数据设计；引导方案见 [欢迎与语言记录](../docs/onboarding-implementation.md) 、[体重单位、身高记录](../docs/onboarding-measurements.md) 、[目标体重滑尺](../docs/onboarding-goal-ruler.md) 与 [引导后半程及最终数据库方案](../docs/onboarding-completion.md)。启动或 schema 变更还须读取 [新数据库 v1 与 Splash](../docs/startup-and-database-v1.md)。

规约依赖由本 workspace 声明，物理 hoist 到根 `node_modules` 不改变其所有权。依赖下载地址固定 Git Tag `v0.2.0`；该上游标签的 package 内部版本目前仍为 `0.1.0`，以下载地址和 lockfile 完整性为准。此标签没有通用 `AGENTS.md`，使用上述实际存在的 `AGENTS.zh-CN.md`，不修改上游包文件。

## 当前项目事实

2026-09-06 起从获批空白基线重建；2026-09-07 接通完整三语引导、最终系统通知权限与 SQLite 单事务保存。本表记录当前实现；后续需求逐项建立，不恢复旧文档中的业务与架构假设。视觉与实际运行由产品方验收。

| 项目 | 当前事实 |
| --- | --- |
| 1. 项目身份 | 朝夕体重 / 朝晩体重 / Daily Weight；workspace `mobile/`，package `weight-journal-mobile`；Expo `~57.0.19`、React Native `0.86.3`、React `19.2.3`、npm `11.11.0` workspaces；Expo managed。 |
| 2. 必读文档 | 本文件、上列共通规约、App 开发流程、本地数据规范、字体规范、动画规范及当前功能文档。数据库操作前先说明设计与变动时点；发布事实见三份保留配置。 |
| 3. 目录与别名 | 按需采用共通目录。`app/` 只放路由与 layout；页面放 `features/*/pages/`，默认导出；允许 `index.tsx`。`@/*` 指向 `mobile/*`，`@/assets/*` 指向 `mobile/assets/*`。 |
| 4. 路由导航 | 欢迎 → 语言 → 单位 → 身高 → 目标 → 晨晚提醒 → 隐私 → 通知权限；通知按产品方最新要求放最后。全部使用公开 Native Stack 和 shared/constants/navigation.ts 的 slide；Reduce Motion 立即切换。最终保存成功后由 SQLite 快照驱动 Stack.Protected 移除引导历史，进入 /setup-complete 保存结果页，已完成状态重启恢复；正式首页未实施。 |
| 5. Design Token | shared/constants/designTokens.ts 存放中文 Figma 基准颜色、间距、字号行高和圆角；三语共用。字体资源和动画参数各有独立常量文件。 |
| 6. 字体语言 | Noto Sans SC / Noto Sans JP / Inter 的真实 400、500、700 本地字体由 AppBootstrap 加载并逐个核对 isLoaded；与数据库并行，均成功后才挂载正式首屏，内容 onLayout 后收起原生 Splash。AppText 按实际语言及字符片段分配字体，数字和拉丁字母使用 Inter。页面翻译位于 shared/i18n/translations/，原生 locales/ 保留。 |
| 7. 动效 | 欢迎插画保持完整静态 SVG。所有引导页面使用原生 slide，步骤条 160 ms。身高首次预览 160 cm，仅滑尺选择，已移除轻点输入与键盘；沿用跟手、减速与吸附；采用 Figma 104:475 的暖橘细刻度 #C3542C / 35%，中央线同色不透明，移除三角，长短刻度与中央线底端统一对齐。保留每 5 cm 数字、中央最大 1.6 倍聚焦及最多上移 5 px，参数已迁移到 measurementRuler.ts，身高作用半径 7.5 cm。目标页同样取消键盘，按当前 kg / 斤 / lb 每格 0.1、每 1 单位显示整数标签，聚焦半径 15 格；两页共用 useRuler，目标可见槽位由 useGoalRulerArtwork 在 UI 线程复用。晨晚开关按 Figma 44×24 / thumb 20×20 实现统一 iOS 风格：220 ms 横移/颜色，100 ms 按压延展 4 px，参数在 reminderToggle.ts。动效在专用 Hook，UI 线程更新，无震感；Reduce Motion、后台/离页停止补间。视觉与双端帧率由产品方验收。 |
| 8. 样式基础组件 | React Native StyleSheet.create 只能放独立 .styles.ts；组件文件不含样式声明或静态样式对象，小型私有样式也必须拆分。动态构造见 App 开发流程。 |
| 9. 共通组件目录 | shared/ui 下有 AppText 与 PrimaryButton；feature 内 SetupHeader 为七步统一组合标题/返回与步骤条，复用原组件并迁移既有三页。晨晚 ReminderCard 和 ReminderToggle、通知预览与隐私信息按同一语义共用；静态样式均独立。质量单位换算与当地时间格式在 shared/utils。身高与目标滑尺在本 feature 共用 measurementRuler / useRuler，保留各自业务转换；GoalPicker 与 HeightPicker 只读显示，目标无键盘。 |
| 10. 图片与 SVG | 发布配置引用的 PNG、品牌 SVG 源文件及 `locales/` 保留。保留已有 SVG transformer、Metro 配置与类型声明；新 UI 资产须从获批 Figma 导出。 |
| 11. 数据与状态 | SQLite daily-weight-v1.sqlite / app_settings 单例表，schema 1，唯一持久化事实源。本次重建按明确授权在新库首次初始化时清理 weight-journal.db、daily-weight.sqlite 及其附属文件和四个已知旧提醒，不迁移旧数据。后续检查版本、实际结构、完整性并保留新设置，不再次清理；未来继续同文件迁移。语言、单位、身高、目标（整数克，滑尺按当前单位 0.1 步进，换单位不回写舍入值）、晨晚开关与当地分钟先存内存草稿，只有最后通知页任一操作才统一事务提交及标记完成。160 cm / 58.0 kg 预览不自动成为填写值；跳过为 NULL。身高范围仍暂按 100–250，尚待产品方业务范围确认。系统授权观察、requested/skipped、通知安排状态独立于开关存储。字段、约束、时点及失败重试见 onboarding-completion.md 与 startup-and-database-v1.md。 |
| 12. 控制流 | UI → Controller/草稿 setter；最终按钮 → useCompletionController → completeOnboarding → 权限 adapter → settings 单事务 → SQLite 快照 → 完成入口。Settings feature 经 index.ts 明确公开合同供 startup/onboarding 使用；私有 SQL、原生通知 adapter 不进入 UI。AppSettingsProvider 仅持有数据库读取快照，启动/前台串行重新核对权限与本地通知。没有 Repository class、EventBus 或空转转发链。 |
| 13. 复用策略 | 先搜索 feature、shared、Token 与消费者；按相同语义和变化原因复用。已删除旧实现不作为强制复用候选。 |
| 14. 平台配置 | app.json、eas.json、store.config.json 及引用资源保持原样；真实 safe area 位于导航动画外，使用深色系统状态栏，不绘制设备示意 UI。原生运行与视觉由产品方确认。 |
| 15. 性能 | 原生 Splash 期间并行检查既有九份字体与单例 SQLite，均成功且首屏布局后才隐藏；无人工延时，失败显示可重试界面。不逐步写数据库。滑尺位移/数字与开关动效在 UI 线程，React 不逐帧更新。通知最多协调两条稳定标识的每日任务，未变的安排不重复创建；新前台请求会在当前协调后再次读取，避免发布旧权限。无 InteractionManager；非紧急长任务按 requestIdleCallback 小批次规范处理，本轮无需空转调度。 |
| 16. 测试 | 根 Vitest 4.1.11、Node 环境，匹配 mobile/**/*.test.{ts,tsx}。保留语言解析、混排字体两份纯逻辑测试；旧自定义转场及对应测试已删除。按产品方“仅静态与 bundle”要求未执行运行型测试。Component / E2E 工具未新增。 |
| 17. 安全隐私 | 用户数据仅在本地 SQLite。通知权限仅最后“允许”动作请求；跳过只查询，拒绝不阻止保存。晨晚开关与权限独立；SDK 查询失败为 unknown/NULL，不能冒充 denied。无远程推送 token 请求、服务器或云同步；本地通知是从已保存设置可重建的系统安排。未新增权限配置或依赖。 |
| 18. 依赖 | 技术栈与现有依赖版本保留；Mobile 运行时依赖只声明在本 workspace，Biome / Vitest 位于根目录；新增依赖先获批准。 |
| 19. Figma | 文件 YCvqTu5HwjEMYf5p2YEwTO；三语共用中文视觉参数。只给中文/source 名称时自行定位日英原文，禁止自译冒充。八页共二十四个节点见三份引导记录；隐私/通知的顺序与按钮按用户最新要求覆盖原稿。保存结果页为当前完成反馈边界，不冒充 Figma 首页。 |
| 20. 验证命令 | Codex 默认仅 npm run check、npm run typecheck 与 iOS/Android expo export bundle。不得默认执行 npm run ci 扩大检查；不做原生编译、模拟器、实机或浏览器画面检查。产品方可用 npm run start:reset 在开发模式下每次完整启动 / Reload 从 onboarding 开始；仅 __DEV__ 与显式开关同时成立时在 Splash 中清空 v1 设置并撤销已知提醒，Fast Refresh 和本轮引导不重复清理。普通启动 / 正式版本保留数据；细则见 startup-and-database-v1.md 的开发专用重置合同。实际运行及视觉验收由产品方负责。 |
| 21. 禁止事项 | 不恢复旧业务代码与过期规则，不修改三份发布配置，不以空白页推导正式 UI，不自行添加业务能力、依赖或健康建议。 |
| 22. 已批准边界 | 完整三语 onboarding；身高默认 160 cm、仅滑尺选择与数字聚焦，最新 104:475 暖橘刻度结合整数标签、无三角且全部底端对齐；目标体重同样仅滑尺选择，按当前 kg / 斤 / lb 的 0.1 步进并共用手势与聚焦；Figma 外观的 iOS 风格开关；真实系统通知权限；最后任一选项单事务保存整套设置，前面不落库；独立记录系统权限和提醒偏好，完成后按条件安排本地通知。最新授权清理已知旧数据，以新 v1 为基准；Splash 等字体和数据库检查及内容布局就绪。欢迎静态，页面 slide，组件/样式分离，数据库设计提前说明，验证仅静态与双端 bundle。首页范围未回复，先用设置保存结果收尾；体重记录、备份与正式设置页面未实施。 |
