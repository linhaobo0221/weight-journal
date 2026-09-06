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

### V-008：体重单位范围随当前 App 语言判定

- 状态：已批准并进入实施；界面语言范围已由 V-025 扩展为中英日三语。
- 事实：App 提供简体中文、日语与英语文案，未知系统语言回退英语；产品方在 V-030 中进一步明确，中国市斤只在当前中文界面可用，手动语言优先于系统语言。
- 当前决定：Repository 保存 `kg | jin | lb` 偏好，体重事实统一按 `kg` 保存；`mobile/shared/utils/weightUnits.ts` 使用解析后的 App locale 决定可用单位，与文案和字体一致。中文提供 `kg / jin / lb`，日文与英文提供 `kg / lb`；非中文读取既有 `jin` 时有效单位临时回退 `kg`，保留偏好供切回中文时恢复。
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
- 已确认进度边界：起点是当前安装第一次成功保存的体重，使用最早 `created_at` 的真实记录派生；当前体重是最新 `recording_date` 的真实记录，同日优先晚重；终点是当前目标体重。`recorded_at` 是用户可见的最后保存时间，每次编辑更新且不影响起点身份。百分比使用方向无关公式并限制在 `0%–100%`，剩余值是当前到目标的实际距离，体重反弹时进度允许回退，到达或越过目标后显示完成。修改目标不重置起点，补录旧日期不改变既有起点，编辑首次记录修正其数值并更新最后保存时间。
- 存储边界：不新增起始体重字段、目标进度表或缓存；每条记录只增加不可变的首次创建时间，用于在用户可见的最后保存时间改变后保持起点身份。今天页完整快照和设置页目标进度快照都通过统一 Repository 返回首次与最近记录，计算统一由 `mobile/shared/utils/calculateGoalWeightProgress.ts` 完成。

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
- 进度边界：目标进度起点仍从现存记录中最早的 `created_at` 动态派生。删除原首条记录后下一条现存记录自然成为起点；全部记录删除后回到不可计算状态，不新增起始体重字段、删除标记或进度缓存。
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

### V-029：手动语言、选填身高与逐条成人推测 BMI

- 状态：产品方已明确批准，并要求先更新 Figma 第 10 页后实现；本次范围外的设计差异以既有 App 实现为准。第 09 页保持原状。节点、设计导出与实现说明见 [语言与身高 UI 记录](language-height-ui-plan.md)。
- UI 边界：A01 / A11 增加语言与「身高（选填）」入口，共用语言选择和身高编辑页。取消性别，按成年人公式计算；身高编辑不显示 BMI 预览。A04 / A06 与 A15 的每条已保存体重分别显示「推测 BMI / 推定 BMI / Estimated BMI」，缺少身高依据时明确显示未计算，不加入健康分类或建议。用途说明如实表述仅用于推测、保存在本机、不上传。
- 语言边界：默认 `system` 延续中文系统 → 中文、日文系统 → 日文、其余 → 英文；手动偏好持久保存，并用于页面、字体、日期、法律文本、备份和已开启的本地提醒。各页面通过自己的 Repository 查询派生语言，不新建全局设置 Context、不通过更换导航 key 重挂载页面；A01 的未提交提醒开关保留。斤的可用性已由 V-030 修正为按当前 App locale 决定；切换界面语言不改变日期、原始体重事实或提醒时刻。
- 数据边界：schema v4 增加 `height_cm_snapshot`。每次录入、补录或显式编辑保存时，在同一事务中取得最新身高并保存该条快照；当前身高修改或清除不改写旧记录。BMI 只从规范化 kg 与该条身高派生到一位小数，不另存计算结果。旧记录迁移保留 NULL；不保存性别、年龄，也不回填猜测身高。
- 备份边界：逻辑数据版本升级为 2，既有加密 envelope / KDF 保持不变。版本 1 补齐 system / null 默认值；版本 2 严格校验字段，恢复每条记录自己的身高并在事务失败时完整回滚。恢复后重新读取语言来协调提醒，无需因切换语言再次索取通知权限。
- 自动验证：2026-09-03 的 `npm run ci` 通过 Biome、17 个测试文件共 115 项测试和 TypeScript；`git diff --check` 通过。新增覆盖包括真实 Node SQLite 上执行生产迁移与 SQL、串行写入快照、清除 / 编辑隔离、恢复失败回滚、旧备份兼容、新字段认证与校验、三语解析、BMI 缺失值、中文日期兼容和通知语言刷新。未增加 App 依赖。
- iOS 验收：独立 iPhone 16e / iOS 26.5 的 Expo Go 中验证中文系统默认、三语切换、A01 未提交提醒开关保留、身高空值 / 填写 / 清除、晨重 61.8 kg → 21.4、晚重 62.4 kg → 21.6、历史依据、修改当前身高不改旧值、编辑单条记录更新为 180 cm → 19.1、冷启动偏好保留，以及初轮规则下中文系统切英文仍允许斤且 BMI 不变；这一单位规则已在 V-030 按产品方反馈修正。系统字体放大至 extra-extra-extra-large 后，新语言列表、日文身高页和英文 BMI / 身高依据可滚动阅读。此验收不声明既有页面的所有大字体布局均已重做。
- Android 返回修正：原生调试包实测发现，身高页在保存时切换键盘外层 `pointerEvents` 会触发布局容器折叠 / 展开，并与返回动画发生原生子视图重挂冲突。仅对该键盘容器使用 `collapsable={false}` 保持原生父节点稳定，同时固定编辑开始时的比较基准；保存、清除、再次进入和普通返回回归通过。没有禁用全局动画、添加延时或修改原生依赖。另修正通知 channel 把 `sound: 'default'` 误作自定义资源名的问题，省略该字段以使用 Android 默认提示音。
- Android 日期修正：测试环境的 `Intl.DateTimeFormat('zh-CN')` 实际解析为 en-US，而 `zh-Hans-CN` 正确识别简体中文。通过共享 `getIntlLocale` 只在日期 / 时间格式化边界补齐脚本，不改变保存的语言枚举、原始系统语言或日期时区；今天、历史、趋势和备份共用该处理。测试模拟原标识不被支持的情况，并验证中日英文输出与跨时区日期。原生今天页确认显示「9月3日 · 星期四」。
- Android 功能验收：Pixel 10 / Android 17（API 37）的原生调试包通过三语首次设置、身高填写 / 清除 / 返回、晨重 61.8 kg → 推测 BMI 21.4、晚重 62.4 kg → 推测 BMI 21.6、中文半完成 / 完成页，以及切换英文后的设置与历史详情。该测试设备的通知在系统设置中手动允许后，开启两条提醒；读取本测试 App 的实际待发排程，确认晨晚中文标题均存在，切换英文后两条标题和正文均更新为英文，且无重复排程。没有把排程验证表述为到时投递测试。回归过程中未再出现身高返回的原生错误或默认提示音资源告警。
- 环境边界：全部验收使用独立模拟器及虚构资料。Android 使用只读 AVD overlay 与临时目录生成的原生调试包，未向仓库添加生成的 android / ios 目录；iOS Expo Go 不代表独立发行包的原生 Splash 或 OS 权限文案验收。未进行商店发布。
- 手机审阅补充：产品方要求移除 A15 晨重卡的「精度 0.1 kg」说明；中日英对应文案和空占位均已删除。修改后 `npm run ci` 仍通过 115 项测试与类型检查。独立 iPhone 16e 上的三语截图流程通过，身高统一为 170.0 cm、晨晚体重为 61.8 / 62.4 kg；今天与历史均断言推测 BMI 21.4 / 21.6，历史逐条显示录入时身高，且不再存在已删除的说明。[15 张实际画面及中文空状态](design/language-height/review-2026-09-03/README.md) 已归档，用于手机端直接审阅。


### V-030：斤随 App 语言显示与 A06 记录卡重排

- 状态：产品方明确要求语言切换立即生效、非中文不显示斤，并重新整理今天完成页的 BMI；已同步第 10 页与实现。
- 单位规则：仅当前解析后的 App locale 为 zh-CN 时提供 kg / 斤 / lb；日文与英文提供 kg / lb。存储为 jin 时，非中文暂时显示并输入 kg，不覆盖原偏好，切回中文恢复斤；主动保存 kg / lb 才替换已选单位。Repository 的 kg、身高快照与 BMI 依据不改写。
- UI 规则：A06 `370:2` / 记录容器 `370:30` 的晨晚卡保留整卡编辑，上行显示时段、时间及编辑，下行体重 22/28 pt 与推测 BMI 13/20 pt 左右并列。沿用现有圆点、箭头、颜色、圆角与间距；大字体允许卡片自然增高。范围外以当前实现为准。
- 实现边界：`getAvailableWeightUnits` / `getEffectiveWeightUnit` 接收 AppLocale，九处单位调用使用各自查询得到的 locale；不重挂导航、不新增全局设置状态或持久化字段。原有语言选择无需重启即可更新页面与底部导航。
- 自动验证：`npm run ci` 通过 Biome、18 个文件共 123 项测试与 TypeScript；`npm run expo:config` 通过。新测试覆盖系统 / 手动语言组合、斤的临时 kg 回退与往返恢复、kg / lb 保留、原始记录和 BMI 不变。
- iOS 验收：独立 iPhone 16e / iOS 26.5 以中文系统实测中文 → 英文 → 日文 → 中文，无需重启，设置和 Tab 即时更新。已选斤时晨晚显示 123.6 / 124.8，非中文回退 61.8 / 62.4 kg 并隐藏斤选项，回到中文恢复原选择；历史也同步 kg，推测 BMI 始终为 21.4 / 21.6。正常字体的三语完成页完整显示两张记录卡，英文 extra-extra-extra-large 下新记录卡保持体重与 BMI 可读，整卡编辑与返回通过。大字体检查仅覆盖本次修改的记录卡。
- Android 验收：独立 Pixel 10 / Android 17 的只读 AVD，以原生调试包运行本轮代码。英文系统在首次设置切中文可见斤、切英文后隐藏；设置身高 170.0 cm 后保存晨晚 61.8 / 62.4 kg，三语完成卡显示 21.4 / 21.6。已选斤时切换英文和日文，选项与各记录即时回退 kg；回到中文恢复 123.6 / 124.8 斤。逐一核对三语完整截图，并通过晚重编辑入口与返回。使用虚构资料，不修改现有用户数据库。
- 交付：第 10 页保留原 A06 节点并更新说明，[新版实际截图](design/language-height/refinement-2026-09-03/README.md) 包含 iOS / Android 中日英完成页、三语单位页和大字体记录卡。`git diff --check` 通过；未新增依赖、数据字段或商店构建。



### V-031：历史日历使用与今天完成页一致的晨晚圆点

- 事实：产品方指出 A12 日历晨晚标识与 A06 不一致；日历的日期点和图例仍分别使用品牌绿、辅助灰，A06 已使用黄色、紫色。
- 当前决定：`HistoryCalendar.tsx` 的 SVG 点和 `HistoryCalendar.styles.ts` 的图例都复用已有 `colors.morningAccent`（#D19C45）与 `colors.eveningAccent`（#645BA8），与 A06 的正式 SVG 颜色完全一致；产品方的这一配色要求覆盖 A12 旧设计配色。
- 边界：只替换四处颜色引用；晨左晚右、单点居中、无记录不显示点、点尺寸、间距、日期选中框和数据查询保持原逻辑。不新增 Token、依赖、持久化字段或语言文案。
- 自动检查：`npm run ci` 通过 Biome、18 个文件共 123 项测试与 TypeScript；`npm run expo:config`、`git diff --check` 通过。纯颜色调整采用目标页面原生视觉核对，没有新增样式对象断言测试。
- iOS 验收：独立 iPhone 16e / iOS 26.5 的 Expo Go 中操作历史日历，确认有记录日被选中与未选中时均显示黄 / 紫两点，图例对应同色；切到空日期不显示记录卡。使用上一轮虚构资料。
- Android 验收：独立 Pixel 10 / Android 17 的原生调试包，以测试专用 SQLite 副本准备仅晨间、仅晚间、晨晚都有与无记录四种日期。运行画面确认分别为黄点、紫点、黄紫双点与无点，选中单晨 / 单晚 / 双记录日期均正确，空日期不显示记录卡；下方图例同色。未修改现有用户数据库。首次启动被模拟器的 WebView 包自动更新中止，系统退出原因确认为 PACKAGE UPDATED，更新结束后完成验收。
- [实际截图](design/history-calendar/review-2026-09-03/README.md) 已归档，供手机端直接审阅。


### V-032：A06 获批双指标记录卡与单一完成标题

- 状态：产品方确认 BMI 排版复审推荐稿并明确要求修改 App。采用第 10 页中文 `415:286`、日文 `418:170`、英文 `418:283`，记录组件 `413:49` / `413:82`，完成标题与进度 `416:176`；本次范围外以实际 App 为准。此条替代 V-030 的旧记录卡排版。
- 实现：`DailyRecordProgress` 增加标题 variant，A06 只显示一次完成文案，并与 2 / 2、进度条组合。`CompletedWeightLog` 将时段、最后保存时间、体重数字与单位、推测 BMI 标签和值分别呈现；体重和 BMI 使用等宽两列，保留整卡编辑、原 SVG 与语义颜色，长文和大字体自然增长。删除只服务旧括号标题的 formatter。
- 原生尺寸：相同内边距与边框使默认记录卡实际约 94 pt；单位使用嵌套文本与自然空格维持基线。iPhone 16e 上日英长文与原尾部留白产生约 10 pt 轻微滚动，因此只将 A06 尾部留白从 16 pt 收至 4 pt。最终英文默认字号的上滑前后截图逐像素一致；没有压缩卡片字号或裁切内容。
- 数据边界：继续按当前 App locale 转换体重单位，BMI 从逐条 kg 与身高快照派生。当前身高存在而晨重快照缺失时，三语仍显示未计算 / 未算出 / —，晚重有依据时独立显示 21.6。未修改存储、历史记录或备份格式。
- 自动检查：最终代码通过 `npm run ci`，18 个测试文件共 123 项测试，以及 Biome、TypeScript；Expo 公共配置解析和 diff 检查通过。没有为纯排版新增脆弱样式断言。
- iOS：独立 iPhone 16e / iOS 26.5 的 Expo Go 验证三语完成态、kg / 斤 / lb、晨晚编辑返回，extra-extra-extra-large 下新完成标题与记录卡可读、可滚动触达。默认字号的最小验收尺寸为 390 × 844 pt。
- Android：独立 Pixel 10 / Android 17 的原生调试包验证三语、单位往返、系统返回、逐条空 BMI、320 pt 窄屏与 1.5 字号。另回归 A02 的 0 / 2 与 A04 的 1 / 2，默认进度样式与原有入口保持正确。字号验收在调整系统设置并重新启动 App 后进行。
- 限定：读屏标签通过原生可访问性树核对，未单独执行 VoiceOver / TalkBack 朗读。原有目标胶囊和差额长标题的大字体截断不在此次修改范围。所有原生测试使用独立设备与虚构资料，没有触及现有用户数据库或商店发布。
- [节点映射、原生差异与实际截图](design/bmi-layout-review-2026-09-03/implementation/README.md) 已归档。

### V-033：非 UI 逻辑先建立行为测试，再按职责重构

- 状态：产品方明确要求修改前先为当前代码编写测试，在行为基线通过后再整理日期、计算、图片、加密及其他混乱的非 UI 代码。本轮不调整视觉设计或业务规则。
- 基线：2026-09-03 在修改任何生产代码前，`npm run ci` 通过 25 个文件共 255 项测试、Biome 与 TypeScript；10 个真实 React 浏览器流程通过。对比留档的 254 个原有源码 / 配置 / 文档文件，变更数为 0。
- 整理：日历日与设备时区职责分离，共享分钟时钟；统一 kg 事实校验；SQLite 的连接队列、迁移、设置与记录存储拆到私有实现；图片绘制、像素载体、备份格式、密码派生和 AES 认证分别负责各自任务；提醒协调器拥有排程 / 写库顺序与失败补偿；保存 Hook 共用防重入、失败和卸载生命周期；页面的 BMI、差额和目标展示计算移到明确的 ViewModel。
- 边界：上层仍只通过 `appDataRepository` 和 `backupImageModule`；失效事件不携带业务值；SQLite schema、逐条身高快照、记录时间、加密格式 / KDF / AES 参数不变。此次对比重构前基线，样式、设计 Token、翻译和图片资源改动数为 0，没有新增依赖。小型纯计算函数不强行改为类。
- 自动验证：当时的 `npm run ci` 通过 28 个文件共 275 项测试、Biome 与 TypeScript；17 个真实 React 浏览器流程通过，覆盖提交防重入、失败重试、卸载晚到结果、查询竞态与跨午夜时钟。Expo 公共配置与 `git diff --check` 通过。临时浏览器工具现已按产品方要求从仓库移除；当前持续检查以 `npm run ci` 为准。
- 原生验证：独立 iOS Expo Go 与 Android 原生调试包通过录入、编辑、身高变化隔离、历史、三语和斤往返。iOS 经正常页面完成备份生成、系统相册保存 / 选图、错误口令与恢复；Android Hermes / 原生 Crypto 验证两条不同身高记录的加密往返和事务恢复。Android 实际待发排程验证三语标题、原时刻、重复协调无重复以及只关闭指定时段。
- 限定：全部使用虚构资料与独立测试设备；Android AVD 采用只读 overlay、临时原生项目。调试连接阶段曾出现一次 Hermes 调试器栈崩溃，正常 iOS 图片流程复跑通过，未据此修改生产实现。上述原生验证不代表发行包验收或通知实际到时投递；未进行商店发布。
- [重构范围、代码入口与完整验证记录](non-ui-refactor-2026-09-03.md) 已归档。

### V-035：Android 自适应图标、口令光标与趋势晨晚颜色

- 事实：产品方提供 Android 桌面与备份页照片，指出图标比例、备份 / 恢复空口令光标，以及趋势晨晚颜色三个问题。
- 实现：Android 前景保留正式品牌矢量，调整到 108 dp 图层中央的 72 dp 可视区并重导出前景 / 单色 PNG，保证图形位于 66 dp 安全圆。系统继续决定外框与主题着色。共用口令框仅在 Android 改为自适应内容高度与上下内边距，保留 iOS 原高度。A09 周 / 月的点、线、图例改用既有晨黄 / 晚紫 Token；本次明确要求覆盖旧设计配色。
- 边界：不改变口令、备份、数据与趋势计算逻辑，不新增依赖。图标需原生重建安装；热更新不能替换已安装的桌面资源。
- 验证：Biome、TypeScript、Expo 公共配置、趋势与口令的 5 个测试文件共 33 项测试通过。Android 临时原生调试包构建安装成功，独立设备验证图标前后对比、三处空口令输入与显隐切换、确认匹配及周 / 月配色；iOS Expo Go 回归口令输入、显隐切换及周 / 月配色。全部使用虚构资料，未执行恢复或发布。
- [实现说明与实际截图](design/android-trend-fixes-2026-09-03/README.md) 已归档。

### V-036：UI 共通组件重构

- 场景：产品方要求先检查各页面重复实现，再整理共通组件；本轮不重新设计视觉。
- 规则结论：全屏安全区与普通滚动配置、数值展示、保存页脚、页面分段、独立开关行和设置链接行收敛到 `mobile/shared/ui/`，调用方只保留页面组合与业务参数。不同字体、尺寸和反馈以已有视觉 variant 保留，不引入任意样式覆盖或业务状态。
- 问题类型：清楚；已有基础组件边界适用于本轮复用。
- 项目处理：删除重复组件 / 样式、迁移相关使用方并更新 App 专属组件清单；身高编辑、键盘感知、列表虚拟化、记录卡、图表与业务 Hook 保持原职责。
- 验证：重构期间通过 21 次三语言组件检查、17 项 Hook 回归、三组组件组合图零像素差异、Expo 公共配置与双平台 JS bundle；本轮未新增双平台设备运行时验收。产品方随后要求清理一次性重构辅助产物，相关对照检查、样本说明和临时浏览器工具已从仓库移除；常规字节清理测试改用内存生成的备份。清理后完整 CI 通过 Biome、27 个文件共 271 项单元测试与 TypeScript，未修改 CI 配置或跳过测试。
- 是否建议进入共通库：否；这些尺寸、颜色和布局仍是当前 App 已批准的视觉，不向共通规约包复制实现。
- [检查结论、组件映射与验证边界](ui-refactor-2026-09-04.md)。

### V-037：历史月份快照切换不卸载整页

- 事实：A12 原 Hook 在请求月份与当前快照范围不同时，将 `hasLoadedSnapshot` 置为 false 并丢弃显示记录；页面因此返回 Tab 首查壳层，标题、分段、表头及列表被卸载后重新挂载。
- 处理：请求月份用于查询与连续点击，实际展示月份和记录共同来自已完成快照。等待新快照时保留页面，新快照提交后再同步切换；列表通过 `scrollToOffset({ animated: false, offset: 0 })` 返回 1 日，不重新挂载。日历复用同一处理，不改变共享查询的过期请求围栏。
- 自动回归：新增 9 项 Hook 快照投影测试；旧代码稳定触发失败，修复后覆盖首次加载、切月前后的等待状态、空月份、连续请求、原记录引用、失败重试及 28 / 29 / 31 日查询范围。测试通过现有 React 服务端 renderer 验证投影，不能代替真实 React 异步生命周期或原生列表验证，未新增依赖。

### V-038：显示日期统一为数字斜杠风格

- 产品决定：中文 / 日文完整日期为 `YYYY/MM/DD`，英文为 `MM/DD/YYYY`；月份标题对应 `YYYY/MM` / `MM/YYYY`。A12 月列表的顶部已提供年月，因此列表行统一仅显示 `MM/DD` 与原有星期；保留星期、时分和日期范围语义，跨年范围两端显示完整年份。
- 实现：新增共通纯格式化入口，迁移今天、历史、单日详情、趋势和备份摘要；法律文本仅调整既有生效日期的表示形式。备份图片可见时间改为中立的 `YYYY/MM/DD HH:mm` 并补齐斜杠字形，PNG 尺寸、逻辑数据、认证 / 加密格式和恢复规则不变。持久化日期键和导出文件名保持原格式。
- 自动检查：29 个测试文件共 290 项测试、Biome 和 TypeScript 通过；覆盖三语日期补零、闰日、跨月 / 跨年、设备时区、星期 / 时间保留，以及既有加密 PNG 往返和完整性检查。Expo 公共配置解析通过。
- 验收边界：产品方已明确自行负责全部模拟器检查。此次日期调整不声明模拟器、读屏、大字体或原生视觉验收通过；列表列宽、详情标题、趋势范围及切月手感由产品方验收。后续代码任务不自行操作模拟器。

### V-039：编辑时间与目标进度起点分离

- 事实：产品方要求晨重或晚重可在任何时刻修改，编辑页面与完成 / 历史画面必须显示本次保存时间；例如晚间 23:00 修改晨重仍是晨重，但显示 23:00。旧模型将 `recorded_at` 同时作为可见时间和目标进度的首次身份，若编辑最初记录则会让起点漂移。
- 当前决定：schema v5 增加不可变 `created_at`。新增记录令其与首次 `recorded_at` 相同；后续 UPSERT 只更新体重、`recorded_at` 和身高快照。A02 / A11 按最早 `created_at` 选择起点，A06 / A15 与编辑页只使用 `recorded_at` 作为最后保存时间。记录日与晨 / 晚时段不因编辑时刻改变。
- 备份边界：逻辑备份 dataVersion 升至 3 并序列化 `createdAt`。dataVersion 1 / 2 恢复时以历史 `recordedAt` 补齐，因此旧备份保留其原有起点；新备份恢复后保持编辑时间与起点身份。未改变加密 envelope、KDF、PNG 载体或可见备份摘要。
- 自动验证：`npm run ci` 通过 Biome、30 个测试文件共 292 项测试及 TypeScript；SQLite 回归覆盖 v3 数据库 migration 回填、跨编辑时间仍保持起点、备份创建时间往返和旧备份兼容，录入 Hook 回归覆盖编辑已有数值时显示当前时间并以按下保存的精确时刻写入。`npm run expo:config` 通过。产品方负责 iOS / Android 模拟器验收，Codex 未操作模拟器。

### V-040：新 UI 动效独立归档并覆盖冲突的旧参数

- 日期与状态：2026-09-06；要求归档，尚未实施 App 动画或完成原生验收。
- 场景：产品方重新设计 UI，要求读取新文件 `YCvqTu5HwjEMYf5p2YEwTO` 的中文 `108:2686`、日文 `108:5709`、英文 `108:10873` 动效规范，将其作为后续全部 UI 替换时必须完成的要求。
- 规则结论：已读取三版 M01–M10 正文、M01 四组静态关键帧及中文版页面注释映射；触发、关键数值、缓动、同步分组和 Reduce Motion 语义一致。独立事实源为 [新 UI 动画强制实现与验收规范](ui-animation-requirements.md)，已接入根 / Mobile AGENTS、App 专属规约、产品需求与 README。
- 冲突处理：新 UI 对应交互优先采用新规范；V-015 与旧规约中的 150 / 220 ms 滑入滑出、备份预览右侧滑入等保留为旧版记录，不再作为对应新 UI 的目标。未覆盖的交互仍须核对自己的新节点，不能借本次文档扩展业务或自行补参数。
- 依赖边界：当前已声明 Reanimated、Worklets、Gesture Handler 与 SVG；本次没有新增或升级依赖。需要新动画库时先说明具体方案并等待产品方 approve，不能先试装或继续依赖该库的实施。
- 验证边界：文档核对不代表 App 动画已实现；各 M 项仍待实施验收。继续由产品方负责模拟器 / 设备上的视觉、手势和实际播放验收。
- 本次检查：M01–M10 中文正文逐项与 Figma 提取全文比对一致，三语共 30 个原文节点链接均已收录，新增本地文档链接可解析；`git diff --check`、Biome、TypeScript 与 Expo 公共配置解析通过。现有验证记录中 4 条指向已移除旧评审产物的链接属于基线问题，本次未新增失效链接；manifest 与 lockfile 未变。
- 是否建议进入共通库：否；所有具体动效数值属于本 App 新 Figma 的项目专属要求。

### V-041：新 Figma 单日详情的晨晚卡与今天四态统一

- 日期与状态：2026-09-06；仅更新新 Figma 设计，未修改 App UI 代码。
- 产品要求：英文单日详情 `108:9665` 的晨重 / 晚重呈现须与今天四种记录状态一致，并同步中文与日文。
- 已更新画面：[中文单日详情](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1606)、[日文单日详情](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-4501)、[英文单日详情](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-9665)。新卡片分别为 `137:5888`、`137:5933`、`137:5843`。
- 设计处理：分别复用同语言今天完成态 `105:851`、`108:4003`、`108:9167` 的晨晚卡结构；卡片 345 × 288、晨晚各 144、圆角 28，沿用 `brand/horizon` 组件实例的杏色 / 夜色弧线分界及太阳 / 月亮淡纹。读数、单位、BMI 与编辑入口按今天排版，保留详情的记录值、时间、下方差值及删除入口；卡片高度增加后让下面内容按既有 16 间距顺延。
- 字体与交互：中文 / 日文文字分别使用 Noto Sans SC / JP，数字、时间、单位和 BMI 拉丁部分按项目规则统一为 Inter。六个晨晚整区和六个编辑入口保留本语言的历史编辑目标；没有将今天的导航目标误带入详情。详情保留 M09 注释，不因采用同一静态晨晚卡而新增 M01 首次显现动画。
- 验证：逐一检查三语完整 Figma 截图，并通过节点回读核对 345 × 288、两区位置 / 高度、圆角变量、背景组件关联、字体分段与十二处编辑目标。Figma 静态验证不代表 App 原生实现或动画播放验收。
- 是否建议进入共通库：否；这是本 App 新 Figma 的视觉统一要求。

### V-042：新 Figma 晨晚区域仅保留色块间的波浪分界

- 日期与状态：2026-09-06；已更新新 Figma 与规范，未修改 App UI 代码或安装依赖。
- 产品要求：以欢迎页 `103:216` 为例，保留晨间杏色与晚间夜色的波浪分界，删除晚间色块内部额外的细波浪线 Vector；所有新 UI 相关画面同步中文、日文、英文。
- 组件处理：分别删除三语 `brand/horizon` 主组件 `108:3079`、`108:3492`、`108:8656` 中仅有描边、无填充的装饰线 `108:3088`、`108:3501`、`108:8665`。主组件修改自动同步 21 个实例，包括三语欢迎页、今天四种记录状态、单日详情及提案展示；保持组件关联。
- 关键帧处理：同步删除 M01 根节点 `108:13622`、`108:13934`、`108:14246` 下全部 24 个独立关键帧中的相同细线。原夜色填充路径及 M01 的 0 / 400 / 1000 / 1600 ms 局部曲率、锚点与淡入要求保留。
- 画面入口：[中文欢迎页](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-216)、[日文欢迎页](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3509)、[英文欢迎页](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8673)。
- 验证：回读当前新 UI 页的全部 48 个晨晚背景组（三语各 16 个），每组仅保留夜色填充矢量、无额外波浪描边；原填充路径、位置、尺寸、颜色、透明度和可见性逐一比对均未改变。已检查三语欢迎页、今天完成态与单日详情卡片截图；其余今天状态通过同源实例与路径回读验证。同步更新 [强制动画文档](ui-animation-requirements.md)，防止后续实现重新加入细线；静态检查不代表 App 动画或原生视觉验收。
- 是否建议进入共通库：否；这是本 App 新 Figma 的视觉细节要求。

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
