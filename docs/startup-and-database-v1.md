# 新数据库 v1 与 Splash 启动

2026-09-07，产品方明确授权：旧 App 的数据库与旧数据不再使用，本次重建从数据库 v1 开始；启动期间检查字体和数据库，两项都完成后才显示首屏。本方案先于代码修改记录，替代同日较早的 [v2 兼容修复方案](startup-failure-investigation.md)。这是本次重建的一次性清理授权，不能作为未来清除新版本用户数据的依据。

## 当前版本追加 · 晨晚记录 schema 2

### 2026-09-07 普通 / reset 切换修复（实施前方案）

产品方反馈普通启动报 UNSUPPORTED_SETTINGS_SCHEMA，要求普通与 reset 命令可反复切换。已确认源码将 sqlite_master.sql 与当前建表字符串逐字比较，并要求 schema 对象数量完全相同；这不能可靠表达表结构兼容性。尚未取得设备的具体结构差异，不将推断写成实机根因结论。

- 同一 daily-weight-v1.sqlite / user_version 2，不改字段、类型、默认值、CHECK、主键或业务写入合同。app_settings 十八字段保持；weight_records 八字段、日期 / 时段复合主键以及 (period, record_date)、(recorded_at) 两项普通索引保持。
- 改用 SQLite table_xinfo 检查实际列名、类型、NOT NULL、主键顺序、默认值及隐藏列；检查外键、唯一索引、触发器和 rowid 可用性。接受 SQL 排版、标识符引号及大小写差异，也允许不改变写入约束的额外普通索引；不再将整段 DDL 字符串作为指纹。原表及其 CHECK 保留，读写层继续校验业务值。
- 只接受已知版本 0 / 1 / 2。有完整 app_settings 的已知库保留原表与全部行：缺少 weight_records 时创建空记录表，已有记录表时核对其合同；缺少两项必要索引时补齐，版本尚未到 2 则提升。修复计划在独占事务内重新检查、原子执行，提交后重新核对结构及 quick_check，才继续启动。索引同名但定义不符、未知业务表、触发器、缺列或未来版本均停止且不删数据。
- 只有版本 0 且没有业务 schema 对象的全新空库可进入原有一次性旧库清理。任何已有 app_settings 的迁移 / 修复都不触发旧库删除，不通过 DROP / DELETE 修复结构。失败关闭连接、释放初始化 Promise，重试识别已提交的结构，不重复创建或删除。
- 普通 start / ios / android / web 脚本显式使用 EXPO_PUBLIC_DEV_RESET_DATABASE=0，start:reset 显式为 1；切换时结束旧 Metro 服务，再启动新命令并完整 Reload。两种模式共用同一初始化流程，不能各维护一套 schema。清缓存启动避免旧 bundle 沿用上一模式。
- reset 仍在结构 / 完整性就绪后、Splash 内执行；仅 __DEV__ 且开关为 1 才撤销四个已知提醒并事务 DELETE app_settings。保留 weight_records、schema 和系统授权；Fast Refresh 的本轮完成 Promise 不重复清理。普通启动不执行上述重置。最后引导提交和晨晚保存的唯一写入入口不变。
- 失败诊断细分版本、对象、设置列、记录列及索引合同；只输出固定码，不输出 SQL、路径或个人数据。字体与设置读回、首帧布局的 Splash 门槛保持。

文件落点：settings/api/databaseInspection.ts 负责只读结构与修复计划；settingsDatabase.ts 保留连接、事务和重置编排；databaseSchema.ts 保留原建表 SQL；startupDiagnostics.ts 注册固定错误码，mobile/package.json 明确开发模式。复用现有 SQLite owner，不新增数据库、依赖、持久化容器或通用迁移框架。

仅执行静态和 iOS / Android bundle 检查；实际 v1 升级、普通→reset→普通→reset、Reload / Fast Refresh、失败重试与数据保留由产品方运行验收。依据 [SQLite schema 表](https://www.sqlite.org/schematab.html) 与 [PRAGMA 元数据接口](https://www.sqlite.org/pragma.html#pragma_table_xinfo)。

本次实施检查：npm run check / typecheck 与双端 Hermes export 通过。两端各 170 个 App source map 内容与最终工作区逐字一致；原始 app_settings / weight_records DDL、记录 / 设置写入以及 reset 实现均保持。导出显式带 EXPO_PUBLIC_DEV_RESET_DATABASE=1，正式字节码字符串表中均不含 DELETE FROM app_settings，源码仍在全部重置副作用前同时检查 __DEV__ 与显式开关。未执行设备数据库或实际启动，不能据此宣称用户设备的原错误已经复现并通过运行验收。完整结果见 [录入修正检查](weight-recording.md#本次修正检查)。

同日接入体重录入后，文件仍为 daily-weight-v1.sqlite，当前 user_version = 2。下文 v1 建表与检查结果记录首次重建时的历史合同；当前结构和迁移以 [晨晚录入方案](weight-recording.md#实施前数据方案) 为准。

- 合法 v1 在独占事务内保留原 app_settings，新增 weight_records、两个索引及版本 2；合法 v2 校验实际字段 / 索引与完整性后读取。已知缺失结构按上节补齐；未知结构停止启动，不重置。
- 新空库仍只在 user_version = 0 且无业务 schema 对象时执行原有一次性旧库清理，随后在同一事务创建两张空表和版本 2。迁移、COMMIT 回读重试和正式启动不会再次清理已有 v1 / v2 用户数据。
- Splash 仍等待字体、数据库迁移 / 校验、设置读取与首屏布局。app_settings 十八字段、引导提交、权限同步和失败重试不变。
- 本次没有扩大开发删除授权：start:reset 仍仅删除 app_settings 并撤销已知提醒，保留 weight_records；重新完成引导后读取保留下来的记录。该命令不再意味着“清除全部业务数据”。后续若需清记录，先明确范围并另行更新事务合同。

## 数据库设计与清理范围

- 新数据库固定使用 Expo SQLite 默认 App 私有目录下的 **daily-weight-v1.sqlite**，初始 user_version = 1。文件名区分此次重建的数据世代；以后 schema 升级继续使用同一文件，通过事务迁移保留数据，不因升级而改文件名或重置。
- 新库只有 app_settings 单例表，沿用 [十八个字段、类型、默认值与约束](onboarding-completion.md#实施前数据库设计)。主键 id = 1；无需额外索引、外键或新业务表。空表代表尚未完成引导，不插入默认设置或预览值。
- 一次性删除本目录下已确认的两份旧数据库：weight-journal.db（重建前的记录/设置库）和 daily-weight.sqlite（早期语言表及临时 v1/v2 设置库）。不复制其中任何数据。每份同时清理对应的 -wal、-shm、-journal 文件；仅使用完整固定文件名，不扫描或删除整个目录，也不触及导出备份、相册或其他 App 文件。
- 主文件通过 expo-sqlite 的 deleteDatabaseAsync 删除，保留原生 SDK 的“数据库仍被连接占用则拒绝删除”保护；成功后清理附属文件。已不存在的文件直接跳过；实际删除错误必须抛出，不能冒充清理完成。若开发热刷新尚保留旧连接，需要完整重新加载 App，让原生模块释放连接，再重试初始化；不绕过连接保护强删文件。
- SDK 57 在 iOS/Android 返回的 SQLite 目录为绝对路径，进入 FileSystem 前通过 URL pathname 转为 file URI；文件存在性使用会报告权限错误的 info()，避免把无权限误判为文件不存在。
- 同时撤销旧设置派生的四个已知晨晚通知标识：weight-journal.reminder.morning、weight-journal.reminder.evening、daily-weight-morning、daily-weight-evening。只取消这四个标识中仍存在的安排，不清空全部系统通知，不修改系统权限或 Android channel；新引导最后仍查询真实授权。

## 执行时点、事务与失败重试

1. Splash 阶段打开新文件，开启 WAL / busy_timeout，检查版本与真实表结构。
2. **只有 user_version = 0 且没有业务 schema 对象的全新空库**才执行上述旧数据清理。系统通知撤销与文件删除在 SQL 事务外完成。
3. 清理全部成功后，在独占 SQLite 事务内再次核对新库：仍为空则创建 app_settings 并设置 user_version = 1；并发入口已初始化则复用。事务内仅执行 SQL，建表和版本标记一起 COMMIT。
4. COMMIT 后重新验证版本、表与全部必需列，执行 PRAGMA quick_check(1)，再读取并验证设置行。只有全部成功才发布数据库就绪。
5. 普通启动时，已有合法 v1 直接检查、读取，不进入旧数据清理分支，不删除新设置。未知版本、未知表结构、缺列、损坏或无效设置停止启动并提供重试，不自动降级或重置。产品方另行授权的开发数据重置见下节，不改变 schema 校验与正式环境行为。
6. 清理被中断时，新库尚无已提交的 v1 schema；下一次继续处理尚存在的旧文件/通知。清理与新库创建无法跨原生系统形成一个事务，已成功删除的旧数据不会回滚；产品方本次已明确允许丢弃。若建表事务失败，schema 和版本一起回滚；若 COMMIT 已完成但回读失败，重试验证并复用 v1，绝不再清理新数据。
7. 数据库连接沿用同一次初始化 Promise 合并并发打开；失败关闭本次连接并释放 Promise，重试可以重新初始化。UI 卸载/重试时不接收过期初始化结果。

| 动作 | 数据库行为 |
| --- | --- |
| 此次重建首次启动 | 清理旧库及旧提醒，创建空 v1 schema；不插入用户设置 |
| 后续普通启动 | 检查新库版本、实际结构、完整性并读回已提交设置 |
| 专用开发命令下完整启动 / Reload | 检查 v1 schema 与完整性后，撤销已知晨晚提醒，事务清空 app_settings，再读取空设置进入欢迎页 |
| 引导每步编辑 / 前进 / 返回 / 隐私页下一步 | 仅更新内存草稿，不落库 |
| 最后通知权限页允许 / 拒绝 / 跳过 | 沿用唯一提交入口，完整设置与完成时间在同一事务写入 |
| 已完成后启动 / 回前台 | 沿用原逻辑，只更新已有行中的权限观察与通知安排字段 |

晨晚开关与系统权限继续独立；最终通知页任一选项保存整套引导的合同不变。完成后的读回快照仍为唯一导航依据。

## 开发专用重置命令

2026-09-07 产品方明确要求：提供一个仅用于开发的启动命令，每次完整启动都重置数据，便于从 onboarding 开始确认画面。本节先于实现记录，授权仅限主动使用下列命令的开发运行，不延伸至普通启动、正式版本或 schema 升级。

在仓库根目录或 mobile/ 执行：

```bash
npm run start:reset
```

- 专用脚本只给这次 Expo 进程设置 EXPO_PUBLIC_DEV_RESET_DATABASE=1，并清理 Metro 缓存后启动；不写入 .env 或发布配置。通过该服务打开 App，或按 r 完整 Reload，都会在新 JS 运行周期重置一次。Fast Refresh、页面前进/返回、重新读取设置、最终保存及前后台切换不再次清库。
- 退出该服务（Ctrl+C）后使用 npm start，再完整 Reload，即恢复普通保留数据模式。该命令清掉的是当前开发 App 本机数据；以后普通启动保留重置后重新保存的数据，不恢复已删除的设置。
- 运行时必须同时满足 __DEV__ 和 EXPO_PUBLIC_DEV_RESET_DATABASE === '1'，才允许执行任何重置副作用。正式 bundle 即使误设环境开关，也不能进入重置分支。开关是非敏感开发标志，不承载用户数据。

### 数据结构、时点与事务

- 文件继续使用 daily-weight-v1.sqlite，schema 仍为 1；app_settings 的十八字段、类型、默认值、主键及约束完全不变。当前该单例表承载全部业务数据，重置使用 DELETE FROM app_settings 清空整行，包括语言、单位、身高、目标、晨晚偏好、权限观察及引导完成标记。保留 schema，不添加开发标记表、不插入默认设置，也不操作未知表。后续新增业务表时，须同步设计并更新开发重置范围。
- 执行入口位于 settingsDatabase 打开连接的流程内：正常建表/校验 → PRAGMA quick_check(1) → 开发重置 → readSettings → 发布启动快照。重置与字体检查同处 Splash 阶段，提交成功且字体就绪后才显示欢迎页；不能先挂载已有完成页面再清库或强制跳路由。
- 先复用通知 adapter 撤销前述四个固定标识的现存晨晚提醒，再在独占事务内删除 app_settings。系统调用位于 SQL 事务外，不在事务中等待权限或通知 API；不清除其他通知、系统授权或 Android channel。通知撤销与 SQL 删除无法跨系统原子回滚，允许重试尚未完成的步骤。
- 每个 JS 运行周期通过开发分支内 globalThis 上的单个 Promise 合并并发调用，成功后保留，避免 Fast Refresh 重新求值模块导致重复删除刚保存的数据。该标记只保存重置操作的完成状态，不存用户设置，不构成第二个业务事实源；完整 Reload / 冷启动创建新的运行周期。
- 撤销提醒或删除事务失败则释放重置 Promise，报告固定 DEVELOPMENT_DATABASE_RESET_FAILED 错误码，沿用启动错误页与重试。SQL 失败回滚，不能把失败伪装成空设置；COMMIT 成功后读取或字体失败，重试复用已完成重置，不再次删除。未知版本、缺列或损坏仍由正常 schema 检查拒绝，开发命令不用于绕过结构验证。
- 连续引导的中间步骤仍只改草稿，最后通知页任一选项仍通过原有唯一入口保存全部设置；同一次运行内允许检查保存结果。下一次完整启动再重置。

### 文件与验证边界

根与 mobile/package.json 增加 start:reset；settings/api/resetDevelopmentDatabase.ts 隔离开发重置，settingsDatabase 等待其完成；localNotifications 以 clearAppReminders 复用已知提醒清理，removeLegacyData 同步调用；startupDiagnostics 增加固定错误码。无新增依赖、UI、路由或持久化介质。

Codex 仅做格式/lint、TypeScript、重置条件与事务的静态审查、iOS/Android bundle 检查，并核对正式产物中即使开关为 1 也没有清库逻辑。专用命令实际启动、两次完整 Reload、Fast Refresh 保留本轮保存、普通启动保留数据及失败重试由产品方运行确认。系统通知授权属于操作系统，清空 SQLite 不会使已经出现过的系统授权弹窗重新变成首次请求；最后一页继续读取真实授权。

环境开关依据：[Expo 环境变量文档](https://docs.expo.dev/guides/environment-variables/)，同时核对本仓库锁定 Babel preset / Metro 的开发引用与正式内联实现。

### 开发命令实施后检查（2026-09-07）

| 检查 | 结果 |
| --- | --- |
| 修改文件格式 / lint | biome check --write 检查七个代码 / package 文件，通过 |
| npm run check / npm run typecheck | 通过；Biome 126 个文件，tsc --noEmit |
| 开关、时点与重试静态审查 | 两条件先于全部副作用；初始化等待重置后才返回连接；事务仅删除设置；并发共用 Promise，失败释放，成功保留至完整 Reload |
| 正式 iOS / Android JavaScript bundle | 通过，分别 2,962,073 / 3,116,335 bytes；本次仅为读取正式产物而使用 --no-bytecode，不改变 App 配置 |
| 正式环境隔离 | 导出时刻意设置 EXPO_PUBLIC_DEV_RESET_DATABASE=1；两端重置函数均只剩直接 return，清库 SQL、运行周期标记及重置日志全部从可执行产物移除 |
| bundle 对应源码 | 两端各 108 个本地 TS/TSX/JSON 的 sourcesContent 与工作区逐字一致，包含开发重置模块 |
| 保留边界 | 无 schema / 字段变化；仅新增开发脚本，没有新增依赖；发布配置、lockfile、UI / 字体资源、导航、草稿及最终提交代码保持；Git 暂存区未变 |
| 未执行 | 专用命令实际启动、运行型测试、原生编译、模拟器、实机、浏览器及真实数据删除 / Reload / Fast Refresh / 通知验收；由产品方确认 |

导出命令在 mobile/ 执行：EXPO_PUBLIC_DEV_RESET_DATABASE=1 npm exec -- expo export --platform ios --platform android --source-maps --no-bytecode --output-dir /tmp/weight-journal-dev-reset-bundle。输出包含 --no-bytecode 的预期调试提示与既有终端颜色提示。这里只验证 bundle，不表示已经在设备上执行重置。

## Splash 就绪门槛

- 2026-09-09 产品方追加批准：原生 Splash **至少展示 1.5 秒**，替代此前不添加最短停留时间的要求。AppBootstrap 挂载后启动一次 1500 ms 计时，与字体和数据库准备并行；不是资源就绪后再等 1.5 秒。卸载清理计时，错误重试和前后台切换不重新计时或重新显示 Splash。
- 模块加载时立即调用 preventAutoHideAsync，复用当前发布配置中的原生 Splash 图片与背景。
- 并行加载已有九份本地字体和初始化/检查 SQLite。字体包括 Inter、Noto Sans SC、Noto Sans JP 各 400/500/700，加载完成后逐个核对 isLoaded；最短展示计时不能替代真实就绪检查，不添加模拟进度或网络字体。
- 字体与数据库任一尚未成功时，不挂载正式页面；两项都成功后才发布 ready、挂载设置 Provider 和现有导航。
- **最短展示时间已满，且就绪内容的根 View 收到 onLayout 后，才隐藏原生 Splash**，避免在首屏挂载前收起启动遮罩。资源超过 1.5 秒才就绪时继续等待；新库进入欢迎页，已完成引导则恢复今天页。
- 字体/数据库实际失败时，挂载现有可重试错误界面，最短展示时间已满且其布局完成后再收起 Splash，避免永远停留。错误界面允许系统字体；不能以字体 fallback 或空设置冒充正常启动成功。
- 启动、启动错误页与整个引导流程不启用后台模糊；完成引导后才按同一份已提交设置快照启用 [后台隐私遮罩](app-background-privacy.md)。不改变引导草稿、最终事务或导航完成依据。
- Splash 是原生启动遮罩；业务页面继续由既有 Native Stack 统一执行 slide。当前组件及样式继续分文件，发布配置与资源保持。

## 目标文件、复用与控制流

- mobile/features/settings/api/settingsDatabase.ts：新库 v1、结构与完整性验证、空库建表事务和连接重试；移除临时 v2 兼容分支。
- mobile/features/settings/api/removeLegacyData.ts：一次性清理已知旧数据库与附属文件，协调已知旧提醒撤销。隔离 FileSystem / SQLite 原生操作，保持清理步骤可顺序阅读。
- mobile/features/settings/api/localNotifications.ts：扩展现有通知 adapter，复用当前晨晚标识并撤销已确认旧标识。
- mobile/features/startup/pages/AppBootstrap.tsx：复用并行加载、显式 loading/error/ready 状态及错误重试，核对字体并在内容布局后隐藏 Splash；沿用独立样式文件与字体资源。
- mobile/features/startup/api/startupDiagnostics.ts：扩展固定错误码，继续禁止输出 SQL、路径、设置值和原始异常。
- 同步本地数据、引导完成、App 开发流程、根/Mobile 规则和 README；旧启动修复记录标为历史。

已搜索 startup、settings、onboarding、shared、公共入口及直接消费者。复用现有 Adapter、初始化 Promise 和显式状态联合类型；没有多数据源需求，不新增 Repository、通用迁移框架、状态机依赖或 EventBus。

动作路径：启动/重试 → AppBootstrap 并行字体检查与 readSettings（首次挂载同时开始 1.5 秒计时）→ settingsDatabase 首次清理/建表或已有库检查 → 读回设置 → ready 内容布局且最短时间已满 → 收起 Splash。引导提交仍为最终按钮 → useCompletionController → completeOnboarding → 系统权限 → settingsStorage 单事务 → 已提交快照 → 完成入口。

## 验证计划与边界

Codex 只执行修改文件格式化、npm run check、npm run typecheck、源码分支/SQL/依赖审查与 iOS/Android expo export，并核对 bundle 对应本次源码。不开运行型测试、不做原生编译、模拟器、实机或浏览器操作。

产品方运行验收：有旧数据的冷启动清理后进入欢迎；新 v1 保存后重启保留；字体/数据库较慢时 Splash 等待；任一失败进入可重试界面；清理/建表中断后的重试；系统权限保持真实状态且旧提醒停止。Splash 的正式外观以原生发布环境为准，Expo Go 的启动外观不完全等同正式应用。

实现依据：[Expo SplashScreen](https://docs.expo.dev/versions/latest/sdk/splash-screen/)、[Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)、[Expo FileSystem](https://docs.expo.dev/versions/latest/sdk/filesystem/)，同时核对仓库锁定版本的公开接口与 iOS/Android 源码。

## 2026-09-07 实施后检查

| 检查 | 结果 |
| --- | --- |
| 修改文件格式 / lint | biome check --write 检查五个生产文件，通过；组件继续复用独立样式 |
| npm run check | 通过，125 个文件 |
| npm run typecheck | 通过，tsc --noEmit |
| 数据结构静态审查 | 原始十八字段 DDL 逐字保持；启动 LIMIT 0 覆盖同一组十八列；空库建表与版本在同一事务，无种子设置 |
| 启动与清理分支审查 | 新空库、合法 v1、未知/缺列/损坏、清理部分失败、事务失败、COMMIT 后读取失败、并发打开、卸载后过期结果分别核对；仅初始空库进入固定名单清理 |
| 双端原生接口静态审查 | 核对锁定 SQLite SDK 的文件占用保护、默认目录路径与 FileSystem 的 URI / info() / delete() 合同；未执行原生操作验收 |
| iOS bundle | 通过，Hermes 3,383,916 bytes |
| Android bundle | 通过，Hermes 3,557,536 bytes |
| bundle 对应源码 | 两端各 104 个本地 TS/TSX/JSON 的 sourcesContent 与工作区逐字一致，包含新清理模块与启动检查；审计脚本按 Metro 的 /mobile/ 虚拟根映射本地文件 |
| 变更与文档 | git diff HEAD --check 通过；修改文本无行末空白，文档相对链接有效；旧 v2 方案标为历史，当前事实统一为新 v1 |
| 保留边界 | 与任务前文件快照相比，发布配置、package/lockfile、字体资源入口、引导草稿、最终事务提交及导航代码均保持；Git 暂存区未变 |
| 不适用 | 新 Figma 页面、UI 资源导出、Auth、网络接口、体重记录、备份实现 |
| 未执行 | 运行型测试、原生编译、模拟器、实机、浏览器及实际数据清理/冷启动/Splash/通知验收；按产品方要求留给产品方确认 |

导出命令在 mobile/ 执行：npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-v1-startup。仅出现既有 NO_COLOR / FORCE_COLOR 终端环境提示。上述通过结果只代表静态与 bundle 检查，不表示旧数据已经在用户设备上删除或冷启动已验收；实际清理发生在下次完整启动的新库初始化阶段。
