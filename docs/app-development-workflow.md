# App 开发流程与交付边界

产品方于 2026-09-06 明确要求。本文是 Mobile 开发必读规约，优先于共通包中允许小型样式同文件或建议运行设备检查的默认规则。

## 1. 组件与样式必须分文件

- 组件使用 React Native 原生组件，样式使用独立的同目录文件，例如 WelcomePage.tsx 与 WelcomePage.styles.ts。
- 页面、feature UI、shared primitive、启动页和 layout 均适用；不因样式少而放宽。
- 组件文件不声明 StyleSheet.create，也不写静态样式对象。按压态等在组件里选择已定义的样式；颜色、间距、字号和圆角来自共通 Token。
- 动态字体和导航插值的样式构造放到对应 .styles.ts；Reanimated 连续动画绑定放到专用动画 Hook。组件只组合这些结果。
- Expo Router 的 app/ 只放路由入口，不把 .styles.ts 放在其中，以免被识别为路由。根 layout 复用启动样式文件。
- 修改已有组件时同步拆分；不修改已安装的共通规约包。

## 2. 数据库设计必须先说明，再实施

每次新增或变更 SQLite 读写、schema、迁移、持久化设置、统计或恢复逻辑，**编码前必须向产品方说明具体方案，并先记录到对应功能文档**。不能先写完 SQL 再补说明。

说明至少包含：

1. 用户动作和范围：这次解决什么需求，哪些设置是草稿，哪些是已提交事实。
2. 数据设计：表名、字段、类型、默认值、主键、约束、必要索引和关系；未确定的字段不能先猜测落库。
3. 版本与迁移：当前版本、目标版本、已有数据如何保留、迁移失败的处理。
4. **数据库变动时间点**：启动、每步选择、返回、最终完成分别是否写入；明确唯一提交入口。
5. 事务：哪些变化必须原子提交；系统权限或通知等不能纳入 SQLite 的副作用如何衔接。
6. 失败与并发：失败保留什么、如何重试、如何阻止重复提交、何时发布界面状态。
7. 验证与边界：静态检查项、bundle 检查项，以及留给产品方的实际运行验证。

这是必须提前沟通和留档的步骤，不把“先说明”自动解释成每次都要重新请求批准；涉及未批准的依赖、存储方案或业务规则时仍须等待明确决定。遵守 [SQLite 唯一事实源规范](local-data-requirements.md)。

### 连续引导的提交策略

- 本轮采用 **逐步编辑内存草稿，最终完成时单事务提交全部设置**。
- 语言切换即时预览；前进或返回保留同一次引导的草稿，均不写入正式设置。
- 重启会丢弃尚未提交的草稿，重新从系统语言开始。当前没有“中断后恢复引导”的需求；以后若需要，先单独设计 SQLite 草稿表及恢复语义。
- 完成按钮是唯一提交入口：校验完整草稿 → 加提交锁 → SQLite 事务写入全部设置及完成标记 → COMMIT 成功 → 从已提交数据发布状态 → 离开引导。
- 失败时保留整份草稿，解除提交锁并允许重试；不得部分保存、提前标记完成或提前跳转。
- 后续独立“设置”页的单项修改与首次连续引导不同，必须按对应动作另行说明提交时间点，不能复用引导中的临时状态冒充正式设置。

## 3. Figma 三语实现流程

唯一设计文件：YCvqTu5HwjEMYf5p2YEwTO。

产品方以后只需提供中文节点。Codex 必须自行在同文件中查找对应日文与英文节点，读取三语文案并更新各自翻译文件；不要求产品方每次提供三条链接。

| 语言 | 查找分区 | App 翻译文件 |
| --- | --- | --- |
| 中文 | [88:8](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=88-8) | mobile/shared/i18n/translations/zh-CN.json |
| 日文 | [108:3184](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-3184) | mobile/shared/i18n/translations/ja.json |
| 英文 | [108:8348](https://www.figma.com/design/YCvqTu5HwjEMYf5p2YEwTO?node-id=108-8348) | mobile/shared/i18n/translations/en.json |

1. 读取中文节点的设计上下文、层级、组件状态、资源和动效注释。
2. 按功能标识和 source 标识查找对应页，例如 onboarding-language / source 2:1029；再核对结构和交互，不能只按标题猜测。
3. 读取对应日英节点原文，保留设计中的措辞、标点和有意换行。缺少对应节点时先报告缺口，不能把自行翻译伪称为 Figma 原文。
4. 三语共用布局、间距、颜色、圆角、控件与动效；中文节点作为共同设计基准。文字长度产生自然换行，不为每种语言复制页面或硬编码另一套样式。
5. 字体按实际内容区分，遵守 [字体规范](typography-requirements.md)；文本中的数字和拉丁字母使用 Inter，语言选项按自身文字语言匹配。
6. 文案集中在上述翻译文件，业务组件通过键读取；原生应用名和权限描述的 mobile/locales/ 不是页面翻译目录。
7. 在功能开发文档登记中日英节点、代码落点、资源来源、文案差异和检查结果。

## 4. Codex 验证范围

本轮及后续默认只执行：

- 静态检查：格式、lint、TypeScript 类型、导入与依赖边界、文案键、样式分离、Figma 参数及资源引用审查。
- iOS JavaScript / Hermes bundle 导出检查。
- Android JavaScript / Hermes bundle 导出检查。

常用命令：

~~~bash
npm run check
npm run typecheck
# 在 mobile/ 目录执行，产物放临时目录：
npm exec -- expo export --platform ios --platform android --output-dir /tmp/weight-journal-bundle
~~~

不自行执行原生编译（Xcode / Gradle / EAS build）、启动或操作模拟器、实机检查、浏览器画面检查、录屏、截图对比及交互验收。运行型测试不属于本轮“仅静态与 bundle”的交付范围；未来产品方明确要求时另行执行，不以 npm run ci 间接扩大范围。

画面还原、字体实际渲染、系统安全区、iOS 返回手势、Android 系统返回、动画时序、Reduce Motion 和性能由产品方确认。bundle 通过只证明打包链路，不代表原生编译、运行或视觉验收通过。
