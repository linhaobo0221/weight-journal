# Weight Journal App 专属移动端规约

## 1. 项目身份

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

## 2. 必读文档

- 产品需求：`../../../docs/product-requirements.md`
- 规约验证：`../../../docs/rules-validation.md`
- 架构文档：尚未建立
- API contract：当前无 API，未确定
- 数据与存储策略：未确定，实施持久化前必须建立
- 键盘布局指南：采用共通规约，项目补充未确定
- 测试规范：本文件第 13 节；详细方案未确定
- 发布规范：未确定

## 3. 目录与路径别名

- 是否完整采用共通 `mobile/` 标准结构：是，目录按需创建
- 项目批准的额外目录：无
- 路径别名：`@/*` 指向 `mobile/*`；`@/assets/*` 指向 `mobile/assets/*`
- route 文件是否允许 `index.tsx`：允许
- 页面 export 约定：页面默认导出，route 文件只做 re-export

## 4. 路由与导航

- Expo Router route groups：`(tabs)` 已用于今天、趋势、历史、设置四个一级入口
- Root Stack：负责 Tabs 外层全屏页面与路由级 Modal；`/target-weight` 是从初始设置页进入的目标体重编辑页，使用 push / 原生 back 语义，返回后保留初始设置页实例
- Tabs：今天、趋势、历史、设置
- 各 tab 对应 Stack：按出现的子流程建立，不预先创建空 Stack
- 跨 tab 全屏页面：体重录入或编辑是否跨 Tab，未确定
- 路由级 Modal：未确定
- route 常量文件：`mobile/shared/constants/routes.ts`
- 默认 push / replace / modal 动画：未确定，以最终 Figma prototype 和平台语义为准
- 手势与系统返回要求：保留 iOS 原生返回手势和 Android 系统返回

## 5. Design Token

- Token 代码事实源：`mobile/shared/constants/theme.ts`；只收录已由 `09 · Screens` 确认并进入代码的 Token
- Figma Variables / Library：Figma 文件已录入；外部 Published Library 尚未建立
- 颜色：首屏已确认背景、正文、辅助文字、品牌、分割线、主操作和开关颜色，精确值见 `mobile/shared/constants/theme.ts`
- spacing：未确定
- radius：未确定
- shadow / elevation：未确定
- typography：首屏字号、行高和字距由对应组件的 `*.styles.ts` 保存；字体家族映射见 `mobile/shared/constants/theme.ts`
- z-index / layer：未确定
- light / dark / brand mode：首版仅确认浅色设计；暗色模式未确定

## 6. 字体与语言

- 支持语言：简体中文 `zh-CN`、日语 `ja`
- 已加载字体：`mobile/app/_layout.tsx` 加载 Noto Sans SC、Noto Sans JP 的 Regular / Medium / Bold，以及 Inter Regular / Medium / Bold；字体完成前保持启动屏，不使用系统 CJK fallback 代替
- 简体中文 UI 文本：`Noto Sans SC`
- 日语 UI 文本：`Noto Sans JP`
- 体重数值与图表数字：`Inter`；包括体重值、差额数值、百分比、图表坐标与数据标签、数字键盘中的数字
- 混排规则：日期、时间和普通文案中的数字默认跟随当前语言字体；只有承担数据展示或视觉强调职责的数字使用 `Inter`
- 单位规则：与体重数值组成同一指标的 `kg` 使用 `Inter`；解释性文案中的单位跟随当前语言字体
- 字重映射：中文与日文应使用对应 Noto Sans 字体家族中真实存在的 `Regular`、`Medium`、`Bold` 等字形；不得通过系统合成字重替代
- fallback 策略：不得用 `Noto Sans SC` 作为日语正式字体，也不得把系统 CJK fallback 当作验收通过；缺字或字体加载失败必须视为字体配置错误
- Figma 规则：中文画面使用 `Noto Sans SC`，日文画面使用 `Noto Sans JP`，体重数字与图表数字继续使用 `Inter`
- 动态字体与最大缩放策略：支持系统动态字体；关键数字和图表标签上限未确定

## 7. 动效

- motion token 事实源：未确定
- navigation transition：遵守平台默认，最终以 Figma prototype 为准
- Modal / Sheet：未确定
- press feedback：必须存在，具体形式未确定
- loading / skeleton：未确定
- reduce motion：必须尊重系统设置，具体降级未确定
- 禁止使用的实现：不得在业务页面散落 duration/easing，不使用逐帧 React state 动画

## 8. Styling 与基础组件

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
- 已有目标体重数字键盘：`mobile/features/target-weight/ui/NumericKeypad.tsx`，只服务目标体重 feature；按键使用 native driver 的缩放 / 透明度反馈，Android 额外使用系统 Ripple，Reduce Motion 下即时切换按压态；删除键使用 Figma 精确导出的 `mobile/assets/icons/backspace.svg`，不依赖平台字体字形；输入暂存于页面内存，不落盘、不写 route params

仅在正式 Figma 和交互要求明确后建立基础组件，不把占位页提升为设计事实源。

## 9. 图片、SVG 与图标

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
- 多倍率位图规则：语义化文件名，按实际显示尺寸提供倍率资源
- placeholder / fallback：未确定
- 文件命名规则补充：使用小写 kebab-case，不保留 Figma 临时 hash 名

## 10. 数据、API 与状态

- API client：无，首版是否云同步未确定
- response envelope：不适用
- query / mutation Hook 约定：未确定
- Auth 策略：当前无 Auth
- token 保存：不适用
- key-value 存储：未批准
- 结构化离线数据：未批准；候选方案必须单独评审
- 文件缓存：无
- scoped event / state 方案：页面本地状态优先；跨页面方案未确定
- 今天页日期、星期与问候语显式使用 `expo-localization` 提供的设备日历时区，不申请定位权限、不从界面语言或国家代码推断时区；问候语分段为 05:00–08:59 早上、09:00–11:59 上午、12:00–13:59 中午、14:00–17:59 下午、18:00–04:59 晚上；页面存续期间定时刷新，并在 App 回到前台时立即校时
- 今天页晨间、晚间体重入口始终显示可操作的“录入体重”，不按当前时间禁用
- A02 不显示独立的今日次数进度条；晨间与晚间记录区自身承担状态表达，与 A04 完成态的信息结构保持一致
- 禁止使用的状态或存储方案：不得用普通 KV、日志或 Analytics 保存体重记录

## 11. 平台配置

- iOS 最低版本：跟随 Expo SDK 57 支持范围，发布前锁定
- Android 最低版本 / API level：跟随 Expo SDK 57 支持范围，发布前锁定
- edge-to-edge：跟随 Expo 57 默认配置，双端验收后记录
- StatusBar / system navigation：首版使用深色 StatusBar 内容；最终随页面背景统一
- safe area 基础壳层：`react-native-safe-area-context`
- 权限处理：当前不申请系统权限
- 平台已知差异与 fallback：未记录

## 12. 性能与渲染

- 目标设备与最低设备档位：未确定；至少覆盖当前主流 iOS 与中端 Android
- 关键性能路径：启动、体重录入、历史列表切换、趋势图渲染
- release profiling 构建方式：未确定
- profiling 工具：React Native DevTools 与平台 profiler，细节未确定
- 启动、帧率、内存或交互预算：未确定
- 大列表典型与最大数据量：典型一年约 365 行；多年上限未确定
- 虚拟列表实现：数据量确认后选择 `FlatList` / `SectionList`
- 图片加载、缓存和缩略图策略：核心功能无远程图片需求
- Cache owner、容量和清理策略：未确定
- 已知性能风险与验收场景：多年度趋势聚合、月份快速切换、长列表与图表联动

## 13. 测试策略

- test runner：未选择；不得仅为占位页新增测试依赖
- unit / Hook test：需覆盖日期归属、差额计算、单位和边界值
- component test：工具未确定
- integration test：需覆盖录入、编辑、历史与目标体重流程
- E2E 工具：未确定
- native module mock：未确定
- 全局 setup / cleanup：未确定
- 测试文件 include 规则：与被测文件相邻，`*.test.ts(x)`
- 测试 ID 命名：`<feature>.<control>.<action-or-state>`
- coverage 策略：优先保护业务 invariant，不设无依据的全局百分比
- flaky test 处理：禁止重跑掩盖；记录并修复根因
- iOS / Android 验收矩阵：发布前建立
- CI required checks：当前未建立

## 14. 安全与隐私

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

## 15. 依赖约束

- 允许的 UI / animation / gesture package：仅当前 `package.json` 已声明内容；是否继续使用模板依赖需随正式 UI 评审
- 允许的 native module：仅当前 Expo 模块
- 新依赖审批方式：先说明需求、替代方案、Expo 兼容性、原生影响和回滚成本，再获得明确批准
- workspace dependency 规则：所有 mobile 运行时依赖必须声明在 `mobile/package.json`
- 仓库级工具规则：Biome 等跨 workspace 开发工具声明在根目录 `devDependencies`，不得在各 workspace 重复安装
- Mobile 规约依赖：`@linhaobo0221/react-native-code-rules` 只声明在 `mobile/package.json` 的 `devDependencies`；npm 的物理 hoist 不改变其 workspace 所有权
- Expo config plugin 规则：新增前必须说明 iOS、Android、EAS 与回滚影响

## 16. Figma 工作流

- Figma 文件：[轻衡 · 体重记录 App｜高保真原型 v1](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE)
- 页面事实源：`09 · Screens`（node `4:10`）是完整页面、页面状态、内容层级、基础组件实例和页面级布局的唯一视觉事实源。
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

## 17. 检查与交付命令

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

## 18. 项目专属禁止事项

- 不把体重值、目标体重和记录时间发送到未批准的服务或 SDK。
- 不在医学和营养规则未确认前生成确定性健康结论。
- 不在历史与趋势模块分别创建两套体重事实源。
- 不把“增加/减少”仅用红绿颜色表达，必须同时显示正负号或方向文案。
- 不使用 Expo 模板演示 UI、颜色或资产作为正式设计依据。
- 不绕过 `09 · Screens` 的目标画面，凭经验临时绘制或新增基础组件、variant、Token 与样式。

## 19. 已批准例外

当前无已批准例外。
