# 项目共通 UI

2026-09-07 产品方明确要求：当前身高与目标体重的手势滑尺，以及晨晚体重录入页的 Figma 键盘，都是全项目共通 UI。**后续存在相同呈现时，必须复用现在的风格与交互，不能在其他画面另做一套近似控件。** 本文与字体、动画和组件 / 样式分文件规范同时生效。

所有共通 UI 同时遵守 [Figma UI 还原强制规则](app-development-workflow.md#figma-ui-fidelity)：逐层核对实例与叶子节点，按真实 padding、gap 和尺寸语义实现，不能用 minHeight 代替内部排版。固定键盘按键、图标等几何控件继续遵守各自合同；文字与内容容器必须保证完整显示。调整共通组件时必须复核全部直接消费者。

全部共通文字与数字按 2026-09-09 最新 [固定字号合同](typography-requirements.md) 实现：系统字体放大或缩小均不改变 App 字号、行高及配套布局；由 AppText 和原生文字例外共同落实。下述控件原本的设计字号与位置驱动聚焦保留。

## 数据加载卡片

今天、趋势与统计 Tab 共用 mobile/shared/ui/DataLoadingCard.tsx，样式在 DataLoadingCard.styles.ts，圆点为 mobile/assets/shared/loading-dot.svg。沿用趋势页获批加载状态：白色卡片、24 圆角、左右内距 20、顶部 175、底部 126；三颗 8×8 静态圆点间距 12，透明度依次为 0.35 / 0.65 / 1；圆点与文案间距 22，两段文案间距 10。内容按字体行高与真实内距自然撑开，不锁死卡片高度。

组件只接收 language、title、caption、可选 testID，不读取业务状态、数据库或路由。页面统一传入 common.loadingRecordsTitle / loadingRecordsCaption 三语文案，标题和说明均居中，字体沿用 AppText；读屏作为 busy 的 progressbar 播报，装饰圆点隐藏。静态圆点与文案现由 DataLoadingMessage / 独立样式承载；DataLoadingCard 组合该内容并保留趋势 / 统计布局，历史详情也使用该卡片。历史月读取页按 106:1997 添加月份、星期行和分隔线后组合同一个 DataLoadingMessage，未向共通组件添加页面专用标志。

加载时机由各自 Controller 的真实读取状态决定：loading 且尚无完整 presentation 时显示；刷新期间已有完整快照则继续显示该快照，成功后切换为真实内容或空状态，失败由现有错误提示与重试负责。组件无计时器、循环动画或人为延时。

晨晚新增、编辑及历史补录直接复用 DataLoadingMessage，在固定数字键盘上方的可用区域居中；沿用同一圆点、字体和 common 三语文案，不复制趋势卡片的纵向留白。进入后台不能主动清空已加载内容或输入草稿，也不能把生命周期变化伪装成记录加载；前台刷新沿用各自 Controller 的已有快照和事务边界。

## 后台玻璃遮罩

引导完成后的页面共用 shared/ui/AppPrivacyBoundary.tsx 与相邻样式，通过根层唯一的 MotionPreferencesProvider 读取生命周期。窗口边界的 enabled 由已提交设置快照决定；启动、欢迎与全部引导流程不遮挡或屏蔽内容。启用后，inactive / background 时原页面保持挂载，叠加 light、强度 40、10% 纸色的真实原生模糊；active 立即移除。遮罩不显示加载信息、不计时、不导航、不修改输入草稿或数据库。iOS 使用现有 FullWindowOverlay 覆盖 App 窗口，Android 根页面与独立原生 Modal 分别复用同一 BlurTargetView / BlurView 边界。完整覆盖范围、已批准依赖及平台边界见 [后台玻璃遮罩](app-background-privacy.md)。

2026-09-09 Android 真机修正：Android 13 起另由本地原生模块在 Activity 创建时关闭最近任务截图，并通过 TaskDescription 将系统任务背景与主色设为现有 colors.paper（#FCFAF7），恢复前台时再次应用；系统任务名称与图标沿用安装包资源，保留前台正常截图。纸色替代产品方在 Android 16 确认的黑底，不承诺卡片中央显示品牌图。该系统预览策略覆盖整个 Activity，但不在引导页绘制模糊；iOS 共通组件保持原样。Android 12 及以下继续现有遮罩，最近任务遮挡仍待支持。具体 API 边界与原生重新打包要求见 [Android 最近任务预览](app-background-privacy.md#android-最近任务预览)。

## 晨晚读数与空月份

- 统计空月份按产品方 2026-09-08 最新要求继续显示完整日期网格，直接复用 feature 内 CalendarGrid / CalendarDay / CalendarStatistics；未记录格只显示日号。历史始终显示当月截至今天的日期，空日期保留补录入口。两处都不再使用整页空月份卡片，原 EmptyMonthState、独立样式与未使用的插画已移除。
- 今天与历史详情共用 records/ui/WeightPairCard.tsx，公开入口为 records/index.ts。这是记录业务组件，接收晨晚读数、标签、操作文字和禁用状态；展示值由 records/model/recordPresentation.ts 用已保存时刻、体重和身高派生，页面 Controller 持有编辑动作。旧 TodayWeightCard 已迁移，TodaySummary 继续留在今天 feature。
- 静态品牌背景提升为 shared/ui/HorizonArtwork.tsx，三份原始 SVG 迁移至 assets/shared/horizon-*.svg，资源字节不变，无循环或入场动画。控件和字体使用原 Token / AppText，体重文字按真实字宽排版，不以单行截断掩盖大字号内容。
- PrimaryButton 增加封闭的 danger 色调：背景 colors.error，横向内距 8，其他基准仍为 16 / 22 文字、56 高自然内容和 20 圆角；用于历史删除确认。原 accent 默认样式及消费者不变。
- 日期选中底色共用 useSelectionOpacity；月份偏移、周网格和差值格式分别集中到 shared/utils/localDate.ts / weight.ts。统计和历史保留各自记录口径与转场 Controller，不跨 feature 读取私有实现。

## 键盘输入 · 必须沿用

产品方指定 [晨重录入 105:950](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-950) 与 [晚重录入 105:1017](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1017) 的键盘为共通视觉。**所有后续键盘输入画面必须沿用这套样式；数字键盘直接复用 NumericKeypad，不得复制按键、另配尺寸或退回平台外观不同的系统数字键盘。** 将来有非数字键种时，须先明确输入合同，并沿用同一套面板与按键视觉原语。

产品方随后明确批准：创建备份口令这一页使用系统安全密码键盘，并确保键盘不遮挡输入框。这项例外仅适用于 [备份口令输入](backup-password.md)，不改变数字录入的共通键盘合同。

- 唯一入口：mobile/shared/ui/NumericKeypad.tsx，包含纸色面板和四行按键；单键为 NumericKey.tsx；各自样式在相邻 .styles.ts。NumericKeypad 接收 onKey、无障碍文案、disabled，以及业务按钮 / 注释 children，不读取业务状态、不写 SQLite、不负责路由。
- 面板使用 #FCFAF7、顶部圆角 28、顶部及左右内距 24、底内距 14；真实底部安全区由键盘面板自身添加一次。根导航不裁去底部区域；页面背景延伸到屏幕底边，底栏、引导按钮区与键盘分别负责自身的底部安全间距，不叠加固定的 Home Indicator 占位。键盘与按钮之间、按钮与下方注释之间均为 16。面板固定在页面底部，上方内容可按可用高度滚动；不绘制 Figma 的设备边框、系统状态栏或 Home Indicator。
- 排列固定为 1 2 3 / 4 5 6 / 7 8 9 / . 0 删除。三列等宽，列间距 9、行间距 8；393 宽基准下单键 109×56，四行区域 345×248。单键和行高固定 56，不再以文字加 padding 撑高；四行固定 248。白色按键、圆角 16；数字为 Inter Medium 26 / 32，水平、垂直居中，固定设计字号，在 56 高槽内呈现，不跟随系统字体大小。删除图标采用 Figma 88:42 原始 SVG（22×14，置于 24×24 槽位），不是 Unicode 字符或近似系统图标。
- 参数唯一来源为 shared/constants/numericKeypad.ts 与 designTokens.ts；M04 按压由 shared/hooks/useNumericKeyMotion.ts 在 UI 线程驱动。按下背景使用已有中性线色 #E4E6DF，60 ms linear；松开回白色，100 ms (0.2,0,0,1)。没有震动、缩放或额外循环。Reduce Motion 立即切换；禁用、离页、后台或卸载取消补间并复位。
- 产品方最新要求：晨晚数值仅使用 AppText 只读文字，由自定义数字键盘控制；不创建 TextInput，不自动聚焦，不显示光标、选择菜单或系统键盘。删除隐藏测量文字和手算字符宽度，真实字形自然排版，数字 / 单位按文字基线对齐。M04 原文中的光标要求已被本条覆盖；共通键盘本身不隐含系统输入能力。数值 / Latin 使用 Inter，辅助文字按实际语言分段显示。
- 共用 WeightEntryReadout 的整数、小数与无效输入均使用 Inter Regular 88 / 104、默认数字字形及相同基线；不得启用 tabular-nums，它会将 Inter 的 1 替换为带底横线的等宽版本，与键盘的默认数字字形不一致。禁止按字符数切换字号或晨晚数值槽宽，覆盖早期五字符 64 号变体。数字与单位按自然宽度组成居中行，间距 8；小屏或长数值超出屏宽时允许横向滚动，并在内容宽度变化后立即露出末尾，不缩字、不截断小数。系统字号变化不改变读数和单位大小。
- 当前晨晚两个录入会话复用同一页面与键盘。体重范围、精度、上次值、失败重试属于 records 的输入合同，详见 [晨晚录入方案](weight-recording.md)，不塞入共通 UI。现有身高 / 目标滑尺和提醒时间滚轮仍使用各自已批准的只读输入方式。

交付时核对：共通入口、资源、几何、字体、快速输入与删除、禁用 / 错误同步、Reduce Motion 和持久化动作边界。Codex 仅做静态与双端 bundle；键盘实际呈现和触控由产品方验收。

## 横向数值滑尺 · 必须沿用

- 外观基准为 Figma 104:475 与产品方批准的整数数字组合：普通刻度 #C3542C / 35%，中央线同色不透明；普通数字 #806734，聚焦数字暖橘。不得恢复灰色刻度、三角指针或不同的线条基线。
- 中央指示线固定、宽 2 / 高 24；普通线宽 1，长线高 20、短线高 12。所有竖线底端统一对齐，差异向上延伸。当前手势区高 81、共同底边 44、每最小刻度宽 10；卡片内侧留白 20，透明刻度拼接不得叠色。
- 保留整数数字标签和 Inter 字体；标签靠近中央连续放大、离开恢复，最大 1.6 倍、上移最多 5。缩放只改变标签呈现，不改变刻度间距和选中值。
- 保留现有跟手、惯性、最近刻度吸附、快速反向与中断规则。Reduce Motion 保留直接拖动与合法值，取消惯性、补间和放大；不增加震感、装饰循环或键盘入口。

2026-09-08 保存反馈修正：手势可交互状态与标签聚焦外观分开。保存、失败待重试及返回转场禁用滑尺时，useRuler 仍先停止位移，但保留当前刻度的静态大小、上移与颜色，避免身高 / 目标页在返回前闪回普通字号。后台与离页同样停止运动而保留静态选择，不启动新动画；只有 Reduce Motion 取消聚焦变换。该规则覆盖早期“后台 / 离页恢复普通比例”的处理；范围、吸附、保存时点均不变。
- 业务层明确最小步进、范围、单位及提交时点。身高为 1 cm / 每 5 cm 一个数字；目标为 0.1 kg / 0.1 斤 / 0.1 lb / 每 1 单位一个数字。不能把单位变化当作重新填写，也不能把预览值自动保存。

2026-09-08 设置目标页的最新修正：产品方要求把「当前 / 初始」移到进度条下方并删除重复的起始信息，恢复与引导相同的滑尺数字。设置直接复用完整的 DecimalRuler，保持上述 81 高、刻度几何、标签位置与中央聚焦；此前临时的 ticks 外观、标签开关与触控扩展已删除。页面利用原上下文占用的空间容纳数字，保存继续跟随内容；身高、引导目标与时间轮的原有呈现保持。详情见 [设置布局修正](settings-goal.md#2026-09-08-真机反馈后的布局修正)。

共通入口位于 mobile/shared/：constants/measurementRuler.ts、constants/decimalRuler.ts、hooks/useRuler.ts、hooks/useDecimalRulerArtwork.ts、utils/ruler.ts 与 ui/DecimalRuler、ui/HeightRuler。使用者为引导 HeightPicker、GoalPicker 和设置 SettingsHeightPicker、SettingsGoalPicker；HeightRuler、HeightRulerLabel 与样式已整体提升至 shared，最小 / 最大厘米由消费者提供，几何和手势不变。身高模型及目标克值换算归属 settings/model/height.ts、goalWeight.ts，并经公开入口共用。旧私有滑尺入口已迁移删除，资源共用 mobile/assets/shared/ruler-ticks.svg 和 ruler-indicator.svg。只读原生数字共用 AnimatedReadout，设置未选择时显示空值但不提交预览。参数、完整数据合同见 [引导身高](onboarding-measurements.md)、[设置身高](settings-height.md)、[引导目标](onboarding-goal-ruler.md)、[设置目标](settings-goal.md) 与 [动画规范](ui-animation-requirements.md)。

跨 feature 的滑尺、参数和手势能力已提升到 shared，并迁移全部消费者、删除旧入口。后续仍不得跨 feature 深路径导入私有组件、复制另一套参数，或把单位换算 / 数据库 / 路由塞进通用 UI。

## 提醒开关

引导晨晚提醒与设置主画面共用 shared/ui/SwitchTrack.tsx、独立的 SwitchTrack.styles.ts、shared/hooks/useToggleMotion.ts 和 shared/constants/toggleSwitch.ts。轨道 44×24、圆钮 20×20、内距 2，关闭使用 line、开启使用 action；横移 / 颜色 220 ms，按压延展 4 px / 100 ms，沿用已批准的 iOS 风格动效。Reduce Motion、后台和离页停止补间并保持真实终态，不加震感。

SwitchTrack 仅呈现视觉，外层 Pressable 负责点击区域、switch 角色、checked / disabled / busy 和文本。引导 ReminderToggle 仍以整行切换内存草稿；设置 SettingsReminderRow 的时间入口与开关分开，开关提交 SQLite 并回读后才更新。两者业务提交合同不同，不把持久化或路由加入共通组件。

## 单选行

引导与设置的语言、单位共用 shared/ui/RadioOption.tsx 及 RadioOption.styles.ts，旧 feature 内 SetupOption 已迁移删除。基础来自 Figma 102:172 / 102:175：白色 / 蜜桃底，圆角 20、内描边 1，左右内距 16、指标宽 25、标签与指标间隔 20；中文 16/22 medium，指标 18/25。外内距 16、对齐留白 5 和自然文字槽 26 形成默认 68 高，多行或大字继续按内容增长，不能固定文字高度或缩字。

选中以 action 勾号和描边表示；按压使用既有蜜桃色反馈，disabled / busy 只阻止操作，不改变字号或抹掉已选状态。RadioOption 不读取数据库、不选择语言或可选项、不负责导航。引导点击更新草稿；设置单位和语言点击提交明确命令，事务 / 回读成功后更新，数据合同见 [设置单位](settings-unit.md) 与 [设置语言](settings-language.md)。

两处语言页共用 shared/ui/LanguageOptions.tsx 及独立样式：统一四项顺序、选项文字对应字体、单选组语义和按压状态，接收文案与选择事件。设置页行间距为 8，引导消费者用样式保留原来的 6；业务保存和草稿更新留在各自页面，不放入共通选项组。语言设置说明卡也复用时间页的 InfoNotice，按同一标题 / 正文文字槽自然排版。

## 时间滚轮

引导与设置的晨间 / 晚间时间选择共用 shared 的 TimeReadout、TimeWheel / TimeWheelColumn / TimeWheelItem 与 InfoNotice，遵守 [引导时间页合同](onboarding-reminder-time.md) 和 [设置时间页合同](settings-reminder-time.md)。它是循环的小时 / 分钟选择，与有范围、不同单位的横向滑尺语义不同；复用已有字体、颜色、手势库和位置驱动原则，保持独立的时间交互 Hook，不给横向滑尺增加页面特判。

双列循环、原子停止 / 重置和 UI 线程时间预览由 shared/hooks/useTimePicker / useTimeWheel / useTimeWheelItem 维护，几何与计算位于 shared/constants/timeWheel.ts 和 shared/utils/timeWheel.ts。共通层只接收展示文案、配色和交互状态，不依赖 feature 的草稿、路由或 SQLite；原引导消费者同步迁移，不保留重复实现。

时间预览固定为 62 号，保留 87 高的原生居中区域；时间轮行距固定 38、中央 28 / 相邻 21，均不跟随系统字号，也不按宽度缩字。卡片按真实内容、padding 与 gap 排版，保存按钮紧跟提示卡，底栏和真实底部安全区由各自页面宿主持有一次。禁用、保存及返回只停止运动，中央选中数字保留静态字号、字重与颜色；只有 Reduce Motion 使用既有降级规则。引导保存只合并草稿，设置保存先停止并读出两列，再按独立数据合同提交。

所有组件与静态样式继续分文件。新增相同呈现前先查本文和现有消费者，代码审查必须核对复用入口、几何、配色、手势与可访问性；视觉或交互风格的变更需有明确产品要求并同步本文。

## 数值对齐

以下对齐与三语翻译要求持续有效。页面尺寸、内外间距和安全区按 [Figma UI 还原强制规则](app-development-workflow.md#figma-ui-fidelity) 处理；历史回滚不作为保留错误布局的依据：

- HeightPicker / GoalPicker 共用 feature 内 MeasurementReadout 与 useMeasurementReadoutStyle；单位按文字基线对齐，数值两侧等宽留位保证数字自身居中。读数固定 64 号、单位 19 号、读数区域 90 高；两侧各保留至少 40 的单位空间，超宽时横向查看，不按容器宽度缩字。目标标签与身高采用同一左内距 20、上内距 18 和 24 高标题行。
- TimeReadout 的大时间靠左、垂直居中；TimeWheelItem 的小时 / 分钟按列水平、垂直居中，均删除导致偏下的固定段落行高。时间轮保持 38 行距、五行、中央 28 / 相邻 21 字号。
- 复用仅服务相同的只读数值合同；组件 / 样式仍分文件，不新增架构或依赖。Gesture → 共通 Ruler / TimeWheel Hook → 各自 Controller 的动作路径保持。引导仍只改内存草稿、最后通知页统一提交；独立设置仅在明确保存时更新本次字段。
