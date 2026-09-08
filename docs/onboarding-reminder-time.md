# 晨晚提醒时间编辑

本文件的会话与保存合同针对首次引导；独立设置使用同一套 shared 时间控件，字段提交与通知更新见 [设置提醒时间](settings-reminder-time.md)。

最新布局合同：大时间靠左、垂直居中；小时 / 分钟滚轮数字按列水平、垂直居中，均取消固定段落行高。卡片按真实内容、内距与间隔排版，不使用 minHeight 凑高度；按 2026-09-09 [固定字号合同](typography-requirements.md)，时间预览保持 62 号 / 87 高区域，不随系统字号或容器宽度缩字。保留 38 行距与随内容排列的保存按钮，小屏和长文案需要更多空间时自然增长、允许页面滚动。详见 [数值对齐](shared-ui-patterns.md#数值对齐)。

提示卡按实际文字高度分配垂直对齐留白，正文超过设计文字槽时直接撑开；不锁死文字或整卡高度。滚轮标签以行高和上下对齐留白形成内容区域；图标、选中条及五行滚轮仍按各自固定几何处理。页面在内容可容纳时不强制回弹，真实溢出时保留滚动提示。

2026-09-07 产品方要求将提醒时间改为 Figma 双列上下滚轮，并实现 iOS 风格的中央放大、远离缩小、惯性与吸附。本方案在代码修改前记录；没有新增依赖或数据库写入。

## Figma 与范围

文件 YCvqTu5HwjEMYf5p2YEwTO，按 source 名称找到日英文案；三语采用中文共同几何，不复制三套页面。

| 页面 | 中文 | 日文 | 英文 |
| --- | --- | --- | --- |
| settings-morning-reminder / source 2:1536 | 104:645 | 108:5004 | 108:10168 |
| settings-evening-reminder / source 2:1602 | 104:688 | 108:5038 | 108:10202 |

已读取六页 design context、中文截图、Variables、中文双轮子节点 104:666 / 104:708 及两页 motion context（均为 nodes 空数组）。数字动画来自本次产品要求，不标作 Apple 私有参数或 Figma 关键帧。页面的旧 M02 短位移 / 淡入被项目全局 Native Stack slide 要求覆盖；此处按晨晚分别进入，不额外叠加整页或卡片入场动画。

| 节点 | 实现 |
| --- | --- |
| 104:654 / 104:697，107:1722 / 107:1725 | 复用 OnboardingHeader，标题 28 / 40，副标题 13 / 18，44 px 返回按钮 |
| 104:659 / 104:702 | 晨间杏色 / 晚间夜色的 142 px 时间预览卡，圆角 28；24 px 图标槽 / 20 px 原始太阳和月亮，时间 Inter 62 |
| 104:666 / 104:708，内部 104:667–104:680 / 104:709–104:722 | 同一小时 / 分钟滚轮；白色 242 px 卡片，中心选中条高 46 / 圆角 14，晨间杏色、晚间淡蓝 #EAF0F8；行距 38，静止五行，中央 28、相邻 21、最外两行半透明 |
| notice/info 102:181 的本页实例 | 同一提示卡、三语文案，16 px 横向留白 / 20 圆角；由内距、标题和居中的正文组成，长文本自然增高 |
| 104:684 / 104:726 | 复用 PrimaryButton，保存时间后返回提醒概览 |
| 状态栏 / Home / 设备外框、108:1791 / 108:1824 Tabs | 系统 UI 由设备负责。当前属于 onboarding 子流程，不创建尚未实施的五个正式 Tab，不改变完成后的入口 |

从现有晨 / 晚 ReminderCard 的时间与“更改时间”进入共用 /reminder-time 编辑路由，period 参数仅接受 morning / evening；非法参数返回提醒页。新页继承现有 Native Stack 守卫与 slide，不引入路由级 Modal 或第二套动画。保存、返回均回到提醒概览，保持 5 / 7 步骤。

## 数据设计与写入时点

沿用 daily-weight-v1.sqlite / schema 1 / app_settings。morning_reminder_minute 与 evening_reminder_minute 仍为 INTEGER、0–1439，当地墙钟分钟；默认 420 / 1260，开关字段独立。表、列、约束、索引、版本、迁移、数据库 adapter、通知排程与最终提交代码不变。

| 动作 | 状态变化 | SQLite |
| --- | --- | --- |
| 进入时间页 | 从所选时段的引导草稿初始化页面内滚轮；24 小时制、分钟精度 1 | 不读写 |
| 滑动、惯性、吸附、读屏增减 | 只更新当前编辑会话；两列循环，小时 23 ↔ 00、分钟 59 ↔ 00，分钟换圈不替用户改小时 | 不写 |
| 保存时间 | 先停止两列并取当前最近整数值，合成 hour × 60 + minute，只合并该时段 minuteOfDay 到 OnboardingDraftProvider，返回概览；保留该时段 enabled 与另一时段 | 不写 |
| 返回按钮、iOS 返回手势、Android 返回 | 放弃本次尚未保存的调整，原草稿不变 | 不写 |
| 后台 / Reduce Motion 切换 | 停止动画并对齐当前合法值；会话仍在时可继续编辑 | 不写 |
| 最后通知权限页任一选项 | 沿用 completeOnboarding 校验、权限请求 / 查询、全部设置单事务提交与完成标记 | 此时才统一落库 |

保存防快速重复导航；编辑会话卸载、离页后取消动画，过期回调不更新新会话。最终持久化失败仍由既有提交入口保留整份草稿并重试，详见 [最终数据库合同](onboarding-completion.md)。这两个页面当前只接入首次引导；未来正式设置页单项落库必须另行说明，不能把内存保存冒充数据库已保存。

## 实施前文件与复用审查

已搜索 ReminderPage / ReminderCard / useReminderController、所有时间格式和解析消费者、草稿 Provider、最终提交、shared 的基础组件 / Hook / Token、横向滑尺及其直接使用方。标题、按钮、图标、字体、原生 slide 可直接复用；当前无双列循环时间滚轮，原键盘输入将删除。

| 相对仓库路径 | 职责 |
| --- | --- |
| mobile/app/reminder-time.tsx、features/onboarding/constants/routes.ts、pages/OnboardingLayout.tsx | 极薄入口、路由常量、守卫下注册，沿用 slide |
| mobile/features/onboarding/pages/ReminderTimePage.tsx / .styles.ts | 组合标题、时间预览、双轮、说明与保存；小屏与长文本允许滚动 |
| mobile/features/onboarding/hooks/useReminderTimeController.ts | 校验时段、初始化编辑会话、保存 / 返回与生命周期编排；不接触 SQLite |
| mobile/shared/hooks/useTimePicker.ts、useTimeWheel.ts、useTimeWheelItem.ts | 循环滚轮、惯性 / 吸附、连续放大 / 颜色 / 透明度、取消及读屏；UI 线程更新 |
| mobile/shared/constants/timeWheel.ts、utils/timeWheel.ts | Figma 几何、工程动效参数、合法循环值 / 格式计算；替换旧输入解析 |
| mobile/shared/ui/TimeWheel.tsx、TimeWheelColumn.tsx、TimeWheelItem.tsx 及独立样式 | 双列共同选中背景、各列手势、复用的可视数字，禁止键盘和触摸焦点 |
| mobile/shared/ui/TimeReadout.tsx、InfoNotice.tsx 及独立样式 | 晨晚两种配色的实时只读时间与自然排版提示卡，现有 Figma 图标 |
| mobile/features/onboarding/pages/ReminderPage.tsx、hooks/useReminderController.ts、ui/ReminderCard.tsx / .styles.ts | 将原卡片输入换为进入编辑页，删除失效键盘 / 错误状态与样式；开关保持 |
| mobile/shared/constants/designTokens.ts、shared/i18n/translations/*.json | 增加已获批 Figma mist 颜色和三语时间页原文；移除不再使用的非法输入提示 |
| docs/shared-ui-patterns.md、app-development-workflow.md、ui-animation-requirements.md、onboarding-completion.md、mobile/AGENTS.md | 登记横向滑尺强制复用、时间轮合同、数据时点、当前事实与检查 |

动作路径：ReminderCard.onEdit → 概览 Controller 导航；垂直手势 → useTimeWheel 的 UI 线程位置 → 数字和预览；保存 → useReminderTimeController → 停止 / 读取两列 → 草稿 setter → 返回。只用 Headless Hook 隔离手势和页面生命周期、Controller 隔离会话 / 导航；没有多数据源或外部写入，不新增 Use Case、Repository、EventBus、状态机库或动画依赖。

## 动效与检查计划

选项根据未取整的连续位置由 21 渐变至中央 28 号，Regular / Medium 与颜色、透明度一起平滑过渡；中间选中背景与冒号固定。每列复用有界可视槽位，UI 线程更新位移和只读数字，不逐帧 setState 或更新 Provider。小时、分钟独立，1 分钟步进；轮内拖动优先于外层纵向页面滚动，页面其他区域正常滚动。

工程参数集中管理：纵向激活 4 px、激活前横向失败 10 px、速度上限 1800 px/s、deceleration 0.995；减速后最近行吸附 160 ms、cubic-bezier(0.2, 0, 0, 1)。再次触摸立即停旧惯性并接续当前位置。无震感。Reduce Motion 保留跟手，取消惯性 / 吸附补间 / 动态放大，只保留静态选中提示；后台、离页、卸载清理动画与过期回调。

Codex 仅运行修改文件格式、npm run check、npm run typecheck、数据范围 / 三语键 / 资源 / 样式分离 / 导航与取消路径静态审查，以及 iOS、Android Hermes bundle。原生编译、运行型测试、模拟器、实机、浏览器、帧率与手感检查仍由产品方负责。

## 实施后检查

| 项目 | 结果 |
| --- | --- |
| 目录、复用、控制流、样式分离 | 静态通过；晨晚共用一个编辑页和双轮 Hook，UI 只接收展示值 / 意图回调；新组件样式独立。原卡片键盘、解析、错误状态及对应三语键已删除 |
| 格式 / lint | 26 份新增 / 修改 TS、TSX、JSON 格式化；npm run check 通过（148 个文件） |
| TypeScript | npm run typecheck 通过；按锁定 RN 0.86 类型使用明确绝对定位属性，没有使用已移除的 absoluteFillObject |
| 三语 | 各 128 个叶子键，键集一致；新增 reminderTime 各 13 键，其中 12 项为 Figma 原文，wheelHint 是辅助读屏交互说明。24 项时段标题 / 标签 / 说明逐项匹配六张 Figma；其他既有文案保持 |
| 静态几何 / 数据 / 生命周期 | 五行中心在卡片内 y = 58 / 96 / 134 / 172 / 210，中央背景 y = 111 / 高 46；检查 1 / 1.25 / 1.5 字号缩放及每列七槽覆盖、负方向跨零与循环顺序。时间保持 0–1439；只有 save 合并当前时段 minuteOfDay，返回不调用 setter；停止 / 保存 / 旧回调的版本与卸载清理已审查 |
| 资源 / 变更边界 | 太阳、月亮、返回图标的 viewBox、路径、线宽和颜色与本次 Figma 导出一致，直接复用。65 份既有受保护路径保持，包括发布配置、依赖、lockfile、素材、数据库 / 启动、草稿 Provider、最终提交、原身高 / 目标滑尺与导航规则；本轮 32 个路径变动，暂存区保持，无暂存或提交 |
| iOS Hermes bundle | 通过，3,418,436 bytes |
| Android Hermes bundle | 通过，3,592,100 bytes |
| 产物与源码 | 两端各 127 个 App TS / TSX / JSON sourcesContent 与最终工作区逐字一致；包含新编辑页、滚轮、原生 Native Stack 与复用 SVG；无旧时间输入解析或完成输入入口 |
| 最终差异 | git diff HEAD --check 通过；新文件另行读取与空白 / 引用审查。核心规则第 6 节与完整最终清单已复读 |
| 运行 / 原生 / 视觉 | 按产品方约定未执行运行型测试、原生编译、设备、模拟器、浏览器或帧率检查；可访问性、真实手感、滑动返回及其取消、大字号 / 小屏、后台与 Reduce Motion 由产品方验收 |
| 不适用 | 无新增 SQL、迁移、系统权限请求、通知排程、网络、Auth 或依赖；不扩展相关运行测试或发布范围 |

导出命令在 mobile/ 执行：npm exec -- expo export --platform ios --platform android --source-maps --output-dir /tmp/weight-journal-reminder-time。仅出现既有 NO_COLOR / FORCE_COLOR 终端提示；静态与 bundle 通过不代表原生视觉或帧率已验收。静态记录为 /tmp/weight-journal-reminder-time-static.json，产物源码核对为导出目录内 source-audit.json。
