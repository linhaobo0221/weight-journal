# 欢迎与语言选择开发记录

2026-09-07 最新进展：已接通完整引导、最后通知权限和 SQLite 最终单事务保存，见 [后半程与数据库方案](onboarding-completion.md)。本文保留欢迎/语言阶段及后续视觉调整的历史记录。

本记录范围：欢迎页、语言选择页及两页之间的前进与返回；中日英共用实现。后续已接通单位与身高页，其草稿字段、交互、三语节点及本次验证单独见 [单位与身高开发记录](onboarding-measurements.md)。

## 数据方案与变动时间点

2026-09-06 根据产品方要求，在调整数据库代码前说明：连续引导使用内存草稿，最终完成时统一事务提交。本轮尚未实现最终完成页，因此 **不打开 SQLite、不创建数据库或业务表、不执行迁移，也不写入语言设置**。

| 动作 | 本轮行为 | SQLite 变动 |
| --- | --- | --- |
| 启动 | 加载本地字体；草稿语言初始为“跟随系统” | 无 |
| 开始设置 | 进入语言页 | 无 |
| 选择语言 | 更新引导草稿并立即预览三语文案 | 无 |
| 返回欢迎 / 再进入语言 | 保留当前内存草稿 | 无 |
| 重启 | 丢弃未提交草稿，重新跟随系统 | 无 |
| 语言页“下一步” | 已接通单位页；随后可进入身高页 | 无 |
| 最终完成（后续任务） | 校验全部步骤，以一个事务保存完整设置及完成标记 | COMMIT 成功后才算完成 |

当前持久化 schema 版本：**未建立**。当前表、字段、索引和迁移：**无**。已移除本轮早期的“每次语言选择立即 UPDATE”实现，避免提交半份引导结果；该实现没有作为发布 schema 交付，不建立无对应发布版本的迁移。

后续设计方向：用单例设置记录保存完整引导结果，其中语言偏好只保存 system / zh-CN / ja / en，实际系统语言通过系统 API 派生；完成标记与设置必须在同一事务。其他步骤的字段、单位编码、值域、空值规则、版本和 SQL 须在读取获批页面后，按 [开发流程第 2 节](app-development-workflow.md#2-数据库设计必须先说明再实施) 提交完整设计，再建立首个 schema。当前不提前建一张不完整的设置表。

草稿不是已保存业务事实，也不写入 AsyncStorage、JSON 或另一种持久化状态容器；SQLite 唯一事实源原则继续有效。

## Figma 与代码对应

| 功能 | 中文 | 日文 | 英文 | 代码 |
| --- | --- | --- | --- | --- |
| 欢迎 | [103:216](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-216) | [108:3509](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3509) | [108:8673](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8673) | mobile/features/onboarding/pages/WelcomePage.tsx |
| 语言 | [103:252](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-252) | [108:3527](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3527) | [108:8691](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8691) | mobile/features/onboarding/pages/LanguagePage.tsx |

后续只提供中文节点时的自动查找与翻译要求见 [开发流程第 3 节](app-development-workflow.md#3-figma-三语实现流程)。

## 复用与文件边界

- 开始前已搜索 feature、shared、Token 和翻译目录；空白基线未发现语义匹配实现。
- 颜色、字体、间距、圆角及动效参数进入 mobile/shared/constants/。AppText 与 PrimaryButton 属于明确的设计系统 primitive。
- 引导标题、滚动布局、步骤条和晨昏图形保留在 onboarding feature；欢迎、语言页面共用结构与资源。语言和单位的单选行共用 shared/ui/RadioOption；引导和设置语言页再共用 LanguageOptions 的四项顺序、字体和单选组语义，引导保留 6 的行间距及内存草稿合同，设置按 [独立语言合同](settings-language.md) 保存；步骤条显式接收当前步骤。
- 页面和组件分别使用同目录 .styles.ts；路由只接线，动画生命周期由专用 Hook 负责。
- 语言动作路径：选项点击 → 引导 Provider 更新草稿 → 根据草稿及系统 locale 派生语言 → 读取三语翻译与字体片段 → 页面即时预览。没有异步提交或持久化副作用，不创建空转 Use Case / Repository。

## 静态视觉与资产

- 基准设计为 393 × 852；设备示意的状态栏和底部 Home 指示条由系统负责，不绘制假的系统 UI。
- 页面使用真实 safe area，内容顶部间距 8、左右间距 24；长文案或小屏采用自然增高及滚动，底部操作保持可达。
- 三语设计复用中文稿的视觉参数。日英源稿有少量行高与文本框高度差异，依据产品方“设计全部一样”的指示采用同一套样式，仅文本长度及实际字体导致自然换行。
- 字体资源使用既有依赖内的 Noto Sans SC、Noto Sans JP、Inter，各加载真实 400 / 500 / 700；正式文字等待资源加载完成。启动资源失败才显示可重试的系统错误 UI，不能视为正式字体的 fallback。
- translations 中 welcome、language 来自六个 Figma 节点；common 是 Figma 未定义的启动失败与返回可访问性文案，独立维护三语，不冒充设计原文。
- 按钮使用 88:60 Default 和 88:62 Pressed 的背景与圆角；语言选项对应 102:172 / 102:175。
- 本地 SVG 来源：晨昏底色 108:3080、太阳/光圈 108:3082、夜色 108:3086、月亮/星点 108:3089、返回图标 107:1642。原始 SVG 路径来自 MCP 导出；本轮重新读取夜色节点并恢复 horizon-night.svg，精确保留原始弧形分界与填色。已删除波浪几何 JSON、路径模型、播放 Hook 及参数；旧关键帧 JSON 不再使用。未重新加入夜色区域内部细线。

## 欢迎插画静态呈现 / M02

2026-09-06 产品方最新授权：从 UI/UX 角度判断静态或波浪哪个更适合；若静态更好，允许移除动画。当前选择欢迎插画静态呈现：晨晚分区和原始弧线已经表达产品概念，页面的主要任务是理解文案并开始设置，装饰波动没有提供额外状态信息。此为基于当前页面目的的设计判断，未进行用户实验；动效用于反馈和导航的原则参考 [NN/g：The Role of Animation and Motion in UX](https://www.nngroup.com/articles/animation-purpose-ux/)。

欢迎 M01 已取消，覆盖此前振幅 18、单向 30 秒波浪及太阳 / 月亮淡入要求。字体资源就绪、欢迎页可见时，底色、原始夜色曲线、太阳与光圈、月亮与星点及文字完整显示；普通模式与 Reduce Motion 共用同一静态插画，返回及前后台切换无播放状态。Figma 静态设计继续作为事实源，未修改 Figma 画布、三语文案或排版样式；尚未实施的今天 M01 不在本次取消范围。

复用关系为 WelcomePage → HorizonCard → 原始 SVG 图层；组件只负责组合，样式继续位于 HorizonCard.styles.ts。夜色路径为节点 108:3086 的 `M0 161C115 125 230 197 345 161V322H0V161Z`，填色为 `#29344B`。删除 useHorizonReveal、horizonPath、horizon-geometry.json 和 motion.M01；不保留计时器、逐帧属性绑定或无消费者的播放逻辑。开始按钮仍直接导航，语言选项仍更新内存草稿；无新增组件、业务层、依赖或数据库变动。

M02：从 expo-router 导入公开 Native Stack，复用 shared/constants/navigation.ts 的 slide_from_right。正常模式前进从右侧滑入、返回反向滑动、replace 使用 push 方向；iOS 使用原生 push / pop，Android 使用原生横向 slide。时长和曲线由原生导航负责，未伪称双端同一毫秒数。步骤条当前段仍为 160 ms；Reduce Motion 时页面和步骤立即切换。真实 safe area 位于导航内容外，内容使用不透明纸色背景。

导航栈统一负责 iOS 返回手势、取消、Android 系统返回及转场生命周期；页面没有第二套位移/透明度动画。欢迎插画不依赖动效偏好；系统偏好仍影响后续转场及步骤条。已经开始的原生转场由原生导航结束，不在 JS 中强行改写途中状态。按钮按下反馈继续保留。

### InteractionManager 警告修复

实际调用源为当前安装的 Expo Router JS Stack：react-navigation/stack/views/Stack/Card.js 在转场起止调用 InteractionManager.createInteractionHandle / clearInteractionHandle，访问 React Native 已弃用 API 时产生警告。业务代码没有 InteractionManager 或待迁移的延后长任务。

此前已切换到现有依赖提供的 Native Stack，删除旧 JS Stack 转场、自定义插值模型及其测试文件；本次静态调整继续保留该修复。没有修改 node_modules、屏蔽警告、新增依赖或添加无用途的 requestIdleCallback 包装。今后长任务须拆分并使用空闲回调，见 [开发流程第 6 节](app-development-workflow.md#6-禁止继续使用-interactionmanager)。本轮没有数据库或持久化变动。

## 验证记录

以下是 2026-09-06 欢迎插画改为静态时的阶段记录，不能当作新增单位与身高后的检查结果；最新检查见 [单位与身高记录](onboarding-measurements.md#验证)。

| 项目 | 结果 |
| --- | --- |
| npm run check | 通过，59 个文件，无格式或 lint 问题 |
| npm run typecheck | 通过 |
| git diff HEAD --check | 通过，包含暂存与未暂存的已跟踪改动 |
| 样式分离、翻译与持久化边界静态核对 | 17 个组件/入口文件、12 个独立样式文件，无组件内 StyleSheet.create 或内联静态样式；三语各 27 个键且键集一致；当前源码无持久化入口 |
| 发布配置与依赖差异 | 三份保留发布配置、原生 locales、manifest、lockfile、三语翻译及 HorizonCard.styles.ts 均未修改 |
| iOS bundle | expo export 成功，Hermes bundle 3,057,792 bytes |
| Android bundle | expo export 成功，Hermes bundle 3,227,580 bytes |
| 双端 source map 与源码一致性 | 均包含 NativeStackView.native 及静态 horizon-night.svg；HorizonCard、motion、AppBootstrap 源文与最终工作区一致；不包含旧波浪模型、Hook、几何 JSON 或 JS Stack 模块 |
| 静态插画与已删模块引用审查 | 夜色 SVG 的 viewBox、唯一填充路径及颜色与本轮 MCP 导出一致；组件无装饰动画绑定，源码无已删波浪模块或 motion.M01 引用 |
| 警告与转场源码核对 | App 源码无 InteractionManager / JS Stack 调用；Native Stack slide 配置与步骤条 Hook 保留 |

双端产物目录：/tmp/weight-journal-static-welcome。使用 expo export --platform ios --platform android --source-maps 导出，包含两端 Hermes bundle 与 source map，以及九份正式字体资源；未新增依赖。导出仅出现终端颜色环境变量提示，无打包错误。Source map 核对证明静态资源已打包、旧波浪模块与 JS Stack 已退出依赖图，不等于实机运行或视觉验收。

按产品方要求，未执行原生编译、模拟器、实机、浏览器、录屏或运行型测试；保留的两份语言/字体纯逻辑测试文件没有运行，不将其记作通过。

产品方后续确认：欢迎页首帧完整显示静态插画，首次进入、返回与前后台切换均无波动或装饰淡入。页面 slide、手势、系统返回、Reduce Motion、三语排版与草稿行为仍按原验收边界。当前不声明视觉或原生运行验收通过。
