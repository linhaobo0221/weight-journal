# 新 UI 动画强制实现与验收规范

> **MUST｜必须遵守。** 新 UI 必须落实本文适用的动效或静态呈现要求，并逐项验收。先应用下述「产品方最新变更」，其余部分遵守 Figma 原文；不能自行以相近效果替代。欢迎插画及今天晨晚显示区域已按最新授权改为静态，不再要求 M01 / M03；晨晚录入没有光标。
>
> 建立日期：2026-09-06。当前状态：欢迎静态插画、完整三语引导 Native Stack slide、身高暖橘细刻度与底端对齐的数字聚焦滑尺及 Figma 外观的 iOS 风格开关已实现；通知权限放最后，真实 COMMIT 并读回后进入今天首页；四种记录状态与晨晚背景均静态呈现。视觉、动态效果与双端帧率待产品方验收。详见 [欢迎与语言](onboarding-implementation.md)、[单位与身高](onboarding-measurements.md)、[后半程与最终提交](onboarding-completion.md)、[今天未记录](today-unrecorded.md)。
>
> 重建基线：2026-09-06 产品方批准清空旧 App 实现及过期文档，从空白启动页逐步重建。M01–M10 原文和参数保留；Codex 的检查范围以最新 [App 开发流程](app-development-workflow.md) 为准，仅静态及双端 bundle，原生编译与运行验收由产品方负责。

## 1. 事实源与适用范围

2026-09-09 产品方明确要求 App 文字固定设计字号，系统字体大小不影响文字、行距或布局；此要求覆盖本文及阶段记录中的系统大字缩放合同，详见 [字体规范](typography-requirements.md)。滑尺与时间滚轮的中央聚焦仍按手势位置变化，Reduce Motion 规则保持。

本规范来自产品方指定的新 Figma 文件 `YCvqTu5HwjEMYf5p2YEwTO`，页面 `0:1`（Screens - 简体中文/日文/英文）：

| 语言 | 动效规范入口 | M01 静态关键帧 |
| --- | --- | --- |
| 简体中文 | [10 · 动效注释 / 触发、变化与减少动态效果](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2686) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13622) |
| 日语 | [10 · モーション仕様](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5709) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13934) |
| 英语 | [10 · Motion notes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10873) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-14246) |

已读取三版 M01–M10 的完整文本、四组关键帧说明，并核对中文版对应画面的 Figma 注释。三版的触发语义、关键数值、时长、缓动和减少动态效果要求一致；本文使用中文记录同一份实现合同。Figma 的关键帧栏明确是静态示意，截图只能核对形状与视觉状态，不能证明真实播放时序已经通过验收。

### 优先级与边界

1. 产品方后续明确批准的变更优先；新 UI 的动效以本文对应的最新获批 Figma 动效注释、关键帧和目标页面为准。
2. 新 UI 重建以本文件和对应获批 Figma 节点为准；已删除的旧实现、旧 UI 文档及其历史例外不作为新动画的依据。第 6 节说明当前重建边界。
3. M01–M10 未定义的控件或转场，不得直接套用某个 M 编号、虚构参数或扩大交互范围；先检查对应新画面的注释 / prototype，仍有影响还原度的缺口再向产品方确认。此限制不影响先实现已明确的部分。
4. 本文约束动画和相关状态呈现，不自行批准新增路由、存储、API、健康规则或依赖。产品方已确认所有用户数据只留在本地、SQLite 为唯一业务数据事实源，见 [本地数据与 SQLite 强制规范](local-data-requirements.md)。具体 schema、保存顺序、备份格式和模块边界须在相应任务中明确，并遵守 [Mobile 规则与当前项目事实](../mobile/AGENTS.md)；不得从已移除的旧文档恢复未经重新确认的方案。
5. Figma 原型中的体重、日期和进度是展示样本；App 必须显示真实本地数据。为复现动画的中间状态，不能生成不存在的体重值或任务进度。

## 2. 全局约束

### 产品方最新变更 · 2026-09-08 真实备份生成

产品方明确批准 [真实备份](backup-creation-preview.md) 使用读取、加密、准备三个独立阶段，每步至少显示 2 秒前台时间；任务与计时并行，只有实际完成才推进步骤和进度。步骤交叉淡入与完成比例变化使用 140 ms linear，Reduce Motion 立即更新；后台暂停展示时钟和阶段推进，离页取消后续工作。页面统一 slide，不叠加整页淡入；真实相册保存成功后的结果卡使用 M08 的 180 ms。

### 产品方最新变更 · 2026-09-08 真实备份恢复

[恢复流程](backup-restore.md) 按相同规则执行文件验证、记录还原准备和事务提交三个方法，每步至少显示 2 秒前台时间，慢任务等待完成；进度只使用已完成步骤 / 3。第二步未提交时显示“已准备就绪”，全部提交才显示已完成。沿用 M10 的 140 ms linear 与 M08 的错误 120 / 解除 100 / 成功卡 180 ms；后台不推进阶段或导航，Reduce Motion 直接显示状态。最后提交阶段阻止返回，之前返回取消后续任务。返回与成功切页保留离页前的图片 / 数字 / 已完成步骤，避免先清空再 slide。

### 产品方最新变更 · 2026-09-07 晨晚区域静态、录入无光标

本次明确要求优先于下方 Figma 原文和此前实施记录：

- 今天无记录、仅晨重、仅晚重、晨晚完成四态的晨晚分区全部静态：取消波浪局部变形、太阳 / 月亮淡入、延迟显现，以及保存后的读数、完成徽标和图点淡入。首次、返回、前后台和 Reduce Motion 都直接显示原始静态画面。
- 删除 useTodayHorizonMotion、useTodayRecordFeedback、horizonMotion、horizon-keyframes 与 M03 动效参数；不以零时长保留动画调度，也不保留播放资格状态。静态背景现由共通 HorizonArtwork（原 TodayHorizon）直接组合正式 Figma SVG。
- 晨晚录入 / 编辑 / 无效值使用 AppText 只读数字，只由共通 NumericKeypad 修改；不创建 TextInput，不显示光标、选区、菜单或系统键盘。原 M04 对系统光标的要求取消，数字仍即时替换。
- 本次不取消页面 Native Stack slide、数字键 M04 按压反馈及错误 M08 提示；这些仍使用原参数和 Reduce Motion 降级。保存成功门槛仍是实际 SQLite COMMIT 与回读成功，不由任何动效驱动。

详细节点、尺寸、代码和检查边界见 [晨晚录入修正](weight-recording.md#2026-09-07-按最新要求重新核对-figma)。以下 M01 / M03 原文仅保留设计历史，不能据此恢复晨晚动画。

### 产品方最新变更 · 2026-09-06

产品方最新授权按 UI/UX 判断选择静态或保留波浪，并明确允许移除动画。欢迎页的主要任务是传达晨晚记录概念、引导开始设置，因此采用静态插画，避免无状态信息的装饰运动争夺注意力。此决定覆盖此前欢迎页波浪及装饰淡入要求；页面切换必须 slide 的要求继续有效。未改动 Figma 画布，以下为 App 的最新实施要求。

**欢迎插画：静态，取消 M01。**

- 首个可见帧完整显示底色、太阳与光圈、夜色、月亮与星点及文字；不播放波浪、装饰淡入或延迟显现。
- 晨晚分区保留原始 Figma 静态弧形填充分界。只保留这一条颜色分界，夜色内部不增加细波浪线；颜色、布局、文字与点击区域不变。
- 欢迎插画只组合正式 SVG 图层，不保留波浪几何模型、播放 Hook、计时器、逐帧属性绑定或播放资格状态。首次进入、返回和前后台切换均直接显示完整插画。
- 中文、日文、英文共用此实现；普通模式与 Reduce Motion 下的插画完全一致。系统偏好仍控制页面 slide 与步骤条反馈。
- 此前确认的振幅 18、10 秒横穿 / 30 秒总时长及更早的欢迎波浪参数均已取消；第 3 节的太阳 0–240 ms、月亮 100–340 ms 淡入也不再用于欢迎页。
- 这是当时仅取消欢迎插画的决定；最新 2026-09-07 要求已同时取消今天 M01 / M03。按钮按下反馈、步骤条反馈与页面 slide 继续保留。

**所有页面级转场（包括当前 M02）：**

- 正常模式必须使用完整页面 slide：前进从右侧滑入，返回反向滑动，replace 也使用 slide。禁止恢复 dissolve、单纯淡入淡出或旧 M02 的 24 / 12 px 短位移。
- 统一复用 shared/constants/navigation.ts 的 slide_from_right，由 Expo Router Native Stack 实施。Android 为明确的横向 slide，iOS 对应系统原生 push / pop；时长与曲线由原生转场负责，旧 220 ms 与自定义进入 / 退出曲线不再用于页面转场。
- Reduce Motion 时直接呈现目标页，不产生页面位移；旧 M02 的 80 ms 交叉淡入也被此实现替代。步骤条仍为 160 ms，Reduce Motion 时立即更新。
- 页面背景不透明，真实 safe area 在导航动画外；保留原生手势和系统返回语义。M07 中未来 Tab 的页面交叉淡入同样服从此全局 slide 规则，其指示器规则保留。弹窗和控件动画不属于页面切换。

实现与验证边界见 [App 开发流程第 5 节](app-development-workflow.md#5-页面切换必须使用-slide) 和 [本轮开发记录](onboarding-implementation.md)。原生播放仍由产品方验收。

**身高滑尺 · 本次交互要求（2026-09-06）：**

- 产品方明确要求 103:338 下方的身高滑尺操作流畅。对应节点的 motion context 没有关键帧；以下为本次工程实现参数，不虚构 M 编号或标作 Figma 动画时序。
- 中央指针固定，横向刻度跟随手指，读数取最近的 1 cm；每格 10 px。最新要求首次无草稿时预览 160 cm，仅滑尺选择，取消轻点输入和键盘。使用现有 Gesture Handler、Reanimated 与 Worklets，在 UI 线程同步位移和只读原生数字属性，React 草稿只在交互边界更新；读数控件禁止编辑、焦点、软键盘与触摸。
- 横向激活阈值 6 px，激活前纵向失败阈值 10 px；正常模式松手速度限 1200 px/s、withDecay deceleration 为 0.995，末尾吸附为 120 ms、cubic-bezier(0.2, 0, 0, 1)。减速时长依赖实际速度，禁止添加循环装饰动画。
- Reduce Motion 保留直接跟手，但取消松手惯性与吸附补间。再次触摸、读屏增减、跳过、离页、卸载或进入后台必须取消旧动画；保留当前合法刻度，跳过则恢复预览并清空草稿；过期排队回调不能覆盖新值。
- 获批 Figma 刻度和中央线作为本地 SVG 使用；几何按下节最新 104:475 与底端对齐要求。默认预览、范围、读屏增减及工程边界见 [身高交互记录](onboarding-measurements.md#身高交互与可访问性)。这项操作不写数据库，不改变其他 M 项。

**身高滑尺追加 · 配色与聚焦（2026-09-07）：**

- 产品方明确需要 iPhone 选择器中选项靠近中央时轻微放大的效果，不需要震感，并已认可现有跟手体验。复用原手势、惯性与吸附参数，只增加位置驱动的标签呈现。
- 最新要求使用 [104:475](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-475) 的细刻度风格并保留现有整数标签，覆盖此前淡黄和按钮同色要求。普通刻度为 #C3542C / 35% 不透明度、线宽 1 px，长线 20 px、短线 12 px；中央线宽 2 px、高 24 px，同色不透明，不带三角。SVG 正式导出自 104:476 / 104:508，仅将 stroke 绑定 currentColor，原始路径和透明度保留。
- 所有竖线底端必须对齐，包括中央选中线；长短差异只向上延伸。在原有 81 px 手势区中统一底边为 44 px，中央线顶点 20、长线顶点 24、短线顶点 32。保留数字行位置，标尺在卡片内侧留白 20 px；裁切分段接缝，避免透明刻度重叠加深。普通数字继续使用清晰的暖棕 #806734，中央聚焦颜色使用新标尺色。
- 产品方随后反馈 1.18 倍效果几乎不可见；当前数字改为每 5 cm 一项，距中央 7.5 cm 内按连续距离平滑放大，中心最大 1.6 倍（11 号字约为 17.6 号），远离时恢复 1 倍。颜色同步由暖棕过渡为橙色，聚焦数字最多上移 5 px，使放大后的下缘保留在原有 81 px 可视高度内。数字布局宽度 30 px，最大缩放宽度 48 px，小于相邻 50 px 的中心间隔。
- 使用未取整的滑动位置和 smoothstep 映射，避免逐格跳变；标签横向中心、刻度间距和真实身高值不因缩放改变。每隔 5 cm 提供一次完整聚焦过程，停在两项中间时邻近数字仍约有 1.44 倍大小，不再出现原来只有约 1.09 倍的微弱反馈。
- 缩放与上移直接由现有 UI 线程位移派生，没有新增延时、弹簧、循环或动画完成回调。停止时保留中央聚焦；Reduce Motion、后台或离页取消缩放、上移及连续颜色插值，保留静态选中提示。
- 这组效果来自本次明确的产品要求，不冒充 Figma motion context 或 Apple 官方动画参数。三语使用同一实现，无新依赖或数据库操作。

**目标体重滑尺 · 单位联动（2026-09-07）：**

- 产品方要求目标页沿用身高的滑尺手势，取消输入键盘。引导两页与设置目标共用 shared 的 useRuler 与 measurementRuler；身高仍每格 1 cm，目标每格 0.1 当前显示单位，kg / 斤 / lb 各自联动。
- 目标读数、横向位移、末尾吸附以整数十分位为依据；松手后才换算整数克更新内存草稿，改单位不回写显示舍入值，最后通知页才统一保存。范围沿用正值 / 安全整数技术边界，详见 [目标滑尺数据方案](onboarding-goal-ruler.md)。
- 目标每 1 个单位提供一个整数数字标签，间距 100 px；长线每 0.5、短线每 0.1，沿用 104:475 的 SVG 和底边 44 px。聚焦半径为 15 个最小刻度，最大 1.6 倍、上移 5 px，相对数字间距的动效强度与身高一致。没有独立循环、震感或新动画时序。
- 可视刻度和标签使用固定数量槽位，随真实宽度调整数量；UI 线程更新 SVG 位移与只读数字属性，不逐帧创建 React 组件或更新草稿。再触摸、单位变化、跳过、离页 / 后台和卸载取消旧动画与回调；Reduce Motion 保留跟手和静态数值，取消惯性、补间与放大。
- 保留大数字、当前单位及 adjustable 读屏增减，彻底禁止编辑、焦点、软键盘、光标、菜单和数字触摸入口。小屏 / 大字体允许卡片增高和页面滚动，整数标签保持 Inter。视觉、手感与双端帧率仍由产品方验收。

设置目标编辑页于 2026-09-08 按产品方最新的信息归组要求修正：将「当前 / 初始」移到进度条下方，删除重复起始信息，并恢复与引导相同的整数标签及中央聚焦。设置直接使用完整 DecimalRuler；读数、刻度、标签、惯性、吸附、中断和 Reduce Motion 由同一 useRuler / useDecimalRulerArtwork 驱动，没有设置专用动效分支。保存按钮接在清除后方，页面仍使用共通 slide。布局与核对记录见 [设置目标](settings-goal.md)。

设置身高编辑页复用整体提升至 shared 的 HeightRuler / HeightRulerLabel，保留引导每格 1 cm、每 5 cm 标签及全部聚焦参数；同一 useRuler 管理跟手、惯性、停止与中断。未填写时 160 cm 仅为预览，清除取消旧手势代次，保存先同步停止再事务提交；离页 / 后台 / Reduce Motion 遵守现有规则。主按钮复用共通按压反馈，加载 / 保存失败复用 InlineErrorNotice，转场复用嵌套 Stack slide，不新增动画依赖或时序。布局和数据合同见 [设置身高](settings-height.md)。

2026-09-08 产品方反馈身高 / 目标保存时数字先缩小再返回：useRuler 的 active 曾同时控制手势和标签聚焦，保存禁用手势时误将选中外观清除。现将聚焦仅绑定 Reduce Motion；保存 / 失败待重试 / 返回 / 后台先停止位移并保留静态聚焦，不重置字号、上移和颜色，也不继续惯性。该项覆盖此前后台或离页恢复普通比例的规则，没有新增补间、状态库或保存延迟。

设置体重单位页共用 RadioOption 的即时按压反馈、设置 Native Stack slide 与 InlineErrorNotice 的 M08 提示；Reduce Motion 沿用既有即时降级。选中、预览与单位标识在 SQLite 确认后直接更新，没有数字缩放、插值、循环或保存延时。单位页不增加确认按钮，停留当前页供查看换算结果；详见 [设置单位](settings-unit.md)。

设置语言页共用相同单选反馈、slide 与错误提示。语言在事务提交、回读并发布快照后直接切换，保留本页导航，不增加转场、缩放或保存延时；通知文案另行协调，失败不撤销已生效的界面语言。首次引导语言仍直接预览草稿，两处复用 LanguageOptions；详见 [设置语言](settings-language.md)。

数据与隐私页使用根 Native Stack 的整页 slide，返回恢复设置与底栏；Reduce Motion 沿用统一立即切换。说明卡和品牌图形保持静态，政策链接使用即时按压颜色反馈，打开失败复用 M08。[备份口令页](backup-password.md) 的格式与不一致错误沿用 M08 的显示 / 解除时序，保留输入直至修正；系统键盘避让跟随真实键盘边界和焦点位置，不使用固定延时或额外页面入场动效。备份生成按本节最新授权执行三步真实任务，预览为纯 UI，点击保存才生成 PNG 并写相册；恢复另行实施。详见 [数据与隐私](settings-privacy.md)。

**晨晚提醒开关 · 产品方追加（2026-09-07）：**

- 必须保持 Figma 外观，同时优先采用平台原生切换体验；无法同时匹配几何时，按用户授权统一使用 iOS 风格。当前实现为此 fallback，不声称是两端原生 Switch 或 Apple 私有精确参数。
- 参考 toggleRow/on（102:187）、toggleRow/off（102:192）：轨道 44×24，白色圆钮 20×20、内距 2、行程 20；开色 #BE572C，关色 #E4E6DF。圆角由原生 View 表达，与源 SVG 几何对应。
- 引导与设置共用的 useToggleMotion 在 UI 线程以 220 ms、cubic-bezier(0.25, 0.1, 0.25, 1) 同步位置和颜色；轻按圆钮横向延展 4 px、100 ms，松开恢复。反向操作接续当前位置，Reduce Motion / 后台 / 离页立即固定最终状态。静态样式独立文件，参数在 shared/constants/toggleSwitch.ts，不加震感。
- ReminderToggle 整行是至少 60 px 高的可访问 switch，受控 checked 状态；两张卡共享同一实现。时间编辑按下节进入共用晨晚时间页，开关不随时间选择改变。
- 新系统权限页使用真实操作系统弹窗；等待结果与 SQLite 提交时禁止重复操作，失败保留草稿。完成反馈仅由 COMMIT 及数据库读取成功驱动，不增加模拟进度或装饰成功动画。

**晨晚时间滚轮 · 产品方追加（2026-09-07）：**

- 晨间 104:645、晚间 104:688 共用双列时间滚轮与独立编辑页，三语对应及数据时点见 [时间页合同](onboarding-reminder-time.md)。原卡片内键盘输入已移除；页面继续 Native Stack slide，不叠加旧 M02 短位移或卡片入场动画。
- 小时 00–23、分钟 00–59 独立循环，分钟每格 1；五行可见、行距 38，中心条高 46、圆角 14，晨间杏色、晚间淡蓝。数字从相邻 21 号连续放大至中央 28 号，真实 Inter Regular / Medium、颜色和透明度随距离变化，外侧行半透明；中心条与冒号固定。
- 采用现有 Reanimated / Gesture Handler。每列七个可视槽位在 UI 线程更新数字与位置，上方时间同步，React 只在交互边界更新读屏值。滚轮手势优先于外层页面滚动，其他区域保持正常纵向滚动；不使用同方向嵌套虚拟列表。
- 参数在 timeWheel.ts：纵向阈值 4 px、横向失败 10 px、松手速度上限 1800 px/s、deceleration 0.995；通过 velocityFactor 将像素速度换算为行位置，保留原生减速阈值，末尾 160 ms / cubic-bezier(0.2, 0, 0, 1) 吸附。这些是本次明确交互要求的工程参数；两页 motion context 均为空，不冒充 Figma 或 Apple 官方时间线。
- 再触摸取消惯性并接续小数位置，循环重定位不改变可见数字顺序；后台、离页、卸载停住并对齐，旧回调按交互版本失效。保存或禁用手势也保留中央选中数字的静态字号、字重与颜色，不在返回前缩小。Reduce Motion 保留跟手与静态选中，取消惯性、吸附补间与动态放大；无震感。
- 保存在同一 UI 操作中停止并读取两列。引导合并当前时段到内存草稿，最后通知页统一落库；设置页按 [独立时间保存合同](settings-reminder-time.md) 更新所选分钟，再协调本地通知。直接返回放弃未保存调整，两个消费者共用 shared 的时间控件和 Hook。系统字号不改变行距 / 数字区域，小屏与长文案可滚动。静态样式、组件、连续动画 Hook 各自分文件。

横向数值滑尺已被产品方指定为全项目共通 UI，相同显示必须沿用当前配色、几何、标签和手势；详见 [共通 UI 强制规则](shared-ui-patterns.md)。时间滚轮具有独立的循环语义，不给横向滑尺加入页面特判。

### 其余共通要求

- 动画优先表达操作反馈；不循环装饰、不滚动体重数字、不模拟真实进度。
- 逐项匹配触发、目标元素、起止状态、位移 / 缩放 / 不透明度、延迟、时长、缓动、同步分组、重播条件及 Reduce Motion 行为。
- Figma 的 `px` 按共通规约映射到 React Native 相同数值的逻辑像素；`ms` 为毫秒。未被最新变更替代的旧 M01 时间仍是同一时间线上的时刻，不能把 400 / 1000 / 1600 当成三段各自的持续时间。
- `淡入` 到该节点设计规定的终态透明度，不能统一假定终态为 1。交叉淡入表示旧 / 新完整状态的透明度过渡，不能先展示半套新数据。
- 以下曲线必须精确使用四个控制值；不能用 `Easing.out(Easing.cubic)`、原生默认 timing 或 spring 当作等价实现：

| 用途 | Figma 缓动 |
| --- | --- |
| M01 弧线各段 | `cubic-bezier(0.4, 0, 0.2, 1)` |
| 本文指定的进入 / 响应 | `cubic-bezier(0.2, 0, 0, 1)` |
| M02、M09 指定的退出 | `cubic-bezier(0.4, 0, 1, 1)` |
| 明确指定的匀速变化 | `linear` |

下面第 3 节保留 Figma 中文注释正文；与本节最新变更冲突的部分仅作为历史来源保留，实施及验收必须使用新要求。缓动表不适用于欢迎静态插画和原生页面 slide。

## 3. M01–M10 完整要求

### M01 晨昏显现 · 弧线轻波动

> 欢迎插画与今天四态均以第 2 节静态要求为准，已取消 M01。以下仅保留旧 Figma 原文，不得据此恢复动画。

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2691) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5714) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10878)。

触发：欢迎页首次出现，或本次启动首次进入「今天」。

显现：底色与文字首帧完整显示；太阳与光圈在 0–240 ms 淡入，月亮在 100–340 ms 淡入。

弧线：只改变局部曲率。0 ms 为原位，400 ms 起伏最大 3 px，1000 ms 反向起伏最大 1.5 px，1600 ms 回到原位并停止。各段平滑衔接，无弹跳、不循环。

固定：分界整体高度、左右端点和中点不变；晨晚区域等高、平均面积不变。数字、文字、图标和点击区域保持固定。欢迎页和今日四种状态使用同一节奏。

缓动：各段 cubic-bezier(0.4, 0, 0.2, 1)。返回页面或保存记录后不重播。

减少动态效果：直接显示完整静态画面，取消波动、装饰淡入和延迟。

#### M01 关键帧与分层补充

| 全局时刻 | 弧线状态 | 欢迎页参考 | 今天参考 |
| --- | --- | --- | --- |
| 0 ms | 原位 | [108:13646](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13646) | [108:13681](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13681) |
| 400 ms | 局部起伏最大 3 px | [108:13723](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13723) | [108:13758](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13758) |
| 1000 ms | 相对原位反向起伏最大 1.5 px | [108:13800](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13800) | [108:13835](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13835) |
| 1600 ms | 回到原位并停止 | [108:13877](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13877) | [108:13912](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13912) |

- 三段弧线时长分别为 400、600、600 ms，来自上述时间点相减；总时长 1600 ms。
- 欢迎页关键帧示意尺寸为 345 × 322；今天为 345 × 288。它们是弧线区域的参照尺寸，不能误当作整屏尺寸。
- 读取关键帧可见：`brand/horizon/base` 与 `brand/horizon/night` 保持完整显示；太阳 / 光圈和月亮由透明状态淡入。欢迎页装饰组终态 opacity 为 1，今天装饰组为 0.18（18%）；组内颜色 / 透明度仍按源节点保留，不能把所有子图层重置成不透明。
- 2026-09-06 产品方追加批准：所有新 UI 的晨晚区域只保留杏色与夜色填充之间的波浪分界，删除晚间区域内部额外的细波浪线 Vector。中文、日文、英文的欢迎页、今天四态、单日详情、提案展示及 M01 静态关键帧已同步；后续导出资源和实现代码不得重新加入该细线。三语主组件 `108:3079`、`108:3492`、`108:8656` 与全部 24 个静态关键帧已更新，48 处晨晚背景的原填充分界路径经回读核对保持不变。
- M01 的局部曲率变化仅作用于 `brand/horizon/night` 夜色填充的上边界；本次删线不改变主分界路径、锚点、时长、缓动或装饰淡入要求。实现前读取更新后相应矢量路径与约束；不能用整块夜色区域上下平移、拉伸容器或自画近似正弦波替代。
- 今天四种状态指无记录、仅晨重、仅晚重、晨晚都完成；同一会话内状态切换、保存返回及再次进入都不得重新触发 M01。Tab 预挂载不等于用户首次看见今天，播放资格必须与实际可见时刻一致。
- Reduce Motion 下使用完整终态（弧线原位且装饰已显现），不能停在 0 ms 的装饰透明状态。

### M02 引导推进 · 保留方向感

> 当前页面切换以第 2 节最新 Native Stack slide 要求为准；以下 220 ms、24 / 12 px、80 ms 为已替代的历史参数。步骤条等内部反馈要求继续适用。

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2694) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5717) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10881)。

触发：点击下一步、跳过、返回；或从引导进入晨间／晚间提醒设置。

变化：前进时新内容区从右侧 24 px 移至原位并淡入，旧内容左移 12 px 后淡出；返回时方向相反。状态栏与底部安全区固定，步骤条只更新当前一段。晨晚提醒页的底色与时段图标同步交叉淡入。

时长：页面 220 ms；步骤条 160 ms；晨晚底色与图标 120 ms。
缓动：进入 cubic-bezier(0.2, 0, 0, 1)；退出 cubic-bezier(0.4, 0, 1, 1)。

减少动态效果：取消位移，内容整体交叉淡入 80 ms；步骤编号、条形与晨晚图标立即切换。

### M03 今日 · 记录落位反馈（已取消）

> 最新要求为真实数据回读后静态更新；以下 120 ms 淡入仅作 Figma 历史来源。

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2697) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5720) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10884)。

触发：体重成功写入本机后，从录入页返回今日。

变化：新读数、完成徽标和新增图点同步淡入；晨晚分区、弧线和已有记录保持原位。空值直接替换为真实读数，不滚动数字，不缩放整块区域。

时长：读数、徽标和新增图点 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：立即更新真实读数、徽标与图点。

### M04 录入 · 每次按键都清楚

> 按键和错误反馈继续适用；下方原文的光标要求已被“纯文本、自定义键盘、无光标”覆盖。

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2700) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5723) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10887)。

触发：按下或松开数字键、删除键，或输入值变为无效。

变化：按键背景进入按下态，松手恢复；读数同步直接替换，不滚动、不弹跳、不补间。光标跟随实际文本末端。超出范围时错误说明淡入，并同步切换保存按钮的禁用态；不摇晃数字或整页。

时长：按下 60 ms；松开 100 ms；错误说明 120 ms。
缓动：按下 linear；松开与提示 cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：按键背景、文字与禁用状态立即切换，保留静态错误说明和系统文本光标。

### M05 趋势 · 周月切换保持数据可信

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2703) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5726) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10890)。

触发：点击本周／本月分段选项。

变化：选中胶囊平移到目标选项。图表、坐标刻度、选中日期读数及下方统计作为同一组交叉淡入新状态，切换过程中不插值体重曲线，不把周尺度的点变形为月尺度的点；结束后突出已有的选中日期。

时长：选中胶囊 180 ms；图表与统计交叉淡入 160 ms。
缓动：胶囊 cubic-bezier(0.2, 0, 0, 1)；图表 linear。

减少动态效果：选中胶囊直接换位；曲线、刻度、日期和统计同时替换，可使用整体 80 ms 淡入。

### M06 独立日历 · 月份与选中日期

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2706) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5729) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10893)。

触发：点击上一月／下一月、切换晨重／晚重，或点击有记录的日期。

变化：换月时月份标题与数字网格同步更新，网格按方向平移 20 px 并交叉淡入。晨晚切换时，分段指示胶囊移动，整张网格的体重、差值与四项统计同步交叉淡入；不逐格计数，不插值体重。选日底色淡入后进入当天详情，日期格位置保持不动。

时长：换月 180 ms；晨晚切换 160 ms；选日底色 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：取消网格与胶囊位移；月份、体重、差值和统计同时直接更新，选中底色可淡入80 ms。

### 历史列表 / 日历中的 M06

历史的列表 / 日历切换由 useHistoryTransition 将完整内容交叉淡入 160 ms；换月时月份、记录、选日卡片和四项月概览一起按方向位移 20 px / 180 ms；选中底色复用 useSelectionOpacity 的 120 ms。正文采用实际内容高度和滚动，完整呈现原 108:3025 月概览，不沿用设计预览 Frame 的裁切。Reduce Motion、离页、后台取消补间并保持完整终态；详情与晨晚编辑遵守页面 slide。

### M07 底部 Tab · 指示当前所在位置

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2709) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5732) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10896)。

触发：点击不同的底部 Tab；重复点击当前 Tab 不播放。

变化：杏色选中背景沿底栏平移到目标位置，图标与标签同步切换颜色；底栏本身不位移，页面内容整体交叉淡入。各 Tab 不做夸张的横向推页，也不让图标弹跳或旋转。

时长：指示背景 180 ms；图标与标签颜色 120 ms；页面内容 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：选中背景、图标与标签立即换位换色，页面直接替换或整体淡入 80 ms。

### M08 保存结果 · 成功简洁，错误停留

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2712) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5735) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10899)。

触发：收到本机保存、口令验证或备份恢复的真实成功／失败结果。

变化：成功后按既有流程进入结果页，结果卡整体淡入；体重保存成功的今日反馈由 M03 负责，不叠加庆祝动画。失败时在当前位置淡入错误提示并保留输入；提示持续到问题解决，重试期间不闪烁、不自动消失。

时长：成功结果卡 180 ms；错误提示 120 ms；提示解除 100 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：成功与错误状态立即显示。保留完整结果说明、错误文本和重试入口，不依赖动画传达结果。

### M09 删除确认 · 建立明确的操作边界

> 产品方最新要求历史保留空日期行用于补录，覆盖下述删除成功后的“移除行 / 邻行收拢”：成功后日期行保持原位，只将已删除读数更新为“—”，移除 useHistoryRowMotion。确认弹窗、遮罩、关闭时序及真实 COMMIT 门槛继续适用。

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2715) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5738) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10902)。

触发：点击删除当天记录、取消，或确认删除并收到成功结果。

变化：背景遮罩淡至现有 38% 不透明度，居中的确认框由 0.98→1 并淡入，正文与危险按钮保持同组。取消时整体淡出；确认前不改变背后记录。实际删除成功后再回列表，移除对应行，邻近行平稳收拢。

时长：遮罩 160 ms；确认框进入 180 ms；退出 140 ms；删除后列表收拢 180 ms。
缓动：进入与列表 cubic-bezier(0.2, 0, 0, 1)；退出 cubic-bezier(0.4, 0, 1, 1)。

减少动态效果：确认框与遮罩直接出现或淡入 80 ms；关闭后立即恢复原页，删除成功后列表直接更新。

### M10 备份与恢复 · 按真实阶段推进

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2718) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5741) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10905)。

触发：开始读取、加密、还原或保存；收到某一步真正完成的事件。

变化：当前步骤使用静态高亮，真实完成后该行状态交叉淡入“已完成”，下一步骤同步高亮；未知进度仅显示当前工作内容，不做假进度条或计数。全部完成后整体淡入预览／成功页，步骤说明不逐字出现，处理中不循环播放装饰。

时长：单次阶段变化 140 ms；完成页进入 180 ms；阶段停留由真实任务耗时决定。
缓动：状态切换 linear；结果页 cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：直接切换步骤文字和静态高亮；完成后直接显示真实结果，保留当前阶段说明。

## 4. 新画面的关联与动画组合

以下为已核对的中文版画面注释入口；中日英同一功能采用同一 M 编号，正式迁移时仍须读取对应语言的完整新画面和关键状态。

| 动效 | 对应新画面 / 状态 |
| --- | --- |
| 静态插画 | [欢迎页（已取消 M01）](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-216) |
| 静态呈现（M01 / M03 已取消） | 今天 [无记录](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-513)、[仅晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-622)、[仅晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-733)、[晨晚都完成](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-843) |
| M02 | 引导 [语言](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-252)、[单位](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-296)、[身高](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-338)、[目标](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-414)、[提醒](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-455)、[隐私](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-512)、[通知授权说明](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-561)；[晨间提醒时间](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-645)、[晚间提醒时间](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-688)（触发范围按 M02） |
| M04、M08 | [晨重录入](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-950)、[晚重录入](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1017)、[编辑晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1084)、[编辑晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1220)；[无效输入（M04）](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1153) |
| M05 | [本周趋势](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1290)、[本月趋势](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1403) |
| M06 | [独立日历·晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2116)、[独立日历·晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2280)、[历史·日历视图](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2906) |
| M07 | 四种今天状态、周 / 月趋势、[历史列表](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1501)、独立日历和[设置](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-312)；仅切换到不同 Tab 时触发 |
| M08 | [保存到相册成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1084)、[口令不一致](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1126)、[相册权限错误](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1157)、[恢复口令](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1238)、[恢复成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1309)、[无效恢复图片](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1361)、[恢复图片错误弹层](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1439)、[体重保存失败](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1925) |
| M09 | [单日详情](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1606)、[删除确认](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1873)、[删除后历史列表](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1501) |
| M10 | [创建备份](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1001)、[备份预览](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1041)、[恢复处理中](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1398)、[恢复成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1309)；[历史加载态](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1997) 也附有 M10，须遵守真实阶段和无假进度原则 |

动画组合必须遵守：

- 今天四态始终静态呈现；本机写入成功后直接替换真实读数、徽标和图点。未来不同 Tab 切换按其获批导航合同，不能恢复已取消的 M01 / M03。
- M03、M08、M09、M10 由真实完成 / 失败事件驱动。不能在按下保存或确认时提前成功，也不能用动画结束回调冒充数据库或备份任务完成。
- M05、M06 的新图表、刻度、日期、体重、差值、统计须来自同一个就绪状态。若还在读取数据，保留旧完整快照；不得用标题已更新而图表仍是上月的混合状态开始动画。
- M04 的禁用状态必须同步阻止保存；错误说明的 120 ms 是视觉时长，不能成为非法提交的空窗。
- M08 和 M10 在同一个成功画面上只组织一次相应的 180 ms 进入，不串联成两次淡入；体重保存后的今天按最新要求静态更新。
- M09 取消不改记录；实际删除成功才清空读数，按最新补录要求保留日期行。快速重复确认、失败及迟到回调不能误删、重复导航或伪造成功。
- 日详情采用与今天一致的静态晨晚视觉；欢迎及今天均已取消 M01，后续不得从旧原文恢复其播放。

## 5. Reduce Motion 与工程约束

- 必须跟随系统 Reduce Motion，保持全部交互、真实值、错误说明与重试入口可用；不能只用“全局 duration = 0”替代各 M 项的差异规则。
- M02 页面转场按第 2 节最新要求，在减少动态效果下立即切换；旧 80 ms 交叉淡入已替代。M05 / M06 / M07 / M09 中非页面级反馈“可”使用 80 ms 的部分允许即时切换或原文允许的 80 ms 效果，选择后需记录并在三语与双端保持一致，不能挪用到明确要求即时更新的 M01 / M03 / M04 / M08 / M10。
- 重建统一的系统 Reduce Motion 读取入口；旧 Hook 已随代码清理移除。系统设置在运行中变化时，取消不再允许的动画并保持正确可见终态；不得禁用按键、时间选择、日期选择或导航。
- 动效参数进入可追溯到 M 编号或明确交互要求的常量 / Hook 入口，页面只提供状态和触发事件。步骤条参数位于 shared/constants/motion.ts；身高与目标的共用滑尺参数位于 shared/constants/measurementRuler.ts，UI 线程手势与生命周期在 useRuler；目标可视槽位在 shared/hooks/useDecimalRulerArtwork，单位标签参数在 shared/constants/decimalRuler.ts。欢迎 M01 参数及 Hook 已删除；强制 slide 位于 shared/constants/navigation.ts。静态样式在独立 .styles.ts，页面转场由 Native Stack 统一负责。
- 连续动画优先使用既有 UI / native thread 能力，不逐帧更新 React state，不在动画帧中查询数据库或计算完整图表。
- 动画需清理 timer、监听与任务；离页、卸载、后台、取消、快速重复操作后不能留下透明内容、悬空遮罩、错位 Tab 或过期状态。未被 Figma 定义的中断细节不得改变已明确的终态、触发范围与不重播要求。
- 新页面须正确实现 iOS 返回手势、Android 系统返回、单一 Tab Bar、safe area，并按输入场景建立统一键盘处理。Figma 的短距离内容动画不能通过叠加整屏默认转场而变成两次移动。

## 6. 当前重建边界

- 当前 App 已接通欢迎与七步引导、最终 SQLite 保存、晨晚录入 / 编辑和今天四态；旧实现不作为要求。页面统一 Native Stack slide；滑尺与晨晚开关按本节追加合同实施。今天晨晚四态的原始背景、读数、徽标和图点均静态显示；M01 / M03 实现及参数已删除。共通键盘执行 M04，保存错误与重试执行 M08。代码及三语节点见三份引导记录、[今天未记录](today-unrecorded.md) 与 [晨晚录入](weight-recording.md)；原生视觉、手势及转场仍待产品方验收。
- 正式页面重建时先应用第 2 节最新要求，再按其余 M01–M10 与最新三语 Figma 组织动画；页面必须 slide，不自行恢复旧 fade、spring、默认 Modal 动画或额外反馈作为替代。
- 除第 2 节明确替代的部分外，M01–M10 的时长、缓动、同步分组、真实结果触发、重播限制与 Reduce Motion 要求保留；已实现的引导 / 今天 / 录入不代表其他页面或 M 项已实施。
- M01–M10 未覆盖的时间选择、法律文本弹层等交互，仍须核对各自的新节点，不能把旧行为视为已获批的新设计。

## 7. 动画依赖与批准流程

2026-09-06 读取 [mobile/package.json](../mobile/package.json) 时已有以下声明；这是仓库现状，不能当作“新 UI 已完成兼容性验证”：

| 现有依赖 | 声明版本 | 后续可评估的用途 |
| --- | --- | --- |
| `react-native` | `0.86.3` | 已有 Animated、系统可访问性与原生 UI 能力 |
| `react-native-reanimated` | `4.5.1` | 动效与属性更新的现有候选能力 |
| `react-native-worklets` | `0.10.1` | 现有 Worklets 运行能力 |
| `react-native-gesture-handler` | `~2.32.0` | 现有手势能力 |
| `react-native-svg` | `15.15.4` | 现有图表、弧线与矢量渲染 |

**本次文档整理不需要安装动画库，未批准也未进行任何依赖安装或升级。** 实施时先检查上述现有能力及 Expo SDK 57 配置；不能仅凭 Figma 注释断言某个新库必需，也不能为避免询问而降低还原要求。

若确认必须新增、升级或替换动画相关依赖：

1. 先向产品方提供具体库名、精确版本、对应 M 编号、当前能力无法满足的证据及不新增依赖的替代方案。
2. 说明 Expo / React Native 与 iOS / Android 兼容性、原生代码 / config plugin / prebuild / 重建需求、包体积与性能影响、维护风险及回滚方案；尚未验证的项目明确标注。
3. **明确询问并等待产品方 approve。得到批准前不得安装、试装、修改 manifest / lockfile / 原生配置，或继续依赖该库的实施。** 可以继续不依赖该批准的文档与已明确工作。
4. 批准后才在 `mobile/package.json` 声明运行时依赖，并同步 lockfile、配置、验证结果及批准记录。批准某个具体方案不等于允许顺带增加其他依赖。

## 8. 必须通过的验收

### 动画逐项验收表

正式迁移交付时，每项记录实现文件、Figma 节点、平台、语言、普通 / Reduce Motion 分支、证据与结果。尚未验收必须保持“待验收”，不能默认勾选通过。

| 编号 | 必须检查的行为 | 当前实现验收状态 |
| --- | --- | --- |
| 欢迎静态插画 | 首帧显示完整原始 SVG、弧形分界及装饰；无波动、淡入、延迟或额外细线；返回及前后台切换保持完整；三语及普通 / Reduce Motion 共用静态实现 | 已按最新授权移除欢迎 M01，原生视觉待产品方验收 |
| 今天静态区域（取代 M01） | 四态首帧显示原始分界、太阳与月亮；没有波动、淡入、延迟和播放状态；普通 / Reduce Motion 一致 | 已移除动画并重新导出静态路径；原生视觉待产品方验收 |
| M02 | 前进 / 返回 / replace 必须完整页面 slide，方向正确；原生手势取消及系统返回；步骤条 160 ms；Reduce Motion 立即切换；安全区固定、不重叠文字 | 欢迎与全部七步、今天入口已接入 Native Stack，原生待产品方验收 |
| 身高滑尺 | 首次预览 160 cm、已有草稿优先恢复；只滑动选择，点击数字不进入编辑或弹键盘；读数与刻度同步、减速和整数吸附；104:475 暖橘细刻度，中央线无三角，全部竖线底端对齐且接缝不加深；保留每 5 cm 整数标签，接近中央最多 1.6 倍、离开平滑恢复；纵向滚动、反向与边界、跳过、后台及返回中断；Reduce Motion 无惯性或缩放；读屏增减 | 原跟手体验已获产品方肯定；最新标尺外观、聚焦效果与双端帧率待产品方验收 |
| 晨晚开关 | Figma 44×24 / 20×20；统一 iOS 风格横移、颜色与按压延展；反向、快速操作、后台与 Reduce Motion；checked 与真实草稿一致 | 已实现，双端外观与交互待产品方验收 |
| 晨晚时间滚轮 | 小时 / 分钟双列循环、中央连续放大、远离缩小、惯性吸附、实时预览、快扫反向 / 再触摸、保存时停止两列、返回放弃、后台与 Reduce Motion、读屏增减、小屏页面滚动、无键盘 | 已实现，双端视觉、手感与帧率待产品方验收 |
| 目标体重滑尺 | 0.1 kg / 0.1 斤 / 0.1 lb 随单位联动；读数、整数标签、细刻度与吸附同步；改单位保留原克值、不弹键盘；沿用暖橘、无三角、底端对齐与中央放大；快扫 / 反向、正数边界、读屏增减、跳过与后台 / 返回；Reduce Motion | 已接入共用滑尺，双端视觉、手感与真实帧率待产品方验收 |
| 记录静态更新（取代 M03） | 真实 COMMIT 与回读后同时更新读数 / 徽标 / 图点，无淡入；失败不显示成功 | 已删除 M03；实际保存与显示待产品方验收 |
| M04 | 数字 / 删除按下与松开 60 / 100 ms；错误 120 ms、保存同步禁用；只读数字无光标、无系统键盘；快速输入及静态降级 | 晨晚复用 NumericKeypad + AppText，已删除 TextInput；原生验收待产品方确认 |
| M05 | 周→月、月→周；胶囊 180 ms、整组 160 ms；空 / 稀疏数据、选中日期；无曲线或数值插值；规定降级 | 待实施验收 |
| M06 | 上 / 下月、晨 / 晚、选日；20 px 与 180 / 160 / 120 ms；28–31 日、跨年、缺记录；标题 / 网格 / 四统计同步；规定降级 | 统计与历史已接入完整月份快照、格式 / 时段切换、选中底色及即时 Reduce Motion；历史详情使用页面 slide；原生视觉与交互待产品方验收 |
| M07 | 各不同 Tab 与重复点当前 Tab；指示器 180 ms、文字图标 120 ms；页面切换遵守全局 slide；底栏固定、无弹跳 / 旋转；快速切换和规定降级 | 待实施验收 |
| M08 | 本机保存 / 口令 / 恢复的成功、失败、重试和解除；180 / 120 / 100 ms；输入与错误持续保留；即时降级 | 体重保存错误 / 重试已编码，成功返回今天静态更新；原生待验收，口令 / 恢复等未实施 |
| M09 | 打开、取消、确认、失败及成功后列表；38%、0.98→1、160 / 180 / 140 ms；未成功不清空读数，成功保留日期行；规定降级 | 已接入 useDeleteDialogMotion，取消不写库，真实事务成功后返回刷新；按最新补录要求取消行移除与收拢；Reduce Motion / 后台立即到终态；原生视觉、交互与帧率待产品方验收 |
| M10 | 真实任务每步至少展示 2 秒前台时间，140 ms 状态切换；后台暂停推进，Reduce Motion 即时更新 | 本地加密和点击保存生成 PNG 已接入，原生待产品方验收；恢复待实施 |

### 验证方法与完成条件

- 精确参数由 Codex 做静态代码检查；本轮按产品方要求仅补 iOS、Android bundle，不执行运行型测试或画面检查。首次可见 / 不重播、保存成功门槛、错误持续、分组快照、重复提交、取消和过期结果仍是产品方运行验收项，不能仅用样式对象快照证明正确。
- 视觉使用相同页面状态、数据、语言和尺寸，对照 Figma 与 App。欢迎插画核对首帧完整静态呈现及原始弧形分界；今天四态核对同一原始静态背景，不再验收波动或淡入。
- iOS、Android 均检查中文、日文、英文，以及系统 Reduce Motion 开 / 关；覆盖长文案、小屏 / 大字体、系统返回与快速交互。性能结论来自 release 或接近 release 的构建，不能用 Web 或开发模式替代。
- 产品方 2026-09-06 明确：**Codex 只负责静态及 iOS、Android bundle 检查，不做原生编译、模拟器、实机或浏览器画面检查。** 视觉、手势与实际播放由产品方验收。Codex 提供静态与 bundle 结果及必要复现说明；未收到验收结果时明确保留原生待验收状态。
- 对应 M 编号任一强制项缺失、曲线 / 时长不符、分组不同步或 Reduce Motion 不符，均不得将该新 UI 标记为完成。任何需偏离 Figma 的方案，先说明差异、原因、影响和替代方案，得到产品方明确批准后记录。
