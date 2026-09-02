# React Native Code Rules 验证记录

## 目的

使用真实 React Native / Expo App 验证 `react-native-code-rules` 是否足以指导专业项目开发，并记录清楚、含糊、缺失或过度严格的规则。

## 基线

- 规约版本：`v0.1.0`
- 依赖包名：`@linhaobo0221/react-native-code-rules`
- 安装来源：`https://github.com/LinHaobo0221/react-native-code-rules/archive/refs/tags/v0.1.0.tar.gz`
- 规约语言：`zh-CN`
- Expo：`57.0.19`
- React Native：`0.86.3`
- React：`19.2.3`

## 初始化发现

### V-001：Expo 官方模板目录与共通目录不同

- 状态：已在使用方项目中解决，待评估是否更新共通规约。
- 事实：Expo SDK 57 的默认模板生成 `mobile/src/app`，共通规约规定 `mobile/app`、`mobile/features` 与 `mobile/shared`。
- 当前决定：本项目以共通规约为准，将路由和业务代码放在 `mobile/` 下的标准目录，不保留模板演示结构。
- 后续验证：确认 Expo Router、typed routes、Metro、TypeScript alias、iOS 与 Android 构建均正常。
- 对共通库的潜在改进：明确 `src/` 是否允许作为项目级批准的结构变体，或继续将根级目录作为唯一标准。

### V-002：Expo 工具链传递依赖存在中等级审计告警

- 状态：已评估，当前不自动修复，等待上游兼容更新。
- 事实：`npm audit --omit=dev` 报告 11 个中等级告警，链路为 Expo 构建配置工具的 `xcode -> uuid <11.1.1`。
- 当前影响判断：告警位于 Expo 的配置与原生工程工具链，不是本 App 主动引入的体重业务运行时代码；仍需持续跟踪，不能视为永久接受。
- 当前决定：不执行 `npm audit fix --force`，因为 npm 给出的方案会把 `expo-splash-screen` 降级到 SDK 55 版本并破坏 Expo SDK 57 兼容性。
- 后续验证：在 Expo SDK 或相关配置工具发布兼容修复后重新执行审计，并在发布构建前复核。
- 对共通库的潜在改进：安全规约可补充“审计修复必须先验证框架兼容性，不得为了清零告警强制跨 SDK 降级”的例子。

### V-003：npm GitHub shorthand 在 lockfile 中解析为 SSH

- 状态：已解决，建议补充共通库的安装说明。
- 事实：使用 `github:LinHaobo0221/react-native-code-rules#v0.1.0` 时，当前 npm 将 lockfile 的 resolved URL 写成 `git+ssh://git@github.com/...`。
- 风险：公开仓库的使用者或 CI 如果没有 GitHub SSH Key，可能无法重现安装。
- 当前决定：使用公开 Tag tarball 的 HTTPS URL，并将完整 URL 固定在 `package.json` 与 lockfile。
- 对共通库的潜在改进：README 应优先给出 HTTPS Tag tarball 安装方式；发布到公共 npm 后切换为标准版本依赖。

### V-004：公共规约包名与个人 GitHub scope 对齐

- 状态：已解决。
- 事实：规约库的正式包名为 `@linhaobo0221/react-native-code-rules`，不应继续使用项目品牌 scope `@qalink`。
- 当前决定：应用依赖、lockfile、安装目录和两级 `AGENTS.md` 统一使用个人 scope；安装来源继续固定为公开 `v0.1.0` Tag 的 HTTPS tarball。
- 验证方式：直接检查远端 Tag 压缩包内的 `package.json`，并使用全新 npm cache 重装，避免旧压缩包缓存造成误判。

### V-005：使用方项目选择 Biome 作为代码质量工具

- 状态：已解决。
- 事实：共通规约要求 formatter、lint 和 typecheck，但不强制所有 App 使用同一个具体工具。
- 当前决定：本项目固定使用 Biome `2.5.11` 负责 lint、格式化和 import 整理，移除 ESLint 与 `eslint-config-expo`。
- 项目命令：`npm run lint`、`npm run format:check`、`npm run check`；CI 使用 `npm run ci`。
- 编辑器集成：VS Code 打开仓库根目录，自动使用根 `node_modules` 中的 Biome binary 和根 `biome.json`。
- 对共通库的验证：工具选择可以由 `app-specific.md` 明确定义，不需要把 Biome 提升为所有 React Native App 的共同依赖。

### V-006：仓库级工具与 workspace 专属规约必须区分所有权

- 状态：已解决。
- 事实：Biome 若只安装在 `mobile/node_modules`，从仓库根目录打开 VS Code 时无法稳定自动发现，未来 Backend 也会产生重复安装和配置。
- 当前决定：启用 npm workspaces，当前注册 `mobile`；Biome、`biome.json` 和唯一 lockfile 位于仓库根目录，React Native Code Rules 由 `mobile/package.json` 声明。
- 依赖边界：各 workspace 独立声明运行时、专属开发依赖和适用规约；根目录只声明跨 workspace 工具。npm 可以物理 hoist 依赖，但业务代码和文档不能据此改变所有权或隐式 import。
- 后续扩展：创建真实 `backend/package.json` 后再将 `backend` 加入 `workspaces`，直接复用根 Biome，无需再次安装。

### V-007：本地 SQLite 必须由单一 Repository 封装

- 状态：已批准并进入实施。
- 事实：产品要求首次引导、目标体重、提醒偏好与晨晚记录在 App 重启后恢复，并明确接受普通 SQLite，不要求应用层数据库加密。
- 当前决定：使用 Expo SDK 57 官方 `expo-sqlite`；`app-data` 被确认为跨 feature 的项目级 infrastructure，不是产品 feature。只有 `mobile/infra/app-data/sqliteAppDataRepository.ts` 可以导入该依赖和编写 SQL，上层只调用同目录 `appDataRepository.ts` 暴露的类型化接口；跨 feature 查询 Hook 位于 `mobile/shared/hooks/app-data/`。
- 启动约束：字体与入口设置查询完成后才决定正确 route；目标页面首个完整快照到达前使用与 Splash 连续的数据中性占位，避免 A01 / A02 / A04 / A06 错误状态闪烁。
- 日期约束：记录日默认在设备本地时间 `00:00` 切换，可使用 `EXPO_PUBLIC_RECORDING_DAY_START_TIME=HH:mm` 调整测试；前台与回前台都必须重新核对记录日。
- 安全边界：体重、目标体重与记录时间不上传、不写日志、不放 route params；只允许把经过校验的 `dateKey` 作为 Repository 查询标识。备份、保留、删除与未来重新评审条件记录在 `docs/local-data-storage.md`。
- 状态边界：已验证无需以 React Context 传递数据库数据或方法；各页面通过专属 Hook 查询同一 Repository，写入后使用无业务值的失效事件触发相关页面重查。历史 A12–A15 同样读取 SQLite，不保留第二套内存样例事实源。

### V-008：本地化界面与可用体重单位必须分开判定

- 状态：已批准并进入实施；界面语言范围已由 V-025 扩展为中英日三语。
- 事实：App 提供简体中文、日语与英语文案，未知系统语言回退英语；中国市斤仍只适用于中文系统语言，不能因为界面语言或 fallback 改变而向非中文系统暴露“斤”。
- 当前决定：Repository 保存 `kg | jin | lb` 偏好，体重事实统一按 `kg` 保存；`mobile/shared/utils/weightUnits.ts` 使用原始系统 `languageCode` 决定可用单位，再独立使用 App locale 决定文案与字体。中文提供 `kg / jin / lb`，日语、英语及其他系统语言提供 `kg / lb`，非中文读取既有 `jin` 时有效单位回退 `kg`。
- Figma 边界：A11-3 节点 `256:186` 继续作为两张单位卡的视觉事实源；产品方明确批准中文运行时增加同构第三张“斤”卡，无需写回 Figma，并在 App 专属规约第 19 节记录例外。

### V-009：时间转盘的连续动画不得进入 React 高频状态路径

- 状态：已批准并进入实施。
- 事实：A11-1 / A11-2 Figma 节点 `256:110` 与 `256:148` 使用 200 pt 双列转盘，产品方明确要求滚动流畅并优先呈现转盘效果。
- 当前决定：不新增 Picker 依赖；使用 React Native `Animated.FlatList`、固定 40 pt item、`getItemLayout`、原生惯性与 `snapToInterval`。滚动位移、透明度、缩放与 3D `rotateX` 由 native driver 处理，React 只在 drag / momentum 停稳后提交最终小时或分钟；循环值通过重复周期与无动画同值回中实现，不在 `onScroll` 中逐帧 `setState`。每个数字 item 只允许一个 `Animated.Text`，以同一文字层的透明度和 transform 表达远近与选中态；禁止叠加两层相同数字交叉淡入，因为相邻位置过渡时会形成可见重影。
- 可访问性：时、分列暴露 `adjustable` role、当前值和增减动作；系统 Reduce Motion 开启时移除 3D 变换，但保留原生滚动、吸附与选择能力。
- 数据边界：选中时间通过 `reminderService` 协调系统本地通知与统一 Repository，并保存为 SQLite `app_settings` 中的 `HH:mm` 设置；页面不直接编写 SQL、不使用 Context，也不直接接触 `expo-notifications`。关闭状态改时只保存偏好，启用状态改时替换同一时段排程。

### V-010：提醒启停、提醒时间与页面入口必须彼此独立

- 状态：已批准并进入实施。
- 事实：A11 正式节点包含晨间与晚间开关，但既有 App 只暴露时间入口；A01 与 A11 的 Figma 开关启用色又分别为杏橙与绿色，没有对应的产品语义。产品方同时要求 A01 可直接进入晨间时间、晚间时间与体重单位设置。
- 当前决定：A01 与 A11 统一复用 `mobile/shared/ui/AppSwitch.tsx` 的 44 × 24 杏橙启用态，不保留 A11 页面专属绿色 variant。每条提醒将“进入时间设置”与“切换启停”拆为两个独立点击目标；关闭开关保留原 `HH:mm` 时间，时间也可在关闭状态下预先修改。
- 数据边界：A11 启停通过 `reminderService` 同步系统本地通知与 SQLite；A01 开关随完成引导由同一服务处理，A01 进入的时间与单位子页可独立保存。任何页面都不得用 Context 转发设置、直接编写 SQL、导入 `expo-notifications` 或绕过协调服务修改提醒。
- Figma 边界：A11 绿色开关与 A01 缺少时间 / 单位入口属于产品方已确认的设计稿偏差；App 按上述统一规则实现，并在 App 专属规约第 19 节记录，无需在本次代码修改中写回 Figma。

### V-011：本地提醒需要独立协调系统排程与 SQLite 事实

- 状态：已批准并进入实施。
- 事实：产品方确认提醒只需设备系统级本地通知，不需要远程 Push、业务服务器或数据上传，并要求 UI 只调用模块化接口。系统排程本身可能因权限撤销、时间修改、语言 / 时区变化或原生失败而与 SQLite 偏好产生偏差。
- 当前决定：使用 Expo SDK 57 官方 `expo-notifications`；只有 `mobile/infra/reminders/expoReminderNotificationAdapter.ts` 接触原生通知 API，`reminderService.ts` 串行协调授权、固定 identifier 排程、取消、Repository 原子写入、失败恢复与启动核对。A01 只在完成引导且有开启项时申请权限，A11 只在主动开启时申请；后台核对绝不主动弹框。
- 数据与隐私边界：不获取 Push Token、不调用 Expo Push Service、不接入远程 Push；payload 只包含固定内部类型与 `morning | evening`，禁止体重、目标、日期、提醒时间、设备或用户标识。SQLite 继续作为提醒开关与 `HH:mm` 的事实源，系统排程是可重建的派生状态。
- 原生影响：`expo-notifications` config plugin 配置从正式品牌 SVG 导出的 Android 单色通知图标、品牌色和默认 channel；Android Adaptive Icon 同步使用正式品牌符号，不得恢复旧蓝色 `A`。原生应用名通过 Expo `locales` 固定为中文「朝夕体重」、日文「朝晩体重」，英语及其他语言使用 `Daily Weight`，因此主屏、通知来源与权限弹窗只应在自有 build 中验收，Expo Go 显示宿主名不构成缺陷。依赖、名称、图标或 config 变化后必须重建 iOS / Android development build，热更新不能完成验收。首版不申请 Android `SCHEDULE_EXACT_ALARM` 特殊访问权，使用 Expo 在无 exact-alarm 能力时提供的系统 inexact fallback；若未来要求绝对准点，必须单独评审额外授权流程、Android 14 默认拒绝与商店政策。

### V-012：趋势展示必须是 SQLite 事实的可重建派生状态

- 状态：已批准并进入实施。
- 事实：A09 正式 Figma 只定义周/月共通视觉，原折线路径、均值、波动、完成率与洞察均为原型示例；产品方要求改用真实本地记录，同时要求 UI 只负责 UI、目标体重来自 SQLite，并保持 Figma 高还原度。
- 当前决定：不新增通用图表依赖，继续使用既有 `react-native-svg`。趋势页一次读取上月第一日至当前记录日的有限范围和独立 settings 快照；日期范围、统计、洞察与 SVG 几何分别由 feature 纯函数生成，页面只组合 ViewModel。周/月切换不重新查询数据库，体重或目标写入成功后由 Repository 失效事件触发范围/设置 Hook 自行重查。所有真实晨晚数据都绘制实心节点；周节点保持清晰，月节点按 28–31 天密度缩小，缺失日不绘制节点且继续断线。目标体重仅在页面右上角显示，不绘制图表目标虚线，也不参与 Y 轴范围计算。Y 轴至少保留 `2 kg` 范围，并按当前真实晨晚极差把可见数据占高从 12% 平滑扩展至最多 40%；轴跨度选择满足硬下限的相邻友好值，中轴对齐 `0.5 kg`，保证三条刻度精确等距且同一数据在周 / 月使用相同尺度。
- 指标规则：周均/月均与波动只使用晨重；完成率使用当前自然周期内截至当前记录日的晨晚实际数除以完整自然周期日数 × 2，周固定以 14 次为分母，月按当月完整日数计算，因此周一两次记录应为 `2 / 14 = 14%`，不能按 `2 / 2 = 100%`。周/月比较仍采用上一周期相同可比日期，不因完成率分母调整而引入未来数据。比较双方至少三条晨重且覆盖一半日期后才生成方向洞察，`0.2 kg` 与 `1.0 kg` 是稳定、缓慢和明显变化的 kg 事实阈值，并使用当前晨重线性斜率拦截方向冲突。
- 工具边界：开发者可将沙盒中的 `weight-journal.db` 及 WAL companion files 复制为只读快照后用 DataGrip 检查；桌面工具不得直接写入运行中数据库或替代 Repository。双端目录与导出限制记录在 `docs/local-data-storage.md`。

### V-013：未设置的目标体重与当前体重不得由原型数字代替

- 状态：已批准并进入实施。
- 事实：新安装尚未产生任何体重记录，也没有用户设定的目标体重；A01 / A08 原先显示的 `58.0 kg` 与 `61.8 kg` 均来自原型示例，不能解释为用户事实。
- 当前决定：`AppSettings.targetWeight` 使用 `null` 表达未设置，Repository 不再合成默认目标。A01 显示“未设置”，A08 使用空输入并禁用无效保存；`58` 与 `58.` 经统一 kg 转换和 Repository 规范化后均保存为 `58.0`。
- 当前体重边界：A08 通过类型化 Repository 查询最近记录日的真实体重，同日优先晚重；无记录时显示未记录。页面不得编写 SQL、使用 route params 或静态翻译值代替该事实。
- 未确认功能边界：目标达成日期尚无明确用途、后续消费方或获批交互；首版 A08 删除该行，不保留可点击占位、route 或持久化字段。

### V-014：体重录入与目标进度必须区分空状态和真实事实

- 状态：已批准并进入实施。
- 事实：A03 / A05 的 `61.8`、`62.4`、A02 的 `39%` / `3.8 kg`，以及 A11 目标卡的 `61.8 kg` / `39%` 都是 Figma 原型示例，不代表新安装用户或 SQLite 中的事实；目标进度百分比还缺少已确认的“本轮目标起始体重”定义。
- 当前决定：A03 / A05 新增记录以空值和“未设置”开始，空值、零与非法数字禁用保存；已有记录仍从统一 Repository 初始化。A02 与 A11 共用同一目标进度纯函数；未设置目标时显示不可计算和空轨道，目标已设置但尚无记录时提示记录后计算。
- 已确认进度边界：起点是当前安装第一次成功保存的体重，使用最早 `recorded_at` 的真实记录派生；当前体重是最新 `recording_date` 的真实记录，同日优先晚重；终点是当前目标体重。百分比使用方向无关公式并限制在 `0%–100%`，剩余值是当前到目标的实际距离，体重反弹时进度允许回退，到达或越过目标后显示完成。修改目标不重置起点，补录旧日期不改变既有起点，编辑首次记录只修正其数值。
- 存储边界：不新增起始体重字段、目标进度表或缓存；今天页完整快照和设置页目标进度快照都通过统一 Repository 返回首次与最近记录，计算统一由 `mobile/shared/utils/calculateGoalWeightProgress.ts` 完成。测试 runner 尚未选择，当前先以独立纯函数边界断言和项目静态检查验收，后续选择 runner 后补相邻 unit test。

### V-015：相同分段控件应共享颜色状态与内容切换动效

- 状态：已批准并进入实施。
- 事实：A09“周 / 月”与 A12“日历 / 列表”承担同层级的二选一切换，但原实现的容器 / 选中背景颜色不同，A09 点击后还会直接替换内容而没有 A12 的方向切换动效。
- 当前决定：两者统一使用 `colors.switchOff` 容器、`colors.controlSubtle` 选中背景及相同文字颜色；点击和横滑切换统一经过 `mobile/shared/hooks/useHorizontalContentSwitch.ts`，共同使用手势识别、跟手比例、完成阈值、spring 回弹、150ms cubic-in 滑出和 220ms cubic-out 滑入。feature 只配置各自的两个状态，不复制动画实现。
- 可访问性与性能：系统 Reduce Motion 开启时立即切换；连续位移使用 native driver，不在滚动或动画帧中更新 React state。页面不得各自复制 duration、easing 或 spring 参数。

### V-016：A15 晨晚体重数值不使用颜色表达时段或好坏

- 状态：已批准并进入实施。
- 事实：A15 现有实现沿用设计稿，用品牌绿色显示晨重、正文色显示晚重，但产品未赋予晨重绿色任何状态含义；晨晚已经由太阳 / 月亮徽章和标题明确区分。
- 当前决定：两项体重数值统一使用 `colors.textPrimary`。绿色不再暗示晨重更理想、已改善或处于特殊状态；时段语义继续由徽章和文字共同表达。
- Figma 边界：这是产品方明确批准的设计修正，不要求在本次修改中写回节点 `121:1977` / `167:1317`。

### V-017：A15 单日删除必须是确认后的原子事实删除

- 状态：已批准并进入实施。
- 事实：A15 设计稿只有“删除当天记录”静态文字，没有定义删除范围、确认、失败处理或目标进度起点变化。产品方确认该操作应删除所选记录日的晨重与晚重，并在执行前二次确认。
- 当前决定：A15 使用 feature 内自定义确认弹层，不使用会随系统外观显示为深灰面板与系统红色按钮的原生 Alert。弹层使用 `colors.surface` 浅色面板、24 pt 圆角、`colors.controlSubtle` / `colors.brandText` 取消态、`colors.changeAccent` 删除态和统一轻量遮罩；删除失败复用同一视觉。取消不调用 Repository，确认后按经过校验的 `dateKey` 用一次 SQLite `DELETE` 移除当天全部时段，成功才返回 A12，失败则停留并提示，pending 期间禁止重复提交。Repository 发布同一 `dateKey` 的 `weight-record` 失效事件，相关页面自行重查。
- 进度边界：目标进度起点仍从现存记录中最早的 `recorded_at` 动态派生。删除原首条记录后下一条现存记录自然成为起点；全部记录删除后回到不可计算状态，不新增起点字段、删除标记或进度缓存。
- Figma 边界：这是产品方批准的交互补充，不要求在本次修改中写回节点 `121:1977` / `167:1317`。

### V-018：无服务器备份需要同时定义密码学、图片完整性与恢复事务边界

- 状态：初版已批准；密码派生与格式支持范围已由 V-020 最终替代，本节中的初版 KDF 不再代表现行实现。
- 事实：产品方不希望为当前小数据量引入服务器或账号，希望把全部本地数据隐藏在一张包含 App Icon 的图片中；用户输入口令生成并保存到系统相册，恢复时选择原图并重新输入口令。产品方明确不要求图片经过微信 / LINE 压缩后仍能恢复，并要求导出页清楚说明哪些操作允许、哪些会破坏备份。
- 当前决定：备份保存版本化的 SQLite 无关逻辑快照，使用 Argon2id（19 MiB、2 iterations、parallelism 1、随机 16-byte salt）派生 256-bit key，以 AES-256-GCM（随机 12-byte nonce、16-byte tag、认证 header）加密；该参数满足 OWASP 当前 Argon2id 最低推荐，并基于 Expo Go / Hermes 的移动端耗时实测选定。密文嵌入固定 1024 × 1365 RGBA PNG 的 RGB LSB。加密文档内同时保存屏蔽已用 LSB 后整张载体的 SHA-256，使密文区和其余像素都受校验。修改文件名或相册位置可继续恢复；裁剪、标注、滤镜、截图、格式转换、重采样与普通社交图片压缩必须失败。
- 口令与隐私边界：口令至少 12、最多 128 个 Unicode 字符，导出要求二次输入；口令、派生 key、明文快照和体重值不得落盘或写日志。所有生成、加密、解密与校验在本机完成，不接入网络、Analytics 或 Crash reporting。生成图只在 App cache 临时保存供预览，用户点击保存时才申请相册 write-only 权限；恢复使用系统图片选择器，不申请相册全库读取。
- 恢复边界：先限制文件与格式并完成口令、AES-GCM、文档 schema 和整图摘要校验，再展示记录数、日期范围、备份时间及覆盖警告。用户确认后才由统一 Repository 在一个 SQLite 事务内替换 settings 与 weight records，成功发布无业务值的全局失效事件并核对提醒排程；失败不得混合新旧记录或伪造成功。
- 依赖与原生影响：产品方已同意增加 Expo SDK 57 兼容的 `expo-crypto`、`expo-file-system`、`expo-asset`、`expo-image-picker`、`expo-media-library`，以及固定版本的纯 JS `@noble/hashes@2.4.0` 与 `fast-png@8.0.0`。ImagePicker 禁用 camera / microphone，MediaLibrary 不声明 Android 13 的 granular read permission；iOS 选择 / 保存用途文案提供中文和日文本地化。正式权限文案和 manifest 必须由重建后的 development build 验收，Expo Go 只能验证 JavaScript 与其已内置模块行为。
- Figma 边界：本流程无正式 Figma 节点；产品方批准直接复用当前 App 的浅色页面壳、品牌色、圆角、输入和按钮层级实现，并将该例外记录在 App 专属规约第 19 节。

### V-019：备份 UI 与加密实现必须由单一公开模块隔离并由 UT 保护

- 状态：已批准并进入实施。
- 事实：产品方明确要求加密 / 解密集中为一个模块，UI 只能使用模块公开方法，并要求用单元测试保护该高风险边界。原实现虽然已有 service，但页面、Hook 和 UI 仍直接导入 `data/backupTypes.ts` / `backupPassphrase.ts`，密码学编解码也以多个自由函数暴露，边界不够明确。
- 当前决定：`mobile/features/data-backup/backupImageModule.ts` 成为页面、Hook 与 UI 的唯一公开入口，统一暴露生成、验证、恢复、选择、保存、清理、口令校验、错误判定以及所需公开类型；上层不得再导入 `data/*`。`data/encryptedBackupImageModule.ts` 成为逻辑快照与加密 PNG 的唯一双向编解码模块，只暴露 `encrypt` / `decrypt`，文档、KDF / AES、载体和 PNG codec 作为内部 helper。
- 测试工具：根目录使用固定 `vitest@4.1.11`，Node 环境只把 `expo-crypto` 映射到测试专用 WebCrypto SHA-256 / AES-GCM 适配层；真实快速 KDF、当前格式限制、认证 header、文档解析、PNG LSB 与载体摘要仍执行生产实现。该工具只属于开发依赖，不进入 Expo bundle，也不改变 iOS / Android 原生构建。
- 回归覆盖：相邻 unit test 固定覆盖完整往返、错误口令、密文位翻转、嵌入区外像素变化、非备份尺寸 / 格式，以及口令 Unicode 长度边界和 NFC 规范化。`npm run ci` 将 unit test 与 Biome、typecheck 串联，防止公开边界或密码学 invariant 在重构时静默退化。

### V-020：普通本地个人数据的图片备份优先降低口令派生延迟

- 状态：已由产品方明确批准并进入实施。
- 事实：Expo Go / Hermes 上生成与验证备份的等待时间不可接受，主要成本来自纯 JavaScript Argon2id 的 19 MiB memory / 2 iterations。产品方再次确认体重与设置不需要高强度保密，允许采用更简单的口令保护来换取明显更快的生成和恢复。
- 当前决定：新备份 header 使用新的 KDF 标识，按固定 domain separation、随机 16-byte salt、规范化口令执行一次原生 SHA-256，并继续使用 AES-256-GCM、认证 header、随机 nonce、整张载体摘要和 RGB LSB 嵌入。该快速 KDF 只用于隐藏普通本地数据并检测错误口令，不宣称抵御离线字典攻击；UI 继续要求至少 12 个 Unicode 字符的长口令。
- 格式支持：产品方最新决定不保留初版 Argon2id 恢复路径。生成器与恢复解析器都只接受当前快速 KDF 标识及固定参数；旧 KDF、未知 KDF、参数篡改、错误口令和密文损坏必须失败，不提供迁移入口。
- 模块与测试：变更只位于 `encryptedBackupImageModule` 的内部密码学 helper，页面与 Hook 的公开调用不变。unit 必须断言当前图片写入快速 KDF 标识、完整往返、错误口令，以及旧 KDF envelope 被拒绝；不以脆弱的绝对耗时断言代替真实设备 release profiling。

### V-021：备份表单键盘避让与 QALINK 使用同一基础方案

- 状态：已由产品方明确批准并进入实施。
- 事实：导出与恢复页面原先各自使用 React Native Core `KeyboardAvoidingView`，键盘出现和隐藏时会同时触发页面与底部按钮的临时重排，实机可见闪烁。产品方要求改为 QALINK 已验证的键盘方案，并让软键盘稳定把输入区和底部操作按钮顶起。
- 当前决定：引入 Expo SDK 57 内置版本 `react-native-keyboard-controller@1.21.9`，并显式声明其兼容依赖 `react-native-reanimated@4.5.1` 与 `react-native-worklets@0.10.1`。Root 使用 `KeyboardProvider(preload=false)`；表单滚动统一经 `shared/ui/KeyboardAwareFormScrollView`，固定操作区统一经 `shared/ui/KeyboardStickyFooter`，平台 offset 与 dismiss mode 集中在 `shared/utils/keyboard.ts`。带粘性 footer 的页面壳不再预先占用 bottom safe area；footer 在键盘关闭时自行补足底部 inset，打开过程中同步收敛为 0，避免按钮与键盘之间残留一整段 home-indicator 空隙。导出与恢复页不得再叠加 Core `KeyboardAvoidingView`、页面级 keyboard listener 或手写键盘高度。
- 导出交互：当口令通过校验且二次输入首次匹配、生成按钮转为可用时，由 `KeyboardController.dismiss()` 主动收起软键盘，不新增键盘监听或页面级高度计算。备份生成完成后，预览内容和底部保存按钮使用 native driver 从右侧以 220ms cubic-out 滑入；系统 Reduce Motion 开启时直接显示终态。
- 平台边界：Android 明确使用 `softwareKeyboardLayoutMode: resize`；iOS 使用交互式下拉关闭。该库已包含于 Expo SDK 57 的 bundled native modules，但正式验收仍需覆盖 iOS / Android 的打开、切换输入框、拖动关闭、系统返回关闭及生成 / 验证状态切换。

### V-022：Android 预览与生产构建必须共用唯一商店身份

- 状态：已由产品方明确批准并进入实施。
- 事实：产品方确认 Google Play package 为 `com.weight.journal`，并要求准备 preview 与 production 构建命令。当前仓库此前没有 Android application ID、EAS profile 或构建入口；随后 iOS Bundle ID 已在 V-023 确认为相同标识。
- 当前决定：`mobile/app.json` 固定 `android.package=com.weight.journal`，preview 与 production 不创建 application ID 后缀或另一套本地数据库。`mobile/eas.json` 的 preview profile 使用 internal distribution 与 APK，供手机和模拟器直接安装；production profile 使用 store distribution 与 AAB，供 Google Play 上传。
- 版本与命令：EAS 使用 remote app version source，production 每次构建自动递增 Android `versionCode`。仓库根目录统一执行 `npm run build:android:preview` 或 `npm run build:android:production`；命令固定调用 `eas-cli@23.0.0`，不依赖开发机全局 CLI，也不把 EAS CLI 加入 Mobile 运行时依赖。
- 凭证边界：仓库不提交 Expo access token、Android keystore、Google Service Account key 或 Play 凭证。首次构建允许 EAS CLI 交互登录、创建或关联 Expo project 并生成 / 选择 Android signing credentials；这些远端状态不得通过伪造 `projectId` 写入代码。iOS 身份与提交方案随后由 V-023 明确。

### V-023：iOS 使用同一产品身份并通过 EAS Submit 进入 TestFlight

- 状态：已由产品方明确批准并进入实施。
- 事实：产品方确认 iOS Bundle ID 与 Android package 相同，均为 `com.weight.journal`，并要求参考 QALINK 的 EAS 流程发布到 TestFlight。正式 Splash 只允许显示 App 图标，不显示英文、中文或日文名称。
- 构建与提交：朝夕体重 / 朝晩体重当前自有 EAS project ID 为 `2ed5c943-3d52-4dd4-b7a8-f8a84a34f3f5`；EAS 校验其远端 slug 为 `weightjournal`，由 `app.json` 显式对齐并关联，不复用 QALINK 的 project ID。沿用同一 `preview` / `production` profile；iOS preview 是 internal distribution，只能安装到已登记 UDID 的设备，不属于 TestFlight。iOS production 使用 store distribution 并由 remote version source 自动递增 `buildNumber`；仓库根目录先执行 `npm run build:ios:production`，再执行 `npm run submit:ios:production` 自动选择最新的可提交 iOS build 上传 App Store Connect。虽然 Expo 登录账户可以与 QALINK 相同，Weight Journal 的 submit profile 必须固定个人 Apple Team `L67DUDBM45` 与 Bundle ID `com.weight.journal`，不得选择或复用 QALINK 的公司 Apple Team、证书、App Store Connect App 或 API Key。当前未知的 `ascAppId` 与 API Key 不得复制或伪造，首次交互流程由 EAS 建立。
- Splash 边界：`expo-splash-screen` 继续在 `#FAFAF7` 背景中使用 `splash-icon.png` 的 96 pt 无文字品牌图标；同一无文字 `BrandMark` 只用于 Root 全屏 React 首查占位，一级 Tab 首查严禁显示。`app.json.name=Daily Weight` 承担英语及其他系统语言的 App 显示名，不得在启动画面中渲染。Expo Go 与 development build 无法完整复现 standalone Splash，正式验收必须使用 preview 或 production build。
- 加密合规：本 App 的 AES-256-GCM 备份在 iOS 端通过 Expo Crypto 调用系统 CryptoKit / CommonCrypto，不包含自研或私有 cipher；因此配置 `usesNonExemptEncryption=false`，表示当前实现只使用可豁免的系统标准加密。若 cipher、密码学依赖或备份实现改变，必须重新评估 Apple export compliance，不得沿用该声明。仓库不保存 Apple 登录密码、App Store Connect API private key、distribution certificate 或 provisioning profile。

### V-024：A06 使用本地三点节律卡替代 A07 明日饮食建议

- 状态：已由产品方明确批准并进入实施，不要求本次同步写回 Figma。
- 事实：产品方决定在 A06 原“明日饮食”位置展示昨晚、今晨、今晚三个真实数值的节律折线，并配合简短范围说明；该信息只解释最近一次隔夜与当日顺序，不与 A09 的周 / 月长期趋势重复。明日饮食建议与远端 AI 不再属于当前产品范围。
- 数据边界：继续复用 `AppTodaySnapshot` 的 `previousEveningRecord` 与当天晨晚记录，不新增 SQL、表或缓存。昨晚严格指前一 `recordingDateKey` 的晚重；缺失时保留空槽和破折号，只连接今晨到今晚，绝不回退到更早记录或跨缺口连线。
- 图表边界：三个阶段横向等距，不按录入时间比例布局。SQLite 事实仍为 kg，显示与几何均按当前有效单位转换并规范为一位小数；相同显示值画成水平线。Y 域至少保留等价 `0.6 kg` 跨度，每侧留白取等价 `0.1 kg` 与可见跨度 20% 中的较大值，让 0.1–0.2 kg 的变化可读，同时避免大跨度点贴边；不显示刻度、目标线或进度。直线折线与圆点用于避免样条产生未测量的虚假峰谷。
- 文案边界：只说明这是按记录顺序展示的最近三次变化，不判断“正常、反弹、代谢、减脂、改善”等状态，也不推测饮食、水分或睡眠原因。缺少昨晚时明确说明当前仅展示今日晨晚变化。
- 清理与兼容：删除 A07 route、API Route、EAS Hosting 专用配置、OpenAI adapter、推荐缓存 Repository contract 与全部不可达 UI。已运行过开发版本的 SQLite 可能处于 schema v2，因此 schema v3 通过事务 migration 删除废弃 `diet_recommendations` 表；不得把版本直接降回 v1 或要求用户清库。

### V-025：英语成为正式第三语言与默认 fallback

- 状态：已由产品方明确批准并进入实施。
- 事实：原先只有简体中文与日语 UI，任何非日语系统语言都会回退中文，英文默认原生名 `AM/PM Weight` 也过于生硬。产品方确认英文名改为 `Daily Weight`，并要求中文系统使用简体中文、日语系统使用日语，除此之外全部使用英语。
- 当前决定：`APP_LOCALES` 固定为 `en | zh-CN | ja`，`DEFAULT_APP_LOCALE=en`；locale 路由按基础 language code 识别所有中文与日语区域变体，英语、未知、空值和其他语言都返回英语。英语字典必须与中日文字典保持完整 key 同构，英语全文使用已加载的 `Inter`；日期、历史标题、星期标签、趋势周期、备份摘要和本地通知不得混入中文格式或文案。
- 原生与 EAS 边界：`app.json.name=Daily Weight`，中文与日文原生名继续由 Expo `locales` 覆盖；`slug=weightjournal`、`scheme=weightjournal` 继续彼此一致，并保持远端 EAS project ID `2ed5c943-3d52-4dd4-b7a8-f8a84a34f3f5` 的既有 slug 关联。Bundle Identifier 与 Android package 继续为 `com.weight.journal`，不得因显示名变化而修改。名称和 supported locales 变更必须通过新的原生 build 验收，Expo Go 只能验证 JavaScript 界面语言。
- Figma 边界：英语暂时没有独立 Figma 节点；产品方批准复用现有中日文页面结构、Token、组件与动效，不要求本次同步回写 Figma。英文长文案必须自然换行，并在 iOS / Android 上检查主要操作不被截断或挤出可视区域。

### V-026：新记录日必须同时重置 Today 数据与全局返回基点

- 状态：已由产品方明确批准并进入实施。
- 事实：原实现只有 Today 页面自己的分钟计时和回前台校时，能够重新计算 `recordingDateKey`，但没有全局导航生命周期；开发切换时间示例还错误放在仓库根目录，Expo 从 `mobile/` 启动时无法按预期加载测试配置。因此 A03 / A05、其他全屏页面、底部 Tab 历史和恢复页面栈不能保证最终返回新记录日 A02。
- 当前决定：`mobile/features/startup/hooks/useRecordingDayNavigationLifecycle.ts` 在 Root 统一观察设备当前记录日和导航状态。A04 / A06 正在显示时继续由 Today 原子快照自动切换；跨日时若 A03 / A05 或其他 Root 全屏流程仍打开，保留当前页和已锁定的 `dateKey`，只把底层 Tabs 锚定为 Today，使页面返回、iOS 手势和 Android 系统返回最终到 A02。若用户停留在趋势、历史或设置，不强制打断；点击底部 Today 后清除待处理的跨日重置。正常冷启动丢弃上一进程恢复的 Root 页面栈，从当前记录日 Today 开始；经校验的初始通知仍可随后 push 当前日 A03 / A05。
- 配置边界：`.env.example` 固定移动到 `mobile/.env.example`，本地测试文件为 `mobile/.env.local`。默认仍按设备本地时间 `00:00`；非午夜 `HH:mm` 仅用于把当天该时刻提前模拟为下一次午夜，切换前映射当天、切换后映射下一自然日，避免真机当天已有记录造成假失败。修改后需要完整 reload；不得使用服务器时间、App 语言或固定国家时区代替设备日历时区。
- 回归覆盖：纯规则测试覆盖午夜前后、设备时区、开发 cutoff 与非法值；导航测试覆盖 A04 / A06 当前页刷新、A03 / A05 锁定旧日但返回 A02、任意 Root 返回链、底部 Today、冷启动恢复和 A01 无 Tabs 阶段。

### V-027：一级 Tab 首次切换不得复用启动品牌占位

- 状态：已由产品方通过真机问题录屏明确要求修正。
- 事实：Bottom Tabs 默认懒挂载，趋势、历史与设置在 App 启动后的第一次点击才开始各自 SQLite 首查。旧 `AppDataLoadingView` 的 `tab` variant 在首查间隙绘制 96 pt BrandMark；录屏逐帧确认首次进入三个 Tab 分别出现约 1–5 帧品牌图标，第二次因页面已挂载而消失，造成 App 重启错觉。
- 当前决定：`mobile/app/(tabs)/_layout.tsx` 固定使用 `lazy: false` 预挂载四个一级 Tab并提前首查；`AppDataLoadingView` 的 `tab` variant 只保留与页面背景一致的无障碍进度壳层，不渲染 BrandMark。Root 全屏首查继续使用品牌占位，不改变真正冷启动体验。
- 回归边界：冷启动后第一次依次点击今天、趋势、历史、设置不得出现品牌图标；首次查询尚未完成时不得显示猜测业务数据，第二次及后续切换行为保持一致。

### V-028：A12 月列表按自然日升序显示

- 状态：已由产品方明确批准并进入实施。
- 事实：原 Figma 行 viewport `248:50` / `248:51`、产品文档与实现均按月末至 1 日倒序显示；产品方最新要求最上方从 1 日开始。
- 当前决定：A12 列表生成所选月的完整 28–31 个日历日，顶部固定为 1 日，并逐日升序到月末。只改变日期顺序；固定表头、独立纵向滚动、空值、记录行与 A15 入口保持不变。
- 验证：纯函数测试使用闰年 2 月断言共 29 行、首项为 1 日、次项为 2 日且末项为 29 日；原生验收确认列表初始顶部为 1 日并可滚动至月末。

## 后续验证维度

- [ ] Figma 节点读取与目录映射是否足够明确。
- [ ] 四个一级入口和子流程是否能自然落入路由规约。
- [ ] 体重差额、趋势和历史数据的状态边界是否清楚。
- [ ] 本地持久化决策能否被安全与隐私规约完整约束。
- [ ] 中文与日语字体、长文案和可访问性是否有足够指导。
- [ ] 趋势图和长历史列表的性能规则是否可操作。
- [ ] 测试规约是否能覆盖日期、时区、差额和竞态。
- [ ] 发布前检查与 CI required checks 是否足够明确。

## 记录格式

每个新发现使用以下字段：

- 编号
- 场景
- 规则结论
- 问题类型：清楚 / 含糊 / 缺失 / 过度严格
- 项目处理
- 是否建议进入共通库
