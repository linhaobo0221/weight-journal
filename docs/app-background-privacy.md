# 后台遮罩与 Android 最近任务预览

2026-09-09 产品要求：App 进入非活动状态时保留当前页面，在页面上覆盖半透明的模糊玻璃层；回到 active 后移除遮罩，继续显示原页面。后台遮罩与真实记录加载是不同状态，加载提示继续复用 [共通加载组件](shared-ui-patterns.md#数据加载卡片)。

同日最新调整：启动、启动错误页、欢迎及全部引导页不显示模糊，包括 Splash 切入欢迎页、引导期间切换前后台及通知权限弹窗。只有 SQLite 已提交设置的快照不为空时才启用遮罩，与导航判断引导完成使用同一依据；不新增完成标记。Splash 最短展示 1.5 秒的独立合同见 [启动方案](startup-and-database-v1.md#splash-就绪门槛)。

## 接入方案

产品方于 2026-09-09 明确批准新增 `expo-blur ~57.0.2`，已通过 Expo 安装器按当前 SDK 57 的兼容清单接入。当前已安装的 React Native 在 iOS 默认未开放 View 的 blur filter，因此使用原生 BlurView 提供真实模糊。依赖依据见 [Expo BlurView](https://docs.expo.dev/versions/latest/sdk/blur-view/)。

- 全局复用 MotionPreferencesProvider 已有的 AppState 订阅；引导完成后，`inactive` / `background` 显示遮罩，`active` 移除，不另设页面级生命周期监听、遮罩等待时间或导航动作。
- 共通 AppPrivacyBoundary 与独立样式放在 shared/ui。页面内容始终挂载，BlurView 在内容之后叠加，按产品方调淡要求使用 light、强度 40、10% 纸色覆盖，让原页面更清楚；不放加载文案、圆点或按钮，不播放进出动画。
- 根 layout 保留 AppBootstrap 外的生命周期 Provider；窗口级 AppPrivacyBoundary 位于 OnboardingLayout，enabled 由 settings !== null 决定。五个 Tab、设置编辑、录入、历史详情及备份恢复等完成后的导航内容统一覆盖；启动错误页在边界外。边界结构始终保留，开关变化不卸载导航或草稿。
- iOS 复用已安装 react-native-screens 的 FullWindowOverlay，让遮罩位于当前 App 窗口顶部。Android 使用 BlurTargetView 包住实际内容并绑定 blurTarget，采用支持现有 Android 版本的 dimezisBlurView；不能只传 tint 而让 Android 退化为单纯半透明色块。
- 历史删除确认使用独立的原生 Modal 窗口，接入同一共通边界；Android 在该窗口内覆盖，iOS 由根窗口遮罩统一覆盖，避免弹窗漏出或重复模糊。
- 启用保护且 App 非活动时屏蔽下层触控和读屏内容；引导期间 enabled 为 false 时不遮挡、不屏蔽。底栏、安全区、滚动位置、已输入草稿及导航历史继续由原页面持有，生命周期变化不清空记录，不执行保存或恢复。

## Android 最近任务预览

2026-09-09 真机反馈：Android 最近任务卡片仍显示清晰体重。该卡片是系统保存的任务快照；仅在 AppState 的后台事件到达 JS 后绘制 BlurView，不能保证赶上系统截图。产品方授权选择体验更稳定的方案，并明确要求不影响 iOS。因此 Android 13 / API 33 起采用系统隐藏页面预览。产品方随后确认 Android 16 的保护已生效，但系统生成的黑色背景不符合 App 外观；现将系统任务背景显式设为现有纸色 #FCFAF7。此方案不保留模糊的页面轮廓，也不承诺系统在卡片中央绘制品牌图。依据见 [Android 任务快照](https://source.android.com/docs/core/perf/task-snapshots) 与 [setRecentsScreenshotEnabled](https://developer.android.com/reference/android/app/Activity#setRecentsScreenshotEnabled(boolean))。

- `mobile/modules/recents-privacy/` 是 App 自有、仅 Android 的本地 Expo 模块。复用当前 Expo 的默认 `./modules` 自动发现及 Activity 生命周期接口；不新增第三方依赖、JS 桥接调用或额外业务状态，不修改三份发布配置。接入依据见 [Expo 自动链接](https://docs.expo.dev/modules/autolinking/) 与 [Android 生命周期监听](https://docs.expo.dev/modules/android-lifecycle-listeners/)。
- 唯一编排入口是 RecentsPrivacyActivityLifecycleListener 的 applyRecentsPrivacy：Activity 创建 / 恢复前台 → 校验系统版本 → setRecentsScreenshotEnabled(false) → 设置纸色 TaskDescription。创建时先开启保护；onResume 再次应用，避免 Expo 创建阶段的系统主题适配覆盖任务颜色，不等待后台事件、React 重绘或动画。
- 使用 API 33 起的公开 TaskDescription.Builder.setBackgroundColor，将系统保护预览底色设为 #FCFAF7；任务主色使用同一纸色，名称与图标取安装包原生资源。颜色放在模块的 android/src/main/res/values/colors.xml，对应 shared/constants/designTokens.ts 的 colors.paper，后续修改纸色时需同步维护。该设置只更新系统任务描述，不给 App 页面、Splash 或弹窗增加视图。接口依据见 [TaskDescription 背景色](https://developer.android.com/reference/android/app/ActivityManager.TaskDescription.Builder#setBackgroundColor(int))；Android 16 的主题快照使用任务背景色绘制，见 [Android 16 快照实现](https://github.com/aosp-mirror/platform_frameworks_base/blob/android16-release/services/core/java/com/android/server/wm/AbsAppSnapshotController.java)。
- 此策略作用于整个 Android Activity 的系统预览，包括启动与引导期间；它不会在前台 Splash、引导页或通知授权弹窗下添加模糊。现有 AppPrivacyBoundary 仍只在引导完成后启用，iOS 的 FullWindowOverlay、强度和触发逻辑保持原样。
- 保留用户主动的前台截图、录屏和分享，不设置 FLAG_SECURE。Android 12 / API 32 及以下没有此接口，继续使用现有 JS 遮罩；这些版本的最近任务预览仍不保证遮挡，不能将此次修复描述为覆盖所有 Android 版本。
- 模块不包含 iOS 源码、Pod 或 Apple 自动链接注册。没有计时器、持久状态或持有 Activity 的全局引用；回到前台继续原页面及草稿。
- 必须重新构建 Android 安装包并覆盖安装后生效；已有原生包、Expo Go 或单独 JS Reload 不会包含这个本地模块。覆盖更新无需删除 App 或清理数据。

## 数据与验证边界

本次不改变 SQLite 表结构、查询、事务或写入时机，不新增持久化状态。前台刷新继续沿用各 Controller 的请求代次和已有完整快照；真正首次读取记录时，今天复用 DataLoadingCard，晨晚录入在键盘上方复用 DataLoadingMessage，三语沿用已有 common 文案。

Codex 执行静态检查、Android / Apple 自动链接配置核对及 iOS / Android bundle 检查；不执行原生编译或设备运行。产品方在新 Android 包上验收纸色最近任务卡片、系统深浅色切换、快速前后台切换、删除确认弹窗、正常截图 / 录屏及草稿保留，并回归 iOS 原有玻璃效果。系统可能另加卡片暗化、圆角及系统栏，最终外观仍由设备验收；JS 生命周期驱动的遮罩不作为系统截图绝不泄露内容的安全保证，双端 bundle 通过也不代表原生编译或任务预览验收通过。
