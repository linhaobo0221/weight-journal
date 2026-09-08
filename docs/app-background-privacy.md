# 全 App 后台玻璃遮罩

2026-09-09 产品要求：App 进入非活动状态时保留当前页面，在页面上覆盖半透明的模糊玻璃层；回到 active 后移除遮罩，继续显示原页面。后台遮罩与真实记录加载是不同状态，加载提示继续复用 [共通加载组件](shared-ui-patterns.md#数据加载卡片)。

## 接入方案

产品方于 2026-09-09 明确批准新增 `expo-blur ~57.0.2`，已通过 Expo 安装器按当前 SDK 57 的兼容清单接入。当前已安装的 React Native 在 iOS 默认未开放 View 的 blur filter，因此使用原生 BlurView 提供真实模糊。依赖依据见 [Expo BlurView](https://docs.expo.dev/versions/latest/sdk/blur-view/)。

- 全局复用 MotionPreferencesProvider 已有的 AppState 订阅；`inactive` / `background` 显示遮罩，`active` 移除，不另设页面级开关、等待时间或导航动作。
- 共通 AppPrivacyBoundary 与独立样式放在 shared/ui。页面内容始终挂载，BlurView 在内容之后叠加，按产品方调淡要求使用 light、强度 40、10% 纸色覆盖，让原页面更清楚；不放加载文案、圆点或按钮，不播放进出动画。
- 根 layout 将生命周期 Provider 提升至 AppBootstrap 外，AppPrivacyBoundary 包住启动错误页、引导、五个 Tab、设置编辑、录入、历史详情及备份恢复等导航内容。首启资源就绪前仍由既有原生 Splash 负责。
- iOS 复用已安装 react-native-screens 的 FullWindowOverlay，让遮罩位于当前 App 窗口顶部。Android 使用 BlurTargetView 包住实际内容并绑定 blurTarget，采用支持现有 Android 版本的 dimezisBlurView；不能只传 tint 而让 Android 退化为单纯半透明色块。
- 历史删除确认使用独立的原生 Modal 窗口，接入同一共通边界；Android 在该窗口内覆盖，iOS 由根窗口遮罩统一覆盖，避免弹窗漏出或重复模糊。
- 遮罩显示时屏蔽下层触控和读屏内容；移除后恢复。底栏、安全区、滚动位置、已输入草稿及导航历史继续由原页面持有，生命周期变化不清空记录，不执行保存或恢复。

## 数据与验证边界

本次不改变 SQLite 表结构、查询、事务或写入时机，不新增持久化状态。前台刷新继续沿用各 Controller 的请求代次和已有完整快照；真正首次读取记录时，今天复用 DataLoadingCard，晨晚录入在键盘上方复用 DataLoadingMessage，三语沿用已有 common 文案。

Codex 执行静态检查和 iOS / Android bundle 检查；实际背景模糊、快速前后台切换、原生弹窗覆盖及系统任务切换缩略图由产品方真机验收。JS 生命周期驱动的遮罩不作为系统截图绝不泄露内容的安全保证。
