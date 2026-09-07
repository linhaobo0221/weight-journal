# 今天 · 晨晚均未记录

2026-09-07 产品方批准：最后通知权限页完成系统选择并保存后，进入 today-both-unrecorded；本次只完成该首页与引导跳转，体重录入、趋势、日历、历史、设置页面后续逐页接入。

同日后续范围已扩展：晨晚录入、编辑与今天四种状态现已接入，详情见 [晨晚录入与今天四态](weight-recording.md)。下文保留首次首页交付的设计与检查记录，其中“无记录表 / 记录禁用 / M03 待实施 / schema 1”均属于当时范围；当前为 schema 2 和真实记录读取；产品方随后明确取消晨晚显示区域全部动画，M01 / M03 均取消。其余四个底部入口仍未接入。

## 设计与代码落点

唯一 Figma 文件 YCvqTu5HwjEMYf5p2YEwTO。中文 105:513、日文 108:3821、英文 108:8985，均为 source 2:12；通知权限页为 103:561 / 108:3779 / 108:8943，source 2:1260。

| 已读取节点 | 实现位置（仓库根目录起） |
| --- | --- |
| 105:513 页面、105:515 标题与完成计数 | mobile/features/today/pages/TodayPage.tsx 与 TodayPage.styles.ts |
| 105:521 晨晚卡片、105:522 / 108:2017 时段 | mobile/features/records/ui/WeightPairCard.tsx 与 WeightPairCard.styles.ts（历史接入时提升共用） |
| 108:3124 晨昏背景 | mobile/shared/ui/HorizonArtwork.tsx、HorizonArtwork.styles.ts；mobile/assets/shared/horizon-night.svg（静态原始资源） |
| 105:546 两项差值、105:549 节律、105:565 目标 | mobile/features/today/ui/TodaySummary.tsx 与 TodaySummary.styles.ts |
| 105:573 底部五个入口 | mobile/features/today/ui/TodayNavigation.tsx 与 TodayNavigation.styles.ts |
| 105:517 / 518、徽标及三语对应页的全部正文 | mobile/shared/i18n/translations/{zh-CN,ja,en}.json |
| 引导完成守卫 | mobile/features/onboarding/pages/OnboardingLayout.tsx、constants/routes.ts；mobile/app/today.tsx 为薄路由 |

布局按中文 393×852、横向内距 24、晨晚卡片 345×288 / 圆角 28、节律卡片 128 高 / 圆角 24、底栏 64 高实现。正文可滚动、底部入口固定，真实安全区继续由现有根导航提供。不绘制状态栏、设备外框和 Home Indicator。中日英共用同一布局和 AppText 混排字体；日期与值由呈现 Hook 派生。

复用现有 AppText、designTokens、formatWeight、resolveLanguage、useAppSettings、useMotionPreferences、公开 Native Stack；太阳与月亮小图标继续使用已有同源 SVG。今日卡片和欢迎插画的文字结构、交互语义与动画不同，保持 feature-local。未发现已实现的首页、节律或底栏组件。本次不建立 Repository、事件总线或其他数据容器。

## 数据、提交与失败边界（实施前记录）

- 继续使用 daily-weight-v1.sqlite / schema 1 / app_settings 单例表，字段、约束、事务及幂等合同完整沿用 [引导完成方案](onboarding-completion.md#实施前数据库设计)。本次不新增表、字段、索引、迁移、SQL 查询或写入，也不清理任何已保存数据。
- 首页只消费 settings/index.ts 公开的 SQLite 读回快照：language、weightUnit、goalWeightGrams。没有目标时显示“未设置”；单位换算仅呈现，不回写舍入值。日期按设备当地日历日期显示，前台/日期变化时更新；这不是体重记录归属日期的业务规则。
- 目前数据库没有体重记录表；首次引导完成的晨、晚、昨晚读数以及两项差值均为缺省横线。未有起始及当前体重时，目标百分比和距离也显示横线，进度轨道为空。不得呈现 Figma 示例 62.3、39%、4.3 kg 为实际用户数据；不插入示例记录、不自行定义进度算法。
- 动作路径保持：NotificationPermissionPage → useCompletionController → completeOnboarding → 系统权限请求/查询 → persistInitialSettings 独占事务 → COMMIT → readSettings / reloadSettings → Stack.Protected 发布 today 入口并移除引导历史。允许、系统拒绝和暂不开启共享该入口；系统授权和晨晚偏好仍独立。
- 事务或读回失败时保留草稿与现有重试提示，停在通知页；不能提前导航。权限观察、通知安排失败后的重试仍由已有 Settings Provider 管理。普通重启从数据库恢复后直接到 today。
- 本次以 /today 替代临时 /setup-complete 保存结果页，移除不再使用的结果组件和样式；已有翻译内容保留。其他页面由产品方后续指定，晨晚“记录”和其余四个导航入口明确禁用，保留无障碍 disabled 状态，不创建假记录或无效路由。

## 当前静态呈现

2026-09-07 产品方明确：晨晚显示区域全部取消动画。今天四态共用同一个静态原始背景；太阳、月亮和原始夜色填充分界首帧完整显示，真实保存返回直接更新读数、完成徽标和图点。已删除两个播放 Hook、horizonMotion 参数、horizon-keyframes 以及 M03 参数。普通模式与 Reduce Motion 的该区域一致；页面 slide 和数字键的操作反馈保留。重新核对的节点及几何见 [晨晚录入](weight-recording.md#2026-09-07-按最新要求重新核对-figma)。

## M01 首次显现（已取消，历史记录）

使用 Figma 原始背景 SVG 和今天四个关键帧 108:13681 / 108:13758 / 108:13835 / 108:13912。get_motion_context 返回空节点列表，时序依据页面的 M01 注释及 [动画合同](ui-animation-requirements.md)，不冒称存在可运行 Figma 时间线。

夜色填充分界使用原始矢量路径；关键帧的相同三次贝塞尔分段按数值插值，0→400→1000→1600 ms，分段时长 400 / 600 / 600 ms、缓动 (0.4, 0, 0.2, 1)。左右端点、中点与平均面积固定，仅改变局部曲率，终点回原位。太阳/光圈 0–240 ms、月亮 100–340 ms 淡入，源 SVG 内组透明度 0.18 保留；无夜间附加细线。

播放资格由本次挂载的今日根页 Hook 保留，仅真实聚焦且前台首次可见时消费；当前仅一个已完成根页，无 Tab 预挂载或切换。离页、后台、减少动态效果或卸载取消补间并恢复完整静态终态，返回不重播。连续属性由 Reanimated 在 UI 线程更新；未来引入可卸载的多 Tab 布局时需将同一播放资格提升到会话布局，不能给各状态分别增加播放标记。

M03 依赖未来真实体重写入，M07 依赖未来不同 Tab 切换；本次均没有对应触发事件。页面跳转继续使用统一 slide，不新增页面级淡入。

## 首次首页检查与交付（历史结果）

已执行 npm run check（162 个文件）与 npm run typecheck，均通过。iOS / Android expo export --source-maps 均通过，产物位于 /tmp/weight-journal-today-bundle；两端各 141 个 App source map 源文件与最终工作区逐字一致，包含 /today，临时完成页已不在 bundle 中。

静态复核通过：三语各 149 个叶子键及占位符一致；此前所有翻译值保留。七个本地 SVG 可解析，三个路径关键帧的数值与 Figma 导出完全一致；样式均独立文件，未引入 InteractionManager、数据库读写或新依赖。此前引导 UI / Hook、数据库 adapter、发布及依赖配置与本轮前快照逐字一致。完成守卫继续覆盖允许、拒绝、跳过和已完成重启；最终保存流程没有新增编排层。

按项目合同未执行运行型测试、原生编译、模拟器、实机或浏览器检查；M03 / M07、真实记录、进度算法及其他页面不属于本次确认范围。

待产品方验收：允许/拒绝/跳过后的导航、失败重试、重启、底栏安全区、中日英字体与大小、首次 M01 时序及前后台 / Reduce Motion 中断。bundle 通过不代表以上原生表现已经验收。
