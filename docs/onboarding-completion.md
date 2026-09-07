# 引导后半程与最终提交

2026-09-07，产品方连续授权目标、晨晚提醒、隐私与系统通知四页，并明确：通知权限页为最后一步，允许、拒绝或跳过都提交完整设置；中间步骤不落库。初始方案先于业务代码写入。同日最新授权要求丢弃旧数据、以重建后的数据库 v1 为基准，替代较早的临时 v2 兼容方案；当前启动合同见 [新数据库 v1 与 Splash](startup-and-database-v1.md)。

同日最新目标页要求：移除键盘编辑，使用与身高相同手感的滑尺，每格 0.1 当前单位（kg / 斤 / lb），每 1 单位显示整数标签。实现前数据边界、文件、三语节点与验收见 [目标体重滑尺](onboarding-goal-ruler.md)。本次仅改变选择方式，原克值、可选语义及最后一步统一提交继续有效。

同日最新提醒页要求：卡片的“更改时间”进入 [晨晚时间滚轮](onboarding-reminder-time.md)，采用 104:645 / 104:688，取消原卡片的小时 / 分钟键盘输入。两列只编辑页面内临时值，保存时间才合并到引导草稿，返回放弃本次未保存调整；最终通知页才落库。旧键盘记录仅作为历史说明，不能继续作为实现合同。

## 设计来源与流程

| 页面 | 中文 | 日文 | 英文 |
| --- | --- | --- | --- |
| 目标体重 | 103:414 | 108:3660 | 108:8824 |
| 晨晚提醒 | 103:455 | 108:3696 | 108:8860 |
| 隐私 | 103:512 | 108:3735 | 108:8899 |
| 系统通知 | 103:561 | 108:3779 | 108:8943 |

唯一 Figma 文件：YCvqTu5HwjEMYf5p2YEwTO。产品方提供的 source 2:1133、2:1162、2:1209 是图层名称中的原始编号；通知页名称对应 source 2:1260，消息中的 2:2160 未作为另一个页面猜测实现。已通过文件元数据核对同名 source，并读取十二页上下文及三语文案。

执行顺序：欢迎 → 语言 1/7 → 单位 2/7 → 身高 3/7 → 目标 4/7 → 晨晚提醒 5/7 → 隐私 6/7 → 通知权限 7/7 → 完成后的入口。最新用户要求优先于 Figma 原来“通知第 6、隐私第 7”的顺序：隐私按钮改为三语“下一步”，通知页两个动作承担最终提交。所有页面继续使用共通 Native Stack slide，Reduce Motion 立即切换。

图标从原始 Figma SVG 下载，目标徽章、隐私设备图、晨间太阳、晚间月亮保持源几何。系统状态栏、设备外框与示意光标不作为 App 装饰绘制。原始 Figma 文案进入三语翻译文件；进度顺序、验证错误、时间编辑、保存中/失败与完成反馈是本次必要交互文案，单独登记，不伪称设计原文。隐私页的备份说明是获批产品文案，备份功能不在本次实现范围内。

## 实施前数据库设计

使用已安装的 expo-sqlite，SQLite 为唯一持久化事实源。当前重建库名 daily-weight-v1.sqlite，schema 1，位于 Expo SQLite 默认 App 私有目录。按本次明确授权，一次性清理已知旧库 weight-journal.db 与 daily-weight.sqlite 及其附属文件，不迁移旧数据；范围与执行门槛见 [v1 清理方案](startup-and-database-v1.md#数据库设计与清理范围)。无服务端、远程推送 token、云同步、其他持久化容器或新增依赖。

新库只建立一张 app_settings 单例表，不保留旧 app_preferences 或导入旧完成状态。这些设置总是在同一个引导中首次提交，按主键读取，无需额外索引或一对一拆表。提醒偏好与系统权限为独立字段和独立类型，不能互相覆盖。无外键；不提前创建体重记录、统计或备份表。

| 字段 | SQLite 类型 / 默认 | 约束与语义 |
| --- | --- | --- |
| id | INTEGER，显式 1 | PRIMARY KEY，CHECK id = 1 |
| language_preference | TEXT，显式提交 | system / zh-CN / ja / en；草稿默认 system |
| weight_unit | TEXT，显式提交 | kg / jin / lb；草稿默认 kg |
| height_cm | INTEGER / NULL | NULL 或正整数；草稿未填写为 NULL，不把 160 预览当作已选择；身高页按最新要求仅使用滑尺 |
| goal_weight_grams | INTEGER / NULL | NULL 或正的安全整数；以克规范化，不以显示单位另存一份目标；未选择的 58.0 kg 是设计预览，滑尺最小步进为 0.1 当前单位 |
| morning_reminder_enabled | INTEGER，显式提交 | 0 / 1，草稿默认 1 |
| morning_reminder_minute | INTEGER，显式提交 | 0–1439，设备当地墙钟分钟；草稿默认 420，即 07:00 |
| evening_reminder_enabled | INTEGER，显式提交 | 0 / 1，草稿默认 1 |
| evening_reminder_minute | INTEGER，显式提交 | 0–1439；草稿默认 1260，即 21:00 |
| notification_authorization | TEXT，显式提交 | unknown / not_determined / denied / authorized / provisional / ephemeral |
| notification_allowed | INTEGER / NULL | 系统允许发送为 1，不允许为 0，读取失败为 NULL；不根据提醒开关猜测 |
| notification_can_ask_again | INTEGER / NULL | 系统返回的可再次请求状态；未知为 NULL |
| notification_last_choice | TEXT，显式提交 | requested / skipped，记录最后引导按钮意图，与真实授权结果分开 |
| notification_checked_at | INTEGER / NULL | 成功读取权限时的 Unix 毫秒，读取失败为空 |
| notification_sync_state | TEXT / pending | pending / synced / error，通知安排的可恢复状态，不代表权限 |
| notification_synced_at | INTEGER / NULL | 本地通知安排完成时间 |
| onboarding_completed_at | INTEGER，显式提交 | 正整数 Unix 毫秒；与全部设置在同一行同一事务提交 |
| updated_at | INTEGER，显式提交 | 最近一次数据库更新的 Unix 毫秒 |

所有枚举、布尔和范围在 SQLite CHECK 中约束，业务数值也在提交前验证。必填字段 NOT NULL；无自动插入默认设置的种子数据。表中没有记录即未完成引导，不能用内存状态或单独 KV 标记替代。

目标页现仅通过滑尺 / 读屏增减选择，每格 0.1 当前单位；原文本解析与键盘入口已移除。只保留正值和安全整数技术边界，不新增医学目标范围。1 kg = 1000 g，1 斤 = 500 g，1 lb = 453.59237 g；显式选择时四舍五入到整数克。显示单位变化只从原克值派生一位小数，未选择的显示舍入值不得回写，避免往返单位转换累计误差。跳过身高或目标清空对应草稿为 NULL。

### 版本、迁移与启动

当前新数据库的 schema 版本为 1，与旧同名版本属于不同数据世代，以固定新文件名区分。只有新文件 user_version = 0 且 schema 为空时，先清理已知旧文件及四个已知旧提醒，再在一个独占事务内建立 app_settings 并设置版本 1。合法 v1 只验证和读取；未知结构、缺列、超前版本或损坏停止启动，不自动降级或清除新数据。后续 schema 升级继续保留 daily-weight-v1.sqlite 文件及用户数据。

建表事务内再次检查结构；提交后读取连接验证全部列，执行 quick_check(1)，才允许读取设置并验证行数据。连接启用 WAL 和 busy_timeout；失败关闭连接并允许启动重试。清理在事务外、建表和版本在同一事务；初始化不插入用户设置、默认数据或完成标记。Splash 同时等待字体检查与数据库就绪，首屏布局完成后才收起。完整失败、中断与重试合同见 [v1 启动方案](startup-and-database-v1.md)。

### 数据库变动时间点

| 时点 / 动作 | 行为 | 用户设置落库 |
| --- | --- | --- |
| 此次重建首次启动 | 一次性清理已知旧库/提醒并建空 v1 schema；并行加载字体 | 不插入新设置 |
| 新 v1 后续启动 | 检查版本、实际结构和完整性，读回设置；字体同时检查，内容布局后收起 Splash | 不重置或重新插入 |
| 语言、单位、身高、目标、提醒编辑 | 只更新 OnboardingDraftProvider；前进/返回保留，重启丢弃 | 无 |
| 隐私页下一步 | slide 到通知权限页 | 无 |
| 最后页“允许开启通知” | 取得提交锁 → 校验草稿 → 请求系统权限 → 读取真实结果；拒绝仍继续 | 最终事务统一插入 |
| 最后页“暂不开启” | 取得提交锁 → 校验草稿 → 只查询权限，不请求 | 同一最终事务统一插入 |
| 权限 SDK 失败 | 尽可能重新查询；仍失败则保存 unknown / NULL 和按钮意图 | 仍提交完整设置，不把错误冒充 denied |
| 最终 SQLite COMMIT 失败 | 保留全部草稿，解除锁，显示重试，不离开引导 | 事务回滚 |
| 最终 COMMIT 成功 | 从 SQLite 读取已提交内容并发布；随后按系统权限和已保存开关协调本地通知 | 才认定引导完成 |
| 完成后启动 / 回到前台 | 查询真实系统授权，更新观察结果；协调本地通知 | 仅更新已存在的权限观察与安排字段 |

完成事务使用 withExclusiveTransactionAsync，事务内只执行 SQLite 操作。系统授权弹窗、Android channel 与通知排程均在事务外：SQLite 不能回滚系统授权。若权限已改变但数据库失败，重试查询真实状态，不伪装撤销授权。

UI 使用立即生效的提交锁，期间禁止重复点按和返回；权威提交流程额外合并并发提交。数据库主键及“已有完成行则读取原行”的幂等分支保证不因不确定回调重复插入或覆盖已完成设置。COMMIT 与后续读取之间退出 App，重启仍依据已提交行恢复完成状态。

### 系统权限与本地通知

晨晚偏好始终独立保留；发送条件是对应 enabled = 1 且系统实际允许。iOS 识别 authorized、provisional 和 ephemeral，保留原始授权等级；不把系统拒绝当作用户关闭晨晚提醒。用户选择跳过而设备此前已允许时，保留真实允许状态，同时记录 skipped，不能写入虚假的 denied。

Android 沿用发布配置已有的 weight-record-reminders channel，在主动请求权限之前创建；不新增权限配置。iOS 只申请提醒所需的 alert，不申请 badge、临界通知或追踪权限。通知内容来自当前已保存语言的三语文案；只安排设备本地每天提醒，不取得 Expo/APNs/FCM token。

排程从 SQLite 已提交设置派生。两个时段使用稳定的 App 专属标识，不创建随机重复通知；协调时只取消/替换属于本 App 晨晚时段的项目。权限不足或某时段关闭时移除相应安排。SQLite 先记 pending，系统排程成功后更新 synced，失败保留 error，下次启动/前台重试；失败不会撤销已经完成的引导。协调串行执行并每次重新读取 SQLite，避免前台恢复与完成操作竞争。

提醒时间按当地小时和分钟重复；系统可能因省电策略延后，不修改发布配置去强索精确闹钟权限。设置页未来根据 notification_allowed 与授权等级显示通知尚未开启/状态待确认，并把 notification_sync_state 的安排失败与权限不足分别呈现。系统权限是操作系统事实，数据库只保存最近观察，不永久相信旧值。

## 首次实施的目标文件、复用与动作路径

以下保留完整引导首次实现记录；目标输入已由 [滑尺方案](onboarding-goal-ruler.md) 替代，身高与目标目前共用 useRuler / measurementRuler。

- onboarding/pages：GoalPage、ReminderPage、PrivacyPage、NotificationPermissionPage，及独立 .styles.ts；app/ 仅加路由入口。扩展现有 HeightPage 前进/跳过，复用 OnboardingHeader、OnboardingScreen、SetupProgress、AppText、PrimaryButton。
- onboarding/ui 与 hooks：目标数字输入、晨晚 ReminderCard、隐私信息与通知预览；同类晨/晚卡片用明确 period 变体共用，目标数字输入保留独立业务语义，复用底层质量单位转换。
- settings/model、api、use-cases 与 hooks：已提交设置类型、SQLite adapter、系统通知 adapter、通知协调与设置快照。通过 settings/index.ts 的明确公开入口供启动和引导访问，其他 feature 不导入私有实现。
- onboarding/use-cases/completeOnboarding.ts：最终按钮的权威流程；校验、系统权限、事务、typed result 在此顺序可读。Controller 只绑定 React 生命周期、提交锁、重试与完成反馈。
- 设置表和通知权限访问已搜索，当前无可复用实现；沿用既有 expo-sqlite、expo-notifications、Reanimated。因最终提交包含权限、事务、恢复和幂等，使用 Use Case 与 Adapter；不增加 Repository class、状态机依赖、EventBus 或一层一层的空转转发。

主要动作路径：输入/开关 → 对应 Controller 或直接草稿 setter → 内存草稿。最终按钮 → useCompletionController → completeOnboarding → 系统权限 adapter → settings SQLite adapter 的单事务 → SQLite 快照 → 完成入口；本地通知由已提交设置驱动的串行协调入口管理。

## 开关与输入动效

Figma 四页 motion context 均无关键帧。页面继续继承产品方强制 slide；开关的动画来自本次明确交互要求。Figma 开关 44×24、白色 20×20 thumb、2 px inset；两端系统原生 Switch 的比例和外观不能同时固定成该几何，因此采用用户批准的统一 iOS 风格：圆钮平滑横移，轨道颜色随进度切换，轻按时圆钮略微延展，反向操作从当前位置接续。时序是工程参数，不宣称是 Apple 私有精确参数。

动画绑定放专用 Hook，静态样式单独文件，连续变化在 UI 线程，Reduce Motion 和后台立即呈现最终状态；无震感。受控开关具备 switch 角色与 checked 状态，触摸区域至少 44 px，不只让 24 px 轨道可点。

首次实施的目标和提醒时间使用键盘输入、校验及完成入口，已分别被目标滑尺与独立时间滚轮替代。当前两列时间只显示合法值，旧解析与错误状态已移除；数值 / 时间使用 Inter，其他文字按实际语言使用 AppText。系统权限弹窗仍由操作系统渲染，不制作假的权限弹窗。

上述目标输入为首次实现记录；最新目标滑尺的刻度、主数字和位置在 UI 线程同步，窗口按可见宽度复用 SVG 与标签，数字变长时适配可用宽度，禁止编辑 / 焦点 / 软键盘。时间滚轮同样在 UI 线程同步数字，原目标与时间的输入错误键均已移除。

## 实施收尾与边界

- 产品方已于 2026-09-07 批准接入 [今天·晨晚均未记录](today-unrecorded.md)：以 /today 替代临时 /setup-complete 结果页，复用相同的数据库完成守卫。允许、拒绝或跳过权限后，均在完整设置 COMMIT 并读回成功后进入首页；普通重启直接恢复首页。目标与单位来自已提交设置，不创建示例记录；其他入口后续逐页接入。
- 已将旧语言、单位、身高三页迁移到同一个 SetupHeader；当前七步复用相同标题/步骤结构，页面内没有第二套转场。useIsFocused 改用锁定 Expo Router 的公开入口。
- 两个时段的本地排程比较稳定标识、分钟、当前时区偏移和文案；相同时保留系统安排，变化时仅替换对应任务。权限观察 unknown 时不删除已有安排；真实拒绝/关闭才取消。新前台请求排在旧协调之后，旧任务失败也不会吞掉新一次核对。
- SQLite COMMIT 后若读取暂时失败，界面提示“无法确认保存结果”并允许重试；重试先读取已有完成行，不重弹权限或覆盖先前提交。没有将未知结果冒充“已回滚”。
- 目前只验证源码和 bundle；系统授权弹窗、磁盘/锁失败、实际提醒投递、重启与前后台恢复、动态效果由产品方确认。时间选择现采用 iOS 风格循环滚轮，开关维持原实现；未新增原生时间选择器依赖。

## 验证边界

仅静态、TypeScript、资源/文案/SQL审查和 iOS/Android bundle；不运行测试、原生编译、模拟器、设备或浏览器。数据库落盘、系统弹窗、通知触发、失败恢复、后台、滑动和字号等实际运行由产品方验收。

### 2026-09-07 本轮最终检查

| 检查 | 结果 |
| --- | --- |
| npm run check | 通过，123 个文件，无 lint / 格式问题 |
| npm run typecheck | 通过，tsc --noEmit |
| 静态结构与 SQL 审查 | 104 个 TS/TSX 文件；组件无内联静态 style 对象；shared 无反向 feature 依赖；SQLite 仅由 adapter 引入；两条参数化写语句的占位符和绑定参数数量一致；最终提交与前台更新入口分别核对 |
| 三语文案 | 中文、日文、英文各 122 个叶子键，键集、插值占位符一致；七步进度与最新顺序一致 |
| 资源与发布边界 | 四个新 Figma SVG 均能解析且有使用点；19 份发布配置、依赖/工具链配置、原生本地化及品牌资源与本轮前快照一致 |
| iOS export | 通过，Hermes bundle 3,336,032 bytes |
| Android export | 通过，Hermes bundle 3,509,992 bytes |
| bundle 与源码一致性 | 两端各 102 个本地 TS/TSX/JSON 的 sourcesContent 与最终工作区逐字一致；均包含 12 个引导 SVG、原生 NativeStackView 和四张新页面；不含旧 JS Stack Card 转场、欢迎波浪 Hook 或波浪路径模型 |
| 差异与新增文件 | git diff HEAD --check 通过；额外核对本轮新增/修改文本的行末空白；未暂存或提交工作区内容 |

导出命令在 mobile/ 执行：npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-onboarding-complete。终端仅出现已有 NO_COLOR / FORCE_COLOR 环境冲突提示，不影响导出。以上结果不代表数据库实际执行、系统权限弹窗、提醒投递、页面滑动或双端视觉已验收；本轮未执行运行型测试、原生编译或设备操作。

实现参考：[Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)、[Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/)、[React Native Switch](https://reactnative.dev/docs/switch)。调用合同同时核对本地锁定版本源码。
