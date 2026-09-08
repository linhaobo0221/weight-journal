# 设置主画面

本次按产品方提供的设置主画面实现。目标体重、身高、体重单位、晨晚提醒、语言和数据与隐私按三语 Figma 展示；设置加入已有五项 Tab 导航。目标卡片的编辑进入独立的 [目标体重编辑页](settings-goal.md)，身高行进入 [身高编辑页](settings-height.md)，单位行进入 [体重单位页](settings-unit.md)；其他编辑页和备份恢复尚未接入，相关入口保留设计外观并标记为不可用，不跳转到首次引导或修改引导草稿。

## 数据与提交合同

继续使用 daily-weight-v1.sqlite / schema 2。app_settings 的完整字段、主键和约束沿用 [引导设置合同](onboarding-completion.md#实施前数据库设计)；weight_records 沿用 [记录合同](weight-recording.md#实施前数据方案)。不新增表、列、默认值、索引、迁移或持久化缓存，不清理已有数据。启动仍由既有数据库 owner 检查结构。

- 主画面读取 AppSettingsProvider 的 SQLite 快照；重新聚焦、回到前台和当地日期变化时重新读取设置与记录。体重查询复用 records 的 readDayRecords，单条 SELECT 提供截至当地今天的首次与最新真实记录，不使用趋势 / 日历 mock。
- 启动 / 前台的系统通知核对完成后，Provider 再从 SQLite 读取最新快照，沿用读取代次发布，避免页面同时读取设置时丢失本次权限更新。
- 目标显示按已保存整数克与当前单位换算；距离为最新记录与目标的绝对差。进度复用今天的公式与缺测含义：首次 / 最新 / 目标任一缺失则不填充。未填写身高或目标显示缺省符号，不把 Figma 示例作为用户数据。
- 进入页面、切换 Tab、返回、滚动不写偏好。晨晚开关是本页唯一的设置写入口：点击后提交明确的目标布尔值，不能在失败重试时再次反转。

| 更新字段 | 类型与约束 | 写入时点 |
| --- | --- | --- |
| morning_reminder_enabled 或 evening_reminder_enabled | INTEGER NOT NULL，CHECK 0 / 1 | 用户点击对应开关后 |
| notification_sync_state | TEXT NOT NULL，pending / synced / error | 偏好事务内记 pending；事务外完成系统协调后记录真实结果 |
| notification_synced_at | INTEGER / NULL，Unix 毫秒 | 偏好事务内清空，协调完成后更新 |
| updated_at | INTEGER NOT NULL，正 Unix 毫秒 | 本次实际更新时 |

开关通过独占事务读取并校验 id=1 的完整已保存设置，再只更新所选 enabled 字段和安排状态。其他时段、两个当地分钟、语言、单位、身高、目标、引导完成时间与权限选择保持原值；缺少设置行时失败，不插入新行。布尔值与时段在 API 入口验证，SQL 参数化绑定，字段名仅由受控时段决定。

COMMIT 并回读确认后才发布开关状态；随后复用已有串行 refreshNotifications，重新读取 SQLite 和系统权限，更新两个稳定标识的本地通知，再重读设置。系统权限 / 排程不进入 SQLite 事务，拒绝授权不能关闭偏好，也不自动请求权限。启用提醒但系统未允许时显示说明并提供系统设置入口；状态未知和安排失败分别提示并允许重新核对。

协调时先撤销用户明确关闭的时段，再安排仍启用的时段，避免某一时段的安排失败阻止另一时段的关闭。权限未知时仍可撤销明确关闭的提醒，但保留仍启用时段的现有安排，不把 unknown 当成拒绝；仍有启用时段则记录协调失败并允许重试。全部关闭时，无论权限是否已知，只有撤销成功才记 synced；撤销失败仍显示错误。

提交期间同步加锁并禁用两只开关，阻止快速重复提交。写入或回读失败保留原有快照和明确的待提交命令，提供重试，不宣称事务已回滚或保存成功；重复执行同一目标值幂等。系统安排失败不撤销已保存偏好，持久化 error 状态由重试、启动或前台协调恢复。读取使用请求代次清理迟到结果，失败保留旧快照；卸载后不更新页面状态。

## 复用与呈现

使用现有 AppText、InlineErrorNotice、单位与时间格式化、MotionPreferences、AppTabBar 和统一 slide。目标进度纯函数归属 records 的公开模型，由今天和设置共用。开关视觉与动效抽至 shared 的 SwitchTrack / useToggleMotion / toggleSwitch，原 ReminderToggle 同次迁移；业务行和保存流程仍留在各自 feature。

页面正文随真实内容、内距和间距排版，底栏只由 Tab navigator 持有；真实上下安全区各处理一次。系统大字号、长数值或小屏时允许自然增高和滚动，不以固定文字高度、minHeight 或自动缩字裁切内容。三语主文案取对应 Figma；缺测、保存失败、权限和未接入入口说明属于功能补充文案。

## 验证范围

Codex 仅执行格式 / lint / 代码规约、TypeScript、文案与数据边界静态复核及 iOS / Android Hermes bundle。原生视觉、开关手感、屏幕阅读、权限跳转、离线保存与重启、通知协调和失败重试由产品方验收；bundle 通过不代表这些运行行为已验收。
