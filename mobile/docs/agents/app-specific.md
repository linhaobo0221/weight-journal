# 朝夕体重 / 朝晩体重 / Daily Weight App 专属移动端规约

> `【MUST｜必须遵守】` 本文件的每个章节、条目与限制均为强制要求。除第 19 节明确记录的已批准例外外，不得选择性忽略、降级或绕过。

## 1. 项目身份 【MUST｜必须遵守】

- 规约语言：`zh-CN`
- App 名称：简体中文「朝夕体重」、日语「朝晩体重」、英语及其他语言回退 `Daily Weight`
- mobile workspace 路径：`mobile/`
- package 名称：`weight-journal-mobile`
- Expo SDK：`57.0.19`
- React Native：`0.86.3`
- React：`19.2.3`
- package manager：npm `11.11.0` workspaces；当前 workspace 为 `mobile`，未来 Backend 建立后再加入
- lint / formatter：仓库根目录 Biome `2.5.11`；版本精确固定，所有 workspace 共用，项目不使用 ESLint
- 原生 workflow：Expo managed；若未来需要 prebuild，必须单独批准并记录原因

## 2. 必读文档 【MUST｜必须遵守】

- 产品需求：`../../../docs/product-requirements.md`
- 新 UI 动画强制要求：[ui-animation-requirements.md](../../../docs/ui-animation-requirements.md)；新 UI 替换及相关动效任务必须完整读取
- 规约验证：`../../../docs/rules-validation.md`
- 架构文档：尚未建立
- API contract：当前无远端 API
- 数据与存储策略：`../../../docs/local-data-storage.md`
- 键盘布局指南：采用共通规约，并以 `../../../docs/rules-validation.md` 的 V-021 为本项目落地决定
- 测试规范：本文件第 13 节；详细方案未确定
- 发布规范：iOS / Android EAS Build 与 iOS TestFlight 提交方案见 `mobile/eas.json`、`../../../docs/rules-validation.md` 的 V-022 / V-023

## 3. 目录与路径别名 【MUST｜必须遵守】

- 是否完整采用共通 `mobile/` 标准结构：基本采用；在标准结构外增加下述已批准的项目级基础设施目录
- 项目批准的额外目录：`mobile/infra/`。它只承载跨 feature、项目级运行时基础设施；`mobile/infra/app-data/` 保存 Repository contract、SQLite 实现、跨 feature 数据类型与记录日纯规则，`mobile/infra/reminders/` 保存本地提醒协调服务、文案和唯一 `expo-notifications` adapter。`infra` 不得依赖 `features/*`、页面或 UI，也不得成为第二套 shared 杂物目录
- 数据依赖方向：`app / feature → shared query Hook → infra/app-data`；feature 可直接调用 Repository mutation，但不得直接依赖 SQLite implementation。跨 feature 的 Repository 查询适配 Hook 固定放在 `mobile/shared/hooks/app-data/`；只服务单一页面语义的 Hook 仍放对应 feature，例如 `mobile/features/today/hooks/useTodaySnapshotQuery.ts`
- 路径别名：`@/*` 指向 `mobile/*`；`@/assets/*` 指向 `mobile/assets/*`
- route 文件是否允许 `index.tsx`：允许
- 页面 export 约定：页面默认导出，route 文件默认只做 re-export；需要校验 `dateKey` 等路由标识或组合页面级数据边界时，route 可以作为极薄 composition bridge，但不得持有页面 state、业务计算、样式、SQL 或页面内容，也不得以 Root Provider 转发 Repository 数据和方法

## 4. 路由与导航 【MUST｜必须遵守】

- Expo Router route groups：`(tabs)` 已用于今天、趋势、历史、设置四个一级入口
- Root Stack：负责 Tabs 外层全屏页面与路由级 Modal；`/target-weight` 是 A08 目标体重编辑页，可从 A01、A04、A06 与 A11 的目标入口进入；`/morning-reminder-time`、`/evening-reminder-time` 是可从 A01 或 A11 进入的 A11-1 / A11-2 共通提醒时间页；`/weight-unit` 是可从 A01 或 A11 进入的 A11-3 共通体重单位页；`/morning-weight`、`/evening-weight` 分别是从今天页进入的 A03 晨重与 A05 晚重录入页；`/history-day` 是从 A12 月历或月列表进入的 A15 单日详情，`/history-morning-weight` 与 `/history-evening-weight` 是从 A15 进入的历史记录编辑 route。上述全屏页面均使用 push / 原生 back 语义，保留来源页实例与 iOS 返回手势、Android 系统返回；体重录入与历史 route 只允许携带经过校验的 `dateKey` 查询标识，页面随后通过自己的 Hook 查询 Repository，route 不注入数据或 callback
- 启动入口：`/` 只查询引导完成设置并决定重定向，A01 使用 `/initial-setup`。字体未完成前保持原生 Splash；Root 全屏目标 route 在自己的首个完整 SQLite 快照到达前显示与 Splash 同背景、同无文字品牌符号的数据中性占位，不得先渲染猜测状态。一级 Tab 的首查占位例外见下条，不得复用启动品牌符号
- Tabs：今天、趋势、历史、设置；四个一级 Tab 必须通过 Navigator 的 `lazy: false` 在主界面建立时预挂载并提前读取页面快照。Tab 内 `AppDataLoadingView` 只保留同背景、带无障碍进度语义的中性壳层，严禁显示 `BrandMark`，因此首次点击趋势、历史或设置不得产生 App 重启错觉。底部“趋势 / 推移”固定进入同一个 A09 route，A09 内部只在页面本地切换本周与本月状态，不创建第二个 Tab 或月趋势 route
- 各 tab 对应 Stack：按出现的子流程建立，不预先创建空 Stack
- 跨 tab 全屏页面：A03 / A05 体重录入、A08 目标体重编辑与 A15 单日详情由 Root Stack 承载，页面内不重复绘制 Bottom Tab Bar
- 路由级 Modal：未确定
- route 常量文件：`mobile/shared/constants/routes.ts`
- 默认 push / replace / modal 动画：未确定，以最终 Figma prototype 和平台语义为准
- 手势与系统返回要求：保留 iOS 原生返回手势和 Android 系统返回
- 系统本地通知点击：Root 启动生命周期必须先校验通知 payload 与首次引导状态，再按设备当前记录日 push A03 或 A05；通知不得携带体重、提醒时间或用户数据，route 仍只允许携带经过校验的 `dateKey`

## 5. Design Token 【MUST｜必须遵守】

- Token 代码事实源：`mobile/shared/constants/theme.ts`；只收录已由 `09 · Screens` 确认并进入代码的 Token
- Figma Variables / Library：Figma 文件已录入；外部 Published Library 尚未建立
- 颜色：首屏、A03 / A05、A04、A06、A09、A11、A12 与 A15 已确认背景、正文、辅助文字、品牌、晨间弱背景、晚间弱背景、当日差额、隔夜变化、晚间标签、可编辑边框、图表、分割线、主操作和开关颜色，精确值见 `mobile/shared/constants/theme.ts`
- spacing：未确定
- radius：未确定
- shadow / elevation：未确定
- typography：首屏字号、行高和字距由对应组件的 `*.styles.ts` 保存；字体家族映射见 `mobile/shared/constants/theme.ts`
- z-index / layer：未确定
- light / dark / brand mode：首版仅确认浅色设计；暗色模式未确定

## 6. 字体与语言 【MUST｜必须遵守】

- 支持语言：英语 `en`、简体中文 `zh-CN`、日语 `ja`；设备首选语言为中文时使用简体中文，日语时使用日语，其余全部回退英语
- 原生应用名：`mobile/locales/zh-CN.json` 将 iOS `CFBundleDisplayName` 与 Android `app_name` 设为「朝夕体重」，`mobile/locales/ja.json` 设为「朝晩体重」；英语及其他语言使用 `app.json` 的 `Daily Weight`。iOS 必须保持 `CFBundleAllowMixedLocalizations=true`。主屏名称、系统通知来源和权限弹窗必须使用自有 build 的本地化原生名，不得把 Expo Go 的宿主名称当作产品结果
- 已加载字体：`mobile/app/_layout.tsx` 加载 Noto Sans SC、Noto Sans JP 的 Regular / Medium / Bold，以及 Inter Regular / Medium / SemiBold / Bold；字体完成前保持启动屏，不使用系统 CJK fallback 代替
- 简体中文 UI 文本：`Noto Sans SC`
- 日语 UI 文本：`Noto Sans JP`
- 英语 UI 文本、拉丁与数字字体：英语界面全文使用 `Inter`；中日文界面中的所有拉丁字母和阿拉伯数字同样统一使用 `Inter`，不因其位于日期、时间、普通文案、按钮或说明文字中而改用 CJK 字体；体重值、差额、百分比、图表坐标、数据标签和数字键盘同样遵守
- 混排标点规则：小数点、冒号、百分号、正负号、斜线和区间横线等与拉丁/数字数据直接组成一个 Token 的符号跟随 `Inter`；中文或日文句读、全角括号、中点及日文波浪线跟随当前语言的 Noto Sans，图标和箭头优先使用 SVG 而不是字体字符
- 实现规则：相同字号、字重的中日文混排统一使用 `mobile/shared/ui/ScriptAwareText.tsx` 自动分段；当数值与单位存在不同字号或字重时必须显式拆分嵌套文本，不得依赖系统 fallback、整段单一字体或按空格做运行时猜测
- 单位规则：`kg`、`lb` 等拉丁单位统一使用 `Inter`；中文 `斤` 使用 `Noto Sans SC`。大号体重中的单位必须降低视觉层级。A02 空体重采用数值占位 `36/44 Inter Bold`、单位 `22/28 Medium`，间隔由 22 pt 单位文本前置空格承担；A03 / A05 编辑值采用数值 `48/56 Inter Bold`、单位 `22/28 Medium`、8 pt 间距。其他紧凑指标按正式 Figma 的字号层级实现，但字体家族不得改变
- 字重映射：中文与日文应使用对应 Noto Sans 字体家族中真实存在的 `Regular`、`Medium`、`Bold` 等字形；不得通过系统合成字重替代
- fallback 策略：不得用 `Noto Sans SC` 作为日语正式字体，也不得把系统 CJK fallback 当作验收通过；缺字或字体加载失败必须视为字体配置错误
- Figma 规则：中文画面的汉字使用 `Noto Sans SC`，日文画面的汉字、平假名和片假名使用 `Noto Sans JP`；所有拉丁字母、阿拉伯数字及其数据符号使用 `Inter`。Figma 与 App 必须使用相同的分段、字号和字重，不允许只在一侧修正
- 动态字体与最大缩放策略：支持系统动态字体；关键数字和图表标签上限未确定

## 7. 动效 【MUST｜必须遵守】

- 新 UI 动效事实源：[新 UI 动画强制实现与验收规范](../../../docs/ui-animation-requirements.md)。产品方 2026-09-06 指定的新 Figma 三语 M01–M10、关键帧与 Reduce Motion 要求是迁移时必须实现和验收的合同；本节下方的旧动画参数及第 19 节旧例外，在与其覆盖的同一交互冲突时不再适用于新 UI。未迁移页面保留既有规则。
- motion token 事实源：新 UI 的需求数值已由上述文档确定；集中代码实现尚待迁移任务建立，不得把“尚未实现”理解为可自行选择参数。
- navigation transition：遵守平台默认，最终以 Figma prototype 为准
- Modal / Sheet：数据与隐私页的法律文本使用 `LegalDocumentsModal.tsx` 从底部进入；系统 Reduce Motion 开启时不播放位移动画，可通过关闭按钮、背景点击和 Android 系统返回关闭。其他 Modal / Sheet 仍未确定
- press feedback：必须存在，具体形式未确定
- loading / skeleton：冷启动 route 判定由原生 Splash 覆盖；Root 全屏页面首查使用 `AppDataLoadingView` 的数据中性品牌占位，Tab 页面首查只使用无 BrandMark 的同背景中性壳层。运行中刷新保留旧的完整快照直到新快照原子就绪；记录日变化时若旧快照不属于新 `dateKey`，继续显示相应中性占位，不显示逐条恢复或错误页面状态
- A09 与 A12 的分段内容切换统一由 `mobile/shared/hooks/useHorizontalContentSwitch.ts` 承载，不得在页面散落动画参数。点击切换时旧内容以 150ms cubic-in 向目标方向滑出，新内容从反方向以 220ms cubic-out 滑入；横向手势时内容按位移的 0.24 倍跟手，未达到阈值使用 `stiffness 220 / damping 22 / mass 0.9` 的 spring 回到原位，完成后复用同一滑出 / 滑入。分段控件本身固定，不参与内容位移；A12 通过 `mobile/features/history/hooks/useHistoryViewSwipe.ts` 只配置日历 / 列表状态与行按压抑制，A09 只配置周 / 月状态，两者不得复制手势识别、阈值或动画实现。连续 transform 使用 React Native Animated native driver，并设置为 non-interaction，禁止逐帧 React state 更新
- A11-1 / A11-2 时间转盘：统一由 `mobile/features/settings/ui/TimeWheelPicker.tsx` 与 `TimeWheelColumn.tsx` 承载。时、分各使用固定 40 pt item 的虚拟化纵向列表、原生惯性滚动、`snapToInterval` 吸附和循环值；透明度、缩放及 3D `rotateX` 转盘效果使用 React Native Animated native driver，React state 只在滚动停稳后提交选中值。每个数字 item 必须只渲染单一 `Animated.Text`，不得通过 Regular / SemiBold 两层相同文字交叉淡入来切换字号或字重，避免滚动到相邻行之间时出现重影。不得在 `onScroll` 中逐帧 `setState`，不得用 JS timer 模拟逐帧滚动，也不得为该控件引入未批准的 Picker 依赖
- reduce motion：必须尊重系统设置。A12 在系统 Reduce Motion 开启时关闭跟手、spring 与滑入滑出，保留横向手势和分段点击的即时状态切换；不得以动画缺失为由禁用交互
- 备份预览：生成完成后，预览内容与底部保存按钮通过 `mobile/features/data-backup/hooks/useBackupPreviewTransition.ts` 从右侧以 220ms cubic-out 滑入；使用 React Native Animated native driver，系统 Reduce Motion 开启时立即显示终态，业务页面不得复制动画参数
- A11-1 / A11-2 在系统 Reduce Motion 开启时关闭 3D `rotateX`，保留原生滚动、吸附、单层文字的透明度 / 缩放选中效果和可访问性增减操作；不得禁用时间选择
- 禁止使用的实现：不得在业务页面散落 duration/easing，不使用逐帧 React state 动画

## 8. Styling 与基础组件 【MUST｜必须遵守】

- 默认 styling system：React Native `StyleSheet.create`
- 全局 theme 入口：`mobile/shared/constants/theme.ts`
- 已有通用 Button：`mobile/shared/ui/AppButton.tsx`，当前只包含 `09 · Screens` 已确认的主按钮形态；杏橙背景固定使用 `colors.action`（`#F28C3A`），标签固定使用 `colors.white`，所有 feature（包括数据与隐私）不得自行复制黑字或另一种橙色主按钮
- 已有通用 Input：无
- 已有 Switch / Checkbox / Radio：`mobile/shared/ui/AppSwitch.tsx`，统一实现 44 × 24 轨道、20 × 20 滑块、44 × 44 点击区域与 `colors.switchOn` 杏橙启用态；使用 React Native Animated 的 native driver，并分别匹配 iOS 弹簧与 Android timing 动画。A01 与 A11 必须复用该组件，不得创建绿色 A11 variant、页面专属尺寸或另一套动效
- 已有 Tabs：`mobile/app/(tabs)/_layout.tsx` 是唯一 Bottom Tabs 所有者，视觉组件为 `mobile/shared/ui/AppTabBar.tsx`；页面不得重复绘制 Tab Bar。按压后先提交非 interaction 的 native-driver 动画再切换路由；单一选中背景在 Tab 间平移，只有起点与终点的双层 SVG / 文本交叉淡入淡出，固定布局避免字体尺寸切换引发布局跳动；系统 Reduce Motion 开启时直接切换终态
- 已有 Tab 页面壳层：`mobile/shared/ui/AppTabScene.tsx` 统一负责一级页面背景与顶部/横向 safe area，底部 safe area 由 `AppTabBar` 负责
- 已有全屏壳层：`mobile/shared/ui/AppScreen.tsx` 统一全屏页面、首查 loading / error 的背景和 safe area；键盘粘性操作页传 `bottomInset="footer"`，底部 inset 只由 `KeyboardStickyFooter` 管理。普通页面滚动复用 `AppScrollView.tsx` 的无空回弹默认值，页面继续决定内容布局并保留必要的 ref / 手势参数；键盘感知滚动、转盘与虚拟列表不由它替代
- 已有共通数值展示与保存页脚：A08 / 晨晚录入使用 `mobile/shared/ui/NumericInputValue.tsx`、`AppSaveFooter.tsx`。组件只接收展示值、文案与交互 props，不读取业务状态或执行保存；身高编辑器有不同字重、增长布局与原生挂载约束，保留独立实现
- 已有分段与设置行：`mobile/shared/ui/AppSegmentedControl.tsx` 的 uniform / emphasized 分别保留历史 / 趋势的既有视觉；feature wrapper 提供选项，动画仍由原 Hook 负责。`AppToggleRow.tsx` 以 compact / inset 复用首次设置 / 设置的独立时间入口与开关；`AppSettingLinkRow.tsx` 的 inline / inset / card 只表达既有设置链接布局。新增共通组件不携带路由、Repository 或提醒业务，也不接受任意内部样式覆盖
- 已有 Image / Avatar：无
- 已有 Modal / Sheet：`mobile/features/history/ui/HistoryDeleteDialog.tsx` 承载 A15 浅色删除确认 / 错误弹层；`mobile/features/data-backup/ui/LegalDocumentsModal.tsx` 承载数据与隐私页的隐私政策 / 使用条款底部弹层
- 已有 keyboard-aware 组件：Root 统一使用 `react-native-keyboard-controller` 的 `KeyboardProvider(preload=false)`；表单滚动复用 `mobile/shared/ui/KeyboardAwareFormScrollView.tsx`，固定底部操作区复用 `mobile/shared/ui/KeyboardStickyFooter.tsx`，dismiss mode 与 offset 只在 `mobile/shared/utils/keyboard.ts` 维护。使用粘性 footer 的页面 `SafeAreaView` 不包含 bottom edge，由 footer 在键盘关闭时补足 bottom inset、打开时同步移除，保证操作区背景贴住键盘。业务页面不得再叠加 Core `KeyboardAvoidingView`、keyboard listener、固定大 spacer 或页面专属键盘高度
- 已有 loading / empty / error 组件：`mobile/shared/ui/AppDataLoadingView.tsx` 是数据库首查的共通中性占位；`screen` variant 保留 BrandMark，`tab` variant 禁止 BrandMark。错误继续向上抛给路由错误边界，不得吞错后伪造空数据
- 已有共通数字键盘：`mobile/shared/ui/NumericKeypad.tsx`，由目标体重、A03 晨重与 A05 晚重共用；按键使用 native driver 的缩放 / 透明度反馈，Android 额外使用系统 Ripple，Reduce Motion 下即时切换按压态；删除键使用 Figma 精确导出的 `mobile/assets/icons/backspace.svg`，不依赖平台字体字形；单小数位输入逻辑由 `mobile/shared/hooks/useSingleDecimalInput.ts` 统一维护
- 已有共通返回头：`mobile/shared/ui/AppBackHeader.tsx`；返回箭头使用 Figma 精确导出的 `mobile/assets/icons/chevron-left.svg`，不得在各 feature 中使用字体字符近似绘制
- 已有共通体重时段徽章：`mobile/features/today/ui/WeightPeriodBadge.tsx` 统一组合 32 × 32、10 pt 圆角语义底色与 `WeightPeriodIcon.tsx` 的 20 × 20 SVG；晨间固定使用 `colors.morningSubtle` + 琥珀色太阳，晚间固定使用 `colors.eveningSubtle` + 紫色月亮。A02 与 A04 必须复用完整徽章，不得让页面容器单独补底色或自行重复绘制；A06 紧凑记录继续使用 6 × 6 语义圆点，不替换为时段徽章
- 已有共通目标体重入口：`mobile/features/target-weight/ui/GoalWeightChip.tsx` 负责 A04 与 A06 的同一目标显示、点击反馈和 A08 入口；两个状态不得复制胶囊样式或使用静态目标文案
- A04 与逆序半完成态：`mobile/features/today/ui/TodayPartialCompletedOverview.tsx` 负责组合已完成时段摘要、可编辑记录卡和另一时段任务区；正式晨重优先状态必须保持 A04 视觉，只有晚重时只互换晨晚语义内容。它复用共通日进度与 Bottom Tab Bar，不创建第二份导航或业务事实源
- A06 今日完成态：`mobile/features/today/ui/TodayCompletedOverview.tsx` 负责页面组合；`WeightComparisonSummary.tsx`、`CompletedWeightLog.tsx`、`DailyRhythmCard.tsx` 分别对应对比摘要、紧凑记录与获批的晨晚节律卡。两条紧凑记录必须保持 6 × 6 时段语义圆点，同时使用白色可编辑表面、品牌色“编辑 / 編集”与尾部箭头明确可操作；整行均为至少 44 pt 的按钮并提供双平台按压反馈，分别进入 A03 / A05 编辑当前记录。节律卡是非点击内容，固定显示昨晚 / 今晨 / 今晚三个真实值和单条折线；缺少昨晚时保留空槽，只连接今晨与今晚。A06 继续复用共通日进度与 Bottom Tab Bar，不创建 A06 route，也不复制导航栏
- A09 趋势：`mobile/features/trends/pages/TrendsPage.tsx` 只负责组合标题、目标展示、周期控件、折线图、三项指标与趋势洞察；`TrendPeriodControl.tsx`、`TrendChartCard.tsx`、`TrendStatsRow.tsx`、`TrendInsightCard.tsx` 分别对应正式 Figma 子结构。周与月必须复用完全相同的组件树、尺寸、颜色、图例、指标卡和洞察卡，只切换周期 ViewModel；不得恢复“年”入口、年度趋势、去年同期折线或同比表格。页面必须继续使用共通 `AppTabScene` 与唯一 `AppTabBar`
- A11 设置：`mobile/features/settings/pages/SettingsPage.tsx` 负责设置首页；页面继续使用共通 `AppTabScene` 与唯一 `AppTabBar`。目标体重卡必须通过 `useSettingsSnapshotQuery.ts` 从统一 Repository 原子读取设置、首次体重与最近体重，并与 A02 共用 `mobile/shared/utils/calculateGoalWeightProgress.ts`；不得显示 `61.8 kg`、`39%` 或固定宽度进度条。设置或体重写入成功后的失效事件均使 A11 自行重查；目标卡 push A08。晨间与晚间提醒行分别由 `mobile/shared/ui/AppToggleRow.tsx`（inset 布局） 组合“整块时间入口”和独立 `AppSwitch`：点击文字 / 时间区域分别 push `/morning-reminder-time` 与 `/evening-reminder-time`，点击开关通过 `reminderService` 同步系统本地通知与 SQLite 偏好，操作未完成时禁用该开关，关闭不得清除原时间。两个时间页继续由同一 `ReminderTimePage.tsx`、`useReminderTimePage.ts` 和 `TimeWheelPicker.tsx` 组合 A11-1 / A11-2；停稳后显示选中时间，保存时通过同一服务更新已启用排程与 SQLite 后再原生返回；关闭状态保存时间只更新偏好、不申请权限。体重单位行 push `/weight-unit`，由 `WeightUnitPage.tsx` 与 `PreferenceOptionCard.tsx` 复用正式 A11-3 视觉；选择后同样先保存再返回。不得使用 Context 转发设置、Repository 或通知方法。数据与隐私行 push `/data-privacy`；该页提供已批准的加密 PNG 创建 / 恢复入口和 App 内法律文本入口，整库删除仍不得伪造行为
- A01 首次引导：目标体重、晨间提醒时间、晚间提醒时间与体重单位均为可进入的独立设置入口；提醒行必须把大面积时间入口与独立 `AppSwitch` 分开，避免进入设置时误切开关。时间页与单位页必须复用 A11 的既有 route、页面和 Repository 接口，原生 back 后回到同一个 A01 实例并由设置查询显示最新值；不得复制 A11-1 / A11-2 / A11-3 页面。A01 的提醒开关保持本地暂存，调整开关或进入时间页时不得提前申请通知权限；只有点击“开始记录”且至少一个开关开启时，才由 `reminderService` 一次完成授权、排程与首次引导提交
- A12 历史：`mobile/features/history/pages/HistoryPage.tsx` 是唯一历史 Tab 页面，默认进入设备当前月份的日历视图，可在日历与月列表之间切换；不得恢复 A13 周列表或在列表中加入周/月切换。`HistoryCalendar.tsx` 使用与今日完成页一致的晨间黄色、晚间紫色 SVG 圆点表达晨重、晚重与双记录，下方图例保持同色；日期的 36 × 36 内容框必须同时包含 18 pt 日期文字与 4 pt 记录点，二者固定 2 pt 间距，选中边框不得只包住数字或把记录点推到框外。选中日期下方只显示当天数据。`HistoryRecordRow.tsx` 统一承载选中日记录卡和月列表行；有记录的卡片或行使用 SVG 引导箭头并进入 A15，无记录行显示破折号且在空详情设计获批前不得伪造箭头或可操作状态。月列表固定使用 `FlatList`，页面继续复用 `AppTabScene` 与唯一 `AppTabBar`
- A15 单日详情：`mobile/features/history/pages/HistoryDayDetailPage.tsx` 组合共通 `WeightComparisonSummary.tsx`、`WeightPeriodBadge.tsx` 与历史记录卡；底部必须始终并列显示晨重与晚重两个操作入口，不得因某个时段缺失而隐藏。已有记录显示“编辑”并按当前设备时间显示 / 保存最后一次明确编辑时间，缺失记录显示“记录”并按新记录使用设备当前时间；两者分别 push 对应历史录入 route、复用 A03 / A05 输入页，保存后写入当前所选日期并原生 back 到同一个 A15。编辑不得改变该条的记录日、晨晚时段或内部首次创建时间。晨晚体重数值统一使用 `colors.textPrimary`，时段只由各自徽章与标题表达，不得把品牌绿色解释为晨重好坏。点击“删除当天记录”必须先显示 `HistoryDeleteDialog.tsx` 的 App 内浅色二次确认，不得使用系统 Alert；确认后通过 Repository 一次删除所选日期的晨晚记录，成功后原生返回 A12；取消不写入，失败留在 A15 并复用同一弹层提示，删除未完成期间禁止重复提交
- 数据与隐私：`mobile/features/data-backup/pages/DataPrivacyPage.tsx` 组合创建、恢复与底部灰色法律文本入口；`LegalDocumentsModal.tsx` 从底部弹出，默认显示隐私政策，可切换到使用条款，并提供关闭按钮、背景关闭、Android 系统返回、独立滚动和 Reduce Motion 支持。两份法律文本必须保持中英日键完全一致，并准确反映当前无账号、无业务服务器、无远程 Push、无广告 / 追踪 / 分析 / 崩溃报告、本机 SQLite、本地通知、加密 PNG 与系统相册行为；不得因未来设想预先声明不存在的收集或功能。`ExportBackupPage.tsx` 必须先显示口令、二次确认、原图保管规则；当有效口令的二次输入首次一致、生成按钮变为可用时主动收起键盘；生成包含正式 App Icon 的备份 PNG 后，预览内容与底部保存按钮按第 7 节从右侧滑入，只有保存按钮才申请相册写入权限。`RestoreBackupPage.tsx` 必须经系统图片选择器选图、口令与整图校验、摘要预览和覆盖警告后才允许整库恢复。两页共用 `BackupPassphraseField.tsx`、`BackupSummaryCard.tsx`、`KeyboardAwareFormScrollView.tsx` 与 `KeyboardStickyFooter.tsx`，键盘出现时输入区域可自动滚动且底部按钮随键盘稳定上移。页面、Hook 与 UI 只能从 feature 根部 `backupImageModule.ts` 导入并调用其公开方法或引用其公开类型 / 常量；`data/encryptedBackupImageModule.ts` 是唯一加密 / 解密编解码边界，只暴露 `encrypt` / `decrypt`，上层不得接触密码学、文件 API、图片选择器、相册 API、SQL、数据库 row 或 `data/*` 实现文件

仅在正式 Figma 和交互要求明确后建立基础组件，不把占位页提升为设计事实源。

## 9. 图片、SVG 与图标 【MUST｜必须遵守】

- 资源目录：`mobile/assets/`
- 品牌符号：`mobile/assets/brand/brand-mark.svg`；采用无文字的“两次记录轨迹 + 目标线”，中文、日文和其他系统语言共用。透明单色源为 `brand-mark-glyph.svg`，Android Adaptive Icon 安全区源为 `android-brand-glyph.svg`；不得恢复旧蓝色 `A` 符号
- 品牌文字：简体中文使用「朝夕体重」，日语使用「朝晩体重」，英语及其他语言使用 `Daily Weight`；启动屏和 App Icon 不放品牌文字
- Splash：`#FAFAF7` 背景中居中显示 96 pt 通用品牌符号，避免 React Native 完成语言检测前出现错误语种
- SVG 接入方式：`react-native-svg` + `react-native-svg-transformer`；Metro 配置见 `mobile/metro.config.js`，类型声明见 `mobile/types/svg.d.ts`
- 资源格式强制规则：图标、Logo、简单插画、线性图形及其他可由矢量忠实表达的 UI 资源必须优先使用 SVG，不得仅因导出或接入方便改用 PNG / JPEG / WebP
- 位图例外：只有照片、复杂栅格内容、目标平台明确要求位图的系统资源，或 SVG 确实无法忠实导出、渲染或满足性能要求时，才允许使用其他图片格式；例外必须在本节或对应实现说明中记录格式与原因
- 当前位图例外：`mobile/assets/images/*.png` 是 Expo / iOS / Android / Web 配置直接使用的 App Icon、Adaptive Icon、Splash、通知小图标和 Favicon 交付资源，矢量源文件保存在 `mobile/assets/brand/`；`android-brand-foreground.png`、`android-brand-monochrome.png` 与 `notification-icon.png` 是 Android 原生配置要求的透明白色 PNG，必须从对应 SVG 源机械导出，不得手工重绘或替换成彩色方形图
- 备份文字层位图例外：`mobile/assets/images/backup-carrier-overlay-en.png`、`backup-carrier-overlay-zh-cn.png` 与 `backup-carrier-overlay-ja.png` 是固定 1024 × 1365 透明 RGBA 文字层，分别使用 App 已加载的 Inter、Noto Sans SC 与 Noto Sans JP 机械栅格化。它们只用于 `fast-png` 像素载体生成，SVG 无法在当前无新增依赖的加密模块中直接合成，因此允许保留 PNG；文字固定为英语 `DAILY WEIGHT / BACKUP / KEEP ORIGINAL PNG / DO NOT EDIT`、简体中文「朝夕体重 / 数据备份 / 请保留原始 PNG / 请勿编辑」与日语「朝晩体重 / バックアップ / 元のPNG画像を保管 / 編集しないでください」，生成时必须严格按当前 `AppLocale` 选择，不得使用系统字体 fallback
- 允许的 icon 来源：正式 Figma 导出资源或项目明确批准的系统图标
- Bottom Tabs 图标：`mobile/assets/icons/navigation/`，分别保存四个入口的 active / inactive Figma SVG
- A02 / A04 时段图标：`mobile/assets/icons/period-morning.svg`、`mobile/assets/icons/period-evening.svg`，固定画布为 20 × 20；颜色分别对齐 `colors.morningAccent` 与 `colors.eveningAccent`。Figma `09 · Screens` 中的完整 32 × 32 本地徽章组件为 `Badge / Period / Morning`（节点 `221:36`）与 `Badge / Period / Evening`（节点 `221:39`），中日文 A02 / A04 均必须使用其组件实例；底色分别绑定 `color/bg/morning-subtle` 与 `color/bg/evening-subtle`
- A06 语义圆点：`mobile/assets/icons/change-dot.svg`、`overnight-dot.svg`、`morning-record-dot.svg`、`evening-record-dot.svg` 均为正式 Figma 原始 SVG；可编辑记录尾部箭头使用 `mobile/assets/icons/chevron-right-brand.svg`。上述资源不得改用 `View`、字体字符或 PNG 近似绘制
- A12 / A15 图标：历史搜索使用 `mobile/assets/icons/search.svg`，可点击记录继续复用 `chevron-right-brand.svg`；日历晨晚记录点使用 `react-native-svg` 的矢量圆点，并按产品方最新要求固定绑定 `colors.morningAccent` 与 `colors.eveningAccent`，不得改用字体圆点或 PNG。A15 晨晚卡必须复用 `WeightPeriodBadge.tsx`，不得单独复制太阳、月亮或底色
- 多倍率位图规则：语义化文件名，按实际显示尺寸提供倍率资源
- placeholder / fallback：未确定
- 文件命名规则补充：使用小写 kebab-case，不保留 Figma 临时 hash 名

## 10. 数据、API 与状态 【MUST｜必须遵守】

- API client：无，首版是否云同步未确定
- response envelope：不适用
- query / mutation Hook 约定：每个页面通过与其范围一致的 Hook 调用 `mobile/infra/app-data/appDataRepository.ts`。跨 feature 查询 Hook 位于 `mobile/shared/hooks/app-data/`；今天页专属快照 Hook 位于 `mobile/features/today/hooks/useTodaySnapshotQuery.ts`，设置页专属快照 Hook 位于 `mobile/features/settings/hooks/useSettingsSnapshotQuery.ts`。今天页查一个原子当日快照，设置页查设置与目标进度所需的首次 / 最近体重，历史查可见月份，A15 查选中日及前一日，趋势、A01 与 A08 查各自所需设置。Hook 必须围栏过期异步结果，首查暴露中性占位，刷新时保留上一份完整快照；写入直接等待 Repository mutation，成功后由 Repository 发布只含 scope / `dateKey` 的失效事件，相关页面自行重查
- Auth 策略：当前无 Auth
- token 保存：不适用
- key-value 存储：不使用普通 KV 保存业务数据；少量设置同样由统一 SQLite Repository 保存
- 结构化离线数据：已批准使用 Expo SDK 57 官方 `expo-sqlite`，完整策略见 `../../../docs/local-data-storage.md`
- 文件缓存：加密备份生成后允许在 App cache 保存一份临时 PNG 供当前导出页预览；生成新备份或页面卸载时尽力删除旧文件。不得缓存口令、派生 key、明文快照或恢复图片副本
- scoped event / state 方案：页面交互状态保留在页面本地；数据库事实不得放进 React Context，也不得使用 Context 转发 Repository 方法。统一依赖链固定为 `Page → shared / feature-specific query Hook → infra/app-data typed Repository → SQLite implementation`。Root 不持有业务数据；Repository 的轻量失效事件只触发相关页面重查，不携带体重、目标值或记录时间，也不得演变为第二份全局缓存或状态仓库。`app-data` 本身不是产品 feature，禁止恢复 `mobile/features/app-data/`
- 今天页日期、星期、问候语及体重录入时间显式使用 `expo-localization` 提供的设备日历时区，不申请定位权限、不从界面语言或国家代码推断时区；共通设备时钟由 `mobile/shared/hooks/useCurrentDeviceTime.ts` 维护，所有使用者共用一个分钟计时器和前台监听，最后一个使用者卸载时清理。历史详情只需时区，使用 `useDeviceTimeZone`，不订阅分钟刷新；时钟只保存时间戳，不保存业务数据。问候语分段为 05:00–08:59 早上、09:00–11:59 上午、12:00–13:59 中午、14:00–17:59 下午、18:00–04:59 晚上；页面存续期间定时刷新，并在 App 回到前台时立即校时
- 今天页晨间、晚间体重入口始终显示可操作的“录入体重”，不按当前时间禁用
- A03 / A05 按已批准 Figma 使用页面本地暂存输入；新增记录必须以空值和“未设置”开始，不得使用 `61.8`、`62.4` 等原型数字，空值、零与非法数字必须禁用保存；编辑已有记录仍以 Repository 真实值初始化。整数或末尾小数点输入保存后由统一转换与 Repository 规范为一位小数。保存时先等待统一 Repository 写入 route 锁定的记录日与时段，再执行原生 back 返回同一个今天页实例。写入成功事件使今天页自己的当日快照 Hook 重查；同记录日只有一条记录时渲染半完成态，晨晚都有时渲染 A06。不得新建 A04 / A06 route，不得使用 Context 同步数据库事实或用 replace 模拟返回
- A03 的晨重记录卡点击后再次 push A03，并以当前晨重作为编辑初始值；保存后更新同一记录日同一时段的记录。A05 同样以已有晚重作为编辑初始值。只有晚重的逆序半完成态复用 A04 的既有组件层级与视觉语言，互换晨晚语义内容：显示真实晚重的编辑卡，并保留晨重补录入口；不得伪造晨重或强制显示 A06
- A06 的晨间体重与晚间体重行必须复用上述 A03 / A05 编辑链路与同一 Repository 记录；不得创建 A06 专用编辑页、复制记录、把体重或记录时间放进 route params，或因“今日已完成”而禁用编辑。允许传递的 `dateKey` 仅作为重新查询 SQLite 的标识
- A01 完成状态、可选目标体重、提醒开关、晨晚提醒时间与体重记录必须按 `../../../docs/local-data-storage.md` 落盘；不得把体重值或提醒时间写入 route params。新安装的目标体重为 `null` / 未设置，A01 与 A08 不得显示 `58.0` 等原型默认值；A08 当前体重只读取 Repository 返回的最近记录日真实值，同日优先晚重，无记录时显示未记录。目标输入 `58` 或 `58.` 保存后统一规范为 `58.0`，空值与零不得保存。目标达成日期的产品用途与下游计算未确认，A08 不得显示空入口或持久化日期字段。提醒时间格式固定为本地 `HH:mm`，晨间默认 `07:00`、晚间默认 `21:30`。提醒 mutation 统一通过 `mobile/infra/reminders/reminderService.ts` 协调系统排程与 Repository；Repository 使用一次 `saveReminderPreference` 原子保存单个时段的 enabled 与 `HH:mm` 并只发布 settings 失效事件，来源页自行重查。App 重启必须由当前记录日的完整持久化快照直接判定 A02 / 半完成态 / A06，不得先显示错误状态。记录日默认按设备本地时间 `00:00` 切换；`mobile/.env.local` 中非午夜的 `EXPO_PUBLIC_RECORDING_DAY_START_TIME=HH:mm` 只用于把当天该时刻模拟为下一次午夜，到点前映射当天、到点后映射下一自然日。前台跨界、回前台与冷启动均须重新核对。新记录日开始时 A04 / A06 自动显示新快照，A03 / A05 与其他 Root 全屏页保留当前操作但返回基点必须锚定 A02，其他一级 Tab 点击底部 Today 进入 A02；正常冷启动必须清除上一进程页面栈并从当前记录日 Today 开始
- 本地提醒只使用 `expo-notifications` 的设备端每日排程。只有 `mobile/infra/reminders/expoReminderNotificationAdapter.ts` 可以导入该 package；页面只调用 feature Hook，feature Hook 只调用 `reminderService`。晨晚排程使用固定 identifier 防止重复；开启、关闭、改时与首次引导操作必须串行化并在系统排程 / SQLite 任一步失败时报告失败、尽力恢复旧排程。Root 的 `useReminderNotificationLifecycle.ts` 只在启动与回前台无提示核对权限、语言和排程，并处理通知点击，不得在后台核对时弹出授权框
- 体重单位偏好由统一 Repository 的 `weightUnit` 设置保存，合法值仅为 `kg | jin | lb`，默认 `kg`。App 当前生效语言为中文时可选 `kg / jin / lb`，日文与英文只可选 `kg / lb`；若既有 `jin` 偏好在非中文界面下被读取，当前有效单位临时回退 `kg`，保留原偏好供切回中文时恢复。用户另行保存 kg / lb 时以新偏好为准，不得在非中文界面显示“斤”。`jin` 固定按 `1 斤 = 0.5 kg`，`lb` 固定按 `1 lb = 0.45359237 kg`；SQLite 中目标与记录事实始终保存规范化 `kg`，转换统一由 `mobile/shared/utils/weightUnits.ts` 负责，切换单位不得改写历史记录
- A02 / A04 / A06 共用 `mobile/features/today/ui/DailyRecordProgress.tsx` 表达每日两次记录进度：A02 为“今日记录还差 2 次”与 `0 / 2`，轨道填充严格为 0%，不得显示装饰性起始段；A04 为“今日记录还差 1 次”与 `1 / 2`、填充 50%；A06 不隐藏该组件，显示“今日记录已完成”与 `2 / 2`、填充 100%
- A02 与 A11 的目标进度不得使用 Figma 原型中的 `61.8 kg`、`39%` 与 `3.8 kg` 作为用户数据，且必须共用 `mobile/shared/utils/calculateGoalWeightProgress.ts`。目标未设置时显示不可计算与空轨道；目标已设置但没有体重记录时显示不可计算并提示记录后计算。存在记录时，起始体重固定从 `created_at` 最早的首次成功保存记录派生，当前体重按最新 `recording_date` 读取且同日优先晚重，目标来自 settings；按方向无关公式计算并将百分比限制在 `0%–100%`，最新体重变化可使进度前进或回退，到达或越过目标显示已达目标。不得新增起始体重字段、进度表或缓存派生结果；修改目标不重置起点，补录旧日期与编辑最后保存时间均不改变既有起点
- A06 当日差额必须使用当前晚重减晨重并保留一位小数，同时显式显示正号、负号或零；隔夜变化使用同一 Repository 返回的前一记录日晚重与当前晨重计算，缺少任一记录时显示 `—`，不得用 Figma 示例值伪造用户数据。晨晚节律卡复用同一原子快照，横向固定为昨晚 / 今晨 / 今晚，显示与几何均使用当前单位的一位小数值；昨晚缺失时不得回退到更早记录、跨空槽连线或生成推测值。折线不显示目标、进度与 Y 轴刻度，文案只说明三次记录范围，不推测水分、睡眠、饮食或健康原因
- A09 周 / 月选择只使用页面本地 state，离开进程不保存；当前记录日由 `useCurrentDeviceTime.ts` 的设备时区与统一 recording-day 规则确定，不申请定位权限。`useTrendRecords.ts` 通过共通日期范围 Hook 一次查询上月第一日至当前记录日，范围快照携带起止 key 防止过期数据冒充当前数据；周/月切换只重新计算本地 ViewModel，不重复查询 SQLite。`useAppSettingsQuery.ts` 独立读取目标体重与单位，A08 保存 settings 失效事件后自行重查；不得用 Context、route params 或静态文案同步目标
- A09 真实数据派生固定由 `createTrendDateContext.ts`、`analyzeTrendRecords.ts` 与 `createTrendChartModel.ts` 的纯函数完成。晨重周均/月均只平均已有晨重；晨重波动为最高减最低且不足两条显示 `—`；完成率分子为当前自然周期内截至当前记录日的实际晨晚记录数，分母固定为完整自然周期日历日数 × 2（周固定 14 次，月按当月 28–31 日计算），未来日期不产生记录但仍计入计划次数。周比较本周一至当前日和上周相同星期范围；月比较本月与上月相同数量的可比日期。两个可比区间均至少三条晨重且覆盖一半日期后才允许洞察分类；平均差绝对值低于 `0.2 kg` 为稳定候选，`0.2 kg` 至不足 `1.0 kg` 为缓慢变化，至少 `1.0 kg` 为明显变化；平均方向与当前晨重线性斜率冲突时显示波动，所有阈值在 kg 事实单位计算后再转换显示
- A09 图表继续使用既有 `react-native-svg`，不新增通用图表依赖。X 轴按完整自然周或自然月的日期位置布局，未来与缺失日期不生成值；连续真实记录生成平滑路径，缺失处断线。每个真实晨晚值都必须显示对应序列的实心数据节点，周视图晨重 / 晚重半径固定为 `4.5 / 4`、背景描边 `1.5`，月视图缩小为 `2.5 / 2.25`、背景描边 `0.75`；缺失日不画点，完全无记录显示空状态。Y 轴只由可见晨晚数据动态生成并至少保留 `2 kg` 观察跨度；可见数据占图高度的目标比例在真实跨度 `0.2–1.5 kg` 之间由 12% 平滑增加至 40%，超出后限制为 40%，再向外取整到 `0.5 kg` 边界，避免小波动被夸张或大波动过陡。同一组数据在周 / 月视图必须使用相同纵轴范围，不得根据 X 轴点密度改变数据含义。目标体重仅保留在页面右上角，不进入图表范围，也不绘制目标虚线。所有 SVG 路径、坐标与节点尺寸必须在纯函数 / memo 中生成，禁止在 render 中恢复硬编码示例 Path 或逐帧 React state 计算。洞察仅描述本地记录，不得升级为医学结论
- A12 默认以 `useCurrentDeviceTime.ts` 的设备日历时区确定当前年月，不申请定位权限；日历固定渲染完整 6 × 7 月网格。日期点由当天是否存在晨重、晚重直接派生：仅晨重一个黄色点，仅晚重一个紫色点，两者都有则按晨左晚右并列两个点；图例使用对应的 `colors.morningAccent` / `colors.eveningAccent`。选择无记录日期只显示明确空状态；选择有记录日期只显示该日记录，不显示“最近记录”
- A12 月列表必须生成所选月份的每一个日历日，从 1 日严格升序到当月最后一天，共 28–31 行；有记录日显示统一 Repository 返回的晨重、晚重与差额，缺失时段或无记录日显示 `—`。月份标题与四列表头固定在列表外，只有行区域垂直滚动；不得只渲染有记录日，不提供周列表、A13 route 或周/月分段。点击有记录的日历记录卡或月列表整行时，只把经过校验的 `dateKey` 作为查询标识 push A15；体重与记录时间不得作为 route params。任一方向的明确横向划动都在日历与列表两态之间切换，并按第 7 节的共通 A12 动效跟手、回弹和滑入滑出；横向手势必须优先于行按压并抑制本次 press，绝不能因左右滑动误入 A15，同时不得截获纵向列表滚动
- A15 晨重与晚重操作入口必须始终同时存在。A15 通过自己的 Hook 按 `dateKey` 查询所选日和前一日；已有时段以 Repository 返回的数值初始化共通录入页，缺失时段允许补录，两者的录入页均以设备当前时间显示。保存新增或更新 SQLite 中所选日期对应时段并原生 back 到 A15；已有记录更新 `recordedAt` 为这次保存时间，但必须保留内部首次创建时间。若所选日期事实源不存在，Root route 必须安全返回 A12，不得生成伪记录。删除当天记录由 feature Hook 控制系统确认与重复提交，Repository 只按已校验 `dateKey` 删除该日全部时段并发布同 scope 失效事件；成功后返回 A12。目标进度起点仍动态读取剩余记录的最早 `created_at`，不得另外保存、修补或缓存删除后的起点
- 禁止使用的状态或存储方案：不得用普通 KV、route params、日志或 Analytics 保存体重记录；仅 `mobile/infra/app-data/sqlite/` 私有实现目录允许导入 `expo-sqlite` 或编写 SQL，`sqliteAppDataRepository.ts` 组合领域方法，业务代码只调用公开 `appDataRepository`

## 11. 平台配置 【MUST｜必须遵守】

- Android application ID / Google Play package：固定为 `com.weight.journal`，不得因 preview / production profile 改变；正式上架后不可更换
- iOS Bundle ID：固定为 `com.weight.journal`，与 Android package 相同；preview / production profile 不得改变
- Expo EAS project：固定关联 `2ed5c943-3d52-4dd4-b7a8-f8a84a34f3f5`，远端 slug 为 `weightjournal`；不得复用 QALINK 的 project ID
- iOS App Store Connect：production submit 固定使用个人 Apple Team `L67DUDBM45` 与 Bundle ID `com.weight.journal`；Expo 登录账户可以与 QALINK 相同，但不得选择或复用 QALINK 的公司 Apple Team、证书、App Store Connect App 或 API Key
- iOS 最低版本：跟随 Expo SDK 57 支持范围，发布前锁定
- Android 最低版本 / API level：跟随 Expo SDK 57 支持范围，发布前锁定
- edge-to-edge：跟随 Expo 57 默认配置，双端验收后记录
- StatusBar / system navigation：首版使用深色 StatusBar 内容；最终随页面背景统一
- safe area 基础壳层：`react-native-safe-area-context`
- keyboard layout：Android 固定 `softwareKeyboardLayoutMode: resize`；iOS / Android 输入页面统一经根级 `KeyboardProvider` 和 shared keyboard-aware 组件处理，不允许页面复制另一套避让机制
- 权限处理：用户可见运行时授权包括通知 alert / sound，以及导出页用户点击“保存到系统相册”时的相册 write-only 授权；使用系统图片选择器恢复原图不得预先申请广泛相册读取权限。不申请 badge、定位、健康或其他授权。A01 只在点击“开始记录”且有启用提醒时申请通知；A11 只在用户主动开启提醒时申请通知。拒绝相册写入只报告保存失败并保留当前预览，不影响 SQLite；启动、进入数据页、生成图片和选择恢复图片均不得提前弹出相册写入授权
- 平台已知差异与 fallback：iOS 使用系统通知授权与每日 calendar trigger，并由系统自动显示当前 App Icon；Android 先建立 `weight-record-reminders` channel，再按系统版本申请 `POST_NOTIFICATIONS` 并使用每日 trigger，通知状态栏 / 卡片使用 `notification-icon.png` 的品牌单色蒙版并由系统按 `#5F7D6F` 着色。`expo-notifications` 会在 Android manifest 声明无弹框的 `RECEIVE_BOOT_COMPLETED`，只用于设备重启后恢复本地排程。首版不申请 Android `SCHEDULE_EXACT_ALARM` 特殊访问权：Expo 在无 exact-alarm 能力时降级为系统 inexact alarm，省电策略下可能由系统小幅延后；不得为追求绝对准点擅自增加特殊权限。两端显示本地化原生应用名、已批准标题 / 正文与默认声音，不设置 badge；Web 视为不可用并保持提醒关闭

## 12. 性能与渲染 【MUST｜必须遵守】

- 目标设备与最低设备档位：未确定；至少覆盖当前主流 iOS 与中端 Android。默认字体大小下，iPhone 14（390 × 844 pt）及以上高度的短内容画面不得出现可感知的纵向滚动或回弹；必须同时扣除顶部 safe area、共通 Bottom Tab Bar 与底部 safe area 后验算内容高度
- 关键性能路径：启动、体重录入、A11-1 / A11-2 时间转盘、历史列表切换、趋势图渲染
- release profiling 构建方式：Android 使用 `npm run build:android:preview` 生成不含开发工具的 production-like APK；iOS 使用 `npm run build:ios:preview` 生成登记 UDID 后可直装的 production-like 包。需要商店签名行为时使用对应 production profile
- profiling 工具：React Native DevTools 与平台 profiler，细节未确定
- 启动、帧率、内存或交互预算：未确定
- 大列表典型与最大数据量：A12 月列表单次最多 31 行；按每天晨晚两条估算，5 年约 3650 条 SQLite 记录。页面仍只查询自身所需的单日、单月或明确日期范围，不因总量较小而把全库放入 Context 或全局内存
- 虚拟列表实现：A12 月列表固定使用 `FlatList`，不得改为在 `ScrollView` 中 map 全月记录；未来跨月分组再评审 `SectionList`
- 页面滚动边界：A01–A06、A08、A09、A11 与 A12 日历在默认字体和 iPhone 14 及以上尺寸内容可容纳时必须静止，ScrollView 显式关闭无内容回弹与 Android overscroll；A12 整月列表、A15 / 未来动态详情、小尺寸设备及辅助功能大字体导致的真实溢出允许且必须保持可滚动，不得通过裁切内容达成“无滚动”
- 图片加载、缓存和缩略图策略：核心功能无远程图片需求
- Cache owner、容量和清理策略：当前核心功能没有远端结果缓存；SQLite 只保存已批准的设置与体重事实，节律、趋势、进度和图表坐标均按需派生
- 已知性能风险与验收场景：A09 周/月快速切换、A12 日历/月列表切换与图表渲染；A09 最多渲染自然月 31 × 2 个真实点，日期范围、统计与折线路径必须在纯函数和 memoized ViewModel 中一次生成，再由 `react-native-svg` 原生矢量渲染，不得在 render 或 `onScroll` 中逐帧计算；A12 日历点不得通过逐帧 React state 动画或位图重绘

## 13. 测试策略 【MUST｜必须遵守】

- test runner：根目录固定使用 `vitest@4.1.11`，配置为 `vitest.config.mts` 的 Node 环境；执行 `npm test`，watch 使用 `npm run test:watch`。Vitest 是仓库级开发工具，不进入 Mobile 运行时依赖或 Expo bundle
- unit / Hook test：需覆盖记录日切换时间解析、切换前后日期归属、提醒时间 `HH:mm` 解析 / 格式化 / 非法值、本地通知中英日文文案、英语 / 中文 / 日语与未知语言的 locale 路由、权限状态映射、固定时段 identifier 与 payload 校验、差额计算，以及 `kg / jin / lb` 双向转换、正负差额、当前中文/日文/英语 App locale 的可用选项、系统语言与手动偏好交叉切换、非中文读取既有 `jin` 时回退 `kg` 与切回中文恢复原偏好；A02 / A11 共用目标进度还必须覆盖减重、增重、回退、偏离起点、到达 / 越过目标、起点等于目标、缺少任一事实、百分比四舍五入，以及设置或体重写入后 A11 快照重查；A06 节律图必须覆盖完整三点、缺少昨晚只连今晨 / 今晚、相同显示值水平线、显示单位一位小数、三种单位方向一致与全部坐标有限；A09 还必须覆盖周一首日 2/14 为 14%、周标题和日期数组在跨月 / 跨年时仍严格为周一至周日 7 天、时区边界、跨月 / 跨年周仍固定 14 次、闰年二月按 58 次与平年二月按 56 次、上月天数不足 31 日、缺失晨晚记录、单点波动为 `—`、13/14 四舍五入为 93%、可比数据不足、稳定/缓慢/明显/方向冲突分类、断线路径与空图表等边界值
- component test：工具未确定
- integration test：需覆盖录入、A06 晨晚记录编辑、完整三点节律、缺少昨晚的空槽 / 断线、中英日文长文案与单位切换、A09 周/月点击与横滑切换、短横滑回弹、滑出 / 滑入及 Reduce Motion、A11 目标体重编辑、A01 / A11 晨晚提醒启停、授权允许 / 拒绝 / 撤销、关闭后保留时间、启用态改时替换排程、关闭态改时不申请权限、重启 / 回前台排程核对、通知点击进入 A03 / A05、时间 / 单位入口、A11-1 / A11-2 时间转盘停稳提交、循环边界、Reduce Motion、保存持久化与原生返回、A12 月历/月列表、A12 到 A15，以及 A15 已有时段编辑、缺失时段补录、保存返回、删除取消、确认删除当天晨晚记录、删除失败留页与删除首条记录后目标进度重算；A12 回归必须验证选中边框包含日期和记录点、整月 28–31 行从 1 日到月末、固定表头、纵向滚动可达月末、短横滑 spring 回弹、完成横滑与分段点击使用相同滑入滑出、Reduce Motion 即时切换，以及任一横滑不触发详情
- E2E 工具：未确定
- native module mock：本地通知自动化测试必须在 service / adapter 边界 mock `expo-notifications`，不得让页面测试直接 mock 原生 API。加密图片 unit 通过 `mobile/test/mocks/expoCrypto.ts` 将 `expo-crypto` 映射为 Node WebCrypto 的真实 SHA-256 与 AES-GCM 语义；不得 mock `encryptedBackupImageModule` 自身的编解码、快速 KDF、当前格式拒绝规则、认证或完整性判断
- 图片备份测试补充：unit 必须覆盖快照序列化 / 非法值、口令边界、PNG 嵌入往返、错误口令、密文位翻转、嵌入区外像素变化、尺寸 / 格式变化、记录上限与事务恢复失败回滚；integration 必须覆盖未保存口令、二次口令匹配时收起键盘、生成预览的滑入与 Reduce Motion 即时终态、仅点击保存才申请 write-only 权限、拒绝权限仍保留预览、选择取消、验证摘要、覆盖确认、恢复后全局重查、提醒核对警告及新旧数据不混合。测试在公开 `backupImageModule` / media adapter 边界 mock Expo Crypto、FileSystem、ImagePicker 与 MediaLibrary，不得让页面直接 mock 原生 API
- 全局 setup / cleanup：当前无全局 setup；Vitest 每个 test 自动 reset / restore mock，测试自行清理临时字节、timer、listener 与文件
- 测试文件 include 规则：与被测文件相邻，`*.test.ts(x)`
- 常规业务单元测试与必要的可复用 fixture builder 保留；一次性重构对照图片、哈希基线、临时浏览器验证页和启动服务不得作为正式源码或 CI 依赖纳入仓库。此类辅助工具只在仓库外的临时目录使用，任务结束后清理；业务测试不得依赖已删除的重构产物
- 测试 ID 命名：`<feature>.<control>.<action-or-state>`
- coverage 策略：优先保护业务 invariant，不设无依据的全局百分比
- flaky test 处理：禁止重跑掩盖；记录并修复根因
- iOS / Android 验收矩阵：发布前建立
- CI required checks：`npm run ci` 依次执行 Biome CI、Vitest unit 与 TypeScript typecheck

## 14. 安全与隐私 【MUST｜必须遵守】

- 数据分类与敏感字段清单：产品方已明确将体重、目标体重、记录时间和趋势按普通本地个人数据处理，不作为 secret；若增加账号、云同步、共享、医疗用途或合规要求，必须重新评审并提高保护等级
- Auth / session contract：当前无 Auth
- protected storage：当前无 secret
- 普通 KV / database / file cache：运行中数据库继续使用普通 SQLite；只有用户主动生成的可携带 PNG 备份使用口令加密，临时 PNG 只存在 App cache。详细格式、清理、保留、恢复与模块边界见 `../../../docs/local-data-storage.md`
- API base URL 与允许的 origin：无
- 开发 HTTP 例外：无
- deep link / universal link allowlist：无
- WebView 策略：禁止，除非后续单独批准 origin 与限制
- 权限清单与申请时机：用户可见授权包括 iOS 通知 alert / sound、Android `POST_NOTIFICATIONS`，以及点击保存备份图片时的相册 write-only 授权。图片恢复使用系统选择器，不主动申请相册全库读取权限。Android library manifest 另含无用户弹框的 `RECEIVE_BOOT_COMPLETED` 和 Expo 图片模块所需的兼容声明；不得扩大为后台读取或上传。启动、回前台、进入数据页、生成图片、关闭提醒和关闭状态修改时间均不得弹出无关权限框
- logging / analytics / crash redaction：不得记录体重值、目标体重、完整健康记录、备份明文、口令、salt、nonce、派生 key 或密文
- 第三方 SDK 数据范围与 consent：`expo-notifications` 仅用于设备本地排程，不获取 Push Token、不调用 Expo Push Service 或业务服务；通知 payload 只能包含固定类型标记与晨 / 晚时段，不含体重、目标、日期、时间、设备或用户标识
- logout / account switch / deletion 清理：无账号；A15 已批准按所选记录日删除全部晨晚记录，设置页整库删除策略仍未确定。恢复备份是经摘要与覆盖警告确认后的事务性整库替换
- backup / device migration / biometric：SQLite 跟随操作系统 App 沙盒与设备备份策略；用户可主动用加密 PNG 迁移逻辑数据，首版无自动云同步或生物识别门控
- OWASP MASVS 适用范围或其他安全基线：以共通规约为最低线，存储实现时做专项评审

## 15. 依赖约束 【MUST｜必须遵守】

- 允许的 UI / animation / gesture package：除当前既有依赖外，产品方已批准与 QALINK 相同的 `react-native-keyboard-controller@1.21.9`、`react-native-reanimated@4.5.1` 与 `react-native-worklets@0.10.1`，只用于共通键盘感知滚动、粘性操作区及其原生同步动画；业务页不得直接复制该库配置
- 允许的 native module：当前 `package.json` 中的 Expo 模块；其中 `expo-sqlite` 用于本地结构化数据，`expo-notifications` 用于纯设备端每日提醒，`expo-crypto`、`expo-file-system`、`expo-asset`、`expo-image-picker` 与 `expo-media-library` 只用于已批准的本机加密图片备份流程。不得据此引入远程 Push、后台媒体扫描、数据上传或通知服务端
- 允许的图片备份纯 JS package：固定使用 `@noble/hashes@2.4.0` 提供必要 byte / hex helper，使用 `fast-png@8.0.0` 提供无原生依赖的 PNG 像素 codec；当前且唯一支持的 salted SHA-256 KDF、载体 SHA-256 与 AES-256-GCM 使用 `expo-crypto`。不得在未重新评审格式版本前升级这些依赖、恢复旧 KDF、替换 cipher 或改变载体像素规则
- 新依赖审批方式：先说明需求、替代方案、Expo 兼容性、原生影响和回滚成本，再获得明确批准
- workspace dependency 规则：所有 mobile 运行时依赖必须声明在 `mobile/package.json`
- 仓库级工具规则：Biome 与 Vitest 等跨 workspace 开发工具声明在根目录 `devDependencies`，不得在各 workspace 重复安装；Mobile 测试可以导入 Vitest API，业务运行时代码不得依赖它
- Mobile 规约依赖：`@linhaobo0221/react-native-code-rules` 只声明在 `mobile/package.json` 的 `devDependencies`；npm 的物理 hoist 不改变其 workspace 所有权
- Expo config plugin 规则：`expo-notifications` plugin 已批准，使用 Android 单色通知图标、品牌色与默认 channel；该变更影响 iOS / Android 原生构建与 EAS cache，安装或修改后必须重建 development / production binary。回滚时同时移除 plugin、运行时依赖、adapter / service 与原生 build，不得只删除页面调用
- Expo config plugin 规则：`expo-image-picker` 与 `expo-media-library` plugin 已批准；前者禁用 camera / microphone 权限，只用于系统图片选择器，后者不声明 Android 13 的 photo / video / audio granular read permission，只在用户点击保存时请求 write-only 能力。iOS 选择和保存用途文案必须在中文 / 日文本地化文件中维护；plugin、权限或用途文案变化后必须重建原生 binary

## 16. Figma 工作流 【MUST｜必须遵守】

- 新 UI 迁移入口：[朝夕体重 / Daily Weight — Mobile UI Design](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2686)。新 UI 的对应画面、M01–M10 注释与关键帧优先于下列旧文件记录；详细三语来源和冲突范围见 [动画规范](../../../docs/ui-animation-requirements.md)。正式实现仍须逐一读取新文件中的完整目标画面及状态，不能仅凭动画说明生成整页 UI。
- 下列旧文件、`09 · Screens` 节点及其读取步骤保留为尚未迁移页面的历史基线，不能覆盖新 UI 已明确的设计要求。
- Figma 文件：[体重记录 App｜高保真原型 v1](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE)
- 页面事实源：`09 · Screens`（node `4:10`）是完整页面、页面状态、内容层级、基础组件实例和页面级布局的唯一视觉事实源。
- A06 最新节点：本次完成标题与记录卡采用第 10 页获批中文 `415:286`、日文 `418:170`、英文 `418:283`，详见第 19 节。第 09 页中文 `121:1099`、日文 `166:775` 只保留原始页面参考，不得覆盖后续批准的实现
- A09 最新节点：本周中文 `121:1288`、本月中文 `121:1385`、本周日文 `167:760`、本月日文 `167:837`；`121:1385` 与 `167:837` 虽沿用原月度画面节点 ID，现已是 A09 月状态，不再是年度同比 A10。四个状态只包含周/月分段并共享同一视觉结构
- A11 最新节点：中文 `121:1479`、日文 `167:911`
- A01 最新节点：中文 `121:815`、日文 `158:529`。产品方已批准在不写回本次 Figma 的前提下，为 A01 增加晨间时间、晚间时间与体重单位入口，并将 A11 绿色开关统一为 A01 的杏橙共通开关；精确偏差见第 19 节
- A11-1 / A11-2 提醒时间节点：中文晨间 `256:110`、中文晚间 `256:148`；两者必须复用同一页面与同一转盘组件，只切换时段文案、初始值和推荐区间。转盘固定为 200 pt 高、40 pt 选中行、时分双列和白色选中底；系统 Status Bar 与 Home Indicator 不在 React Native 页面中手绘
- A11-3 体重单位节点：中文 `256:186`；节点中的 `kg / lb` 卡片、返回头和保存区是视觉事实源。经产品方明确批准，当前中文界面的 App 在运行时增加第三张同构 `斤` 卡片而不写回 Figma；日文与英文界面仍保持节点中的两张卡片
- A12 最新节点：月历中文 `121:1563`、日文 `167:975`；选中日源节点中文 `121:1664`、日文 `167:1070` 已更新为包含日期与记录点的 36 × 36 完整选中框，文字和点固定 2 pt 间距。原 A14 月列表中文 `121:1855`、日文 `167:1223` 已更新并重命名为 A12 列表状态；行 viewport 中文 `248:50`、日文 `248:51` 仍表达原月末到 1 日的独立纵向滚动区域，但列表顺序已由第 19 节的产品例外改为 1 日到月末。原 A13 周列表中文 `121:1730`、日文 `167:1122` 已从 `09 · Screens` 删除，不得作为实现或验收来源
- A15 最新节点：中文 `121:1977`、日文 `167:1317`；晨间与晚间图标必须分别使用本地徽章组件 `221:36` 与 `221:39`
- 正式 UI 实现前的强制读取顺序：
  1. 读取 `09 · Screens` 中本次要实现的完整目标画面及其关键状态。
  2. 在编写 JSX 或样式前，深入检查目标画面内关键子节点、重复实例、状态、尺寸、间距、颜色、字体、圆角、边框、阴影、变量和导出资源。
  3. 再检查当前代码库是否已有结构一致的组件、Token 和资源；能够忠实表达最新画面时优先复用，否则按 `09 · Screens` 建立实现。
- 复用与新增规则：共享组件可从 `09 · Screens` 中重复出现且保持一致的最新实例提炼；页面组合、文案、位置、滚动、固定区域和实例视觉均以目标画面为准。
- 禁止仅根据整页截图或视觉近似，凭空新增未被 `09 · Screens` 支持的基础组件、variant、Design Token、颜色、字体、圆角、阴影或交互样式。
- 如果 `09 · Screens` 自身缺少正式定义或不同画面之间存在无法判定的新冲突，必须记录设计缺口并请求确认；不得自行猜测后继续实现。
- Design Library：当前未建立外部 Published Library；本地实现以 `09 · Screens` 中的最新实例为准
- Dev Mode / Code Connect：未确定
- 资源导出权限与目录：Figma 导出资源保存到 `mobile/assets/`；首屏目标图标位于 `mobile/assets/icons/icon-target.svg`
- Token 对齐负责人或流程：以用户批准的 Figma 版本为准
- 视觉验收设备：至少一台 iPhone 模拟器和一台 Android 模拟器；具体型号未确定

## 17. 检查与交付命令 【MUST｜必须遵守】

以下命令从仓库根目录执行：

```bash
# Biome lint
npm run lint

# Biome formatter check
npm run format:check

# Biome lint、formatter 与 import 综合检查
npm run check

# typecheck
npm run typecheck

# Expo Doctor / config
npm run expo:doctor
npm run expo:config

# iOS
npm run ios

# Android
npm run android

# Android preview：内部安装 APK
npm run build:android:preview

# Android production：Google Play AAB
npm run build:android:production

# iOS preview：已登记 UDID 的设备直装，不进入 TestFlight
npm run build:ios:preview

# iOS production：App Store Connect / TestFlight IPA
npm run build:ios:production

# 自动选择最新的可提交 iOS build，并上传到个人 Apple Team 的 TestFlight
npm run submit:ios:production

# 校验并上传 App Store 商店元数据
npm run metadata:ios:production
```

- 自动修复命令：`npm run check:write`；只写入格式时使用 `npm run format`
- CI 命令：`npm run ci`
- 最低交付检查：Biome check、typecheck、Expo config，以及受影响页面的 iOS / Android 验收；Android 正式候选还必须通过 production profile 生成 AAB，iOS TestFlight 候选必须通过 production profile 生成并经 EAS Submit 上传。本地通知变更还必须使用重建后的双端 development build 验证首次授权、拒绝 / 撤销、晨晚排程替换与点击跳转，JavaScript 热更新或 Expo Go 不能替代原生配置验收
- CI required checks：未建立
- 存量问题记录位置：`../../../docs/rules-validation.md`

## 18. 项目专属禁止事项 【MUST｜必须遵守】

- 不把体重值、目标体重和记录时间发送到未批准的服务或 SDK。
- 不从 A06 三点节律或单日差值推断饮食、水分、睡眠、脂肪变化或医学结论。
- 不在历史与趋势模块分别创建两套体重事实源。
- 不把“增加/减少”仅用红绿颜色表达，必须同时显示正负号或方向文案。
- 不使用 Expo 模板演示 UI、颜色或资产作为正式设计依据。
- 不绕过 `09 · Screens` 的目标画面，凭经验临时绘制或新增基础组件、variant、Token 与样式。
- 不在页面、feature UI 或普通 Hook 中直接导入 `expo-notifications`，不获取 Push Token、不接入远程 Push / Expo Push Service，不把任何体重或用户数据放入通知 payload。

## 19. 已批准例外 【MUST｜必须遵守】

- 2026-09-06：产品方要求新 Figma 所有晨晚分割区域只保留色块间的波浪分界，移除晚间区域内部额外的细波浪线 Vector，并同步中文、日文、英文。三语背景主组件、欢迎页、今天四态、单日详情、提案展示及 M01 静态关键帧已更新。新 UI 资源与实现不得重新加入该细线；M01 继续对夜色填充上边界做原定局部形变，保持时序与触发范围。详见 [强制动画文档](../../../docs/ui-animation-requirements.md) 及 `../../../docs/rules-validation.md` 的 V-042。本次仅更新 Figma 与规范。
- 2026-09-06：产品方要求在新 Figma 文件中把单日详情的晨重 / 晚重样式对齐今天四种记录状态，并同步三语。已更新中文 `106:1606`、日文 `108:4501`、英文 `108:9665`；三语复用各自今天卡片的弧线分界、淡纹、读数 / 单位 / BMI 排版与编辑入口，保留历史编辑跳转。详见 `../../../docs/rules-validation.md` 的 V-041。此项是 Figma 设计更新，不代表本次已修改 App 单日详情；也不把 M01 的触发范围扩展到历史详情。
- 2026-09-06：产品方要求将新 Figma 三语动效规范归档为独立的 [强制动画文档](../../../docs/ui-animation-requirements.md)，用于后续全部旧 UI 到新 UI 的替换。对应页面须同时完成动画；旧趋势 / 日历滑入滑出、备份预览右侧进入、Tab spring 等与新规范冲突的效果不得作为迁移目标。任何必要的新动画库必须先列明方案并获得产品方明确 approve，批准前不得安装或继续依赖该库的实施。本次文档不授权立即开始 App UI 代码迁移，也不改变 2026-09-04 由产品方负责模拟器验收的决定。
- 2026-09-04：产品方要求统一各画面的日期风格。完整日期由 `mobile/shared/utils/formatDisplayDate.ts` 统一格式化，中文 / 日文使用 `YYYY/MM/DD`，英文使用 `MM/DD/YYYY`，月标题分别为 `YYYY/MM` / `MM/YYYY`；年月日数字补零，星期和原有时间格式保留。历史、趋势、今天、详情、备份摘要及法律文本日期均适用；但 A12 月列表顶部已经显示年月，`formatHistoryListDate` 的每行一律只显示 `MM/DD` 并保留星期。日历格子 / 简短图表日号维持原粒度，备份图片保留中立年优先日期。仅改变显示，不改变 SQLite / route 的 `YYYY-MM-DD` 标识、时区、记录日、文件名、备份序列化或加密合同。本次格式要求覆盖原日期文字样式，不要求回写 Figma。
- 2026-09-04：A12 请求月份和实际展示月份分离；`useHistoryMonthRecords` 继续复用共享范围查询及旧完整快照，展示月份必须来自快照本身。查询新月份时不卸载标题、分段、表头和 `FlatList`，新快照到齐后原子切换，列表通过非动画滚动回到 1 日，不靠更换 key 重挂。日历同样使用该快照月份；旧请求围栏、首查占位和错误重试行为保留。
- 2026-09-04：产品方明确负责全部模拟器验收。后续代码任务由 Codex 修改代码并执行静态 / 单元等自动化检查，不自行操作或检查模拟器；交付时将原生视觉、手势和设备运行表现列为产品方验收范围。

- 2026-09-04：产品方确认编辑体重时，画面应显示本次最后保存的设备时间，即使在 23:00 编辑晨重仍保留晨重语义与原记录日。schema v5 的 `created_at` 只保存首次成功创建时间，用于在 `recorded_at` 更新后仍锁定 A02 / A11 起点；它不向页面公开或单独展示。旧数据库迁移以原 `recorded_at` 回填，备份 dataVersion 3 保存该字段并兼容 dataVersion 1 / 2（旧备份以原 `recordedAt` 补齐）。本次产品规则覆盖 A15 / A06 中“保留原记录时间”的旧表述，不要求回写 Figma。

- 2026-09-03：产品方要求修正 Android 桌面图标、备份 / 恢复口令的过长光标及 A09 晨晚配色。A09 周 / 月的圆点、折线和图例统一复用 `colors.morningAccent` / `colors.eveningAccent`，不再使用旧设计的品牌绿 / 半透明灰。Android 图标继续从正式品牌 SVG 机械导出透明白色前景及单色层，让 64 单位品牌画布占据 108 dp 图层中央的 72 dp，并保证图形位于 66 dp 圆形安全区；外框和主题着色仍由系统负责。口令框只针对 Android 改为内容自适应高度与上下内边距，保留 iOS 原有输入高度。实施与验证见 `../../../docs/design/android-trend-fixes-2026-09-03/README.md`。

- 2026-09-03：产品方在非 UI 代码评审后要求先为当前行为补测试，再实施重构。基线通过后允许把原 `sqliteAppDataRepository.ts` 的内部 SQL、迁移、row 映射和连接职责拆到 `infra/app-data/sqlite/`，该目录仍是私有实现，上层 Repository 接口、串行操作、事务、失效事件、schema 与备份格式保持原合同；共享的纯数值校验不拥有存储。详见 `../../../docs/non-ui-refactor-2026-09-03.md`。

- 2026-09-03 BMI 排版复审后，产品方确认第 10 页的双指标记录卡与合并完成标题，并明确要求修改 App。A06 采用中文 `415:286`、日文 `418:170`、英文 `418:283`；完成区域 `416:176` 通过 `DailyRecordProgress` 的 `headline` variant 组合 24/32 pt 标题、15/22 pt 计数和下方 8 pt 间隔的进度条，只显示一次完成文案，A02 / A04 保持原默认样式。记录组件 `413:49` / `413:82` 上行分别显示时段、最后保存时间与编辑，下方体重和推测 BMI 分成两个等宽指标区，标签 12/16 pt、体重 22/28 pt、单位 12 pt、BMI 18/28 pt；保留原晨晚 SVG、整卡编辑、16 pt 圆角和内边距，卡片随长文本及大字体自然增高。字段分别传入，不切割翻译字符串；缺少身高依据时显示未计算 / 未算出 / —，继续保留推测标签。数据计算、快照、备份及本次范围外的 UI 沿用现有实现。此条替代下方首次 BMI 布局修正的旧 A06 排版，实施与验收记录见 `docs/design/bmi-layout-review-2026-09-03/implementation/README.md`。

- 2026-09-03：产品方要求 A12 历史日历的晨晚记录圆点与当前 A06 今日完成页一致，晨间使用 `colors.morningAccent`（#D19C45），晚间使用 `colors.eveningAccent`（#645BA8）；同时统一下方图例。这一明确配色要求覆盖 A12 旧设计的品牌绿 / 灰色，只复用现有 Token，保持日期选中框、点尺寸、间距和记录状态逻辑。

- 2026-09-03：产品方批准先更新 `10 · Language, Height & Estimated BMI`（page `358:2`），随后实现语言选择、选填身高及逐次推测 BMI。本次新增 UI 以该页实施节点为准：A01 `358:3`、A11 `358:47`、语言 `358:121`、身高 `358:151` / `366:77`、半完成 `370:140`、完成 `370:2`、历史详情 `370:84`；与本次功能无关的 Figma / 代码差异以既有 App 实现为准。
- 语言偏好 `system | zh-CN | ja | en` 与可选 `heightCm` 保存到既有 SQLite；语言默认跟随系统，手动选择立即生效。页面使用自己的设置查询派生 locale 与字体，不增加数据库 Context 或全局设置缓存，不通过切换 key 重挂 Root / Tabs / A01。中国市斤的可用性按产品方后续要求改为使用当前解析后的 App locale 判断；中文可选，日文与英文不可选。
- App 默认面向成年人，不收集性别或年龄。每次保存体重时在同一事务内保存当前身高快照，推测 BMI 由该条记录的 kg 与 cm 按 `kg / (cm / 100)²` 派生，保留一位小数。修改 / 清除当前身高不改变旧快照；旧记录缺少快照时不回填、不伪造数值。仅半完成、完成和历史详情显示「推测 BMI / 推定 BMI / Estimated BMI」，身高编辑页不预览，不添加分类或健康建议。
- 2026-09-03 后续修正：A06 两条记录卡按第 10 页 `370:30` 重排；上行显示时段、时间与编辑，下行让体重和推测 BMI 左右并列。保留整卡编辑入口与现有晨晚 SVG、颜色和圆角；默认约 72 pt，大字体可增高，不截断标签。非中文界面临时使用 kg 时不覆盖已保存的 jin 偏好，回到中文恢复；主动保存 kg / lb 才替换原选择。
- 产品方后续要求删除 A15 晨重卡的「精度 0.1 kg · 可稍后编辑」整行说明及中日英对应文本；保留推测 BMI 和录入时身高，卡片不为已移除说明保留空文本占位。
- A12 月列表的显示顺序由产品方明确改为从 1 日升序到当月最后一天；不再采用 Figma `248:50` / `248:51` 中的月末至 1 日倒序。除日期顺序外，完整 28–31 行、固定表头、独立纵向滚动、记录内容与行交互继续遵守原节点；本次不要求回写 Figma。
- A11-3 中文运行时允许在 Figma `256:186` 的 `kg / lb` 两张单位卡之间增加同构 `斤` 选项；这是当前 App 生效语言驱动的产品规则，不要求修改 Figma。除选项数量与文案外，卡片尺寸、间距、选中态、字体、返回头与保存区仍必须遵守该节点。
- A01 允许在原提醒偏好区域增加晨间 / 晚间 `HH:mm` 入口，并在同一首屏增加体重单位入口；三者复用 A11-1 / A11-2 / A11-3 的 route、页面与保存接口，原生返回仍回到 A01。该扩展不要求在本次修改中写回 Figma，其余 A01 内容、层级、间距与底部操作仍以中文 `121:815`、日文 `158:529` 为准。
- A01 与 A11 的提醒开关统一采用 `AppSwitch` 的杏橙 `colors.switchOn` 启用态；不采用 A11 节点 `121:1479` / `167:911` 中与 A01 不一致的绿色开关。这是产品方确认的跨页面一致性修正，不建立页面专属 variant。
- A09“周 / 月”分段控件与 A12“日历 / 列表”分段控件统一颜色状态、点击切换和横滑手势：容器使用 `colors.switchOff`，选中背景使用 `colors.controlSubtle`，文字使用 `colors.brand` / `colors.textSecondary`；下方内容共同复用跟手、回弹、150ms 滑出与 220ms 滑入。A09 不改变已有尺寸与字体层级。本次修正不要求同步写回 Figma。
- A15 晨重数值不采用节点 `121:1977` / `167:1317` 中的品牌绿色，改为与晚重一致的 `colors.textPrimary`；晨晚已经由太阳 / 月亮徽章和标题表达，数值颜色不再产生好坏暗示。本次修正不要求同步写回 Figma。
- A15 原节点只显示“删除当天记录”文字，未定义确认与失败态；产品方已批准使用 App 内浅色自定义弹层，确认删除所选日晨晚两条记录并返回 A12，取消不修改、失败留页并复用同一弹层提示。弹层固定使用浅色 surface、24 pt 圆角、品牌弱色取消按钮与珊瑚色删除按钮，不跟随系统 Alert 变成深灰面板。本交互补充不要求同步写回 Figma。
- A06 原正式 Figma 节点 `121:1099` / `166:775` 的明日饮食卡已由产品方明确废止；允许在原位置使用非点击的 `DailyRhythmCard`，以昨晚 / 今晨 / 今晚三个等距阶段、真实一位小数体重、单条折线与中性范围说明替代，不要求本次写回 Figma。卡片只复用现有 surface、border、品牌、晨晚语义色与字体 Token，不新增全局 Token；缺少昨晚时必须保留空槽并断线。A07 route、远端 API、Hosting 和推荐缓存同步移除。
- 数据与隐私的创建 / 恢复页面尚无 Figma 节点；产品方已在会话中批准按现有 App 浅色视觉体系直接实现，不要求本次写回 Figma。入口、卡片、输入框、按钮、警告、预览和成功态只复用既有 `colors`、`AppBackHeader`、`AppButton` 与中英日三语字体，不新增 Design Token。生成图固定包含正式 App Icon；导出页必须完整说明保留原始 PNG / 修改文件名 / 移动位置可用，以及编辑、裁剪、截图、格式转换和微信 / LINE 普通图片压缩会失效。
- 数据与隐私页底部法律文本入口与弹层尚无 Figma 节点；产品方已在会话中批准直接增加灰色下划线入口和从底部进入的浅色弹层，不要求本次写回 Figma。弹层只复用现有背景、surface、divider、弱控件、品牌文字与遮罩 Token，隐私政策 / 使用条款使用同构双分段，不新增全局 Design Token；中英日长文必须可滚动，且不得以截断或固定高度隐藏正文。
- 英语界面尚无独立 Figma 节点；产品方已批准英语复用中日文既有页面结构、Design Token、组件和动效，不要求本次写回 Figma。英文文案必须自然换行，不得因固定单行或截断而隐藏主要信息与操作；英语及未知系统语言统一使用 `Inter` 与英语 fallback。
