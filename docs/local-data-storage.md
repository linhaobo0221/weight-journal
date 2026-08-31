# 本地数据与记录日策略

> `【MUST｜必须遵守】` 本文是 Weight Journal 首版本地持久化的事实源。任何页面、Hook 或后续功能若需读写这些数据，都必须遵守本文边界。

## 1. 已批准技术方案 【MUST｜必须遵守】

- 使用 Expo SDK 57 官方 `expo-sqlite` 保存首版本地结构化数据。
- 数据只保存在当前设备，不上传服务器，不发送给 Analytics、Crash reporting 或其他第三方 SDK。
- 当前不增加应用层数据库加密。此决定基于产品方已明确将体重数据视为普通本地个人数据；若未来增加账号、云同步、共享、医疗用途或合规要求，必须重新进行数据分类和存储评审。
- 数据库跟随操作系统的 App 沙盒与设备备份策略；首版不自行实现云备份、导入或跨设备同步。
- 数据保留到用户卸载 App、清除 App 数据，或未来获批的数据删除功能明确删除为止。当前设置页的删除入口仍不得伪造删除行为。

## 2. 模块边界 【MUST｜必须遵守】

- `mobile/infra/app-data/appDataRepository.ts` 是业务代码唯一允许依赖的本地数据接口；Repository 属于项目级 infrastructure，不属于任何产品 feature。
- `mobile/infra/app-data/sqliteAppDataRepository.ts` 是唯一允许导入 `expo-sqlite`、持有数据库名、schema、migration 和 SQL 的文件。
- `mobile/infra/app-data/appDataTypes.ts` 保存 Repository 对外的跨 feature 领域类型；`mobile/infra/app-data/recordingDay.ts` 保存记录日纯规则。上述 infra 文件禁止依赖 `features/*`、页面与 UI。
- 页面、route、Hook、Context、UI 组件及其他 feature 禁止直接导入 `expo-sqlite`，禁止拼写 SQL，禁止依赖 SQLite row 结构；React Context 还禁止承载或转发数据库事实与 Repository 方法。
- 上层只使用 Repository 暴露的类型化方法与领域对象。固定依赖方向为 `Page → shared / feature-specific query Hook → typed AppDataRepository → SQLite implementation`；跨 feature 查询 Hook 位于 `mobile/shared/hooks/app-data/`，单一 feature 语义 Hook 留在对应 feature。未来替换 SQLite 时，只替换 infra 内的 Repository 实现，不改变页面查询接口。
- 数据库初始化、migration、读取和写入错误必须向上抛出；禁止静默吞掉错误后伪造成功状态。

## 3. 数据范围 【MUST｜必须遵守】

首版只持久化完成已批准流程所需的最小字段：

- 首次引导是否完成。
- 目标体重。
- 晨间提醒与晚间提醒开关偏好，以及对应的 24 小时制 `HH:mm` 时间；默认分别为 `07:00` 与 `21:30`。当前只保存偏好，不代表已申请或建立系统通知。
- 体重显示与录入单位偏好；允许值为 `kg`、`jin`、`lb`，默认 `kg`。
- 按记录日与时段唯一标识的晨重、晚重、记录时间。

体重记录唯一键为 `recording_date + period`。同一记录日同一时段再次保存必须更新原记录，不得插入重复事实。页面名称或 A02 / A04 / A06 状态不得落盘，这些状态必须由当天记录数量派生。

体重记录与目标体重的存储事实单位固定为 `kg`。`jin` 采用中国大陆市斤 `1 斤 = 0.5 kg`，`lb` 使用 `1 lb = 0.45359237 kg`；页面输入在 Repository 写入前转换为 `kg`，页面查询结果只在展示边界转换为当前有效单位。切换单位不得批量更新、复制或舍弃既有体重事实。

## 4. 记录日与时区 【MUST｜必须遵守】

- 记录日使用 `expo-localization` 提供的设备日历时区，不申请定位权限，也不根据 App 语言或国家代码推断时区。
- 每日切换时间由 `EXPO_PUBLIC_RECORDING_DAY_START_TIME` 配置，格式固定为 `HH:mm`；未配置或格式无效时使用 `00:00`。
- 当切换时间不是午夜时，切换时间之前属于前一个记录日，到达切换时间后属于当前日。
- App 在前台跨过切换时间，或从后台回到前台发现记录日变化时，今天页 Hook 必须一次性读取新记录日的设置与晨晚记录完整快照；不得先发布空记录再逐条补齐，也不得把上一记录日快照当成新日期显示。
- 录入页打开后必须锁定进入时的记录日。即使保存时已经跨过切换时间，也写回用户开始编辑的记录日，避免一次编辑落入错误日期。

## 5. 启动与页面判定 【MUST｜必须遵守】

- A01 只在当前安装首次引导未完成时显示。引导完成后重启 App 不得再次显示 A01。
- 冷启动先等待字体，并在 `/` 通过 Repository 完成 migration 与引导设置查询后决定 A01 或今天页；入口判定前保持原生 Splash。
- 正确入口 route 提交后再隐藏原生 Splash。目标页面自己的完整查询尚未完成时，只能显示与 Splash 连续的数据中性品牌占位，不得短暂显示 A01、A02、A04 或 A06 的猜测状态。
- 今天页首个快照必须同时包含设置、当前记录日的完整晨晚记录及前一记录日晚重；不得出现 A02 瞬间跳到 A04 / A06，或 A01 瞬间跳到今天页的闪烁。
- 今天页状态只从同一个原子快照派生：0 条记录为 A02，1 条记录为半完成态，2 条记录为 A06。只有晚重的逆序半完成态必须保留真实记录并提供补录晨重与编辑晚重的入口，不得伪造晨重或错误显示 A06。

## 6. 写入与内存一致性 【MUST｜必须遵守】

- 保存引导、目标体重或体重记录时，必须先等待 SQLite 写入成功，再更新可见内存状态或执行返回导航。
- 同一次保存只允许通过 Repository 写入一次。Repository 成功后只发布不含业务值的 scope / `dateKey` 失效事件，仍在内存中的相关页面自行重查；不得用 Context 镜像、转发或手工拼接数据库状态。
- 禁止把体重值、目标体重、完整记录时间或数据库 row 写入 route params、日志和埋点。
- 日期与 `recordedAt` 在 Repository 边界进行验证和复制，不把可变 `Date` 实例或未经验证的数据库字符串直接暴露给页面。

## 7. Migration 与可替换性 【MUST｜必须遵守】

- 使用 SQLite `PRAGMA user_version` 管理 schema 版本；migration 必须按版本顺序、在事务中执行。
- 已发布 schema 不得通过删除数据库或清空用户数据来“升级”。
- Repository 接口不得暴露 `SQLiteDatabase`、statement、row、transaction 或 SQLite 专属错误类型。
- 新增字段或查询时，先扩展领域接口与 migration，再由页面专属 Hook 使用；禁止为赶页面进度在调用处临时写 SQL。
