# 本地数据与记录日策略

> `【MUST｜必须遵守】` 本文是朝夕体重 / 朝晩体重首版本地持久化的事实源。任何页面、Hook 或后续功能若需读写这些数据，都必须遵守本文边界。

## 1. 已批准技术方案 【MUST｜必须遵守】

- 使用 Expo SDK 57 官方 `expo-sqlite` 保存首版本地结构化数据。
- 使用 Expo SDK 57 官方 `expo-notifications` 创建晨间与晚间系统级本地通知；不使用 Expo Push Service、远程 Push、Push Token 或业务服务器。
- 数据只保存在当前设备，不上传服务器，不发送给 Analytics、Crash reporting 或其他第三方 SDK。
- 当前不增加应用层数据库加密。此决定基于产品方已明确将体重数据视为普通本地个人数据；若未来增加账号、云同步、共享、医疗用途或合规要求，必须重新进行数据分类和存储评审。
- 数据库跟随操作系统的 App 沙盒与设备备份策略；App 另提供用户主动触发的加密 PNG 逻辑备份与恢复，不提供云同步、后台上传或自动跨设备同步。
- 数据保留到用户卸载 App、清除 App 数据，或用户在 A15 经二次确认删除对应记录日为止。A15 单日删除同时移除所选日晨重与晚重；当前设置页的整库删除入口仍不得伪造删除行为。恢复已验证的备份属于用户明确确认的整库替换，不等同于整库删除入口。

## 2. 模块边界 【MUST｜必须遵守】

- `mobile/infra/app-data/appDataRepository.ts` 是业务代码唯一允许依赖的本地数据接口；Repository 属于项目级 infrastructure，不属于任何产品 feature。
- `mobile/infra/app-data/sqliteAppDataRepository.ts` 负责实现领域 Repository；`mobile/infra/app-data/sqlite/` 是其唯一私有 SQLite 实现目录，只有这里允许导入 `expo-sqlite`、持有数据库连接、数据库名、schema、migration、row 和 SQL。业务代码不得直接依赖这两层实现，只调用公开 `appDataRepository`。这是 2026-09-03 产品方要求先补测试再重构后，对原单文件边界的职责拆分，不新增持久化方式。
- `mobile/infra/app-data/appDataTypes.ts` 保存 Repository 对外的跨 feature 领域类型；`mobile/infra/app-data/recordingDay.ts` 保存记录日纯规则。`mobile/infra/reminders/reminderService.ts` 是页面 Hook 唯一允许调用的提醒协调接口，负责让 SQLite 偏好与系统排程保持一致；`mobile/infra/reminders/expoReminderNotificationAdapter.ts` 是唯一允许导入 `expo-notifications` 和接触其原生 API 的文件。上述 infra 文件禁止依赖 `features/*`、页面与 UI。
- 页面、route、Hook、Context、UI 组件及其他 feature 禁止直接导入 `expo-sqlite` 或 `expo-notifications`，禁止拼写 SQL、操作系统排程或依赖 SQLite row / 原生通知结构；React Context 还禁止承载或转发数据库事实、Repository 方法与通知方法。
- 上层只使用 Repository 暴露的类型化方法与领域对象。固定依赖方向为 `Page → shared / feature-specific query Hook → typed AppDataRepository → SQLite implementation`；跨 feature 查询 Hook 位于 `mobile/shared/hooks/app-data/`，单一 feature 语义 Hook 留在对应 feature。未来替换 SQLite 时，只替换 infra 内的 Repository 实现，不改变页面查询接口。
- 数据库初始化、migration、读取和写入错误必须向上抛出；禁止静默吞掉错误后伪造成功状态。

## 3. 数据范围 【MUST｜必须遵守】

2026-09-03 扩展：`app_settings` 增加 `language_preference`（默认 `system`，枚举 `system | zh-CN | ja | en`）和可选 `height_cm`。身高为 cm、单小数，未设置 / 清除以缺少 key 表达。schema v4 为 `weight_records` 增加可空 `height_cm_snapshot`；每次正常录入、补录或显式编辑保存时，在同一事务读取当前身高并写入该条快照。迁移旧记录保持 NULL，修改 / 清除设置不回填旧记录。成年人推测 BMI 由 kg 和该条快照按需计算，不保存派生结果，不采集性别或年龄。

2026-09-04 扩展：schema v5 为 `weight_records` 增加内部不可变 `created_at`。它在首次成功保存时写入，后续编辑不改写，用于识别 A02 / A11 的目标进度起点；migration 将既有记录的 `created_at` 回填为原 `recorded_at`。画面使用的 `recorded_at` 改为每次明确保存的设备时间，编辑晨 / 晚重时仍保留原记录日与时段。

语言随页面自己的设置快照派生；不引入 Context、全局设置副本或新的存储方式。失效事件仍只携带 scope。语言切换与备份恢复后无提示核对提醒文案；斤的可用性由当前解析后的 App locale 决定；非中文界面把已保存的 jin 偏好临时显示为 kg，不覆盖该偏好，不改写体重与身高快照。身高与快照遵守体重同样的本机、路由与日志边界。

加密逻辑文档 dataVersion 升至 3，包含语言、当前身高、逐条身高快照和不可变 `createdAt`；支持当前加密 envelope 内 dataVersion 1 / 2 文档，旧文档按其原 `recordedAt` 补齐 `createdAt`，不将当前身高填入旧记录。恢复逐条保留快照与创建身份；旧 KDF 的拒绝规则不变。

首版只持久化完成已批准流程所需的最小字段：

- 首次引导是否完成。
- 可选的目标体重；新安装时不存在该设置，表示“未设置”，不得由 Repository 返回合成默认数字。
- 晨间提醒与晚间提醒开关偏好，以及对应的 24 小时制 `HH:mm` 时间；默认分别为 `07:00` 与 `21:30`。SQLite 是提醒设置的事实源，系统通知中心中的排程是可从这些设置重建的派生状态，不另行落盘排程 ID。
- 体重显示与录入单位偏好；允许值为 `kg`、`jin`、`lb`，默认 `kg`。
- 按记录日与时段唯一标识的晨重、晚重、最后保存时间，以及仅用于目标进度身份的首次创建时间。

趋势折线、均值、波动、完成率、对比差值、洞察分类和 SVG 坐标全部是上述事实的可重建派生值，不新增趋势表、不缓存到 SQLite，也不把 Figma 示例值写入数据库。

体重记录唯一键为 `recording_date + period`。同一记录日同一时段再次保存必须更新原记录，不得插入重复事实。页面名称或 A02 / A04 / A06 状态不得落盘，这些状态必须由当天记录数量派生。

A15 删除当天记录只按经过校验的 `recording_date` 删除 `weight_records` 中该日全部时段，不修改 settings，也不新增软删除字段。一次 SQL 操作同时移除晨重与晚重；删除后统一发布该 `dateKey` 的 `weight-record` 失效事件。取消确认时不得调用 Repository，删除失败时不得返回或伪造成功。

A08 的当前体重按 `recording_date` 从新到旧读取最近一条真实记录；同一记录日优先晚间记录。没有任何记录时返回空值并显示未记录。目标体重输入保存时必须先转换为 kg 并规范化数字，整数或末尾小数点输入（例如 `58`、`58.`）统一保存为 `58.0`；空值和零不写入。

A03 / A05 新增记录不得由 Repository 或页面合成默认体重；输入为空时显示“未设置”且不允许写入，零与非法数字同样不允许写入。编辑已有记录只使用对应记录日与时段的真实记录初始化。

A02 与 A11 设置页目标卡共用同一目标进度派生，不新增起始体重字段或进度缓存。起始体重从 `created_at` 最早的真实记录派生，表示当前安装第一次成功保存的体重；编辑该记录时更新用于画面展示的 `recorded_at`，但不改写 `created_at`，因此修正起点数值而不改变起点身份。当前体重继续按 `recording_date` 从新到旧读取，同一记录日优先晚重；因此后来补录较早记录日不会冒充当前体重，也不会改写既有起点。目标体重来自统一 settings。百分比、剩余距离与是否达标全部在 kg 事实单位中通过同一个纯函数按需计算，不写回 SQLite；百分比限制在 `0%–100%`，最新记录变化时允许前进或回退。未设置目标或尚无任何体重记录时不得计算。

体重记录与目标体重的存储事实单位固定为 `kg`。`jin` 采用中国大陆市斤 `1 斤 = 0.5 kg`，`lb` 使用 `1 lb = 0.45359237 kg`；页面输入在 Repository 写入前转换为 `kg`，页面查询结果只在展示边界转换为当前有效单位。切换单位不得批量更新、复制或舍弃既有体重事实。

## 4. 记录日与时区 【MUST｜必须遵守】

- 记录日使用 `expo-localization` 提供的设备日历时区，不申请定位权限，也不根据 App 语言或国家代码推断时区。
- 每日提醒同样使用操作系统的设备本地时钟，不申请定位权限；App 启动和回到前台时重新核对语言、权限、开关、时间与系统排程，使设备时区或语言变化后的通知保持一致。
- 每日切换时间由 Expo 项目根目录 `mobile/.env.local` 中的 `EXPO_PUBLIC_RECORDING_DAY_START_TIME` 配置，格式固定为 `HH:mm`；未配置或格式无效时使用 `00:00`。示例文件固定放在 `mobile/.env.example`，不得放在仓库根目录误导 Expo 的加载位置。
- `00:00` 是生产记录日规则，直接使用设备当前自然日。非午夜值只用于开发时提前模拟下一次本地午夜：切换时间之前仍属于设备当天，到达切换时间后进入下一自然日；不得把测试前当天已有记录重新当成切换后的新日记录。
- App 在前台跨过切换时间，或从后台回到前台发现记录日变化时，今天页 Hook 必须一次性读取新记录日的设置与晨晚记录完整快照；不得先发布空记录再逐条补齐，也不得把上一记录日快照当成新日期显示。
- 录入页打开后必须锁定进入时的记录日。即使保存时已经跨过切换时间，也写回用户开始编辑的记录日，避免一次编辑落入错误日期。
- 新记录日开始时，Root 导航生命周期必须把 Today 的 A02 设为新的返回基点。正在显示的 A04 / A06 随新快照自动切换；已经打开的 A03 / A05 或其他 Root 全屏流程保持当前页面与锁定数据，但底层 Tabs 必须重置为 Today，使原生返回手势、Android 系统返回和页面返回最终落到新记录日 A02。停留在其他一级 Tab 时不强制打断，点击底部 Today 后进入新记录日状态。

## 5. 启动与页面判定 【MUST｜必须遵守】

- A01 只在当前安装首次引导未完成时显示。引导完成后重启 App 不得再次显示 A01。
- 冷启动先等待字体，并在 `/` 通过 Repository 完成 migration 与引导设置查询后决定 A01 或今天页；入口判定前保持原生 Splash。
- 正确入口 route 提交后再隐藏原生 Splash。Root 全屏页面自己的完整查询尚未完成时，只能显示与 Splash 连续的数据中性品牌占位，不得短暂显示猜测状态。四个一级 Tab 在主界面建立时预挂载并提前首查；Tab 内极短的未完成查询只保留同背景中性壳层，不得显示 BrandMark，避免首次切换被误认为 App 重启。
- 完成首次引导后的每次正常 App 冷启动都必须丢弃上一进程恢复的 Root 页面栈，并以当前记录日 Today 为唯一基础 route；不得重新显示上一进程的 A03 / A04 / A05 / A06。经校验的初始本地通知点击可以在 Today 基础 route 提交后再 push 当前记录日 A03 / A05。
- 今天页首个快照必须同时包含设置、当前记录日的完整晨晚记录、前一记录日晚重、首次成功保存的体重与最近记录日体重；不得出现 A02 瞬间跳到 A04 / A06，或目标进度从猜测值跳到真实值的闪烁。
- 设置页首个快照必须原子返回设置、首次成功保存的体重与最近记录日体重；设置或体重记录失效事件均触发设置页自行重查，A11 不保存或缓存第二份目标进度事实。
- 今天页状态只从同一个原子快照派生：0 条记录为 A02，1 条记录为半完成态，2 条记录为 A06。只有晚重的逆序半完成态必须保留真实记录并提供补录晨重与编辑晚重的入口，不得伪造晨重或错误显示 A06。

## 6. 写入与内存一致性 【MUST｜必须遵守】

- 保存引导、目标体重或体重记录时，必须先等待 SQLite 写入成功，再更新可见内存状态或执行返回导航。
- A11 的晨间与晚间提醒开关必须分别调用 `reminderService` 的类型化接口。开启时先确认权限并创建系统排程，再通过 Repository 原子保存对应的 enabled 与原 `HH:mm`；关闭时先取消对应排程，再原子保存关闭状态且不得清除时间。系统操作或 SQLite 任一步失败都必须报告失败，并尽力恢复操作前排程，不得向页面伪造成功。
- A01 的开关保持页面本地暂存，在用户点击“开始记录”时由 `reminderService` 一次处理授权、晨晚排程与 `completeOnboarding`；从 A01 进入提醒时间子页时，引导未完成状态只保存时间与偏好，不提前申请权限或创建排程。原生返回 A01 后由设置查询重新显示最新值，不得使用 Context 同步这些设置。
- 已完成首次引导后，权限拒绝、撤销、尚未确认或平台不可用时不得保留“已开启但实际无排程”的可见状态：取消对应系统排程并通过 Repository 保存关闭状态，原时间继续保留。A01 完成前的开关仅为本次引导的本地选择，不代表排程已建立；启动 / 回前台核对权限时禁止主动弹出权限框，只有用户明确开启提醒或完成带开启提醒的 A01 时才可申请。
- 同一次保存只允许通过 Repository 写入一次。Repository 成功后只发布不含业务值的 scope / `dateKey` 失效事件，仍在内存中的相关页面自行重查；不得用 Context 镜像、转发或手工拼接数据库状态。
- A15 删除必须先等待 SQLite 删除成功，再返回历史页；同一操作只允许执行一次。删除成功后发布所选 `dateKey` 的体重记录失效事件，使历史、今天、趋势与设置页按各自查询范围重算。起始体重仍从现存记录中最早的 `created_at` 派生，因此删除原首条记录后自然切换到下一条，记录全部删除后回到无进度状态。
- 禁止把体重值、目标体重、完整记录时间或数据库 row 写入 route params、日志和埋点。
- 日期与页面可见的 `recordedAt` 在 Repository 边界进行验证和复制，不把可变 `Date` 实例或未经验证的数据库字符串直接暴露给页面；仅备份合同携带内部 `createdAt`，用以跨恢复保持目标起点身份。
- 加密图片恢复必须先完整验证并构造 SQLite 无关的 `AppBackupSnapshot`，再调用 Repository 的单一恢复方法；该方法在一个事务内清空并重建设置与记录，成功后只发布不含业务值的全局失效事件。任何验证、解密或事务错误都不得发布成功事件，也不得留下部分恢复的数据。

## 7. 本地通知派生状态 【MUST｜必须遵守】

- 晨间与晚间排程使用固定、互不冲突的标识；重新开启或修改时间必须先替换同一时段旧排程，禁止累积重复通知。
- Android 由 `expo-notifications` manifest 自带的 `RECEIVE_BOOT_COMPLETED` 在设备重启后恢复既有本地排程；该普通 manifest 权限不弹出授权框，也不得扩展为后台上传或远程任务。
- 通知 payload 只允许保存用于内部校验的固定类型标记与 `morning | evening` 时段，不得包含体重、目标体重、记录日、提醒时间、数据库主键、设备标识或用户标识。
- 通知文案按当前 App 语言在排程时写入；系统语言变化后，App 下次启动或回前台时使用新语言重建已启用排程。
- 前台收到通知时允许使用系统默认声音与 banner / notification list，不设置 App badge。点击通过统一启动生命周期校验通知来源与首次引导状态，再按设备记录日进入对应 A03 / A05；route 仍只携带经过校验的 `dateKey`。
- `expo-notifications` 的 config plugin、Android 通知图标 / 品牌色与默认 channel 属于原生构建配置；安装或修改后必须重新生成 development / production build，不能仅依赖 JavaScript 热更新验证。
- 首版不声明 Android `SCHEDULE_EXACT_ALARM` 特殊访问权；无 exact-alarm 能力时接受 Expo / Android 的 inexact alarm 降级，系统省电策略可能小幅延后提醒。绝对准点若成为硬性需求，必须另行批准特殊权限、系统设置引导与 Play 发布影响，不能在页面或 adapter 中偷偷扩大权限。

## 8. Migration 与可替换性 【MUST｜必须遵守】

- 使用 SQLite `PRAGMA user_version` 管理 schema 版本；migration 必须按版本顺序、在事务中执行。
- schema v2 曾为已取消的 A07 建立可丢弃缓存表；schema v3 必须通过事务内 migration 删除该表，以兼容已经运行过开发版本的设备。不得通过清库或降低 `user_version` 模拟回退。
- 已发布 schema 不得通过删除数据库或清空用户数据来“升级”。
- Repository 接口不得暴露 `SQLiteDatabase`、statement、row、transaction 或 SQLite 专属错误类型。
- 新增字段或查询时，先扩展领域接口与 migration，再由页面专属 Hook 使用；禁止为赶页面进度在调用处临时写 SQL。
- schema v5 新增 `created_at` 并在迁移中以旧 `recorded_at` 回填；新写入在首次保存时写入两者，UPSERT 编辑只能更新 `recorded_at`、体重与身高快照，不得改写 `created_at`。

## 9. 加密图片备份与恢复 【MUST｜必须遵守】

- 备份保存版本化的逻辑领域快照，不复制 SQLite 主文件、WAL、表结构或 SQL。当前快照只包含 `AppSettings` 和经过规范化的全部晨晚体重记录（包括其不可变首次创建时间）；趋势、进度、洞察和图表坐标均不进入备份，恢复后按需要重新生成。
- 新生成备份使用低成本 salted SHA-256 口令派生：随机 16-byte salt、固定 domain separation 和一次原生 SHA-256，随后使用 AES-256-GCM（随机 12-byte nonce、16-byte tag）。KDF 标识、参数、密文长度与 salt 位于认证 header，header 同时作为 GCM additional authenticated data。该选择基于体重与设置属于普通本地个人数据，并明确优先保证移动端生成 / 验证速度；它可以避免图片内容被直接读取并检测错误口令，但不定位为可抵御离线字典猜测的高安全口令存储。不得把口令、派生 key 或明文快照写入文件、SQLite、日志、Analytics 或 Crash reporting。
- 生成与恢复只接受当前 salted SHA-256 KDF 标识和固定参数组合；旧 KDF、未知 KDF 或参数被修改的 envelope 一律作为无效备份拒绝，不执行旧格式迁移或兼容解密。当前格式继续使用 AES-GCM 认证、载体完整性与错误归一化规则。
- 图片载体固定为 App 生成的 1024 × 1365 RGBA PNG，画面包含正式 `mobile/assets/images/icon.png`、按生成时 App 当前语言选择的品牌信息与原图保管提示，以及中立数字格式的备份时间。可见文字不是恢复格式的一部分；恢复只依赖固定尺寸、加密 envelope、像素载体与完整性摘要，因此新增本地化文字层不得改变旧备份的恢复能力。密文以 RGB least-significant-bit 方式嵌入；加密文档还保存对“尺寸 + 屏蔽嵌入位后的全部像素”的 SHA-256 摘要，因此嵌入区和其余像素都必须通过完整性校验。
- 修改文件名、相册位置或不改变像素的文件元数据不影响恢复。裁剪、旋转、滤镜、标注、截图、重采样、格式转换和社交软件图片压缩会改变尺寸或像素，必须拒绝恢复。产品不承诺经过微信 / LINE 普通图片链路后仍可恢复；只能通过原图或文件方式传输。
- 导出使用至少 12、最多 128 个 Unicode 字符的口令，并要求二次输入一致。口令只在当前生成 / 验证操作的内存中使用；成功后页面立即清空输入。UI 不提供找回或重置口令，因为 App 从未保存口令。
- 生成后的 PNG 先写入 App cache 供页面预览；离开页面或生成新备份时尽力删除旧 cache 文件。只有用户点击保存按钮后才调用系统相册写入接口并申请 write-only 权限。选择恢复图片使用系统图片选择器，不为浏览整个相册申请广泛读取权限。
- 恢复先限制文件大小、PNG 类型、固定尺寸和格式版本，再执行 KDF；口令错误、密文损坏或嵌入像素被改动不得泄露更细的认证原因。验证成功后展示摘要和覆盖警告，只有二次确认才调用 Repository。恢复事务成功后重新协调本地提醒；提醒协调失败不得回滚已经完整提交的数据，但必须向用户显示提醒需重新确认的警告。
- `mobile/features/data-backup/backupImageModule.ts` 是页面、Hook 与 UI 唯一允许依赖的备份公开模块；上层只调用它暴露的生成、验证、恢复、选择、保存、清理、口令校验和错误判定方法，所需类型与口令长度常量也只从该公开模块导入。`mobile/features/data-backup/data/encryptedBackupImageModule.ts` 是逻辑快照与加密 PNG 之间唯一的编解码边界，只暴露 `encrypt` / `decrypt`，其密码学、文档、载体与 PNG helper 均为实现细节。只有 `infra/app-data/sqlite/` 私有实现目录可以为导出 / 恢复编写 SQL，图片模块不得导入 `expo-sqlite`。

## 10. 开发期数据库检查 【MUST｜必须遵守】

- 当前数据库名固定为 `weight-journal.db`。Expo SQLite 默认目录在 iOS 为 App Data Container 的 `Documents/SQLite`，Android 为 App 私有目录 `files/SQLite`。
- Development 模式下 `openDatabaseAsync` 会把当前连接注册到 Expo SQLite Database Inspector，可优先用 Expo DevTools 做临时只读检查；需要 DataGrip 的完整 SQL 浏览能力时再导出文件快照。
- DataGrip、DB Browser for SQLite 等桌面工具只允许打开从 development build 沙盒复制出的只读快照，不得直接修改运行中 App 的数据库。业务写入仍必须全部经过 Repository，否则失效事件、验证规则和迁移约束都会被绕过。
- 数据库启用 WAL；导出前优先停止 App，并将同目录可能存在的 `weight-journal.db-wal`、`weight-journal.db-shm` 与主文件一起复制到同一个快照目录，避免桌面工具看到尚未合并的旧状态。
- iOS Simulator 可先执行 `xcrun simctl get_app_container booted <BUNDLE_ID> data` 获取容器路径，再复制 `<容器>/Documents/SQLite/weight-journal.db*`。真实 iPhone 使用 Xcode Devices and Simulators 下载 development build 的 App Container 后，在 `AppData/Documents/SQLite` 中取得快照。
- Android development build 的实际路径为 `/data/user/0/<ANDROID_PACKAGE>/files/SQLite/`；停止 App 后可使用 `adb exec-out run-as <ANDROID_PACKAGE> cat files/SQLite/weight-journal.db > weight-journal.db` 导出主文件，并在存在时用同样方式导出 `-wal` 与 `-shm`。非 debuggable release build 不保证允许 `run-as`，不得为了查看数据库降低正式包安全配置。
- iOS Bundle ID 与 Android package 均固定为 `com.weight.journal`；上面的开发期导出命令使用该值替换 `<BUNDLE_ID>` / `<ANDROID_PACKAGE>`。
