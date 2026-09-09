# 朝夕体重 / 朝晩体重 / Daily Weight Codex 入口

`rules_language: zh-CN`

本仓库使用 React Native、Expo 与 Expo Router，所有移动端代码位于 mobile/，使用 npm workspaces。

## 代码是唯一的功能实现式样书

- 功能的实际结构、状态、交互和样式以代码为唯一实现规格，不维护与代码并行的功能说明文档。
- 除非用户明确要求，不得因实现功能而在仓库中新增或更新功能介绍、UI 实现说明、Figma 映射报告、实施过程记录或验收报告，也不得将这类产物加入 Git 暂存区或提交到 GitHub。
- 调查结论、必要的 Figma 节点映射与验证结果在任务对话中简要说明；“必须分析、记录或验证”不等于“必须创建文档文件”。数据库设计同样先在任务对话中说明，不要求写入功能文档。
- AGENTS.md 与 docs/agents/ 继续承载开发规约，不应混入具体功能的实现说明。README 仅保留工程入口与开发命令，不列功能现状。
- 清理文档时保留代码注释，必要时只修正其中的文档引用；正常代码变更仍须同步维护相关注释。
- 本要求优先于共通规约中要求维护项目事实表、组件目录或实施记录的条款；从代码与配置读取事实，不建立功能规格副本，不修改已安装规约包。

## 必读顺序

生成或修改 mobile/ 代码前，必须按顺序完整读取：

1. 本文件。
2. [Mobile 规约](mobile/AGENTS.md)。
3. mobile/AGENTS.md 指定的 react-native-code-rules 核心规则、工程标准分册与项目级开发规约，并核对本次相关代码和配置。
4. [App 开发流程与交付边界](docs/agents/app-development-workflow.md)。
5. 涉及新 UI 或动效时，读取 [共通 UI 开发规约](docs/agents/shared-ui-patterns.md)、[字体强制规范](docs/agents/typography-requirements.md)、[动画开发规约](docs/agents/ui-animation-requirements.md) 及本次获批 Figma 节点。
6. 涉及业务数据、状态、持久化、统计或备份恢复时，读取 [本地数据与 SQLite 强制规范](docs/agents/local-data-requirements.md) 及对应模型、数据访问、迁移和调用代码。

## 仓库边界

- 根目录只放 workspace 管理、仓库级工具链、lockfile、开发规约和配置；React Native / Expo 代码、运行时依赖、资源和测试只放 mobile/。
- Biome、Vitest 等仓库级工具声明在根目录 devDependencies；业务代码不得依赖根目录工具包。共通规约固定到 Git Tag v0.2.0，不复制或修改已安装包的规则正文。
- **代码风格为交付硬门槛**：禁止局部命名辅助函数，按职责分组留空行，同时遵守语义及单位命名、控制块大括号与提前返回、禁止嵌套三元、易混参数使用对象、核心函数显式契约与输入只读、统一文件阅读顺序、中文说明业务原因这七项要求。存量与新增代码同样适用，详见 [代码结构与空行](docs/agents/app-development-workflow.md#app-code-style) 和 [可读性规约](docs/agents/app-development-workflow.md#app-readable-code)。不得建立存量白名单绕过检查。
- 组件与样式必须分文件；静态和动态样式构造放对应 .styles.ts，连续动画绑定放专用 Hook，小型样式同样适用。
- 用户数据只保存在设备本地，SQLite 是唯一业务数据事实源；界面状态、缓存和派生统计以 SQLite 为准，不上传用户数据或自动云同步。
- 数据库操作实施前先在任务对话中说明表结构、约束、迁移、读写边界、变动时点、事务及失败处理。不得将既有清理或开发重置授权扩展到其他数据、正式版本或后续新保存的数据。
- mobile/app.json、mobile/eas.json、mobile/store.config.json 保持原样，其引用的图标、启动图和本地化文件必须有效。
- 新 UI 设计输入使用 Figma 文件 YCvqTu5HwjEMYf5p2YEwTO 的本次获批节点及用户明确修正。现有功能以代码为准；不得用历史文档或近似截图替代当前代码调查和本次设计核对。
- **Figma 还原为强制规则**：逐层检查到叶子节点，按真实 padding、gap、尺寸语义与实例覆盖实现；禁止 minHeight 撑近似布局、机械锁死文字高度或自动缩字掩盖裁切。
- 中文使用 Noto Sans SC，日文使用 Noto Sans JP，任何语言中的英文、拉丁字母和数字使用 Inter；混排必须逐段设置，语言选项按文字自身语言匹配。
- 全部 App 文字、数字和输入框固定设计字号，不随系统字体设置改变字号、行高或排版。AppText 统一禁用缩放，原生文字例外显式遵守；禁止手动 fontScale 或按宽度自动缩字。
- 页面级切换必须使用共通导航配置的 slide：前进从右侧滑入，返回反向，Reduce Motion 使用规定降级；不以 fade 或短距离淡入替代。
- 不使用 InteractionManager；非紧急长任务拆成小批次并使用 requestIdleCallback 调度及取消。修复依赖警告的实际调用路径，不屏蔽或修改 node_modules。
- 保留技术栈与现有依赖；未经明确批准，不新增第三方依赖、真实 API、其他持久化方案、Analytics 或健康建议规则；新增、升级或替换动画依赖须先获明确批准。
- 只收到中文 Figma 节点时，自行查找同文件日英对应页并更新三语翻译；三语共用中文稿的设计参数，映射结果在任务对话中说明。
- Codex 默认只执行静态检查及 iOS、Android bundle 检查；不做原生编译、模拟器、实机或浏览器画面检查。运行与视觉验收由产品方负责，不能把 bundle 通过当成原生验收通过；具体适用范围见开发流程。
