# 新 UI 动画强制实现与验收规范

> **MUST｜必须遵守。** 将旧 UI 替换为新 UI 时，相关页面必须同时实现本文对应动效，并逐项验收；只完成静态布局不算完成。不得以“相近效果”、库默认动画或旧版已实现为由替代 Figma 要求。
>
> 建立日期：2026-09-06。当前状态：设计要求已读取并归档；本文不是 App 动画已经实现或原生验收通过的声明。

## 1. 事实源与适用范围

本规范来自产品方指定的新 Figma 文件 `YCvqTu5HwjEMYf5p2YEwTO`，页面 `0:1`（Screens - 简体中文/日文/英文）：

| 语言 | 动效规范入口 | M01 静态关键帧 |
| --- | --- | --- |
| 简体中文 | [10 · 动效注释 / 触发、变化与减少动态效果](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2686) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13622) |
| 日语 | [10 · モーション仕様](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5709) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13934) |
| 英语 | [10 · Motion notes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10873) | [M01 / wave keyframes](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-14246) |

已读取三版 M01–M10 的完整文本、四组关键帧说明，并核对中文版对应画面的 Figma 注释。三版的触发语义、关键数值、时长、缓动和减少动态效果要求一致；本文使用中文记录同一份实现合同。Figma 的关键帧栏明确是静态示意，截图只能核对形状与视觉状态，不能证明真实播放时序已经通过验收。

### 优先级与边界

1. 产品方后续明确批准的变更优先；新 UI 的动效以本文对应的最新获批 Figma 动效注释、关键帧和目标页面为准。
2. 新 UI 迁移涉及的同一交互中，本文覆盖旧 Figma 文件 `jjB1g4Dww7VZ9uFJAUp2nE`、旧 `09 · Screens`、旧实现、产品文档及 App 专属规约内冲突的动效参数或历史例外。第 6 节列出已知冲突。
3. 没有迁移的旧页面可保留既有行为。M01–M10 未定义的控件或转场，不得直接套用某个 M 编号、虚构参数或扩大交互范围；先检查对应新画面的注释 / prototype，仍有影响还原度的缺口再向产品方确认。此限制不影响先实现已明确的部分。
4. 本文约束动画和相关状态呈现，不自行批准新增路由、存储、API、健康规则或依赖。真实数据、保存顺序、备份格式和模块边界继续遵守 [产品需求](product-requirements.md)、[本地存储策略](local-data-storage.md) 及 [App 专属规约](../mobile/docs/agents/app-specific.md)。
5. Figma 原型中的体重、日期和进度是展示样本；App 必须显示真实本地数据。为复现动画的中间状态，不能生成不存在的体重值或任务进度。

## 2. 全局约束

- 动画优先表达操作反馈；不循环装饰、不滚动体重数字、不模拟真实进度。
- 逐项匹配触发、目标元素、起止状态、位移 / 缩放 / 不透明度、延迟、时长、缓动、同步分组、重播条件及 Reduce Motion 行为。
- Figma 的 `px` 按共通规约映射到 React Native 相同数值的逻辑像素；`ms` 为毫秒。M01 的时间是同一时间线上的时刻，不能把 400 / 1000 / 1600 当成三段各自的持续时间。
- `淡入` 到该节点设计规定的终态透明度，不能统一假定终态为 1。交叉淡入表示旧 / 新完整状态的透明度过渡，不能先展示半套新数据。
- 以下曲线必须精确使用四个控制值；不能用 `Easing.out(Easing.cubic)`、原生默认 timing 或 spring 当作等价实现：

| 用途 | Figma 缓动 |
| --- | --- |
| M01 弧线各段 | `cubic-bezier(0.4, 0, 0.2, 1)` |
| 本文指定的进入 / 响应 | `cubic-bezier(0.2, 0, 0, 1)` |
| M02、M09 指定的退出 | `cubic-bezier(0.4, 0, 1, 1)` |
| 明确指定的匀速变化 | `linear` |

下面第 3 节保留 Figma 中文注释正文，作为完整要求；本节表格不替代各项的具体适用范围。

## 3. M01–M10 完整要求

### M01 晨昏显现 · 弧线轻波动

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2691) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5714) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10878)。

触发：欢迎页首次出现，或本次启动首次进入「今天」。

显现：底色与文字首帧完整显示；太阳与光圈在 0–240 ms 淡入，月亮在 100–340 ms 淡入。

弧线：只改变局部曲率。0 ms 为原位，400 ms 起伏最大 3 px，1000 ms 反向起伏最大 1.5 px，1600 ms 回到原位并停止。各段平滑衔接，无弹跳、不循环。

固定：分界整体高度、左右端点和中点不变；晨晚区域等高、平均面积不变。数字、文字、图标和点击区域保持固定。欢迎页和今日四种状态使用同一节奏。

缓动：各段 cubic-bezier(0.4, 0, 0.2, 1)。返回页面或保存记录后不重播。

减少动态效果：直接显示完整静态画面，取消波动、装饰淡入和延迟。

#### M01 关键帧与分层补充

| 全局时刻 | 弧线状态 | 欢迎页参考 | 今天参考 |
| --- | --- | --- | --- |
| 0 ms | 原位 | [108:13646](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13646) | [108:13681](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13681) |
| 400 ms | 局部起伏最大 3 px | [108:13723](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13723) | [108:13758](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13758) |
| 1000 ms | 相对原位反向起伏最大 1.5 px | [108:13800](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13800) | [108:13835](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13835) |
| 1600 ms | 回到原位并停止 | [108:13877](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13877) | [108:13912](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-13912) |

- 三段弧线时长分别为 400、600、600 ms，来自上述时间点相减；总时长 1600 ms。
- 欢迎页关键帧示意尺寸为 345 × 322；今天为 345 × 288。它们是弧线区域的参照尺寸，不能误当作整屏尺寸。
- 读取关键帧可见：`brand/horizon/base` 与 `brand/horizon/night` 保持完整显示；太阳 / 光圈和月亮由透明状态淡入。欢迎页装饰组终态 opacity 为 1，今天装饰组为 0.18（18%）；组内颜色 / 透明度仍按源节点保留，不能把所有子图层重置成不透明。
- 2026-09-06 产品方追加批准：所有新 UI 的晨晚区域只保留杏色与夜色填充之间的波浪分界，删除晚间区域内部额外的细波浪线 Vector。中文、日文、英文的欢迎页、今天四态、单日详情、提案展示及 M01 静态关键帧已同步；后续导出资源和实现代码不得重新加入该细线。设计更新与验证见 [V-042](rules-validation.md#v-042新-figma-晨晚区域仅保留色块间的波浪分界)。
- M01 的局部曲率变化仅作用于 `brand/horizon/night` 夜色填充的上边界；本次删线不改变主分界路径、锚点、时长、缓动或装饰淡入要求。实现前读取更新后相应矢量路径与约束；不能用整块夜色区域上下平移、拉伸容器或自画近似正弦波替代。
- 今天四种状态指无记录、仅晨重、仅晚重、晨晚都完成；同一会话内状态切换、保存返回及再次进入都不得重新触发 M01。Tab 预挂载不等于用户首次看见今天，播放资格必须与实际可见时刻一致。
- Reduce Motion 下使用完整终态（弧线原位且装饰已显现），不能停在 0 ms 的装饰透明状态。

### M02 引导推进 · 保留方向感

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2694) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5717) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10881)。

触发：点击下一步、跳过、返回；或从引导进入晨间／晚间提醒设置。

变化：前进时新内容区从右侧 24 px 移至原位并淡入，旧内容左移 12 px 后淡出；返回时方向相反。状态栏与底部安全区固定，步骤条只更新当前一段。晨晚提醒页的底色与时段图标同步交叉淡入。

时长：页面 220 ms；步骤条 160 ms；晨晚底色与图标 120 ms。
缓动：进入 cubic-bezier(0.2, 0, 0, 1)；退出 cubic-bezier(0.4, 0, 1, 1)。

减少动态效果：取消位移，内容整体交叉淡入 80 ms；步骤编号、条形与晨晚图标立即切换。

### M03 今日 · 记录落位反馈

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2697) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5720) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10884)。

触发：体重成功写入本机后，从录入页返回今日。

变化：新读数、完成徽标和新增图点同步淡入；晨晚分区、弧线和已有记录保持原位。空值直接替换为真实读数，不滚动数字，不缩放整块区域。

时长：读数、徽标和新增图点 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：立即更新真实读数、徽标与图点。

### M04 录入 · 每次按键都清楚

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2700) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5723) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10887)。

触发：按下或松开数字键、删除键，或输入值变为无效。

变化：按键背景进入按下态，松手恢复；读数同步直接替换，不滚动、不弹跳、不补间。光标跟随实际文本末端。超出范围时错误说明淡入，并同步切换保存按钮的禁用态；不摇晃数字或整页。

时长：按下 60 ms；松开 100 ms；错误说明 120 ms。
缓动：按下 linear；松开与提示 cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：按键背景、文字与禁用状态立即切换，保留静态错误说明和系统文本光标。

### M05 趋势 · 周月切换保持数据可信

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2703) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5726) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10890)。

触发：点击本周／本月分段选项。

变化：选中胶囊平移到目标选项。图表、坐标刻度、选中日期读数及下方统计作为同一组交叉淡入新状态，切换过程中不插值体重曲线，不把周尺度的点变形为月尺度的点；结束后突出已有的选中日期。

时长：选中胶囊 180 ms；图表与统计交叉淡入 160 ms。
缓动：胶囊 cubic-bezier(0.2, 0, 0, 1)；图表 linear。

减少动态效果：选中胶囊直接换位；曲线、刻度、日期和统计同时替换，可使用整体 80 ms 淡入。

### M06 独立日历 · 月份与选中日期

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2706) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5729) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10893)。

触发：点击上一月／下一月、切换晨重／晚重，或点击有记录的日期。

变化：换月时月份标题与数字网格同步更新，网格按方向平移 20 px 并交叉淡入。晨晚切换时，分段指示胶囊移动，整张网格的体重、差值与四项统计同步交叉淡入；不逐格计数，不插值体重。选日底色淡入后进入当天详情，日期格位置保持不动。

时长：换月 180 ms；晨晚切换 160 ms；选日底色 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：取消网格与胶囊位移；月份、体重、差值和统计同时直接更新，选中底色可淡入80 ms。

### M07 底部 Tab · 指示当前所在位置

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2709) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5732) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10896)。

触发：点击不同的底部 Tab；重复点击当前 Tab 不播放。

变化：杏色选中背景沿底栏平移到目标位置，图标与标签同步切换颜色；底栏本身不位移，页面内容整体交叉淡入。各 Tab 不做夸张的横向推页，也不让图标弹跳或旋转。

时长：指示背景 180 ms；图标与标签颜色 120 ms；页面内容 120 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：选中背景、图标与标签立即换位换色，页面直接替换或整体淡入 80 ms。

### M08 保存结果 · 成功简洁，错误停留

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2712) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5735) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10899)。

触发：收到本机保存、口令验证或备份恢复的真实成功／失败结果。

变化：成功后按既有流程进入结果页，结果卡整体淡入；体重保存成功的今日反馈由 M03 负责，不叠加庆祝动画。失败时在当前位置淡入错误提示并保留输入；提示持续到问题解决，重试期间不闪烁、不自动消失。

时长：成功结果卡 180 ms；错误提示 120 ms；提示解除 100 ms。
缓动：cubic-bezier(0.2, 0, 0, 1)

减少动态效果：成功与错误状态立即显示。保留完整结果说明、错误文本和重试入口，不依赖动画传达结果。

### M09 删除确认 · 建立明确的操作边界

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2715) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5738) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10902)。

触发：点击删除当天记录、取消，或确认删除并收到成功结果。

变化：背景遮罩淡至现有 38% 不透明度，居中的确认框由 0.98→1 并淡入，正文与危险按钮保持同组。取消时整体淡出；确认前不改变背后记录。实际删除成功后再回列表，移除对应行，邻近行平稳收拢。

时长：遮罩 160 ms；确认框进入 180 ms；退出 140 ms；删除后列表收拢 180 ms。
缓动：进入与列表 cubic-bezier(0.2, 0, 0, 1)；退出 cubic-bezier(0.4, 0, 1, 1)。

减少动态效果：确认框与遮罩直接出现或淡入 80 ms；关闭后立即恢复原页，删除成功后列表直接更新。

### M10 备份与恢复 · 按真实阶段推进

来源：[中文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2718) · [日文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-5741) · [英文原文](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-10905)。

触发：开始读取、加密、还原或保存；收到某一步真正完成的事件。

变化：当前步骤使用静态高亮，真实完成后该行状态交叉淡入“已完成”，下一步骤同步高亮；未知进度仅显示当前工作内容，不做假进度条或计数。全部完成后整体淡入预览／成功页，步骤说明不逐字出现，处理中不循环播放装饰。

时长：单次阶段变化 140 ms；完成页进入 180 ms；阶段停留由真实任务耗时决定。
缓动：状态切换 linear；结果页 cubic-bezier(0.2, 0, 0, 1)。

减少动态效果：直接切换步骤文字和静态高亮；完成后直接显示真实结果，保留当前阶段说明。

## 4. 新画面的关联与动画组合

以下为已核对的中文版画面注释入口；中日英同一功能采用同一 M 编号，正式迁移时仍须读取对应语言的完整新画面和关键状态。

| 动效 | 对应新画面 / 状态 |
| --- | --- |
| M01、M03 | [欢迎页（仅 M01）](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-216)；今天 [无记录](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-513)、[仅晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-622)、[仅晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-733)、[晨晚都完成](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-843) |
| M02 | 引导 [语言](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-252)、[单位](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-296)、[身高](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-338)、[目标](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-414)、[提醒](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-455)、[隐私](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-512)、[通知授权说明](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=103-561)；[晨间提醒时间](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-645)、[晚间提醒时间](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-688)（触发范围按 M02） |
| M04、M08 | [晨重录入](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-950)、[晚重录入](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1017)、[编辑晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1084)、[编辑晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1220)；[无效输入（M04）](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1153) |
| M05 | [本周趋势](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1290)、[本月趋势](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=105-1403) |
| M06 | [独立日历·晨重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2116)、[独立日历·晚重](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2280)、[历史·日历视图](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-2906) |
| M07 | 四种今天状态、周 / 月趋势、[历史列表](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1501)、独立日历和[设置](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=104-312)；仅切换到不同 Tab 时触发 |
| M08 | [保存到相册成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1084)、[口令不一致](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1126)、[相册权限错误](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1157)、[恢复口令](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1238)、[恢复成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1309)、[无效恢复图片](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1361)、[恢复图片错误弹层](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1439)、[体重保存失败](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1925) |
| M09 | [单日详情](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1606)、[删除确认](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1873)、[删除后历史列表](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1501) |
| M10 | [创建备份](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1001)、[备份预览](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1041)、[恢复处理中](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1398)、[恢复成功](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1309)；[历史加载态](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=106-1997) 也附有 M10，须遵守真实阶段和无假进度原则 |

动画组合必须遵守：

- 今天同时带有 M01 / M03 / M07，不代表每次显示都播放三项：首次实际进入按 M01；本机写入成功返回按 M03；不同 Tab 切换按 M07。不得让 M03 或 M07 的挂载副作用重播 M01。
- M03、M08、M09、M10 由真实完成 / 失败事件驱动。不能在按下保存或确认时提前成功，也不能用动画结束回调冒充数据库或备份任务完成。
- M05、M06 的新图表、刻度、日期、体重、差值、统计须来自同一个就绪状态。若还在读取数据，保留旧完整快照；不得用标题已更新而图表仍是上月的混合状态开始动画。
- M04 的禁用状态必须同步阻止保存；错误说明的 120 ms 是视觉时长，不能成为非法提交的空窗。
- M08 和 M10 在同一个成功画面上只组织一次相应的 180 ms 进入，不串联成两次淡入；体重保存后的今天反馈由 M03 负责。
- M09 取消不改记录；实际删除成功才移除行。快速重复确认、失败及迟到回调不能误删、重复导航或伪造成功。
- 日详情采用与今天一致的静态晨晚视觉，并不扩大 M01 的触发范围；M01 仍只用于规范指定的欢迎页 / 今天。

## 5. Reduce Motion 与工程约束

- 必须跟随系统 Reduce Motion，保持全部交互、真实值、错误说明与重试入口可用；不能只用“全局 duration = 0”替代各 M 项的差异规则。
- M02 的减少动态效果分支固定为内容 80 ms 交叉淡入。M05 / M06 / M07 / M09 中“可”使用 80 ms 的部分允许即时切换或原文允许的 80 ms 效果，选择后需记录并在三语与双端保持一致，不能挪用到明确要求即时更新的 M01 / M03 / M04 / M08 / M10。
- 复用并核查现有 `mobile/shared/hooks/useReduceMotionEnabled.ts`。系统设置在运行中变化时，取消不再允许的动画并保持正确可见终态；不得禁用按键、时间选择、日期选择或导航。
- 动效参数进入一个可追溯到 M 编号的共通常量 / Hook 入口，页面只提供状态和触发事件。本文是参数需求事实源，本次不创建新的运行时代码或 Token 实现。
- 连续动画优先使用既有 UI / native thread 能力，不逐帧更新 React state，不在动画帧中查询数据库或计算完整图表。
- 动画需清理 timer、监听与任务；离页、卸载、后台、取消、快速重复操作后不能留下透明内容、悬空遮罩、错位 Tab 或过期状态。未被 Figma 定义的中断细节不得改变已明确的终态、触发范围与不重播要求。
- 保留 iOS 返回手势、Android 系统返回、单一 Tab Bar、safe area 与既有键盘基础设施。Figma 的短距离内容动画不能通过叠加整屏默认转场而变成两次移动。

## 6. 旧 UI 迁移时必须替换的冲突

此表依据当前规约及相关代码读取，不是完整的旧 App 动画审计，也不表示本次已经修改这些实现。

| 旧规则 / 入口 | 新 UI 必须采用 |
| --- | --- |
| `useHorizontalContentSwitch.ts`；App 专属规约第 7 / 19 节、产品需求及 V-015 的 150 ms 滑出 + 220 ms 滑入、跟手 / spring | 新趋势 M05：胶囊 180 ms，图表 / 刻度 / 读数 / 统计整组 160 ms 交叉淡入；新日历按 M06，不能把旧日历 / 列表切换直接当作晨 / 晚切换 |
| `useBackupPreviewTransition.ts` 的 220 ms 从右滑入 | M10 预览 / 完成页 180 ms 整体淡入；保存结果按 M08 |
| `AppTabBar.tsx` 的 spring 选中背景与现有颜色过渡 | M07 选中背景 180 ms、图标 / 标签 120 ms、页面 120 ms，精确匹配指定 cubic-bezier |
| 旧 NumericKeypad 按键缩放 / 透明度及 Android Ripple 规则 | M04 按键背景按下 60 ms / 松开 100 ms；不把旧额外反馈未经核对地叠到新设计 |
| `HistoryDeleteDialog.tsx` 使用原生 Modal 的默认 fade | M09 遮罩至 38% / 160 ms、确认框 0.98→1 / 180 ms、退出 140 ms、删除后列表收拢 180 ms |
| 旧规约称“动效未确定”“导航采用默认”或备份 / 英语没有独立 Figma | M01–M10 覆盖部分已由本文件确定；对应新 UI 使用新文件与三语节点，不能据旧描述自行补动画 |

不在 M01–M10 范围内的旧时间转盘、法律文本弹层等，不自动视为新设计已批准；后续迁移须核对它们各自的新节点。

## 7. 动画依赖与批准流程

2026-09-06 读取 [mobile/package.json](../mobile/package.json) 时已有以下声明；这是仓库现状，不能当作“新 UI 已完成兼容性验证”：

| 现有依赖 | 声明版本 | 后续可评估的用途 |
| --- | --- | --- |
| `react-native` | `0.86.3` | 已有 Animated、系统可访问性与原生 UI 能力 |
| `react-native-reanimated` | `4.5.1` | 动效与属性更新的现有候选能力 |
| `react-native-worklets` | `0.10.1` | 现有 Worklets 运行能力 |
| `react-native-gesture-handler` | `~2.32.0` | 现有手势能力 |
| `react-native-svg` | `15.15.4` | 现有图表、弧线与矢量渲染 |

**本次文档整理不需要安装动画库，未批准也未进行任何依赖安装或升级。** 实施时先检查上述现有能力及 Expo SDK 57 配置；不能仅凭 Figma 注释断言某个新库必需，也不能为避免询问而降低还原要求。

若确认必须新增、升级或替换动画相关依赖：

1. 先向产品方提供具体库名、精确版本、对应 M 编号、当前能力无法满足的证据及不新增依赖的替代方案。
2. 说明 Expo / React Native 与 iOS / Android 兼容性、原生代码 / config plugin / prebuild / 重建需求、包体积与性能影响、维护风险及回滚方案；尚未验证的项目明确标注。
3. **明确询问并等待产品方 approve。得到批准前不得安装、试装、修改 manifest / lockfile / 原生配置，或继续依赖该库的实施。** 可以继续不依赖该批准的文档与已明确工作。
4. 批准后才在 `mobile/package.json` 声明运行时依赖，并同步 lockfile、配置、验证结果及批准记录。批准某个具体方案不等于允许顺带增加其他依赖。

## 8. 必须通过的验收

### 动画逐项验收表

正式迁移交付时，每项记录实现文件、Figma 节点、平台、语言、普通 / Reduce Motion 分支、证据与结果。尚未验收必须保持“待验收”，不能默认勾选通过。

| 编号 | 必须检查的行为 | 当前实现验收状态 |
| --- | --- | --- |
| M01 | 欢迎页及今天四态；仅保留色块间波浪分界，无晚间内部额外细线；0 / 240 / 340 / 400 / 1000 / 1600 ms 的装饰与弧线状态；固定锚点、面积、文字和点击区；返回 / 保存不重播；静态降级完整 | 待实施验收 |
| M02 | 前进、跳过、返回及引导内晨晚提醒；24 / 12 px 反向关系、220 / 160 / 120 ms 分组；80 ms 降级；安全区固定 | 待实施验收 |
| M03 | 真实写入成功后读数 / 徽标 / 新点同步 120 ms；失败不成功；旧记录和弧线不动；减少动态效果立即更新 | 待实施验收 |
| M04 | 数字 / 删除按下与松开 60 / 100 ms；错误 120 ms、保存同步禁用、光标位置；快速输入及静态降级 | 待实施验收 |
| M05 | 周→月、月→周；胶囊 180 ms、整组 160 ms；空 / 稀疏数据、选中日期；无曲线或数值插值；规定降级 | 待实施验收 |
| M06 | 上 / 下月、晨 / 晚、选日；20 px 与 180 / 160 / 120 ms；28–31 日、跨年、缺记录；标题 / 网格 / 四统计同步；规定降级 | 待实施验收 |
| M07 | 各不同 Tab 与重复点当前 Tab；180 / 120 / 120 ms；底栏固定、无弹跳 / 旋转；快速切换和规定降级 | 待实施验收 |
| M08 | 本机保存 / 口令 / 恢复的成功、失败、重试和解除；180 / 120 / 100 ms；输入与错误持续保留；即时降级 | 待实施验收 |
| M09 | 打开、取消、确认、失败及成功后列表；38%、0.98→1、160 / 180 / 140 / 180 ms；未成功不移除行；规定降级 | 待实施验收 |
| M10 | 真实开始 / 完成 / 失败阶段；140 / 180 ms；未知进度、慢任务和快速完成均不伪造进度；即时降级 | 待实施验收 |

### 验证方法与完成条件

- 精确参数通过代码检查和有意义的自动化验证；关键回归保护首次可见 / 不重播、保存成功门槛、错误持续、分组快照、重复提交、取消和过期结果。不要仅用样式对象快照证明动效正确。
- 视觉使用相同页面状态、数据、语言和尺寸，对照 Figma 关键帧与 App 录屏的起点 / 中间阶段 / 终态。M01 需单独核对局部形变，静态终态相似不足以证明波动正确。
- iOS、Android 均检查中文、日文、英文，以及系统 Reduce Motion 开 / 关；覆盖长文案、小屏 / 大字体、系统返回与快速交互。性能结论来自 release 或接近 release 的构建，不能用 Web 或开发模式替代。
- 沿用产品方 2026-09-04 决定：**原生模拟器 / 设备视觉、手势与实际播放由产品方验收；Codex 不自行操作模拟器。** Codex 提供代码检查、适用的自动化结果与逐项复现步骤。未收到验收结果时明确保留原生待验收状态。
- 对应 M 编号任一强制项缺失、曲线 / 时长不符、分组不同步或 Reduce Motion 不符，均不得将该新 UI 标记为完成。任何需偏离 Figma 的方案，先说明差异、原因、影响和替代方案，得到产品方明确批准后记录。
