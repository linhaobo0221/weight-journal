# 启动失败排查

**历史记录：以下诊断及临时 v2 兼容方案，已被同日产品方最新授权的 [新数据库 v1 与 Splash](startup-and-database-v1.md) 替代。当前实现丢弃已知旧数据并建立独立的新 v1，不再运行本文的旧表保留/升级分支。以下检查结果仅对应当时的修复。**

2026-09-07，产品方反馈启动后显示“暂时无法启动”。截图证明 AppBootstrap 的失败分支被触发，不能单凭此图判断字体或 SQLite 的具体原因。

## 首轮诊断范围（实施前）

- 复用 AppBootstrap 的初始化与重试入口，分别为字体加载和本地设置读取记录开发环境诊断；错误分类保持在 startup 内，不新增通用日志框架、Provider 或状态管理。
- 路径为启动/重试 → 现有并行字体加载与 readSettings → 固定阶段、错误分类及原生方法标识 → 现有启动失败反馈。原始异常继续抛出，不能捕获后返回空设置冒充成功。
- 已搜索 startup、settings、shared 和公开入口，未发现现成的脱敏启动诊断实现。
- 本阶段不变更数据库名、表、字段、约束、版本、迁移或写入时点；不读设备数据库，不删除、重置或跳过已保存数据。仍然只有最后通知权限页提交用户设置。
- 仓库旧代码使用 weight-journal.db，新实现使用 daily-weight.sqlite；仅从源码不能认定为旧库重名冲突。现有 Metro 日志没有记录该异常，原因是初始化 catch 丢弃了错误。
- 日志仅在开发环境输出固定诊断码和公开原生方法名；不输出原始异常、SQL、数据库路径、用户设置、体重或堆栈。正式版不输出。
- 按项目要求仅静态、类型与 iOS/Android bundle 检查；实际运行由产品方确认。读取已有 Metro 日志用于排查，不启动或操作设备。

## 已取得的运行日志

补充诊断后，现有 Metro 日志收到 settings / SQLITE_TABLE_MISSING，定位到设置数据库读取；没有字体失败记录。随后元数据诊断确认 version = 1、table = false；旧初始化跳过建表后直接进入 SELECT，确定为“只检查版本、不检查实际 schema”的就绪判断缺陷。版本标记为何早于表存在尚无历史证据，不归因于字体、旧库冲突或 Expo Go 不支持 SQLite。

## 已确认的旧结构

随后守卫正确阻止了对非空 schema 的自动补建。只读元数据显示当前库中只有 app_preferences 表，列为 id INTEGER PRIMARY KEY 和 language TEXT，版本为 1。这是早期语言设置遗留结构，与新 app_settings 使用了相同库名及版本号；已知提交历史中的另一旧库 weight-journal.db 不参与此问题。此前“空 schema 补建”只是排查中的保守分支，未在此库执行写入。

## 最终修复方案（数据库修改前）

- 使用 daily-weight.sqlite，目标 schema 版本改为 2。app_settings 的十八个字段、类型、CHECK、主键与索引保持原始引导合同；此次不增加用户字段。
- 启动/重试先读版本与 sqlite_master；结构验证仅查询元数据及 LIMIT 0 的列可用性，不返回用户记录。
- v0 空库：单事务创建 app_settings，设置 user_version = 2。
- v1 且只有已确认的 app_preferences(id INTEGER PRIMARY KEY, language TEXT)：保留旧表和全部行，单事务创建 app_settings、设置版本 2。不复制旧语言行到正式设置，不把未完成的旧流程冒充已完成引导；当前代码不再读取或写入旧表。
- v1 已有当前完整 app_settings：先验证所需列可查询，再单事务把版本提升到 2；已有设置行、完成时间和提醒偏好全部保留。
- v1 空库：同样补建空表并提升到 2。v2 有完整 app_settings 直接复用；超前版本、缺列或其他未知结构拒绝自动改造，不清库、不 DROP、不覆盖数据。
- 事务内再次检查版本与结构，保证重入不重复建表；提交后读连接重新验证就绪。迁移只含 SQLite 操作，仍通过 withExclusiveTransactionAsync 执行。
- 引导过程仍只编辑内存；只有最后通知页任一操作写入整套新设置与完成标记。新建空表不会写入身高、目标预览或设置种子行。
- 复用现有 settings adapter、启动并行加载与重试。inspectSchema 表达版本/结构 invariant；未引入 Repository、通用迁移框架、其他存储或依赖。
- 排查用的元数据日志移除，仅保留开发环境固定启动失败码与 schema 初始化完成事件。正式版不输出这些日志。

## 修复结果与检查

现有 Metro 会话收到 [settings:schema-initialized]。该事件只会在迁移 COMMIT 完成、读取连接再次确认版本与全部所需列之后输出，证明本次旧结构已走通初始化。Codex 仅读取用户正在运行的 App 已有日志，未启动、操作模拟器或设备；该观察不等于页面视觉、重启恢复或其他数据库故障场景全部验收通过。

| 检查 | 结果 |
| --- | --- |
| 格式 / 静态 | npm run check 通过，124 个文件 |
| TypeScript | npm run typecheck 通过 |
| 数据保留审查 | 原始 CREATE TABLE 定义逐字保持；LIMIT 0 验证全部 18 列；迁移无 INSERT、UPDATE、DELETE、DROP 或 ALTER；业务 DML 与最终提交流程未改 |
| 迁移分支源码审查 | v0 空库、v1 旧语言表、v1 完整设置表、v1 空库、v2 已就绪、未知/超前版本及失败重试分别核对 |
| iOS bundle | 通过，Hermes 3,339,192 bytes |
| Android bundle | 通过，Hermes 3,513,044 bytes |
| 打包内容 | 两端各 103 个本地 TS/TSX/JSON 与工作区 sourcesContent 完全一致 |
| 变更范围 | 三个发布配置、package/lockfile、字体、翻译和引导草稿/提交逻辑保持；git diff HEAD --check 及新文件行末空白检查通过 |

导出命令：在 mobile/ 执行 npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-startup-fix。仅有终端 NO_COLOR / FORCE_COLOR 环境提示。按产品方要求，未运行测试、原生编译、模拟器或实机操作；实际画面、重新启动和最终提交仍由产品方确认。
