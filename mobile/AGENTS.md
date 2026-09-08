# 朝夕体重 / 朝晩体重 / Daily Weight Mobile 规约入口

`rules_language: zh-CN`

## 必读顺序

1. [仓库根规则](../AGENTS.md)。
2. [共通中文执行入口](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)。
3. 完整读取 [00 核心执行规则](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/00-core-rules.md)，按 [工程标准索引](../node_modules/@linhaobo0221/react-native-code-rules/docs/zh-CN/README.md) 与执行入口读取必读和任务相关分册；跨 Feature、架构或高风险任务读取 `01`～`12` 全部正文。
4. 本文件的「当前项目事实」，作为本 App 的项目级补充规约。
5. 完整读取 [App 开发流程与交付边界](../docs/app-development-workflow.md)，其中 [Figma UI 还原强制规则](../docs/app-development-workflow.md#figma-ui-fidelity) 是编码与交付前的必查项：逐层检查叶子节点，按 padding、gap 和尺寸语义实现，禁止 minHeight 撑近似布局、机械锁死文字高度或自动缩字兜底。组件与样式必须分文件；数据库实施前必须说明设计和变动时间点；页面级切换必须使用 slide；不得使用 InteractionManager；默认只做静态与双端 bundle 检查。
6. 涉及新 UI 或动效时，完整读取 [项目共通 UI](../docs/shared-ui-patterns.md)、[字体强制规范](../docs/typography-requirements.md)、[新 UI 动画强制实现与验收规范](../docs/ui-animation-requirements.md) 及本次获批 Figma 节点。相同的手势滑尺和键盘输入必须沿用已批准共通风格；数字键盘使用 shared/ui/NumericKeypad.tsx，合同见 [晨晚录入](../docs/weight-recording.md)。晨晚时间编辑见 [引导时间滚轮](../docs/onboarding-reminder-time.md) 和 [设置提醒时间](../docs/settings-reminder-time.md)。
7. 涉及业务数据、状态、持久化、统计或备份恢复时，完整读取 [本地数据与 SQLite 强制规范](../docs/local-data-requirements.md) 与对应功能的数据设计；引导方案见 [欢迎与语言记录](../docs/onboarding-implementation.md) 、[体重单位、身高记录](../docs/onboarding-measurements.md) 、[目标体重滑尺](../docs/onboarding-goal-ruler.md) 与 [引导后半程及最终数据库方案](../docs/onboarding-completion.md)。晨晚体重记录、今天四态及当前 schema 2 见 [晨晚录入方案](../docs/weight-recording.md)。统计页的只读月查询、跨月日差、空状态与临时选中见 [日历方案](../docs/calendar.md)；历史列表 / 日历、单日详情、编辑与删除见 [历史完整流程](../docs/history.md)。启动或 schema 变更还须读取 [新数据库 v1 与 Splash](../docs/startup-and-database-v1.md)。

规约依赖由本 workspace 声明，物理 hoist 到根 `node_modules` 不改变其所有权。依赖下载地址固定 Git Tag `v0.2.0`；该上游标签的 package 内部版本目前仍为 `0.1.0`，以下载地址和 lockfile 完整性为准。此标签没有通用 `AGENTS.md`，使用上述实际存在的 `AGENTS.zh-CN.md`，不修改上游包文件。

## 最高强制：函数层级与代码空行

**MUST × MUST｜2026-09-08 产品方明确要求；新增、修改和存量代码全部适用，违反不得交付。**

1. 禁止在函数体、循环、`map` / `filter` / `reduce`、Effect、事件或动画回调内定义局部命名辅助函数，包括 `function helper()`、`const helper = () => …` 和函数表达式。计算、查找、格式化、校验等函数放在模块顶层，所需数据通过参数传入；不捕获外层业务变量。只有一次简单使用时直接表达，不制造空转包装。
2. React / 原生 API 所需的回调可以直接传给对应 API；组件或 Hook 的响应式事件入口可在 Hook 顶层用 `useCallback` 绑定，必须具有真实的事件或生命周期用途和完整依赖。回调内部仍禁止定义命名辅助函数；不得用 `useCallback`、对象方法或返回函数等语法改写来隐藏可独立的计算。UI 线程的共用计算使用模块顶层 worklet，显式传入共享值与参数。
3. 必须用一个空行分隔不同职责的代码块：导入与声明、类型 / 函数定义、Hook 绑定组、计算阶段、校验分支、循环、异步 / 副作用阶段以及最终返回。多行声明或多行调用与相邻语句留空行；只允许同一职责的短声明连续排列，最多四条，职责不同仍须分组。注释紧贴所属代码，分组空行放在注释之前。
4. UI 的独立 JSX 区块、样式中不同的规则对象也要留空行；同一组件的连续 props、同一对象的短字段无需逐项加空行。不使用连续空白行制造松散排版；不能只通过 Formatter 就宣称完成可读性检查。
5. 完整规则、反例、正例和执行命令见 [App 代码结构与空行](../docs/app-development-workflow.md#app-code-style)。`npm run check` 必须通过语法树检查，并人工复核函数职责、React 依赖、worklet 线程与代码分组。禁止跳过检查、屏蔽诊断或建立存量文件白名单。

## 七项可读性强制规约

2026-09-08 产品方批准追加，适用于全部逻辑、UI、Hook、样式、路由和测试，与上面的函数层级 / 空行要求同时生效：

1. 命名表达业务含义；重量、时间等易混数值标明单位，布尔值表达可判断的条件。
2. 条件与循环始终使用大括号；先处理失败、缺失和退出条件，再顺序展开正常路径。
3. 禁止嵌套三元；复杂分支用具名条件或模块顶层函数，保留原有判断优先级。
4. 连续同类型参数、多个布尔值或职责不同的长参数列表改为具名对象；简单明确的参数及外部 API 合同不机械改写。
5. 核心模型、工具、API 和 Use Case 显式声明输入输出类型、单位与缺失含义；纯函数不修改调用方数组、对象或 Map，不用 `any`、断言或虚假默认值掩盖问题。
6. 文件依次组织导入、类型 / 常量、内部顶层辅助函数、公开入口；Hook 按状态、派生、动作和生命周期分组，以实际依赖和执行顺序为先。
7. 中文注释解释业务原因、公式、边界与异步 / 线程约束，随代码维护；不逐句翻译语法，不保留失效说明。

完整正例、边界与执行方式见 [App 可读性规约](../docs/app-development-workflow.md#app-readable-code)。`npm run check` 必须通过，命名、参数语义、纯度和注释仍须逐项人工审查，不能以格式通过代替。

## 当前项目事实

2026-09-06 起从获批空白基线重建；2026-09-07 接通完整三语引导、最终系统通知权限与 SQLite 单事务保存，随后接入晨晚体重录入 / 编辑及今天四态。本表记录当前实现；后续需求逐项建立，不恢复旧文档中的业务与架构假设。视觉与实际运行由产品方验收。

趋势与日历可按产品方授权预览共用的内存假数据：mobile/.env 中 EXPO_PUBLIC_TRENDS_MOCK、EXPO_PUBLIC_CALENDAR_MOCK 各自为 1 时启用，0 或未设置回到 SQLite；不得改用源码布尔常量控制。样例由 records/data/mockWeightScenarios.ts 定义、mockWeightRecords.ts 转换，EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO 选择固定场景与预览日期，仅两个 Controller 显式选择，不写库、不混合真数据；真实数据规则仍适用于关闭 mock 后的两页以及今天、录入和设置。完整边界见 [mock 合同](../docs/weight-recording.md#趋势与日历的-mock-开关及数据边界)。

持续保留产品方已确认的身高 / 体重单位基线对齐、晨晚大时间靠左且垂直居中、小时 / 分钟滚轮数字双轴居中、目标标签左上及数值自身居中，以及三语翻译。HeightPicker / GoalPicker 共用 MeasurementReadout；时间字段使用原生垂直居中并取消固定段落行高，时间轮保持 38 行距。后续布局按 [Figma UI 还原强制规则](../docs/app-development-workflow.md#figma-ui-fidelity) 校正，历史回滚不再作为冻结旧高度、间距或安全区处理的依据；仍不得擅自引入紧凑布局或单行标题适配。见 [数值对齐](../docs/shared-ui-patterns.md#数值对齐)。

| 项目 | 当前事实 |
| --- | --- |
| 1. 项目身份 | 朝夕体重 / 朝晩体重 / Daily Weight；workspace `mobile/`，package `weight-journal-mobile`；Expo `~57.0.19`、React Native `0.86.3`、React `19.2.3`、npm `11.11.0` workspaces；Expo managed。 |
| 2. 必读文档 | 本文件、上列共通规约、App 开发流程、本地数据规范、字体规范、动画规范及当前功能文档。数据库操作前先说明设计与变动时点；发布事实见三份保留配置。 |
| 3. 目录与别名 | 按需采用共通目录。`app/` 只放路由与 layout；页面放 `features/*/pages/`，默认导出；允许 `index.tsx`。`@/*` 指向 `mobile/*`，`@/assets/*` 指向 `mobile/assets/*`。 |
| 4. 路由导航 | 欢迎 → 语言 → 单位 → 身高 → 目标 → 晨晚提醒 → 隐私 → 通知权限；通知按产品方最新要求放最后。晨晚提醒卡片通过 /reminder-time?period=morning 或 evening 编辑时间，保存返回概览、直接返回放弃本次调整。全部使用公开 Native Stack 和 shared/constants/navigation.ts 的 slide；Reduce Motion 立即切换。最终保存成功后由 SQLite 快照驱动 Stack.Protected 移除引导历史，进入 /today 并从 SQLite 恢复今天状态，普通重启直接恢复首页。晨晚记录 / 编辑通过 /weight-entry?period=morning 或 evening，保存事务成功并回读后返回今天；今天、趋势、统计、历史与设置由同一个 Tab navigator 管理，保留 Tab 历史及整页 slide，底栏固定并处理一次底部 safe area；设置主画面通过 /settings 进入，目标编辑 /settings/goal-weight、身高编辑 /settings/height、单位设置 /settings/weight-unit、App 语言 /settings/language 与晨晚时间 /settings/reminder-time?period=morning 或 evening 通过同一 Tab 内的嵌套 Stack 保留底栏与 slide；数据与隐私通过根 Stack 的 /data-privacy 进入无 Tab 栏的完整页面，返回恢复设置；创建入口经 /backup-password 进入 /backup-creating，三步真实读取 / 加密 / 自检后 replace 为 /backup-preview，点击保存才生成原图并保存相册；恢复入口经 /restore-select、/restore-password、/restore-confirm 进入 /restore-processing，三步真实恢复后进入 /restore-success，无效文件进入 /restore-invalid；统计支持晨晚切换、换月和日期选中，空状态“记录今天”进入今天 Tab。历史支持列表 / 日历与 /history-day?date=YYYY-MM-DD 单日详情，录入由 /weight-entry 附加 date 进入既有键盘，支持已有记录编辑与缺失时段补录，真实保存或删除后返回刷新。月份上限为当前月，当前月截至今天、过去月完整日期均保留，最后一行不显示分隔线；未来日期不可选择。临时 /setup-complete 已替换。 |
| 5. Design Token | shared/constants/designTokens.ts 存放中文 Figma 基准颜色、间距、字号行高和圆角；三语共用。字体资源和动画参数各有独立常量文件。 |
| 6. 字体语言 | Noto Sans SC / Noto Sans JP / Inter 的真实 400、500、700 本地字体由 AppBootstrap 加载并逐个核对 isLoaded；与数据库并行，均成功后才挂载正式首屏，内容 onLayout 后收起原生 Splash。AppText 按实际语言及字符片段分配字体，数字和拉丁字母使用 Inter。页面翻译位于 shared/i18n/translations/，原生 locales/ 保留。 |
| 7. 动效 | 欢迎插画与今天四态晨晚区域保持完整静态 SVG；已取消今天 M01 / M03、波浪变形、装饰 / 读数 / 徽标 / 图点淡入。晨晚录入仅由自定义数字键盘控制只读 AppText，无 TextInput / 光标。所有引导页面使用原生 slide，步骤条 160 ms。身高首次预览 160 cm，仅滑尺选择，已移除轻点输入与键盘；沿用跟手、减速与吸附；采用 Figma 104:475 的暖橘细刻度 #C3542C / 35%，中央线同色不透明，移除三角，长短刻度与中央线底端统一对齐。保留每 5 cm 数字、中央最大 1.6 倍聚焦及最多上移 5 px，参数已迁移到 measurementRuler.ts，身高作用半径 7.5 cm。目标页同样取消键盘，按当前 kg / 斤 / lb 每格 0.1、每 1 单位显示整数标签，聚焦半径 15 格；引导与设置共用 shared 的 useRuler，目标可见槽位由 useDecimalRulerArtwork 在 UI 线程复用。晨晚开关按 Figma 44×24 / thumb 20×20 实现统一 iOS 风格：220 ms 横移/颜色，100 ms 按压延展 4 px，参数在 shared/constants/toggleSwitch.ts，引导与设置共用 SwitchTrack / useToggleMotion。动效在专用 Hook，UI 线程更新，无震感；Reduce Motion、后台/离页停止补间。晨晚时间页共用 iOS 风格双列循环滚轮（小时 00–23 / 分钟 00–59），五行、中心 21→28 号连续放大、惯性和吸附；timeWheel.ts / useTimeWheel 维护，组件与样式分离，无键盘。视觉与双端帧率由产品方验收。 |
| 8. 样式基础组件 | React Native StyleSheet.create 只能放独立 .styles.ts；组件文件不含样式声明或静态样式对象，小型私有样式也必须拆分。动态构造见 App 开发流程。 |
| 9. 共通组件目录 | shared/ui 下有 AppText、PrimaryButton 与 RadioOption；RadioOption 由旧 SetupOption 整体迁移，供引导语言、引导单位与设置单位共用，文字自然增长，状态不改变字号；feature 内 SetupHeader 为七步统一组合标题/返回与步骤条，复用原组件并迁移既有三页。晨晚 ReminderCard 和 ReminderToggle、通知预览与隐私信息按同一语义共用；静态样式均独立。NumericKeypad / NumericKey 统一 Figma 数字键盘面板、按键与反馈；InlineErrorNotice 统一可重试错误，均有独立样式 / 动效 Hook。质量单位换算、当地日历日与时刻格式在 shared/utils。身高与目标滑尺已提升至 shared 的 measurementRuler / decimalRuler / useRuler / useDecimalRulerArtwork / DecimalRuler / HeightRuler / HeightRulerLabel，原消费者已迁移；共享资源位于 assets/shared。GoalPicker、HeightPicker、SettingsGoalPicker 与 SettingsHeightPicker 使用 AnimatedReadout 统一只读数字；身高及目标克值模型归属 settings 并公开供引导使用。相同显示必须沿用该横向滑尺，规则见 docs/shared-ui-patterns.md，不复制参数。引导与设置时间页复用 shared 的 TimeReadout、InfoNotice、TimeWheel / TimeWheelColumn / TimeWheelItem，useTimePicker / useTimeWheel / useTimeWheelItem 统一双列循环、原子停止 / 重置、预览与聚焦；共通层不依赖业务草稿或 SQLite，保持与横向有界滑尺不同的循环语义。 |
| 10. 图片与 SVG | 发布配置引用的 PNG、品牌 SVG 源文件及 `locales/` 保留。保留已有 SVG transformer、Metro 配置与类型声明；新 UI 资产须从获批 Figma 导出。 |
| 11. 数据与状态 | SQLite daily-weight-v1.sqlite / schema 2，app_settings 单例与 weight_records 是唯一持久化事实源；合法 v1 通过保留设置的独占事务增加记录表及两项索引；已知 v0 / v1 / v2 设置结构用实际列 / 主键 / 索引元数据校验，缺少记录表或必要索引时保留原行并事务补齐，不再比较 DDL 字符串。本次重建按明确授权在新库首次初始化时清理 weight-journal.db、daily-weight.sqlite 及其附属文件和四个已知旧提醒，不迁移旧数据。后续检查版本、实际结构、完整性并保留新设置，不再次清理；未来继续同文件迁移。语言、单位、身高、目标（整数克，滑尺按当前单位 0.1 步进，换单位不回写舍入值）、晨晚开关与当地分钟先存内存草稿，时间编辑只在“保存时间”时合并 minuteOfDay 到内存草稿，不改变 enabled；返回放弃该编辑会话。引导只有最后通知页任一操作才统一事务提交及标记完成。独立设置时间页在点击保存后，按会话原分钟校验冲突，只事务更新所选分钟和通知待协调状态，回读确认后再更新本地通知；设置失败保留同一命令，通知失败独立重试。详见 settings-reminder-time.md。160 cm / 58.0 kg 预览不自动成为填写值；跳过为 NULL。身高范围仍暂按 100–250，尚待产品方业务范围确认。系统授权观察、requested/skipped、通知安排状态独立于开关存储。晨晚记录按当地日期 / 时段唯一、整数克，只在保存时事务写入并回读；编辑保留首次记录时刻，通过 revision 与 mutation_id 拒绝过期覆盖及删除后重建的旧草稿，mutation_id 保证同次失败重试幂等。历史空日期不落库，补录只在保存时写入所选日期，拒绝未来日期；首次 / 最新按记录日期与晨晚顺序派生。历史整日删除按预览的完整版本集合校验，独占事务提交后回读确认为空才成功，不改 schema。字段、约束、时点及失败重试见 onboarding-completion.md、startup-and-database-v1.md、weight-recording.md 与 history.md。 |
| 12. 控制流 | UI → Controller/草稿 setter；最终按钮 → useCompletionController → completeOnboarding → 权限 adapter → settings 单事务 → SQLite 快照 → 完成入口。Settings feature 经 index.ts 明确公开合同供 startup/onboarding 使用；私有 SQL、原生通知 adapter 不进入 UI。records API 经公开 getAppDatabase 共用已有连接 owner；按键 → 录入 Controller → records API 独占事务 / 回读 → 原生返回 → Today ViewModel 读取一份 SQLite 快照。AppSettingsProvider 仅持有数据库读取快照，启动/前台串行重新核对权限与本地通知，协调完成后再读最新 SQLite 快照。设置开关 → useSettingsController → settingsStorage 独占事务 / 回读 → 发布快照 → refreshNotifications → 再回读；重试提交明确目标值，通知失败不撤销已保存偏好。设置目标 → useSettingsGoalController → settingsStorage 独占事务核对原目标及单位，仅保存草稿目标 / 更新时间；COMMIT 回读后发布并返回。设置身高 → useSettingsHeightController → 同一 adapter 独占事务核对原身高，仅更新 height_cm / 更新时间，回读并发布后返回。两页清除只清空页面草稿，点击保存后才生效，详情见 settings-goal.md 与 settings-height.md。设置单位 → useSettingsUnitController → 同一 adapter 独占事务核对原单位，仅更新 weight_unit / 更新时间；点击即提交，回读并发布后在本页更新，历史和目标整数克不变，三语均提供全部三个单位，详见 settings-unit.md。没有 Repository class、EventBus 或空转转发链。 |
| 13. 复用策略 | 先搜索 feature、shared、Token 与消费者；按相同语义和变化原因复用。趋势与统计 Tab 共用 shared/ui/DataLoadingCard.tsx 及三语加载文案；历史组合其 DataLoadingMessage，补充 Figma 的月份 / 星期行。统计使用 EmptyMonthState，历史无数据也保留日期行以便补录；今天和历史详情共用 records/ui/WeightPairCard 与 shared/ui/HorizonArtwork，旧私有版本已迁移并删除。合同见 docs/shared-ui-patterns.md；统计页内部路由仍为 calendar。设置与引导共用 shared 的 SwitchTrack / useToggleMotion / toggleSwitch，旧私有开关视觉和动效入口已迁移；今天与设置共用 records/model/goalProgress.ts，经 records/index.ts 公开。已删除旧实现不作为强制复用候选。 |
| 14. 平台配置 | app.json、eas.json、store.config.json 及引用资源保持原样；真实 safe area 位于导航动画外，使用深色系统状态栏，不绘制设备示意 UI。原生运行与视觉由产品方确认。 |
| 15. 性能 | 原生 Splash 期间并行检查既有九份字体与单例 SQLite，均成功且首屏布局后才隐藏；无人工延时，失败显示可重试界面。不逐步写数据库。时间轮每列仅七个可视槽位，位移 / 数字 / 聚焦与实时预览在 UI 线程，保存先同时停止两列；滑尺位移/数字与开关动效在 UI 线程，React 不逐帧更新。通知最多协调两条稳定标识的每日任务，未变的安排不重复创建；新前台请求会在当前协调后再次读取，避免发布旧权限。无 InteractionManager；非紧急长任务按 requestIdleCallback 小批次规范处理，本轮无需空转调度。 |
| 16. 测试 | 根 Vitest 4.1.11、Node 环境，匹配 mobile/**/*.test.{ts,tsx}。保留语言解析、混排字体两份纯逻辑测试；旧自定义转场及对应测试已删除。按产品方“仅静态与 bundle”要求未执行运行型测试。Component / E2E 工具未新增。 |
| 17. 安全隐私 | 用户数据仅在本地 SQLite。通知权限仅最后“允许”动作请求；跳过只查询，拒绝不阻止保存。晨晚开关与权限独立；SDK 查询失败为 unknown/NULL，不能冒充 denied。无远程推送 token 请求、服务器或云同步；本地通知是从已保存设置可重建的系统安排。未新增权限配置或依赖。 |
| 18. 依赖 | 技术栈与现有依赖版本保留；Mobile 运行时依赖只声明在本 workspace，Biome / Vitest 位于根目录；新增依赖先获批准。 |
| 19. Figma | 文件 YCvqTu5HwjEMYf5p2YEwTO；三语共用中文视觉参数。只给中文/source 名称时自行定位日英原文，禁止自译冒充。八页共二十四个节点见三份引导记录；隐私/通知的顺序与按钮按用户最新要求覆盖原稿。今天未记录页为 105:513 / 108:3821 / 108:8985（source 2:12），首页与已取消的 M01 历史见 docs/today-unrecorded.md。后续五个获批晨晚录入 / 完成节点及日英、编辑、错误状态见 docs/weight-recording.md；三语设计参数共用。周／月趋势的六张对应设计及只读统计合同见 docs/weight-recording.md；统计三态的数据与交互合同见 docs/calendar.md，历史六种画面与三语节点见 docs/history.md。 |
| 20. 验证命令 | Codex 默认仅 npm run check、npm run typecheck 与 iOS/Android expo export bundle。不得默认执行 npm run ci 扩大检查；不做原生编译、模拟器、实机或浏览器画面检查。产品方可用 npm run start:reset 在开发模式下每次完整启动 / Reload 从 onboarding 开始；仅 __DEV__ 与显式开关同时成立时在 Splash 中清空 v1 设置并撤销已知提醒，Fast Refresh 和本轮引导不重复清理。普通 start / ios / android / web 显式开关 0，reset 为 1，均清 Metro 缓存；停止旧服务后切换命令并完整 Reload。普通启动 / 正式版本保留数据；细则见 startup-and-database-v1.md 的开发专用重置合同。实际运行及视觉验收由产品方负责。 |
| 21. 禁止事项 | 不恢复旧业务代码与过期规则，不修改三份发布配置，不以空白页推导正式 UI，不自行添加业务能力、依赖或健康建议。 |
| 22. 已批准边界 | 完整三语 onboarding；身高默认 160 cm、仅滑尺选择与数字聚焦，最新 104:475 暖橘刻度结合整数标签、无三角且全部底端对齐；目标体重同样仅滑尺选择，按当前 kg / 斤 / lb 的 0.1 步进并共用手势与聚焦；Figma 外观的 iOS 风格开关及 104:645 / 104:688 晨晚双列时间滚轮；横向滑尺已定为全项目共通 UI，相同显示必须沿用；真实系统通知权限；最后任一选项单事务保存整套设置，前面不落库；独立记录系统权限和提醒偏好，完成后按条件安排本地通知。最新授权清理已知旧数据，以新 v1 为基准；Splash 等字体和数据库检查及内容布局就绪。欢迎静态，页面 slide，组件/样式分离，数据库设计提前说明，验证仅静态与双端 bundle。已批准并接入今天四态、晨晚录入 / 编辑及引导跳转；晨晚显示区域最新改为静态，取消 M01 / M03。共通数字键盘按 Figma 固定 56 高单键 / 四行 248，保留 M04，数值为无光标只读文字；失败 M08。折线仅在昨晚、今晨、今晚都有真实数据时绘制，保持适当角度；已有记录独立显示数字与圆点，缺失记录不伪造点。目标进度按首次到目标的距离、每次使用最新体重重算。周／月趋势读取真实记录，日期等距、纵轴共用四条刻度线并形成三个等距间隔；2026-09-08 获批试用数值驱动纵轴：最小跨度 2 kg、最大占高 70%、上下各至少 0.2 kg 留白，中心不取整、跨度按 0.1 kg 向上扩展；记录天数不参与缩放，单位切换不改变物理跨度，缺失日期不补点连线。公式、35 组场景（包含晨晚反转、交叉、相等与缺测）及固定预览日期见 [纵轴试用方案](../docs/trend-axis-preview.md)，原生效果待产品方验收。图卡右上显示范围最高／最低；图下为选中日晨重、晚重及各自与七天前／上月同一天的差额，拖动时同步更新；不存在的日期或缺失时段显示“—”。日历已接入晨晚、换月、选日和指定空状态；只读查询本月记录及各时段最近一条月前记录，月统计不包含月前记录，M06 同步呈现完整快照并支持即时 Reduce Motion。历史列表 / 日历、单日详情、历史晨晚编辑与整日删除确认已接入；历史仅用 SQLite，版本核对 / 提交与回读后才返回刷新；M06 格式 / 月份 / 选日和 M09 确认 / 取消已编码；删除后按最新要求保留日期行，刷新真实读数，原生待产品方验收。设置主画面已接入三语、真实设置 / 目标进度、晨晚开关和权限 / 安排失败反馈；沿用 schema 2，点击开关后单事务保存对应偏好，未知权限不妨碍撤销明确关闭的时段。设置目标独立编辑页已接入；按 104:389 及最新信息归组要求，当前 / 初始体重集中在进度条下方且删除重复起始行，选择卡复用与引导相同的完整数字滑尺及中央聚焦，默认由内部排版形成 209 高；保存接在清除之后且随内容排版，正常尺寸与字号不额外滚动。设置身高页已按 104:457 / 108:4898 / 108:10062 三语各 97 层核对后接入，复用完整身高滑尺、72 号 Inter 读数、自然排版说明卡及随内容保存；清除与保存遵守独立草稿 / 事务回读合同。晨晚时间编辑已接通，复用引导时间控件，保存随提示卡排版，独立会话只在明确保存时事务更新所选分钟并协调通知；合同见 [设置提醒时间](../docs/settings-reminder-time.md)。App 语言页共用引导的 LanguageOptions / RadioOption，点击后事务更新原始语言偏好，回读并发布快照后即时切换，留在本页；跟随系统显示实际解析语言，本地提醒更新失败独立重试，合同见 [设置语言](../docs/settings-language.md)。数据与隐私页已接入根 Stack，使用静态原则说明与正式官网政策链接，不写 SQLite；三语复用标题和设置行，完整范围见 [数据与隐私](../docs/settings-privacy.md)。创建备份入口已接 /backup-password，口令只属于当前页面并进行格式 / 匹配校验，不写库；产品方明确批准此页使用系统安全密码键盘，按真实键盘高度与焦点避让输入框，口令一致后进入 [三步真实备份与预览](../docs/backup-creation-preview.md)，每步至少展示 2 秒前台时间、按实际完成推进；以同一只读事务读取设置与全部真实记录，不使用 mock。沿用旧版派生与 AES-GCM，预览为纯 UI，点击保存才生成含密文的 PNG 并保存相册；恢复已接原图预览、验证、覆盖确认及三步事务恢复，失败整体回滚，见 [本地恢复](../docs/backup-restore.md)、 [备份口令](../docs/backup-password.md)；合同见 [设置主画面](../docs/settings.md)、[设置目标](../docs/settings-goal.md) 和 [设置身高](../docs/settings-height.md)。 |
