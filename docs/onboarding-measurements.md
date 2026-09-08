# 体重单位与身高引导

2026-09-06：新增单位与身高两页，中日英共用布局；接通语言 → 单位 → 身高。当时身高之后的目标页尚未实施。2026-09-07 已接通目标及后续引导，身高下一步/跳过已启用，完整后半程、最终事务及最新验证见 [引导完成记录](onboarding-completion.md)。当前身高首次预览 160 cm，仅滑尺选择，移除“轻点输入”和键盘；样式沿用 104:475 暖橘细刻度、无三角、全部底端对齐及整数聚焦。详见本文后续两节；早期配色、输入与几何仅作为阶段记录。

## 数据设计与数据库变动时间点（实施前）

2026-09-08 当前代码位置补充：身高模型已迁移至 settings/model/height.ts，经 settings 公开入口供引导共用；HeightRuler / HeightRulerLabel / 样式已迁移至 shared/ui，并新增设置身高消费者。引导布局、预览、范围、滑尺几何和最终统一提交合同保持。独立设置保存见 [设置身高](settings-height.md)，下文阶段记录中的旧文件名按历史保留。

沿用已确认的内存草稿、最终单事务提交方案。本次没有 SQLite 表、字段、索引、schema 版本或迁移变动，不打开数据库。未来最终完成页实施前仍须先提交完整 SQL 设计。

| 草稿字段 | 类型 / 初始值 | 语义与约束 |
| --- | --- | --- |
| draftLanguage | system / zh-CN / ja / en，system | 沿用当前语言偏好 |
| draftWeightUnit | kg / jin / lb，kg | 单一单位代码，展示文案由三语翻译派生 |
| draftHeightCm | 整数或 null，null | 单位固定 cm；null 表示未填写，当前默认滑尺位置 160 不自动成为已填写身高 |

Figma 原稿显示每格 1 cm、默认 170；产品方后续明确将 App 首次预览改为 160。原稿未标允许范围；已向产品方询问范围，暂按 100–250 cm 实施，尚未收到明确回复，不记作已批准的业务范围。范围由 model/height.ts 单独维护，得到回复后同步滑尺与读屏边界。显示示例 62.1 kg 只用于单位预览，不建立体重记录；斤按 0.5 kg、lb 按 0.45359237 kg 换算，显示一位小数（62.1 kg / 124.2 斤 / 136.9 lb）。此页不计算 BMI 或健康判断。

| 用户动作 | 草稿 / 界面行为 | SQLite 写入 |
| --- | --- | --- |
| 选择单位 | 更新单位代码，立即换算同一个显示示例 | 无 |
| 拖动滑尺 | UI 线程更新临时位移和读数，停止 / 中断后保存最近刻度到内存草稿 | 无 |
| 前进 / 返回 | Native Stack slide，保留本次内存草稿 | 无 |
| 重启 | 丢弃未提交草稿 | 无 |
| 最终完成（未来） | 校验全流程 → 提交锁 → 同一事务写设置与完成标记 → COMMIT 成功后离开引导 | 本次未实施 |

事务失败时须保留完整草稿并允许重试；不得逐步写正式设置、提前显示已保存或创建 SQLite 以外的持久化副本。未来跳过身高应提交 null，与默认预览位置区分。

## Figma 对应与资源

| 页面 | 中文 | 日文 | 英文 |
| --- | --- | --- | --- |
| 体重单位 | [103:296](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-296) | [108:3558](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3558) | [108:8722](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8722) |
| 身高 | [103:338](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-338) | [108:3589](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3589) | [108:8753](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8753) |

文件：YCvqTu5HwjEMYf5p2YEwTO。已读取六页上下文与文字，中文页为共同视觉基准。关键子节点：单位示例 103:319、optionRow 102:172 / 102:175；身高卡 103:361、刻度组 103:368、固定指示线 103:400、指针 103:401、说明卡 103:405。身高页下一步使用已读取的 button/Disabled 88:64，待目标页实施后启用并切回 Default；不显示假的保存结果。跳过设计中的状态栏、Home 指示条和设备外框，由原生系统负责。

刻度、指示线和指针分别导出为 mobile/assets/onboarding/ruler-ticks.svg、ruler-indicator.svg、ruler-pointer.svg。每个刻度 SVG 覆盖 30 cm，以 300 px 间隔拼接；相邻端点重合，整体按范围裁切。外部 React Native style 覆盖 SVG 导出的 display:block。2026-09-07 按产品方明确要求调整配色：保留全部原始路径、尺寸和线宽，仅将 stroke 绑定 currentColor，由 App 颜色 Token 传入，详见下节。

## 文件与复用边界

- app/unit.tsx、app/height.tsx 只做路由入口，页面位于 features/onboarding/pages/UnitPage.tsx 与 HeightPage.tsx。
- 复用 AppText、PrimaryButton、OnboardingHeader、OnboardingScreen；SetupProgress 扩展为当前步骤参数。
- LanguageOption 与单位选项同属 Figma optionRow、单选语义及字体合同，最初共用 SetupOption；2026-09-08 设置单位成为第三个消费者，整体提升为 shared/ui/RadioOption 并删除旧入口。该组件只处理外观与单选可访问性，不接收业务草稿或数据库。
- UnitPreview 只展示示例；HeightPicker 组合只读数字与滑尺，HeightAbout 展示独立说明卡。连续动效已在目标滑尺任务中提取为 useRuler，草稿和页面生命周期仍在 useHeightController，纯数值规则在 model/。静态及动态样式构造在各自 .styles.ts。
- 动作路径：选项 → Provider 草稿 setter；手势 / 读屏增减 → Controller → Provider 草稿 setter；前进 / 返回由页面调用 Router。无 API、持久化、副作用编排需求，不增加 Use Case、Repository 或状态机库。

## 身高交互与可访问性

Figma motion context 未提供滑尺关键帧（nodes 为空）；滑尺行为依据本次明确的流畅手势需求实现，不冒充 Figma 固定动画时序。欢迎插画保持静态，页面导航继续遵守全局 slide。

- 固定中央指针，刻度按手指方向移动；每 10 逻辑像素为 1 cm，每 5 cm 长刻度，数字标签已按后续可见性反馈由每 10 cm 改为每 5 cm，按实际卡片宽度居中。
- Gesture Handler 在 UI 线程识别横向拖动，纵向移动交还页面滚动；再次触摸停止旧惯性，不允许旧动画覆盖新选择。
- Reanimated shared value 同步刻度位移与原生数字属性，React / Provider 不逐帧更新；轻扫后减速并吸附最近整数，边界限位，不弹性越界。
- 工程参数现集中在 constants/measurementRuler.ts（由 heightRuler.ts 迁移）：横向激活阈值 6 px、激活前纵向失败阈值 10 px；松手速度上限 1200 px/s，withDecay deceleration 为 0.995；最后吸附 120 ms，cubic-bezier(0.2, 0, 0, 1)。惯性持续时间随真实手势速度变化。这些是本次手势实现参数，非 Figma 提供的关键帧或实机性能结论。
- Reduce Motion 保留直接跟手操作，取消松手惯性和吸附补间；后台 / 离页停止动画并保留当前合法刻度。
- 新交互、跳过及卸载递增交互版本，旧 UI → RN 排队回调不能覆盖新值。手势终态保留可刷新的选择标记，确保在提交回调尚未抵达时返回 / 进入后台也能保留最后刻度。
- 只通过滑尺或读屏增减选择；首次无草稿时显示 160 cm，已有选择优先恢复。大数字使用原有只读原生控件接受 UI 线程数字更新，明确关闭编辑、焦点、软键盘、光标、文本菜单与触摸；不保留“轻点输入”、可点击数字或输入事件。
- 为读屏提供 adjustable 角色、范围、当前值和增减动作，每次 1 cm；不逐帧播报。实际数字与 cm 使用 Inter，说明与混排使用 AppText。
- 说明卡与页脚允许自然增高和滚动。按 2026-09-09 [固定字号合同](typography-requirements.md)，身高 / 目标主读数保持 64 号、单位 19 号及 90 高区域，正文与装饰标签同样不随系统字号改变。主读数不按容器宽度缩字，超宽时横向查看；读屏由滑尺的可调整数值统一表达。
- 页面其余文字沿用原始 Figma；三语 height 的 edit / done / rangeError 已随编辑功能移除，rulerHint 只说明滑动。该提示是本次产品交互文案，不属于 Figma 原文。

实现参考：[Reanimated 官方 Slider 示例](https://docs.swmansion.com/react-native-reanimated/examples/slider/)、[Worklets scheduleOnRN](https://docs.swmansion.com/react-native-worklets/docs/threading/scheduleOnRN/)。

## 2026-09-07 淡黄刻度与中央聚焦效果

后续目标滑尺任务已将通用手势 / 几何迁移为 useRuler / measurementRuler；身高仍为 160 cm 预览、1 cm 精度、每 5 cm 数字，资源和视觉布局保持。下文历史文件名按各阶段保留；当前入口与迁移检查见 [目标体重滑尺](onboarding-goal-ruler.md)。

本节保留初版 1.18 倍聚焦的实现与检查记录；产品方随后指出放大效果不可见，当前参数和处理见下一节。

产品方反馈灰色身高滑尺不明显，要求淡黄色刻度、中央刻度与按钮同色；随后明确需要 iPhone 选择器中“滑动选项轻微放大”的视觉效果，不需要震感。已重新读取 103:338，motion context 仍为 nodes 空数组；本次配色和聚焦缩放是产品方追加授权，覆盖原始 Figma 的灰色刻度及静态标签，不修改 Figma 画布。

实施前边界：本次只扩展原有滑尺的呈现，数据库设计和写入时间点均无变化；仍无 schema、迁移、数据库读写。useHeightController、草稿 Provider、输入校验、导航和既有手势速度 / 吸附参数继续沿用。

- 普通刻度改为柔和的淡金黄 #D2AE61，数字使用较深的暖棕 #806734 保持清晰。中央指示线、箭头与接近中央的数字复用按钮 colors.action（#BE572C）。新颜色在 shared/constants/designTokens.ts 集中维护，三语共用。
- 复用 HeightRuler 与 HeightRulerLabel，不增加新的选择器或逐格动画组件。useHeightRuler 从已有 offset 派生未取整位置，用于标签视觉；真正显示与提交的身高仍取整数。
- 数字距中心 10 cm 以内逐渐放大，中心最大 1.18 倍；按距离使用 smoothstep 平滑映射，离开中心恢复 1 倍。缩放和暖棕 → 橙色变化直接跟随 UI 线程位置，不另设延时、弹簧、定时器或逐帧 React 更新。停住时靠近中央的数字保留聚焦层级。
- 标签位置和刻度间隔不参与缩放；缩放仅作用于标签自身，中央指针位置与原始刻度几何保持固定。原字号 11、行高 15 和 Inter 字体保留，放大后的标签仍位于滑尺可视高度内。
- Reduce Motion 取消缩放和连续颜色插值，保留静态选中颜色；后台或离页同样恢复普通比例。没有新增独立动画生命周期，原手势的取消、反向与后台清理继续负责位置。
- 动作路径仍是 Gesture → useHeightRuler → 交互边界回调 → useHeightController → 内存草稿。只扩展展示 Hook，无新业务层、Use Case、Repository、依赖或震感。

产品方已肯定修改前的跟手体验；本次新配色与聚焦效果仍需产品方确认，不以该反馈推定所有平台或帧率已验收。

本次检查（2026-09-07）：npm run check 通过（79 个文件）、npm run typecheck 通过、git diff HEAD --check 通过。与修改前快照比对，仅变动滑尺相关代码、三枚 SVG 和开发文档；三枚 SVG 除 stroke 绑定外完全一致，手势识别、速度、减速、吸附、Controller、数据库与发布配置均未变动。

在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-height-focus，双端导出成功：iOS Hermes 3,101,212 bytes，Android Hermes 3,270,804 bytes。两端 source map 各 58 个 App TS / TSX / JSON 源文件与当时工作区一致，包含三枚滑尺 SVG 和 NativeStackView.native；未带回旧波浪或 JS Stack。按约定未执行运行型测试、原生编译、设备、模拟器或浏览器检查。

## 2026-09-07 放大反馈可见性修正

产品方反馈“轻微放大效果完全看不出来”。重新读取中文身高 103:338 的 design context（身高卡 103:361、滑尺 103:367、数字 103:402–103:404）与 motion context；仍无关键帧。此次按明确反馈增强现有位置驱动效果，不改 Figma 画布，不把参数称为 Apple 官方或 Figma 关键帧。

代码中的原效果只作用于 11 号的数字标签，峰值 1.18 倍仅约 13 号；每 10 cm 才有一个标签，停在两标签中间时各自只有 1.09 倍。这说明了呈现差异较弱的原因，不代表已执行实机诊断。

- 数字改为每 5 cm 一项，100–250 cm 共 31 项；沿用原始长短刻度 SVG、每格 10 px、固定橙色指针与淡黄色配色。上方实际身高读数继续按 1 cm 更新。
- 中央最大放大至 1.6 倍（约 17.6 号字），作用半径 7.5 cm；仍使用未取整位置的 smoothstep。经过中央时放大，离开时恢复，两标签中间的最近数字约为 1.44 倍，强化连续滑动中的大小差异。
- 标签同步最多上移 5 px，给缩放留出空间；81 px 滑尺高度、63 px 标签原始顶点与页面卡片布局保持。标签布局宽度由 45 改为 30 px，横向中心不变；最大变换宽度 48 px，小于 50 px 标签间距，避免相邻数字区域重叠。
- 保留 Inter Regular 的 11 / 15 字号行高；颜色仍从现有暖棕到按钮橙色，无新增 Token、字体、资源、震感、定时器或逐帧 React 更新。停止滑动后保留聚焦，Reduce Motion / 后台 / 离页恢复普通比例和垂直位置。
- 本次没有数据库表、字段、迁移或读写变化；草稿、最终提交与开发重置命令继续沿用。手势识别、跟手映射、速度上限、减速、吸附、取消、交互版本和 Controller 保持。

文件与复用：constants/heightRuler.ts 集中标签密度、宽度、缩放和上移参数；hooks/useHeightRuler.ts 仅扩展原有 useRulerLabelStyle 的视觉变换；ui/HeightRuler.tsx 使用统一标签间隔。直接复用 HeightRulerLabel 与独立 HeightRuler.styles.ts，不创建新选择器、业务层或动画管理器。

动作路径：Gesture → useHeightRuler 的 UI 线程 offset → 连续 position → 标签颜色 / 缩放 / 上移；交互边界仍经 useHeightController 更新内存草稿。只扩展现有展示 Hook，参数在同一处维护，静态样式继续独立。

验证范围：修改文件格式、npm run check、npm run typecheck、几何与生命周期静态审查、iOS/Android bundle 及产物对应源码核对；不执行运行型测试、原生编译、设备、模拟器或浏览器检查。产品方确认重点为慢拖与反向时的放大、两标签之间的连续效果、端点、无文字裁切、原有惯性手感以及 Reduce Motion。

实施后检查：三份生产文件的 Biome 格式检查通过；npm run check 通过（126 个文件）、npm run typecheck 通过。git diff HEAD --check 通过，静态比对确认 useHeightRuler 的手势、惯性、吸附和生命周期主体逐字保持，仅标签样式 Hook 增加上移；本轮只修改三份生产文件及三份相关文档，暂存区、其他代码、数据库、发布配置、依赖、三语翻译与 SVG 保持。

在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-ruler-visibility，双端导出通过：iOS Hermes 3,384,648 bytes、Android Hermes 3,558,244 bytes。每端 105 个本地 TS/TSX/JSON 的 sourcesContent 与最终工作区一致，含本次滑尺参数和变换。仅出现既有终端颜色提示；未执行运行与视觉验收，放大可见性和真实帧率待产品方确认。

## 2026-09-07 合并新刻度样式与整数标签

产品方本次将范围限定为身高页标尺：采用 [settings/2-1381/ruler · 104:475](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-475) 的颜色和长短刻度，保留现有整数数字，移除中央线下方的三角，所有竖线底端对齐。本节覆盖前述淡黄色刻度、旧线高与三角指针要求；先前聚焦参数及手势体验继续沿用。

实施前已读取中文入口 104:475、刻度组 104:476（内部 104:477–104:507）与中央线 104:508 的 metadata、设计上下文和 SVG。对应日文 108:4909、英文 108:10073 同属 settings-height / source 2:1381，已读取上下文；三版均为无文字的 305×24 标尺，因此本次共用中文样式，无新增翻译键。父页面其他内容不属于本次范围。

### 文件与复用计划

| 文件（仓库相对路径） | 职责 / 对应节点 |
| --- | --- |
| mobile/features/onboarding/ui/HeightRuler.tsx | 复用当前滑尺，组合 104:476 与 104:508，移除三角；保留整数标签和可访问增减入口 |
| mobile/features/onboarding/ui/HeightRuler.styles.ts | 独立维护共同底边、SVG 裁切与标签对齐，避免透明刻度在拼接端点叠色 |
| mobile/features/onboarding/constants/heightRuler.ts | 记录新 SVG 几何和共同底边，继续沿用滑动与标签聚焦参数 |
| mobile/features/onboarding/ui/HeightPicker.styles.ts | 标尺恢复卡片内侧 20 px 留白；参考宽度下可视区为 305 px，随实际可用宽度居中 |
| mobile/features/onboarding/hooks/useHeightRuler.ts | 仅将标签聚焦目标色映射到新标尺色；复用原位移、跟手、惯性、吸附与中断逻辑 |
| mobile/shared/constants/designTokens.ts | rulerTick 使用源节点 #C3542C；普通数字沿用暖棕 rulerLabel |
| mobile/assets/onboarding/ruler-ticks.svg、ruler-indicator.svg | 替换为 104:476 / 104:508 正式导出，保留路径、线宽和透明度，只把 stroke 绑定 currentColor |
| mobile/assets/onboarding/ruler-pointer.svg | 移除唯一消费者及不再使用的三角资源 |
| mobile/AGENTS.md、docs/ui-animation-requirements.md、本文件 | 同步当前视觉事实、最新覆盖规则与检查结果 |

复用审查已覆盖当前 feature、shared 和所有直接消费者：HeightRuler 仅由 HeightPicker 使用，HeightRulerLabel 与 useRulerLabelStyle 保持原有单一职责；rulerTick / rulerLabel 仅服务该滑尺。采用扩展现有实现，无新组件、选择器或依赖。组件 / 静态样式 / 连续动画 Hook 继续分文件。

动作路径保持 Gesture → useHeightRuler 的 UI 线程位移 → 数字与标签呈现；停止或中断仍经 useHeightController 更新内存草稿。本次无数据库设计、schema、读写或提交时点变更；最终通知页统一事务保存的合同继续有效。

### 几何与配色合同

- 源节点普通线宽 1 px、#C3542C、35% 不透明度；每 1 cm 间隔 10 px，每 5 cm 长线 20 px，其余短线 12 px。中央线宽 2 px、高 24 px，使用同色且不透明，没有三角。
- 产品方要求所有线底部对齐，覆盖源稿中央线比普通线向下多出 4 px 的布局。保留现有 81 px 手势区及数字行，以原中央线底边 44 px 为共同基线：中央线顶点 20、长线顶点 24、短线顶点 32，底端均为 44。只平移刻度组和中央线，不拉伸 SVG。
- 每段源 SVG 宽 301 px、覆盖 30 cm，以 300 px 间隔拼接。前四段裁切为 300 px，最后一段保留 301 px，避免接缝的 35% 线条叠加变深；完整范围仍由滑动容器裁切。
- 保留每 5 cm 的整数数字（100–250 cm 共 31 项）、Inter Regular 11 / 15、暖棕普通文字；聚焦时过渡为新标尺暖橘色。数字中心与对应刻度中心一致，中央最大 1.6 倍、半径 7.5 cm、最多上移 5 px，原始标签顶点 63 px。跟手 / 减速 / 吸附、Reduce Motion 及取消规则继续沿用。
- 本轮只改变标尺呈现，手动输入、页面卡片、路由、三语文案及草稿语义保持；整数标签是产品方明确要求与新 Figma 组件合并的内容，不声称源组件本身包含数字。

验证范围：格式 / lint / TypeScript、SVG 几何和接缝静态审查、iOS 与 Android bundle；不执行运行型测试或原生 / 浏览器画面检查。实际配色、底端对齐、聚焦可见性与手感由产品方验收。

实施后检查：6 份修改的 TypeScript 文件格式检查通过；npm run check 通过（126 个文件）、npm run typecheck 与 git diff --check 通过。两枚 SVG 与本轮 Figma 导出逐字比对，差异仅为 stroke 的 currentColor 绑定。静态几何审查确认完整范围 151 条唯一刻度、接缝无重复，中央 / 长 / 短线底边均为 44 px；31 个数字保留，最大聚焦标签计算边界为 53.05–79.45 px，位于 81 px 手势区内。手势 Hook 主体与修改前逐字一致。本轮只变更上述 12 个文件（含删除三角资源），暂存区、数据库、发布配置、依赖与三语翻译保持。

在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-height-ruler-combination，双端导出通过：iOS Hermes 3,383,888 bytes，Android Hermes 3,557,560 bytes。每端 105 个 App TS / TSX / JSON 的 sourcesContent 与最终代码一致，包含两枚新标尺 SVG，已移除的三角不在依赖图中。仅出现既有终端颜色环境提示；原生运行、实际颜色和滑动效果仍由产品方验收。

## 2026-09-07 默认 160 cm 与仅滑尺选择

产品方明确要求首次显示 160 cm，取消“轻点输入”，身高只通过滑动选择。本节覆盖早期 170 cm 预览和手动输入要求；沿用上一节 104:475 的暖橘刻度、无三角、统一底边和每 5 cm 数字聚焦。没有新增 Figma 节点、资源或动效。

实施前的数据边界：只把无草稿时的预览位置从 170 改为 160 cm，已选择的草稿在返回时优先恢复。草稿仍以 NULL 表示未填写；首次呈现或未滑动前进不自动确认预览，滑动 / 读屏增减才选择数值，跳过清空草稿并恢复 160 预览。所有操作仍仅在内存，最后通知权限页才统一落库；SQLite 表、字段、约束、版本、迁移、读写实现和提交时点均无变动。

实施前文件与复用：复用 HeightPicker、HeightRuler、useHeightRuler、AppText 和现有字体 / 动效 Token；已检查唯一直接消费者 HeightPage、useHeightController 及 shared 的同类入口。model/height.ts 修改初始值并删除无消费者的文本解析；HeightPicker.tsx 与独立 .styles.ts 移除编辑按钮、可点击数字、编辑分支和错误样式；useHeightController 只协调滑尺、草稿、跳过与读屏增减；useHeightRuler 移除仅为输入切换服务的开始回调；HeightPage 移除输入 props，前进前直接停止滑尺以保留最新刻度。没有新组件、业务层、Use Case 或 Repository。

动作路径：滑动 → UI 线程位移与数字 → 停止 / 中断 → useHeightController → 内存草稿；下一步先停止滑尺再 slide 前进，跳过先取消旧回调再清空草稿。原惯性、吸附、边界、交互版本、后台 / 卸载清理、Reduce Motion 和读屏增减能力保留。

数字仍使用原有 UI 线程驱动的只读原生显示控件，明确禁止编辑、焦点、软键盘、光标和文本菜单，并关闭触摸；不绑定 focus / 输入事件，也不保留外层点击入口。保持 Inter、字号、卡片和标尺布局。三语 height 翻译同步删除 edit / done / rangeError，rulerHint 只说明滑动；这是本次产品交互调整，修改后的提示不冒充 Figma 原文。

检查计划：仅修改文件格式、npm run check、npm run typecheck、死代码 / 三语键 / 默认值与取消路径静态审查，以及 iOS、Android bundle。无运行型测试、原生编译、模拟器、实机或浏览器检查；点击数字不弹键盘、首次值、返回草稿及滑动手感由产品方验收。

实施后检查：9 份修改的 TS / TSX / JSON 文件格式检查、npm run check（126 个文件）、npm run typecheck 与 git diff --check 均通过。三语 height 均剩 12 个键，已移除 edit / done / rangeError；其他页面文案保持。静态审查确认初始值为 160、没有手动编辑消费者或点击入口，并保留滑动、吸附与取消逻辑。本轮相对实施前工作区仅修改计划内 13 个文件；上一轮标尺资源 / 几何 / 样式、暂存区、数据库、发布配置、依赖和 lockfile 保持。

在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-height-slider-only，双端导出通过：iOS Hermes 3,378,084 bytes，Android Hermes 3,551,720 bytes。每端 source map 中 105 个 App TS / TSX / JSON 源文件与最终工作区一致，包含本次身高实现与翻译入口、两枚标尺 SVG，不包含已移除的三角资源。JSON 翻译本身不在 source map 中，三语键与文案通过独立静态审查确认。仅出现既有终端颜色环境提示；未执行运行型测试或原生 / 浏览器画面检查。

## 验证

以下为 2026-09-06 两页初次实现的阶段记录；2026-09-07 配色与聚焦效果的检查另行记录，旧颜色与 bundle 数值不代表新结果。

| 检查 | 结果 |
| --- | --- |
| npm run check | 通过，79 个文件，无格式或 lint 问题 |
| npm run typecheck | 通过 |
| git diff HEAD --check | 通过；不改动现有暂存区 |
| 三语静态审查 | 每种语言 56 个键且键集一致；第 2、3 步和范围错误占位符一致 |
| 样式分离 | 26 个组件 / 入口文件、18 个样式文件；组件无 StyleSheet.create 或内联静态 style 对象 |
| SVG 源几何 | 31 条源刻度线，间隔 10 px、每 5 格为长线；两枚指示 SVG 保留原始 #BE5936，刻度保留 #DEE2DA |
| 数据与导航边界 | 当前 App 源码无持久化入口、InteractionManager 或旧 JS Stack 调用；所有页面继承 Native Stack slide |
| 发布配置与依赖 | 三份保留配置、原生 locales、manifest 与 lockfile 均无差异；没有安装或升级依赖 |
| iOS bundle | expo export 成功，Hermes bundle 3,100,016 bytes |
| Android bundle | expo export 成功，Hermes bundle 3,269,584 bytes |
| 双端 source map | 每端 58 个 App TS / TSX / JSON 源文件与最终工作区一致；包含新两页、滑尺 Hook、三枚新 SVG、静态欢迎资源及 NativeStackView.native；旧波浪、JS Stack、LanguageOption 模块不在依赖图中 |

命令在 mobile/ 执行：npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-measurements。产物保留在该临时目录；导出仅出现终端颜色环境变量提示，无打包错误。按产品方要求未执行运行型测试、原生编译、模拟器、实机或浏览器检查，也不将静态审查记作运行验收。

产品方运行验收重点：三语与大字体；单位换算示例；滑尺慢拖 / 快扫 / 反向 / 边界 / 中断；输入与滑尺互相切换；键盘避让；返回草稿保留；Reduce Motion；真实 slide 与系统返回。静态与 bundle 通过不能证明实机帧率或视觉通过。
