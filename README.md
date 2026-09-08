# 朝夕体重 / 朝晩体重 / Daily Weight

React Native + Expo + Expo Router 的 npm workspace。已接通欢迎、语言、单位、身高、目标、晨晚提醒、隐私与最后系统通知权限的三语引导；中日英共用布局，所有页面使用 Native Stack slide。

身高和目标体重使用暖橘刻度的手势滑尺；提醒时间使用双列滚轮，晨晚开关使用 Figma 外观的 iOS 风格动画。晨晚体重录入 / 编辑只使用共通数字键盘，无系统键盘或光标。最终通知页允许、拒绝或跳过都会保存完整设置，之前的步骤仅编辑内存草稿。

**所有用户数据只保存在设备本地，SQLite 是唯一业务数据事实源。** 最终提交使用单事务，系统权限观察与晨晚提醒偏好分开记录；只有已保存、对应提醒开启且系统允许时才安排本地通知。重启恢复已完成状态。当前接通今天四态及晨晚录入 / 编辑，晨晚显示区域全部静态。详情见 [晨晚记录与共通键盘](docs/weight-recording.md)。详见 [最终提交与数据库方案](docs/onboarding-completion.md)、[单位与身高记录](docs/onboarding-measurements.md) 和 [欢迎与语言记录](docs/onboarding-implementation.md)。

本次重建的数据库以 v1 为起点，当前为 daily-weight-v1.sqlite / schema 2；启动按实际结构迁移与补齐必要索引，保留已保存的设置和体重。首次初始化按授权清理已知旧库和旧提醒，普通启动保留新数据；原生 Splash 至少展示 1.5 秒，同时等待九份字体及 SQLite 检查成功，在首屏布局完成后收起。启动及整个引导流程不显示后台模糊，完成引导后才启用隐私遮罩。执行时点与重试规则见 [新数据库 v1 与 Splash](docs/startup-and-database-v1.md)。

```bash
npm ci
npm start

# Codex 默认只做静态与双端 bundle 检查
npm run check
npm run typecheck
cd mobile
npm exec -- expo export --platform ios --platform android --output-dir /tmp/weight-journal-bundle
```

需要每次从 onboarding 开始时，在仓库根目录或 mobile/ 使用专用开发命令：

```bash
npm run start:reset
```

通过该服务完整启动 App 或按 r Reload，都会在 Splash 阶段清空本机引导设置并撤销晨晚提醒；Fast Refresh 和同一轮引导内的操作不重复清库。Ctrl+C 停止后改用 npm start 并完整 Reload，即恢复保留数据。普通命令明确设置 reset 开关为 0，专用命令为 1，两者均清理 Metro 缓存、使用相同数据库；可反复切换。reset 保留晨晚体重记录，只重置引导设置。正式版本不执行重置，系统通知权限不会被清除。详见 [开发重置范围与时点](docs/startup-and-database-v1.md#开发专用重置命令)。

发布配置 [app.json](mobile/app.json)、[eas.json](mobile/eas.json)、[store.config.json](mobile/store.config.json) 保持原样，其引用的图片、本地化文件与品牌源文件保留。已有构建 / 提交 scripts 仍在 package.json；当前引导 UI 不代表可上架的完整功能版本。

技术栈及已有依赖版本保留。`react-native-code-rules` 固定使用 [Git Tag v0.2.0](https://github.com/linhaobo0221/react-native-code-rules/tree/v0.2.0) 的归档；上游该标签内的 `package.json` 仍标为 `0.1.0`，实际依赖来源由下载地址与 lockfile 锁定。

趋势与统计支持通过 mobile/.env 独立选择真实数据或固定样例；EXPO_PUBLIC_WEIGHT_MOCK_SCENARIO 可切换 1 / 3 / 7 / 14 天、完整月份、晨晚交叉、断档及纵轴边界等场景。每组自带预览日期，无需修改设备时钟，也不写入 SQLite。配置、场景清单和新纵轴规则见 [趋势场景预览](docs/trend-axis-preview.md)。

后续开发先读 [AGENTS.md](AGENTS.md)、[Mobile 规则](mobile/AGENTS.md) 与 [App 开发流程](docs/app-development-workflow.md)：组件与样式必须分文件；数据库设计及变动时间点必须先沟通留档；只给中文 Figma 时自行查找日英对应页并更新翻译；页面级切换必须使用 slide。

欢迎插画按产品方最新授权采用静态呈现：从首帧完整显示原始晨晚分区、弧形分界与太阳/月亮，已移除波浪和装饰淡入。页面导航继续使用 Native Stack 的横向 slide，按钮与步骤条反馈保留；选择原因、Reduce Motion 和警告修复见开发记录。

[字体规范](docs/typography-requirements.md) 要求 Noto Sans SC / Noto Sans JP / Inter 按实际文字分段使用；[动画规范](docs/ui-animation-requirements.md) 同样适用。Codex 默认仅做静态与 iOS、Android bundle 检查，不做原生编译、模拟器、实机或浏览器画面验收；这些由产品方确认。
