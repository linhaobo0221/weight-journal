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

- **代码风格为交付硬门槛**：除禁止局部命名辅助函数、按职责分组空行外，必须遵守语义及单位命名、控制块大括号与提前返回、禁止嵌套三元、易混参数使用对象、显式核心函数契约与输入只读、统一文件阅读顺序、中文说明业务原因这七项要求。存量与新增代码同样适用，完整规则与自动 / 人工检查边界见 [App 可读性规约](docs/app-development-workflow.md#app-readable-code)。不得修改已安装规约包或以存量白名单绕过。

- 根目录只放 workspace 管理、仓库级工具链、lockfile、文档和配置；使用 npm workspaces。
- React Native / Expo 代码、运行时依赖、资源和测试只放在 `mobile/`。
- Biome、Vitest 等仓库级工具声明在根目录 `devDependencies`；业务代码不得依赖根目录工具包。
- 共通规约由 `mobile/package.json` 固定到 Git Tag `v0.2.0`；不得复制或直接修改已安装包的规则正文。
- 本次重建保留技术栈与已有依赖；旧业务、数据层、UI、测试及过期文档已移除，不作为新实现的要求。
- 核心数据原则已确认：所有用户数据只保存在设备本地，SQLite 是唯一业务数据事实源（single source of truth）；界面状态、缓存和派生统计均以 SQLite 为准，不上传用户数据或进行自动云同步。完整要求见本地数据规范。
- `mobile/app.json`、`mobile/eas.json`、`mobile/store.config.json` 是产品方明确要求保持原样的发布配置；其引用的图标、启动图和本地化文件也必须保持有效。
- 正式 UI 以新 Figma 文件 `YCvqTu5HwjEMYf5p2YEwTO` 的获批节点为视觉事实源。空白页只是启动占位，不是设计基线。
- **Figma 还原为强制规则**：所有目标页面必须逐层检查到叶子节点，按真实 padding、gap、尺寸语义与实例覆盖实现；禁止用 minHeight 撑近似布局，也禁止机械换成固定 height 或用自动缩字掩盖文字裁切。编码与交付前必读 [Figma UI 还原强制规则](docs/app-development-workflow.md#figma-ui-fidelity)。
- 字体为强制要求：中文使用 Noto Sans SC，日文使用 Noto Sans JP，任何语言画面中的英文、拉丁字母和数字使用 Inter；混排必须逐段设置，语言选项按文字本身的语言匹配。完整规则见字体规范。
- 2026-09-09 产品方明确要求 App 字号独立于系统字体大小：所有 App 文字、数字和输入框固定设计字号，系统放大或缩小均不改变字号、行高或相关排版。统一由 AppText 禁用系统字号缩放，原生文字例外显式遵守；禁止手动乘 fontScale 或按宽度自动缩字。此要求覆盖此前跟随系统或最多 1.5 倍的规则，已批准的滑尺 / 滚轮聚焦动效保持，详见字体规范。
- 动画规范是后续新 UI 交付的必需要求；新增动画依赖须先获得产品方明确 approve。
- 产品方最新要求：今天四态的晨晚显示区域全部静态，取消 M01 / M03，包括波浪、太阳、月亮、读数、完成徽标及图点淡入；晨晚录入仅使用共通数字键盘控制只读文字，无 TextInput 或光标。页面 slide、数字键按压及错误反馈保留，见动画与共通 UI 文档。
- 页面级切换必须使用 slide：正常模式前进从右侧滑入、返回反向；统一使用共通导航配置，不能以 fade 或短距离淡入替代。Reduce Motion 例外及欢迎插画静态呈现要求见 App 开发流程与动画规范。
- 不使用已弃用的 InteractionManager；非紧急长任务拆成小批次并用 requestIdleCallback 调度，取消时清理。依赖警告须修复实际调用路径，不屏蔽或修改 node_modules。
- 本地 SQLite 持久化选型已获批准；未经明确批准，不新增第三方依赖、真实 API、其他持久化方案、Analytics 或健康建议规则。
- 2026-09-07 产品方批准丢弃已知旧数据库，本次重建使用 daily-weight-v1.sqlite / schema 1；一次性清理不得删除以后新保存的数据。Splash 须等待字体与数据库均就绪、首屏布局完成后才隐藏；2026-09-09 追加最短展示 1.5 秒，与资源准备并行。启动和整个引导流程不启用后台模糊，完成引导后才启用。具体清理范围、事务及启动合同见 [v1 启动规范](docs/startup-and-database-v1.md)。
- 产品方另行批准开发专用 npm run start:reset：仅 __DEV__ 且显式开关为 1 时，每次完整启动 / Reload 在 Splash 内撤销已知提醒并事务清空 v1 设置。Fast Refresh 和本轮引导不重复清理；普通启动、正式版本保留数据。不得移除此双重条件或将开发重置用于 schema 迁移，细则见 [开发重置合同](docs/startup-and-database-v1.md#开发专用重置命令)。
- 组件与样式必须分文件；静态和动态样式构造放对应 .styles.ts，连续动画绑定放专用 Hook。小型样式同样适用，不采用共通规约中的同文件例外。
- **最高强制代码规约（2026-09-08）**：禁止在函数体、循环或回调内声明局部命名辅助函数；纯计算必须放在模块顶层并显式传参。代码必须按逻辑分组留空行，不能把声明、分支、副作用和返回挤成连续代码。适用于全部 App 逻辑、UI、Hook、样式及测试；具体规则和自动检查见 [代码结构与空行](docs/app-development-workflow.md#app-code-style)。违反任一项不得交付，不因函数短、只用一次或已有代码而豁免。
- 数据库操作实施前，必须先向产品方说明并在功能文档记录表结构、约束、迁移、读写边界、数据库变动时间点、事务及失败处理。连续引导逐步编辑草稿，最终完成统一事务保存；不得每步写入正式设置。
- 最后通知权限页的允许、拒绝或跳过都必须单事务保存整套引导设置；晨晚提醒偏好与系统授权状态独立记录，系统权限需启动/前台重新核对。后半程及完整数据库合同见 [引导完成方案](docs/onboarding-completion.md)。
- 晨晚录入及今天四态已接入；当前 schema 2 在同一 daily-weight-v1.sqlite 内增加 weight_records，保留 v1 设置。录入只在保存时事务落库；三点折线须昨晚 / 今晨 / 今晚全部有真实记录；目标进度按首次与最新记录计算。数据与三语节点见 [晨晚录入方案](docs/weight-recording.md)。数字键盘（面板、按键、反馈）必须复用 [共通 UI](docs/shared-ui-patterns.md#键盘输入--必须沿用)，后续键盘输入沿用同一视觉。
- 统计 Tab（内部 calendar）已接入晨重、晚重及完整月份日历，最多浏览到当前月，切月和读取均校验上限；空数据也保留日期网格，未记录格只显示日号；沿用 schema 2 只读查询，日期差额对比上一条同一时段真实记录，月统计仅使用当前月份与时段。无记录时最高、最低及变化显示“—”，记录天数为 0；有记录日期点击仅选中。数据与交互合同见 [日历方案](docs/calendar.md)。
- 历史 Tab 已接入列表 / 日历、单日详情、历史晨晚编辑与整日删除确认。历史只读 SQLite，月份最多到当前月；当前月截至今天、过去月份全部日期均显示，空行可按选中日期补录，最后一行无分隔线。录入传 date 并复用数字键盘，仅在保存时写入，拒绝未来日期，已有记录保留原时刻；保存同时校验 revision 与 mutation_id，删除核对预览时的完整版本集合并在独占事务提交后确认该日为空。成功返回并刷新，失败保留输入或弹窗；没有 schema 变更。三语节点、统计口径、M06 / M09 与数据边界见 [历史完整流程](docs/history.md)。
- 设置主画面已接入五项 Tab、三语与真实本机设置。晨晚开关点击后单事务更新对应偏好，回读后发布，再协调本地通知；未知权限仍撤销明确关闭的时段，失败可重试。共用引导开关视觉与动效、records 目标进度，不改 schema；目标卡片编辑进入 /settings/goal-weight，保存 / 清除仅在点击保存后事务落库并回读，保留底栏与 slide；身高行进入 /settings/height，复用完整身高滑尺，仅保存时事务更新 height_cm 并回读，清除先改草稿。体重单位行进入 /settings/weight-unit，三语均显示 kg / 市斤 / lb，点击后事务只更新单位并回读，历史与目标克值不变；共用 RadioOption。晨晚时间进入 /settings/reminder-time 并按独立会话保存分钟；App 语言进入 /settings/language，复用引导语言选项，事务保存并回读后即时更新全 App 文案，再协调本地提醒。数据与隐私进入根 Stack 的 /data-privacy，按设计使用无 Tab 栏的完整页面，返回恢复设置；展示三条数据原则并打开既有官网政策，不写用户数据。创建备份入口进入 /backup-password，仅进行本页口令输入与校验，不持久化口令；产品方明确批准此页使用系统安全密码键盘并保证输入框避让，口令一致后接通三步真实备份，各至少展示 2 秒；同一只读事务读取设置与全部记录，沿用旧版口令派生及 AES-GCM，预览保持纯 UI，点击保存才生成含密文的卡片 PNG 并存入相册；恢复已接原图选择、口令验证、覆盖确认与三步真实恢复，只有确认后才单事务替换记录和个人设置，保留本机权限观察并重新协调通知，见 [本地恢复](docs/backup-restore.md)、 [本地备份](docs/backup-creation-preview.md)、[备份口令](docs/backup-password.md) 与 [数据隐私](docs/settings-privacy.md)。语言合同见 [语言设置](docs/settings-language.md)，其他数据边界见 [设置方案](docs/settings.md)、[目标编辑](docs/settings-goal.md)、[身高编辑](docs/settings-height.md) 与 [单位设置](docs/settings-unit.md)。
- 产品方批准趋势与日历的内存 mock 预览，分别由 mobile/.env 的 EXPO_PUBLIC_TRENDS_MOCK、EXPO_PUBLIC_CALENDAR_MOCK 控制；1 为假数据，0 或未设置为 SQLite 真数据，禁止在代码中写死启用。两页共用 records 的固定样例，由 EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO 选择场景及预览日期，不混入或写入真实记录；今天、录入、设置和 reset 仍遵守原合同。配置及数据边界见 [mock 合同](docs/weight-recording.md#趋势与日历的-mock-开关及数据边界)。
- 后续产品方只提供中文 Figma 节点时，Codex 自行查找同文件日英对应页并更新三语翻译；三语共用中文稿的设计参数。完整流程见 App 开发流程。
- Codex 默认只执行静态检查及 iOS、Android bundle 检查；不做原生编译、模拟器、实机或浏览器画面检查。运行与视觉验收由产品方负责，不能把 bundle 通过当成原生验收通过。
