# Weight Journal App 专属移动端规约

> `【MUST｜必须遵守】` 本文件的每个章节、条目与限制均为强制要求。除第 19 节明确记录的已批准例外外，不得选择性忽略、降级或绕过。

## 1. 项目身份 【MUST｜必须遵守】

- 规约语言：`zh-CN`
- App 名称：`Weight Journal`（工作名，正式品牌名未确定）
- mobile workspace 路径：`mobile/`
- package 名称：`weight-journal-mobile`
- Expo SDK：`57.0.18`
- React Native：`0.86.3`
- React：`19.2.3`
- package manager：npm `11.11.0` workspaces；当前 workspace 为 `mobile`，未来 Backend 建立后再加入
- lint / formatter：仓库根目录 Biome `2.5.11`；版本精确固定，所有 workspace 共用，项目不使用 ESLint
- 原生 workflow：Expo managed；若未来需要 prebuild，必须单独批准并记录原因

## 2. 必读文档 【MUST｜必须遵守】

- 产品需求：`../../../docs/product-requirements.md`
- 规约验证：`../../../docs/rules-validation.md`
- 架构文档：尚未建立
- API contract：当前无 API，未确定
- 数据与存储策略：未确定，实施持久化前必须建立
- 键盘布局指南：采用共通规约，项目补充未确定
- 测试规范：本文件第 13 节；详细方案未确定
- 发布规范：未确定

## 3. 目录与路径别名 【MUST｜必须遵守】

- 是否完整采用共通 `mobile/` 标准结构：是，目录按需创建
- 项目批准的额外目录：无
- 路径别名：`@/*` 指向 `mobile/*`；`@/assets/*` 指向 `mobile/assets/*`
- route 文件是否允许 `index.tsx`：允许
- 页面 export 约定：页面默认导出，route 文件默认只做 re-export；当两个 feature 需要通过 Root Provider 连接已批准的 typed callback 时，route 可以作为极薄 composition bridge，但不得持有页面 state、业务计算、样式或页面内容

## 4. 路由与导航 【MUST｜必须遵守】

- Expo Router route groups：`(tabs)` 已用于今天、趋势、历史、设置四个一级入口
- Root Stack：负责 Tabs 外层全屏页面与路由级 Modal；`/target-weight` 是 A08 目标体重编辑页，可从 A01、A04、A06 的目标入口进入；`/morning-weight`、`/evening-weight` 分别是从今天页进入的 A03 晨重与 A05 晚重录入页；`/tomorrow-recommendation` 是从 A06 明日饮食卡进入的 A07 明日建议页。四个全屏页面均使用 push / 原生 back 语义，保留来源页实例与 iOS 返回手势、Android 系统返回；`mobile/app/morning-weight.tsx` 与 `mobile/app/evening-weight.tsx` 只负责把 Today Provider 对应时段的初始值与保存 callback 注入录入页，不承载其他业务
- Tabs：今天、趋势、历史、设置；底部“趋势 / 推移”固定进入同一个 A09 route，A09 内部只在页面本地切换本周与本月状态，不创建第二个 Tab 或月趋势 route
- 各 tab 对应 Stack：按出现的子流程建立，不预先创建空 Stack
- 跨 tab 全屏页面：A03 / A05 体重录入、A07 明日建议与 A08 目标体重编辑由 Root Stack 承载，页面内不重复绘制 Bottom Tab Bar
- 路由级 Modal：未确定
- route 常量文件：`mobile/shared/constants/routes.ts`
- 默认 push / replace / modal 动画：未确定，以最终 Figma prototype 和平台语义为准
- 手势与系统返回要求：保留 iOS 原生返回手势和 Android 系统返回

## 5. Design Token 【MUST｜必须遵守】

- Token 代码事实源：`mobile/shared/constants/theme.ts`；只收录已由 `09 · Screens` 确认并进入代码的 Token
- Figma Variables / Library：Figma 文件已录入；外部 Published Library 尚未建立
- 颜色：首屏、A03 / A05、A04、A06、A07 与 A09 已确认背景、正文、辅助文字、品牌、晨间弱背景、晚间弱背景、当日差额、隔夜变化、晚间标签、可编辑边框、图表、分割线、主操作和开关颜色，精确值见 `mobile/shared/constants/theme.ts`
- spacing：未确定
- radius：未确定
- shadow / elevation：未确定
- typography：首屏字号、行高和字距由对应组件的 `*.styles.ts` 保存；字体家族映射见 `mobile/shared/constants/theme.ts`
- z-index / layer：未确定
- light / dark / brand mode：首版仅确认浅色设计；暗色模式未确定

## 6. 字体与语言 【MUST｜必须遵守】

- 支持语言：简体中文 `zh-CN`、日语 `ja`
- 已加载字体：`mobile/app/_layout.tsx` 加载 Noto Sans SC、Noto Sans JP 的 Regular / Medium / Bold，以及 Inter Regular / Medium / Bold；字体完成前保持启动屏，不使用系统 CJK fallback 代替
- 简体中文 UI 文本：`Noto Sans SC`
- 日语 UI 文本：`Noto Sans JP`
- 拉丁与数字字体：所有拉丁字母和阿拉伯数字统一使用 `Inter`，不因其位于日期、时间、普通文案、按钮或说明文字中而改用 CJK 字体；体重值、差额、百分比、图表坐标、数据标签和数字键盘同样遵守
- 混排标点规则：小数点、冒号、百分号、正负号、斜线和区间横线等与拉丁/数字数据直接组成一个 Token 的符号跟随 `Inter`；中文或日文句读、全角括号、中点及日文波浪线跟随当前语言的 Noto Sans，图标和箭头优先使用 SVG 而不是字体字符
- 实现规则：相同字号、字重的中日文混排统一使用 `mobile/shared/ui/ScriptAwareText.tsx` 自动分段；当数值与单位存在不同字号或字重时必须显式拆分嵌套文本，不得依赖系统 fallback、整段单一字体或按空格做运行时猜测
- 单位规则：`kg` 等拉丁单位统一使用 `Inter`；大号体重中的单位必须降低视觉层级。A02 空体重采用数值占位 `36/44 Inter Bold`、单位 `22/28 Inter Medium`，间隔由 22 pt 单位文本前置空格承担；A03 / A05 编辑值采用数值 `48/56 Inter Bold`、单位 `22/28 Inter Medium`、8 pt 间距。其他紧凑指标按正式 Figma 的字号层级实现，但字体家族不得改变
- 字重映射：中文与日文应使用对应 Noto Sans 字体家族中真实存在的 `Regular`、`Medium`、`Bold` 等字形；不得通过系统合成字重替代
- fallback 策略：不得用 `Noto Sans SC` 作为日语正式字体，也不得把系统 CJK fallback 当作验收通过；缺字或字体加载失败必须视为字体配置错误
- Figma 规则：中文画面的汉字使用 `Noto Sans SC`，日文画面的汉字、平假名和片假名使用 `Noto Sans JP`；所有拉丁字母、阿拉伯数字及其数据符号使用 `Inter`。Figma 与 App 必须使用相同的分段、字号和字重，不允许只在一侧修正
- 动态字体与最大缩放策略：支持系统动态字体；关键数字和图表标签上限未确定

## 7. 动效 【MUST｜必须遵守】

- motion token 事实源：未确定
- navigation transition：遵守平台默认，最终以 Figma prototype 为准
- Modal / Sheet：未确定
- press feedback：必须存在，具体形式未确定
- loading / skeleton：未确定
- reduce motion：必须尊重系统设置，具体降级未确定
- 禁止使用的实现：不得在业务页面散落 duration/easing，不使用逐帧 React state 动画

## 8. Styling 与基础组件 【MUST｜必须遵守】

- 默认 styling system：React Native `StyleSheet.create`
- 全局 theme 入口：`mobile/shared/constants/theme.ts`
- 已有通用 Button：`mobile/shared/ui/AppButton.tsx`，当前只包含 `09 · Screens` 已确认的主按钮形态
- 已有通用 Input：无
- 已有 Switch / Checkbox / Radio：`mobile/shared/ui/AppSwitch.tsx`，按 `09 · Screens` 精确实现 44 × 24 轨道、20 × 20 滑块和 44 × 44 点击区域；使用 React Native Animated 的 native driver，并分别匹配 iOS 弹簧与 Android timing 动画
- 已有 Tabs：`mobile/app/(tabs)/_layout.tsx` 是唯一 Bottom Tabs 所有者，视觉组件为 `mobile/shared/ui/AppTabBar.tsx`；页面不得重复绘制 Tab Bar。按压后先提交非 interaction 的 native-driver 动画再切换路由；单一选中背景在 Tab 间平移，只有起点与终点的双层 SVG / 文本交叉淡入淡出，固定布局避免字体尺寸切换引发布局跳动；系统 Reduce Motion 开启时直接切换终态
- 已有 Tab 页面壳层：`mobile/shared/ui/AppTabScene.tsx` 统一负责一级页面背景与顶部/横向 safe area，底部 safe area 由 `AppTabBar` 负责
- 已有 Image / Avatar：无
- 已有 Modal / Sheet：无
- 已有 keyboard-aware 组件：无
- 已有 loading / empty / error 组件：无
- 已有共通数字键盘：`mobile/shared/ui/NumericKeypad.tsx`，由目标体重、A03 晨重与 A05 晚重共用；按键使用 native driver 的缩放 / 透明度反馈，Android 额外使用系统 Ripple，Reduce Motion 下即时切换按压态；删除键使用 Figma 精确导出的 `mobile/assets/icons/backspace.svg`，不依赖平台字体字形；单小数位输入逻辑由 `mobile/shared/hooks/useSingleDecimalInput.ts` 统一维护
- 已有共通返回头：`mobile/shared/ui/AppBackHeader.tsx`；返回箭头使用 Figma 精确导出的 `mobile/assets/icons/chevron-left.svg`，不得在各 feature 中使用字体字符近似绘制
- 已有共通体重时段徽章：`mobile/features/today/ui/WeightPeriodBadge.tsx` 统一组合 32 × 32、10 pt 圆角语义底色与 `WeightPeriodIcon.tsx` 的 20 × 20 SVG；晨间固定使用 `colors.morningSubtle` + 琥珀色太阳，晚间固定使用 `colors.eveningSubtle` + 紫色月亮。A02 与 A04 必须复用完整徽章，不得让页面容器单独补底色或自行重复绘制；A06 紧凑记录继续使用 6 × 6 语义圆点，不替换为时段徽章
- 已有共通目标体重入口：`mobile/features/target-weight/ui/GoalWeightChip.tsx` 负责 A04 与 A06 的同一目标显示、点击反馈和 A08 入口；两个状态不得复制胶囊样式或使用静态目标文案
- A04 晨重完成态：`mobile/features/today/ui/TodayMorningCompletedOverview.tsx` 负责组合晨重摘要、可编辑记录卡和晚重任务区；它复用共通日进度与 Bottom Tab Bar，不创建第二份导航或业务事实源
- A06 今日完成态：`mobile/features/today/ui/TodayCompletedOverview.tsx` 负责页面组合；`WeightComparisonSummary.tsx`、`CompletedWeightLog.tsx`、`TomorrowInsightCard.tsx` 分别对应正式 Figma 的对比摘要、紧凑记录与明日饮食卡。两条紧凑记录必须保持 6 × 6 时段语义圆点，同时使用白色可编辑表面、品牌色“编辑 / 編集”与尾部箭头明确可操作；整行均为至少 44 pt 的按钮并提供双平台按压反馈，分别进入 A03 / A05 编辑当前记录。A06 继续复用共通日进度与 Bottom Tab Bar，不创建 A06 route，也不复制导航栏
- A07 明日建议：`mobile/features/today/pages/TomorrowRecommendationPage.tsx` 负责正式 Figma 的静态摘要、三餐示例、补水与步行建议及免责声明；三餐重复行复用 `MealRecommendationRow.tsx`，页面不绘制 Bottom Tab Bar，也不得在未批准营养规则前加入动态推荐计算
- A09 趋势：`mobile/features/trends/pages/TrendsPage.tsx` 负责组合标题、目标展示、周期控件、折线图、三项指标与趋势洞察；`TrendPeriodControl.tsx`、`TrendChartCard.tsx`、`TrendStatsRow.tsx`、`TrendInsightCard.tsx` 分别对应正式 Figma 子结构。周与月必须复用完全相同的组件树、尺寸、颜色、图例、指标卡和洞察卡，只切换周期文案与数据；不得恢复“年”入口、年度趋势、去年同期折线或同比表格。页面必须继续使用共通 `AppTabScene` 与唯一 `AppTabBar`

仅在正式 Figma 和交互要求明确后建立基础组件，不把占位页提升为设计事实源。

## 9. 图片、SVG 与图标 【MUST｜必须遵守】

- 资源目录：`mobile/assets/`
- 品牌符号：`mobile/assets/brand/brand-mark.svg`；采用无文字的“两次记录轨迹 + 目标线”，中文、日文和其他系统语言共用
- 品牌文字：简体中文使用「轻衡」，日语使用「軽衡」；启动屏和 App Icon 不放品牌文字
- Splash：`#FAFAF7` 背景中居中显示 96 pt 通用品牌符号，避免 React Native 完成语言检测前出现错误语种
- SVG 接入方式：`react-native-svg` + `react-native-svg-transformer`；Metro 配置见 `mobile/metro.config.js`，类型声明见 `mobile/types/svg.d.ts`
- 资源格式强制规则：图标、Logo、简单插画、线性图形及其他可由矢量忠实表达的 UI 资源必须优先使用 SVG，不得仅因导出或接入方便改用 PNG / JPEG / WebP
- 位图例外：只有照片、复杂栅格内容、目标平台明确要求位图的系统资源，或 SVG 确实无法忠实导出、渲染或满足性能要求时，才允许使用其他图片格式；例外必须在本节或对应实现说明中记录格式与原因
- 当前位图例外：`mobile/assets/images/*.png` 是 Expo / iOS / Android / Web 配置直接使用的 App Icon、Adaptive Icon、Splash 和 Favicon 交付资源，矢量源文件保存在 `mobile/assets/brand/`；`mobile/assets/expo.icon/Assets/grid.png` 仅供 Expo 图标工程使用，不作为 App 内 UI 资源
- 允许的 icon 来源：正式 Figma 导出资源或项目明确批准的系统图标
- Bottom Tabs 图标：`mobile/assets/icons/navigation/`，分别保存四个入口的 active / inactive Figma SVG
- A02 / A04 时段图标：`mobile/assets/icons/period-morning.svg`、`mobile/assets/icons/period-evening.svg`，固定画布为 20 × 20；颜色分别对齐 `colors.morningAccent` 与 `colors.eveningAccent`。Figma `09 · Screens` 中的完整 32 × 32 本地徽章组件为 `Badge / Period / Morning`（节点 `221:36`）与 `Badge / Period / Evening`（节点 `221:39`），中日文 A02 / A04 均必须使用其组件实例；底色分别绑定 `color/bg/morning-subtle` 与 `color/bg/evening-subtle`
- A06 语义圆点：`mobile/assets/icons/change-dot.svg`、`overnight-dot.svg`、`morning-record-dot.svg`、`evening-record-dot.svg` 均为正式 Figma 原始 SVG；可编辑记录尾部箭头使用 `mobile/assets/icons/chevron-right-brand.svg`。上述资源不得改用 `View`、字体字符或 PNG 近似绘制
- 多倍率位图规则：语义化文件名，按实际显示尺寸提供倍率资源
- placeholder / fallback：未确定
- 文件命名规则补充：使用小写 kebab-case，不保留 Figma 临时 hash 名

## 10. 数据、API 与状态 【MUST｜必须遵守】

- API client：无，首版是否云同步未确定
- response envelope：不适用
- query / mutation Hook 约定：未确定
- Auth 策略：当前无 Auth
- token 保存：不适用
- key-value 存储：未批准
- 结构化离线数据：未批准；候选方案必须单独评审
- 文件缓存：无
- scoped event / state 方案：页面本地状态优先；A02–A06 当天记录流程使用 `mobile/features/today/context/TodayRecordContext.tsx` 的页面流程级内存 Provider，Provider 由 Root Layout 统一挂载；该 Context 只保存低频、最小的当天晨重与晚重记录，不得扩展为无边界全局 store。A01、A04、A06、A08 的目标体重使用独立的 `mobile/features/target-weight/context/TargetWeightContext.tsx` 进程内 Provider；A08 以当前目标初始化，保存后原生返回来源画面，A01 / A04 / A06 必须从同一 Context 即时显示新值，不得复制静态值、写入 route params 或在未批准存储前落盘
- 今天页日期、星期、问候语及体重录入时间显式使用 `expo-localization` 提供的设备日历时区，不申请定位权限、不从界面语言或国家代码推断时区；共通设备时钟由 `mobile/shared/hooks/useCurrentDeviceTime.ts` 维护；问候语分段为 05:00–08:59 早上、09:00–11:59 上午、12:00–13:59 中午、14:00–17:59 下午、18:00–04:59 晚上；页面存续期间定时刷新，并在 App 回到前台时立即校时
- 今天页晨间、晚间体重入口始终显示可操作的“录入体重”，不按当前时间禁用
- A03 / A05 按已批准 Figma 使用页面内存暂存输入；保存时先把对应时段体重与设备时间写入上述内存 Provider，再执行原生 back 返回同一个今天页实例。今天页始终是同一个 route：同日只有晨重时渲染 A04；同日晨重、晚重都存在时渲染 A06；不得新建 A04 / A06 route，不得使用 replace 模拟返回
- A03 的晨重记录卡点击后再次 push A03，并以当前内存晨重作为编辑初始值；保存后更新同一条内存记录。A05 同样以已有晚重作为编辑初始值。正式 `09 · Screens` 尚未定义“只有晚重、没有晨重”的逆序半完成态；该状态不得伪造晨重或强制显示 A06，补充正式设计前不得自行创造页面
- A06 的晨间体重与晚间体重行必须复用上述 A03 / A05 编辑链路与同一 Today Provider 记录；不得创建 A06 专用编辑页、复制记录、把体重放进 route params，或因“今日已完成”而禁用编辑
- 在体重数据存储、隐私与完整页面状态契约单独批准前，当天记录流程不得落盘，不得把敏感数值写入 route params；App 进程重启或设备日历日切换后回到 A02 空状态
- A02 / A04 / A06 共用 `mobile/features/today/ui/DailyRecordProgress.tsx` 表达每日两次记录进度：A02 为“今日记录还差 2 次”与 `0 / 2`，轨道填充严格为 0%，不得显示装饰性起始段；A04 为“今日记录还差 1 次”与 `1 / 2`、填充 50%；A06 不隐藏该组件，显示“今日记录已完成”与 `2 / 2`、填充 100%
- A06 当日差额必须使用当前内存晚重减晨重并保留一位小数，同时显式显示正号、负号或零；隔夜变化需要昨晚记录，但历史事实源尚未批准，因此当前只展示正式 Figma 的 `−0.6 kg` 原型值，不得把它保存、分析或当作用户真实数据。A06 明日饮食卡允许 push 到 A07；A07 当前仅还原正式 Figma 的静态示例与免责声明，不得把 `+0.6 kg`、三餐或补水文案解释为用户真实分析，也不得增加未批准的营养计算、个性化规则、持久化或外部请求
- A09 周 / 月选择只使用页面本地 state，离开进程不保存；本周范围与本月标题必须使用 `useCurrentDeviceTime.ts` 提供的设备日历时区计算，不申请定位权限。历史事实源尚未批准前，折线、均值、波动、完成率与洞察文案仅为正式 Figma 原型数据，不得写入存储、发送外部服务或解释为真实健康分析；历史数据模型批准后，周/月必须共同读取同一事实源
- 禁止使用的状态或存储方案：不得用普通 KV、日志或 Analytics 保存体重记录

## 11. 平台配置 【MUST｜必须遵守】

- iOS 最低版本：跟随 Expo SDK 57 支持范围，发布前锁定
- Android 最低版本 / API level：跟随 Expo SDK 57 支持范围，发布前锁定
- edge-to-edge：跟随 Expo 57 默认配置，双端验收后记录
- StatusBar / system navigation：首版使用深色 StatusBar 内容；最终随页面背景统一
- safe area 基础壳层：`react-native-safe-area-context`
- 权限处理：当前不申请系统权限
- 平台已知差异与 fallback：未记录

## 12. 性能与渲染 【MUST｜必须遵守】

- 目标设备与最低设备档位：未确定；至少覆盖当前主流 iOS 与中端 Android
- 关键性能路径：启动、体重录入、历史列表切换、趋势图渲染
- release profiling 构建方式：未确定
- profiling 工具：React Native DevTools 与平台 profiler，细节未确定
- 启动、帧率、内存或交互预算：未确定
- 大列表典型与最大数据量：典型一年约 365 行；多年上限未确定
- 虚拟列表实现：数据量确认后选择 `FlatList` / `SectionList`
- 图片加载、缓存和缩略图策略：核心功能无远程图片需求
- Cache owner、容量和清理策略：未确定
- 已知性能风险与验收场景：周/月快速切换、长列表与图表联动；A09 当前折线路径必须在组件外静态定义并由 `react-native-svg` 原生矢量渲染，不得通过逐帧 React state 重算路径

## 13. 测试策略 【MUST｜必须遵守】

- test runner：未选择；不得仅为占位页新增测试依赖
- unit / Hook test：需覆盖日期归属、差额计算、单位和边界值
- component test：工具未确定
- integration test：需覆盖录入、A06 晨晚记录编辑、A09 周/月切换、历史与目标体重流程
- E2E 工具：未确定
- native module mock：未确定
- 全局 setup / cleanup：未确定
- 测试文件 include 规则：与被测文件相邻，`*.test.ts(x)`
- 测试 ID 命名：`<feature>.<control>.<action-or-state>`
- coverage 策略：优先保护业务 invariant，不设无依据的全局百分比
- flaky test 处理：禁止重跑掩盖；记录并修复根因
- iOS / Android 验收矩阵：发布前建立
- CI required checks：当前未建立

## 14. 安全与隐私 【MUST｜必须遵守】

- 数据分类与敏感字段清单：体重、目标体重、记录时间和趋势属于 Sensitive Personal Data
- Auth / session contract：当前无 Auth
- protected storage：当前无 secret
- 普通 KV / database / file cache：未批准；体重数据保存前必须定义加密、备份、保留和删除策略
- API base URL 与允许的 origin：无
- 开发 HTTP 例外：无
- deep link / universal link allowlist：无
- WebView 策略：禁止，除非后续单独批准 origin 与限制
- 权限清单与申请时机：当前无权限
- logging / analytics / crash redaction：不得记录体重值、目标体重或完整健康记录
- 第三方 SDK 数据范围与 consent：当前无第三方数据 SDK
- logout / account switch / deletion 清理：无账号；删除与导出策略未确定
- backup / device migration / biometric：未确定
- OWASP MASVS 适用范围或其他安全基线：以共通规约为最低线，存储实现时做专项评审

## 15. 依赖约束 【MUST｜必须遵守】

- 允许的 UI / animation / gesture package：仅当前 `package.json` 已声明内容；是否继续使用模板依赖需随正式 UI 评审
- 允许的 native module：仅当前 Expo 模块
- 新依赖审批方式：先说明需求、替代方案、Expo 兼容性、原生影响和回滚成本，再获得明确批准
- workspace dependency 规则：所有 mobile 运行时依赖必须声明在 `mobile/package.json`
- 仓库级工具规则：Biome 等跨 workspace 开发工具声明在根目录 `devDependencies`，不得在各 workspace 重复安装
- Mobile 规约依赖：`@linhaobo0221/react-native-code-rules` 只声明在 `mobile/package.json` 的 `devDependencies`；npm 的物理 hoist 不改变其 workspace 所有权
- Expo config plugin 规则：新增前必须说明 iOS、Android、EAS 与回滚影响

## 16. Figma 工作流 【MUST｜必须遵守】

- Figma 文件：[轻衡 · 体重记录 App｜高保真原型 v1](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE)
- 页面事实源：`09 · Screens`（node `4:10`）是完整页面、页面状态、内容层级、基础组件实例和页面级布局的唯一视觉事实源。
- A06 最新节点：中文 `121:1099`、日文 `166:775`；两条紧凑记录已经包含明确的“编辑 / 編集”动作，不得按旧版静态灰色行实现
- A09 最新节点：本周中文 `121:1288`、本月中文 `121:1385`、本周日文 `167:760`、本月日文 `167:837`；`121:1385` 与 `167:837` 虽沿用原月度画面节点 ID，现已是 A09 月状态，不再是年度同比 A10。四个状态只包含周/月分段并共享同一视觉结构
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
```

- 自动修复命令：`npm run check:write`；只写入格式时使用 `npm run format`
- CI 命令：`npm run ci`
- 最低交付检查：Biome check、typecheck、Expo config，以及受影响页面的 iOS / Android 验收
- CI required checks：未建立
- 存量问题记录位置：`../../../docs/rules-validation.md`

## 18. 项目专属禁止事项 【MUST｜必须遵守】

- 不把体重值、目标体重和记录时间发送到未批准的服务或 SDK。
- 不在医学和营养规则未确认前生成确定性健康结论。
- 不在历史与趋势模块分别创建两套体重事实源。
- 不把“增加/减少”仅用红绿颜色表达，必须同时显示正负号或方向文案。
- 不使用 Expo 模板演示 UI、颜色或资产作为正式设计依据。
- 不绕过 `09 · Screens` 的目标画面，凭经验临时绘制或新增基础组件、variant、Token 与样式。

## 19. 已批准例外 【MUST｜必须遵守】

当前无已批准例外。
