# 项目共通 UI

2026-09-07 产品方明确要求：当前身高与目标体重的手势滑尺是全项目共通 UI。**后续存在相同数值选择呈现时，必须复用现在的风格与交互，不能在其他画面另做一套近似滑尺。** 本文与字体、动画和组件 / 样式分文件规范同时生效。

## 横向数值滑尺 · 必须沿用

- 外观基准为 Figma 104:475 与产品方批准的整数数字组合：普通刻度 #C3542C / 35%，中央线同色不透明；普通数字 #806734，聚焦数字暖橘。不得恢复灰色刻度、三角指针或不同的线条基线。
- 中央指示线固定、宽 2 / 高 24；普通线宽 1，长线高 20、短线高 12。所有竖线底端统一对齐，差异向上延伸。当前手势区高 81、共同底边 44、每最小刻度宽 10；卡片内侧留白 20，透明刻度拼接不得叠色。
- 保留整数数字标签和 Inter 字体；标签靠近中央连续放大、离开恢复，最大 1.6 倍、上移最多 5。缩放只改变标签呈现，不改变刻度间距和选中值。
- 保留现有跟手、惯性、最近刻度吸附、快速反向与中断规则。Reduce Motion 保留直接拖动与合法值，取消惯性、补间和放大；不增加震感、装饰循环或键盘入口。
- 业务层明确最小步进、范围、单位及提交时点。身高为 1 cm / 每 5 cm 一个数字；目标为 0.1 kg / 0.1 斤 / 0.1 lb / 每 1 单位一个数字。不能把单位变化当作重新填写，也不能把预览值自动保存。

现有入口（均位于 mobile/features/onboarding/）：constants/measurementRuler.ts、hooks/useRuler.ts、ui/HeightRuler.tsx、ui/GoalRuler.tsx。实际使用者为 HeightPicker、GoalPicker；各自的业务换算留在对应 Controller / Model。资源共用 mobile/assets/onboarding/ruler-ticks.svg 和 ruler-indicator.svg，参数、完整数据合同见 [身高](onboarding-measurements.md)、[目标](onboarding-goal-ruler.md) 与 [动画规范](ui-animation-requirements.md)。

目前消费者都在 onboarding，现有实现保留在 feature 内；这不缩小本规范的全项目强制范围。新增跨 feature 消费者时，在同一变更中把语义中立的滑尺 primitive、参数和手势能力提升到 shared，迁移全部消费者并删除旧入口；不得跨 feature 深路径导入私有组件、复制另一套参数，或把单位换算 / 数据库 / 路由塞进通用 UI。

## 时间滚轮

晨间和晚间的时间选择使用同一个双列滚轮，遵守 [提醒时间页合同](onboarding-reminder-time.md)。它是循环的小时 / 分钟选择，与有范围、不同单位的横向滑尺语义不同；复用已有字体、颜色、手势库和位置驱动原则，保持独立的时间交互 Hook，不给横向滑尺增加页面特判。

所有组件与静态样式继续分文件。新增相同呈现前先查本文和现有消费者，代码审查必须核对复用入口、几何、配色、手势与可访问性；视觉或交互风格的变更需有明确产品要求并同步本文。

## 数值对齐

产品方最新要求仅保留以下对齐修正和现有三语翻译，已撤回上一轮小屏 / 标题 / 页脚布局调整：

- HeightPicker / GoalPicker 共用 feature 内 MeasurementReadout 与 useMeasurementReadoutStyle；单位按文字基线对齐，数值两侧等宽留位保证数字自身居中。目标标签与身高采用同一左内距 20、上内距 18 和 24 高标题行。
- ReminderTimeDisplay 的大时间靠左、垂直居中；TimeWheelItem 的小时 / 分钟按列水平、垂直居中，均删除导致偏下的固定段落行高。时间轮恢复原 38 行距、五行、中央 28 / 相邻 21 字号；布局容器与页脚恢复原实现。
- 复用仅服务相同的只读数值合同；组件 / 样式仍分文件，不新增架构或依赖。Gesture → 原有 Ruler / TimeWheel Hook → 原 Controller → 内存草稿的动作路径和最后通知页的提交边界保持。

回滚检查：所有引导页面文件与额外布局调整前的快照逐字一致，三语翻译与回滚前逐字一致。npm run check（151 个文件）、npm run typecheck、iOS / Android expo export 均通过；两端各 130 个 App source map 源文件与最终代码一致，不再包含 useOnboardingLayout。按项目约定未执行原生运行或视觉验收。
