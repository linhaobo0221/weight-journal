**语言、选填身高与逐次推测 BMI：UI 与实现记录**

2026-09-03 · 第三版及后续修正 · 按产品方最新指示，先更新 Figma 第 10 页，再实现 App。A06 排版以本日复审后批准的双指标卡与单一完成标题为准，见[实施记录](design/bmi-layout-review-2026-09-03/implementation/README.md)。

本版面向成年人，只保留选填身高；首次设置、设置页及身高编辑页不显示 BMI 预览。每次保存晨重、晚重或历史补录后，在当天完成状态与历史详情显示该条记录的「推测 BMI」。本次功能以外，Figma 与 App 有差异时继续以既有实现为准。

[查看 Figma 第 10 页](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=358-2)：`10 · Language, Height & Estimated BMI`。画面里的 170.0 cm、61.8 kg、62.4 kg 是设计示例，新安装不填入示例资料。

| 画面 | Figma 节点 | 本地设计预览 |
| --- | --- | --- |
| 首次设置，中文 | [358:3](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=358-3) | [预览](design/language-height/onboarding-zh.png) |
| 设置，已填身高 | [358:47](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=358-47) | [预览](design/language-height/settings-zh.png) |
| 语言选择 | [358:121](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=358-121) | [预览](design/language-height/language-picker.png) |
| 身高编辑 | [358:151](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=358-151) | [预览](design/language-height/height-filled.png) |
| 首次设置，英文 | [366:2](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=366-2) | [预览](design/language-height/onboarding-en.png) |
| 身高未填写 | [366:77](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=366-77) | [预览](design/language-height/height-empty.png) |
| 晨晚记录均完成，最新批准 | [415:286](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=415-286) | [预览](design/bmi-layout-review-2026-09-03/preferred-zh.png) |
| 历史单日详情 | [370:84](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=370-84) | [预览](design/language-height/history-day-detail.png) |
| 当天只完成一次 | [370:140](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=370-140) | [预览](design/language-height/today-partial.png) |
| 历史详情，英文 | [383:18](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=383-18) | [预览](design/language-height/history-day-detail-en.png) |
| 身高编辑，日文 | [383:79](https://www.figma.com/design/jjB1g4Dww7VZ9uFJAUp2nE?node-id=383-79) | [预览](design/language-height/height-ja.png) |

**界面与交互**

| 位置 | 本版实现 |
| --- | --- |
| 首次设置 A01 | 品牌右侧增加始终可辨认的 `Language` 入口；目标体重下增加「身高（选填）」及用途说明，未设置时显示空状态，可直接开始记录 |
| 设置 A11 | 偏好卡依次排列语言、身高、体重单位、晨间提醒、晚间提醒；普通设置行至少 56 pt。原冗余说明卡收为简短本地数据说明，为新增行留出空间 |
| 语言页 | 共用 `/app-language`；跟随系统、简体中文、日本語、English 四项。选中后先保存，再应用并返回来源页；失败停留并重试 |
| 身高页 | 共用 `/height`；厘米大数字、用途说明、现有数字键盘、保存按钮。身高可清除，空值和无有效改动时禁用保存；没有性别字段与 BMI 预览 |
| 今天只完成一次 A04 | 已保存体重下增加对应的「推测 BMI」；先录晚重时复用同样结构 |
| 今天两次均完成 A06 | 完成标题与计数、进度条合并；保留现有差额卡与晨晚节律。晨晚卡上行显示时段、时间与编辑，下方体重和推测 BMI 分成两个等宽指标区，标签在上、数值在下；卡高随实际字体自然增长 |
| 历史详情 A15 | 各晨晚体重卡增加「推测 BMI」和「录入时身高」，卡片至少 164 pt；英文长文与大字体允许自然换行 |

沿用当前米白背景、品牌绿、橙色按钮、字体、卡片、开关和数字键盘。新增说明使用 12/18 pt；主要操作区域至少 44 pt。小屏和系统大字体允许真实内容滚动；App 使用原生安全区和系统栏。

**三种语言**

| 偏好 | 解析规则 |
| --- | --- |
| `system`（默认） | 中文系统 → 简体中文；日文系统 → 日文；其余系统 → 英文 |
| `zh-CN` | 固定简体中文 |
| `ja` | 固定日文 |
| `en` | 固定英文 |

首屏与设置共用同一偏好。选择持久保存，无需重启；只有跟随系统模式受系统语言变化影响。界面文案、字体、日期格式、历史、趋势、备份、法律文本与已启用的本地提醒均使用解析后的 App 语言。语言选项使用各自语言名称与合适的 SC / JP / Inter 字体。

页面从自己已有的 Repository 查询中读取偏好；没有新建全局设置 Context，也不通过给导航树换 key 来重挂载。首屏未提交的提醒开关与编辑页输入保留。原生 App 名称与 OS 权限弹窗继续按系统现有规则显示。

日期格式化统一通过 `getIntlLocale` 为简体中文使用完整的 `zh-Hans-CN` 标识，避免部分 Android 运行环境把 `zh-CN` 回退成英文；持久化偏好仍为 `zh-CN`，日期和时间继续遵循设备日历时区。

2026-09-03 后续修正：是否允许「斤」由 App 当前生效语言判断。中文界面可选 kg / 斤 / lb，日文与英文只可选 kg / lb；跟随系统时使用解析后的 App locale。已保存的 jin 偏好在非中文界面临时显示为 kg，切回中文恢复原偏好；若另行保存 kg / lb，则以新选择为准。切换只改变显示与输入单位，不改写体重、身高快照、BMI、记录日、设备时区或提醒时刻。

| 语言 | 身高说明 | 数值标签 | 无计算依据 |
| --- | --- | --- | --- |
| 中文 | 仅用于推测 BMI，保存在本机，不上传。 | 推测 BMI 21.4 | 推测 BMI 未计算 |
| 日文 | 推定 BMI の算出に使用。端末内に保存し、送信しません。 | 推定 BMI 21.4 | 推定 BMI 未算出 |
| 英文 | Used to estimate BMI. Stored on this device only. | Estimated BMI 21.4 | Estimated BMI — |

身高统一输入 cm，最多三位整数和一位小数；规范化为一位小数的字符串。空值可跳过；0、负数、非有限值和非法格式不能保存。保存与清除成功后才返回；写入失败显示三语错误并保留输入。用途说明如实表达本地保存，主动创建备份时这些字段会随数据进入加密 PNG。

**推测 BMI 与历史规则**

成人公式为 `体重 kg ÷ (身高 cm ÷ 100)²`，不包含性别；本 App 不询问性别或年龄，不添加分类、儿童百分位或健康建议。[CDC 计算公式](https://www.cdc.gov/growth-chart-training/hcp/using-bmi/calculating-bmi.html)。统一由 `calculateEstimatedBmi` 从该条记录的规范化 kg 与身高快照派生，显示一位小数。例：170.0 cm、61.8 kg → 推测 BMI 21.4；62.4 kg → 推测 BMI 21.6。

| 操作 / 状态 | 处理 |
| --- | --- |
| 新增或补录体重 | 在同一 SQLite 事务中读取最新身高并与体重一并保存，避免使用页面旧资料 |
| 主动编辑并保存体重 | 只更新这条记录的体重和当前身高依据；记录日期与原测量时间沿用既有编辑规则 |
| 修改或清除当前身高 | 不改历史快照；之后保存的记录使用新的身高或空值 |
| 旧记录 / 未设置身高的记录 | 身高快照为 null；显示未计算或破折号，不回填当前身高，不显示 0 或示例值 |
| 恢复备份 | 恢复每条记录自己的身高依据；不把备份中的当前身高套用到历史记录 |
| 保存 / 恢复失败 | 事务整体回滚，不显示成功结果，不混合新旧资料 |

显示单位 kg / 斤 / lb 的换算与舍入不会反向影响 BMI。数值使用普通文字颜色；历史详情说明计算依据。清除当前身高不等于删除旧记录中保存的身高，旧记录及其依据通过既有删除记录流程移除。

**实现步骤与代码**

| 顺序 | 已落实的工作 | 主要位置 |
| --- | --- | --- |
| 1 | 先完成第 10 页成人、身高、三语推测 BMI 设计，登记获批节点与实现优先范围 | 本文、产品 / 存储文档、App 专属规约 |
| 2 | 设置增加语言和身高；数据库 schema v4 增加可空的逐条身高列，旧行保留 null | `mobile/infra/app-data/` |
| 3 | 统一语言解析，接入各页面已有查询、日期、字体和提醒协调 | `useAppTranslation`、`profileSettings`、`reminderService` |
| 4 | 实现两处入口、共享语言页和身高页，复用选项卡与数字键盘 | `mobile/features/onboarding/`、`mobile/features/settings/` |
| 5 | 接入每次记录保存、半完成 / 完成、历史详情的推测 BMI | `mobile/features/today/`、`mobile/features/history/`、`calculateEstimatedBmi` |
| 6 | 逻辑备份版本升级到 2，兼容版本 1；同步本地资料说明和恢复覆盖文案 | `mobile/features/data-backup/`、三语 translations |
| 7 | 验证迁移、逐条快照、恢复回滚、通知语言、三语布局与原生返回流程 | 相邻 Vitest 测试、模拟器验收 |

| 领域字段 | 类型 / 默认 |
| --- | --- |
| `AppSettings.languagePreference` | `system / zh-CN / ja / en`，默认 system |
| `AppSettings.heightCm` | 厘米十进制字符串或 null，默认 null |
| `AppWeightRecord.heightCmSnapshot` / `AppBackupRecord.heightCmSnapshot` | 此次保存使用的厘米身高，允许 null |

没有独立存储 BMI 结果，也没有性别字段。保存体重命令不接受来自 UI 的身高快照；持久化层负责在事务内取得最新设置。所有事实继续经「页面 → 查询 Hook → Repository → SQLite」流转，成功后只发布既有的 scope/dateKey 失效事件。

新备份逻辑版本为 2，加密 envelope 和既有 KDF 支持范围保持原有约定。读取逻辑版本 1 时，语言补 system、当前与历史身高补 null；版本 2 字段缺失或非法则拒绝恢复。恢复仍需既有的覆盖确认，并在单一事务中写入设置和每条记录。恢复后重新读取已恢复的语言，协调现有通知排程；切换语言本身不额外申请通知权限。

**验证记录**

- 业务测试覆盖三语与系统优先级、按 App 语言限定斤及临时 kg 回退、BMI 公式、缺失值、实际 SQLite v3 → v4 迁移、顺序保存时的身高快照、清除与编辑隔离、恢复事务回滚、旧备份兼容、新备份字段校验和通知语言重新解析。
- 加密 PNG 的现有端到端单元测试已扩展到新的当前身高、不同历史身高及语言偏好，保持原有认证与篡改检测。
- SQLite 集成测试通过 Node 内置 `node:sqlite` 执行生产 SQL，仅适配 Expo 的异步调用接口；当前测试环境为 Node 25.8.1。没有增加 App 运行依赖。
- `npm run ci`（Biome → Vitest → TypeScript）通过：17 个测试文件、115 项测试；原生验收结果登记于 [V-029](rules-validation.md#v-029手动语言选填身高与逐条成人推测-bmi)。

实际 App 截图：iOS 的 [英文设置](design/language-height/implementation/ios-settings-en.png)、[英文今天完成](design/language-height/implementation/ios-today-completed-en.png)、[中文历史详情](design/language-height/implementation/ios-history-detail-zh.png)、[日文身高大字体](design/language-height/implementation/ios-height-ja-large.png)；Android 的 [中文半完成](design/language-height/implementation/android-today-partial-zh.png)、[中文今天完成](design/language-height/implementation/android-today-completed-zh.png)、[英文设置](design/language-height/implementation/android-settings-en.png)、[英文历史详情](design/language-height/implementation/android-history-detail-en.png)。

原生验收使用独立测试设备及虚构的 170.0 cm / 61.8 kg / 62.4 kg 资料，不触碰现有用户数据库。iOS 使用 Expo Go 验证 JS 界面与其内置模块；Android 因 Expo Go 的通知模块限制，使用临时目录生成的原生调试包。正式发行包的 OS 权限文案与商店发布不属于本轮交付。

2026-09-03 手机审阅补充：按产品方要求，删除历史详情晨重卡的「精度 0.1 kg」说明及日英对应文案，不保留空说明节点。删除后重新通过 `npm run ci`，并在独立 iPhone 16e 模拟器上逐一操作中日英身高输入、保存、晨晚记录与历史详情，确认各语言的推测 BMI 为 21.4 / 21.6，历史说明已移除。[本次实际 App 截图索引](design/language-height/review-2026-09-03/README.md) 包含每种语言的身高输入、首次设置保存后、设置页保存后、今天完成、历史详情，共 15 张；另保留中文未输入身高的空状态。图片为原始模拟器截图，没有使用 Figma 导出替代运行画面。


**2026-09-03 语言单位与完成卡修正**

产品方要求非中文界面隐藏斤，并重新整理 A06 体重下方的 BMI 布局。第 10 页 A06 `370:2` 的记录容器 `370:30` 已同步：晨晚卡 `370:31` / `370:40` 的标题行 `396:21` / `396:22` 放时段与编辑，数值行 `373:38` / `373:40` 放体重与推测 BMI。体重 22/28 pt、BMI 13/20 pt，沿用 16 pt 圆角、16 pt 横向内边距、现有白色表面与晨晚圆点、编辑箭头 SVG；没有新增基础组件或全局 Token。

| 实现位置 | 对应责任 |
| --- | --- |
| `CompletedWeightLog.tsx` / `.styles.ts` | 映射上述 A06 卡片，保留整卡可点击和原有测试 / 无障碍标识；长文与大字体换行 |
| `shared/utils/weightUnits.ts` / `.test.ts` | 使用解析后的 AppLocale 统一限定可选单位与有效单位；jin 偏好在非中文界面临时回退 kg |
| 首次设置、设置、单位编辑、体重录入、目标、今天、历史及趋势页面 / Hook | 所有单位调用都使用各页面当前 locale，避免只更新设置页而遗留旧单位 |

Biome、18 个测试文件的 123 项测试、TypeScript 和 Expo 公共配置解析已通过；[新版实际 App 截图](design/language-height/refinement-2026-09-03/README.md) 已归档，原生切换记录见 [V-030](rules-validation.md#v-030斤随-app-语言显示与-a06-记录卡重排)。

**2026-09-03 BMI 排版复审后的批准实现**

产品方随后批准了双指标卡与单一完成标题。A06 的最新视觉节点为中文 `415:286`、日文 `418:170`、英文 `418:283`；旧 `370:2` 只作为上一轮参考。App 已对应实现，并完成三语、双端、单位、未计算、大字体、窄屏及编辑返回验证。默认字号的 iPhone 16e 英文页面已消除轻微滚动；18 个文件的 123 项测试仍通过。最新[实际截图与原生适配说明](design/bmi-layout-review-2026-09-03/implementation/README.md)及 [V-032](rules-validation.md#v-032a06-获批双指标记录卡与单一完成标题)替代上一轮布局验收结论。
