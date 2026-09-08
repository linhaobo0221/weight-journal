# 目标体重滑尺

当前展示按产品方保留的三项对齐修正执行：目标标签与身高标签同处卡片左上角，数字自身横向居中、单位按文字基线对齐；共用 MeasurementReadout。此前工作区已移除旗帜；下文保留初次实现记录。上一轮小屏、标题和页脚改动已撤回，三语翻译保留。详见 [数值对齐](shared-ui-patterns.md#数值对齐)。

2026-09-07，产品方要求目标页与身高页使用相同手势滑尺，移除键盘编辑；最小刻度随选中的显示单位联动，kg 为 0.1 kg、斤为 0.1 斤，已有 lb 同样为 0.1 lb。本方案先于代码变更记录。

2026-09-08 设置目标编辑页接入后，中立滑尺、参数、只读数字和资源已提升到 shared；目标克值模型经 settings 公开入口共用。当前路径和迁移消费者见 [共通滑尺](shared-ui-patterns.md#横向数值滑尺--必须沿用)，以下文件表保留首次实现时的路径。引导仍只更新草稿，最终统一提交合同保持。

## 设计来源与覆盖范围

同一 Figma 文件 YCvqTu5HwjEMYf5p2YEwTO：中文 103:414、日文 108:3660、英文 108:8824，均为 onboarding-goal / source 2:1133。本次读取三语上下文、中文 metadata、卡片 103:437 的独立上下文、Variables 与截图，并重新读取已获批身高刻度 104:475。

| Figma 节点 | 实现落点 / 处理 |
| --- | --- |
| 103:423、103:427、103:450 | 保留 GoalPage 的标题、4 / 7 步骤及下一步 / 跳过；共通 Native Stack slide |
| 103:437、103:438 | GoalPicker 及独立样式保留杏色 #FCE8D0、圆角 28、卡片内距 20 与原始 84×72 旗帜 SVG |
| 103:442、103:443、103:445 | 保留标签、大数字和当前单位；数字成为禁止编辑、焦点、键盘、触摸、光标和菜单的 UI 线程只读显示 |
| 103:444、103:446 | 按本次产品要求取消示意光标与“轻点数值修改”，替换为滑尺；不把替换后的提示冒充 Figma 原文 |
| 104:475，源刻度 104:476 / 中央线 104:508 | 复用当前本地 SVG、暖橘 #C3542C / 35%、中央不透明线、无三角、底端对齐；无需新增或修改资源 |
| 103:447–103:449 | 保留说明卡及三语原文 |
| 103:415、103:426 | 继续由设备系统显示状态栏与安全区，不绘制假系统元素 |

滑尺替代输入提示后，目标卡片随内容自然增高，保持旗帜、标题与大数字的间距；小屏和大字体沿用页面滚动。整数标签每 1 个当前单位显示，细刻度每 0.1、长线每 0.5；单位显示在主读数旁。数字保持 Inter，单位和说明使用现有 AppText 字体分段。

## 数据设计与数据库变动时间点

本次沿用 daily-weight-v1.sqlite / schema 1 / app_settings。goal_weight_grams 仍是可为 NULL 的正安全整数，weight_unit 仍为 kg / jin / lb；表、字段、约束、索引、迁移、数据库读写代码、最终提交与失败处理均不改变。没有新的持久化对象或业务范围规则。

- 滑尺用整数“十分之一单位”计数，避免反复加 0.1 的浮点累计误差；最小可选刻度为 0.1。沿用原正值 / 安全整数技术边界，不自行规定医学上限。
- 显式选中时按现有单位系数换算一次并四舍五入为整数克：0.1 kg = 100 g，0.1 斤 = 50 g，0.1 lb 按 453.59237 g / lb 换算。
- 58,000 g 仍只是未填写预览，分别显示 58.0 kg / 116.0 斤 / 127.9 lb；已有目标优先恢复。首次显示或未滑动直接前进不把预览写入草稿。
- 改显示单位只从原整数克派生一位小数和滑尺位置，不能把显示舍入值回写。示例：116.1 斤保存为 58,050 g，改为 kg 再改回斤但未选择时，原 58,050 g 保留。
- 手势停止 / 中断及读屏增减只更新内存草稿；下一步先停止滑尺再 slide，返回保留已选目标；跳过先取消旧回调、清空目标为 NULL 并恢复当前单位的预览。
- 最后通知权限页的任一选项仍经 completeOnboarding，在事务内统一保存全部设置及完成标记。COMMIT / 读取失败继续保留草稿并按已有流程重试；本页不打开或写入数据库。

## 实施前文件与复用审查

已搜索 onboarding 全部滑尺与目标消费者、shared/ui、shared/hooks、shared/utils、Token、翻译、草稿 Provider 和最终提交校验。身高与目标具有相同横向选择、惯性吸附、取消与可访问增减合同；两者的业务单位与可选范围不同。

| 仓库相对路径 | 职责与决定 |
| --- | --- |
| mobile/features/onboarding/constants/measurementRuler.ts | 从 heightRuler.ts 迁移相同 SVG 几何、手势与聚焦参数；放在本 feature 内共用 |
| mobile/features/onboarding/hooks/useRuler.ts | 从 useHeightRuler.ts 抽取整数刻度的手势、减速、吸附、取消及数字属性；通过边界和小数位参数服务两页，删除旧重复入口 |
| mobile/features/onboarding/model/ruler.ts | 纯整数刻度边界与可视槽位计算；不依赖 React 或数据层 |
| mobile/features/onboarding/hooks/useHeightController.ts、ui/HeightPicker.tsx、ui/HeightRuler.tsx、ui/HeightRuler.styles.ts、ui/HeightRulerLabel.tsx | 同次迁移到公共手势 / Token，保留 160 cm 初值、1 cm 精度、现有静态刻度与每 5 cm 标签呈现 |
| mobile/features/onboarding/model/goalWeight.ts | 目标预览、当前单位十分位与整数克转换、技术边界；删除文本解析 |
| mobile/features/onboarding/hooks/useGoalController.ts | 权威协调当前单位、滑尺、内存目标、返回中断、下一步停止及跳过；移除输入状态与键盘副作用 |
| mobile/features/onboarding/constants/goalRuler.ts、hooks/useGoalRulerArtwork.ts | 目标标签间距和宽度；在 UI 线程复用可视刻度与数字槽位，避免按完整数值范围创建组件 |
| mobile/features/onboarding/ui/GoalRuler.tsx、GoalRulerTile.tsx、GoalRulerLabel.tsx、GoalRuler.styles.ts | 固定中央线、只绘制当前可见窗口的 SVG / 数字；adjustable 读屏按 0.1 当前单位增减 |
| mobile/features/onboarding/ui/GoalPicker.tsx、GoalPicker.styles.ts | 替代 GoalInput 及其样式；保留旗帜卡片，组合只读数字、单位与滑尺，静态样式独立 |
| mobile/features/onboarding/pages/GoalPage.tsx | 组合目标选择器，下一步先停止滑尺再导航；清理输入完成校验 |
| mobile/shared/i18n/translations/zh-CN.json、ja.json、en.json | 删除目标 edit / invalid，增加说明滑动及 0.1 单位步进的 rulerHint；其余 Figma 原文保持 |
| mobile/AGENTS.md、docs/onboarding-completion.md、docs/onboarding-measurements.md、docs/ui-animation-requirements.md | 更新当前入口、复用关系、单位步进与最新验收合同 |

动作路径：Gesture → useRuler（UI 线程）→ useGoalController（按当前单位换算整数克）→ OnboardingDraftProvider；最终页面才进入既有持久化入口。使用 Headless Hook 复用同一手势与中断能力，Controller 负责单位及草稿边界；不需要新增 Use Case、Repository、状态机、EventBus、依赖或跨 feature 基础设施。

## 动效、生命周期与检查计划

沿用身高每格 10 px、横向阈值 6 px、纵向失败阈值 10 px、速度上限 1200 px/s、deceleration 0.995、末尾 120 ms / cubic-bezier(0.2, 0, 0, 1) 吸附。目标每 10 格显示整数标签，聚焦半径相应为 15 格，最大 1.6 倍、上移 5 px，与身高的相对间距和聚焦强度一致。这是产品要求下的现有工程参数复用，不称为 Figma 或 Apple 官方时间线。

Reduce Motion 保留直接拖动，取消惯性、吸附补间与数字缩放。快速反向、新触摸、跳过、单位变化、离页、后台和卸载取消旧动画与迟到回调；读屏每次增减一个最小刻度，无震感，无逐帧 React / 草稿更新。

Codex 仅执行修改文件格式、npm run check、npm run typecheck、精度 / 换算 / 三语键 / 窗口几何 / 取消路径静态审查和 iOS、Android bundle。运行型测试、原生编译、模拟器、实机、浏览器画面及性能验收由产品方负责。

## 实施后检查

- 22 份新增 / 修改 TS、TSX、JSON 完成格式检查；npm run check 通过（133 个文件），npm run typecheck 与 git diff HEAD --check 通过。目标三语各 10 个键，均含相同 {unit} 占位符，其他页面与目标其余原文逐项保持。
- 静态比对确认身高 UI、几何 Token 除入口 / 中立命名外保持；手势识别、惯性、吸附取消、离页 / 后台与卸载段保持，初始值仍为 160 cm。目标按单位变化重定位，普通草稿回调不重置位置，避免上一轮提交打断新手势。
- 单位公式审查确认每格分别为 100 g、50 g、45.359237 g（lb 选择后统一舍入整数克），不重复累加小数。目标位移和数字都按同一个整数十分位派生，预览和单位换算不调用草稿 setter。
- 可视槽位几何审查覆盖 232、305、342、399、512 px 宽度；305 px 下仅 4 个 SVG 槽位、8 个数字槽位。标签在可视区外复用，预留放大边缘；最大放大宽 80 px，小于 100 px 标签间距，竖向范围仍在 81 px 手势区内。SVG 下边界裁切和接缝保持，资源文件没有变化。
- 在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-goal-ruler，iOS Hermes 3,388,460 bytes，Android Hermes 3,562,124 bytes，均成功。每端 source map 中 112 个 App TS / TSX / JSON 源文件与最终工作区逐字一致，包含新滑尺及原旗帜 / 两枚标尺 SVG，不含旧 GoalInput、useHeightRuler 或三角资源。翻译 JSON 本身不在 source map 中，键与文案另作静态审查。
- 本轮相对开始快照变动 31 个路径（包含重命名的旧路径删除）；范围仅 onboarding、三语目标文案及五份相关文档。数据库、发布配置、依赖、lockfile、素材、单位换算公共函数和其他业务代码保持。期间暂存区发生外部更新，Codex 未执行暂存、提交或撤销索引操作，检查依据最终工作区。

bundle 仅出现已有 NO_COLOR / FORCE_COLOR 终端提示；未执行运行型测试或设备操作。产品方验收重点：三语与大字体、0.1 kg / 斤 / lb、单位往返后原克值保留、连续拖动 / 快扫 / 反向、边界 / 跳过 / 后台 / 返回、Reduce Motion、读屏增减与页面 slide。以上静态和 bundle 结果不作为原生视觉或帧率结论。
