# 朝夕体重 / 朝晩体重 / Daily Weight Mobile 规约入口

`rules_language: zh-CN`

修改本 workspace 前，必须读取：

1. [仓库根规则](../AGENTS.md)
2. [共通语言路由](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.md)
3. [共通中文索引](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)要求的 10 份专题文档
4. [App 专属规约](docs/agents/app-specific.md)
5. 当前任务相关的产品需求、Figma 节点和验证记录；新 UI 替换或动效任务必须完整读取 [新 UI 动画强制实现与验收规范](../docs/ui-animation-requirements.md)

`@linhaobo0221/react-native-code-rules` 的依赖所有权属于本 Mobile workspace。npm workspaces 默认可能将其物理 hoist 到根 `node_modules`，因此上述链接使用 `../node_modules`；不得据此将该规约应用到未来 Backend。

## 当前阶段约束

- 2026-09-06 新 UI 的 M01–M10 动效要求已归档到上述独立文档，迁移对应页面时必须同步实现并验收。文档建立不代表 App 已迁移；已有动效与新规范冲突时，以新规范的适用范围和优先级为准。
- 已按 `09 · Screens` 实现初始设置、目标体重、今天、趋势、历史、单日详情与设置主流程；A11-1 / A11-2 提醒时间与 A11-3 体重单位已批准并接入 SQLite，晨晚提醒通过模块化 `infra/reminders` 接入纯设备端 `expo-notifications` 每日排程。导出与删除等其他未实现的下级设置项仍只保留视觉展示，不得将展示文案当作持久化或业务事实源。
- 未确定的 Token、字体、动效、依赖、存储、API 和饮食建议规则不得自行补全。
- `app/` 只放 Expo Router 入口和 layout；页面实现在 `features/*/pages/`。
- 项目级本地数据基础设施位于获批的 `infra/app-data/`；不得把 Repository、SQLite 或跨 feature 数据契约伪装成业务 feature。
- 产品方已批准将体重视为普通本地个人数据，并使用统一 SQLite Repository 持久化；不得上传或绕过 `docs/local-data-storage.md` 的模块边界。
