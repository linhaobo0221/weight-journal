# Weight Journal Mobile 规约入口

`rules_language: zh-CN`

修改本 workspace 前，必须读取：

1. [仓库根规则](../AGENTS.md)
2. [共通语言路由](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.md)
3. [共通中文索引](../node_modules/@linhaobo0221/react-native-code-rules/AGENTS.zh-CN.md)要求的 10 份专题文档
4. [App 专属规约](docs/agents/app-specific.md)
5. 当前任务相关的产品需求、Figma 节点和验证记录

`@linhaobo0221/react-native-code-rules` 的依赖所有权属于本 Mobile workspace。npm workspaces 默认可能将其物理 hoist 到根 `node_modules`，因此上述链接使用 `../node_modules`；不得据此将该规约应用到未来 Backend。

## 当前阶段约束

- 正式 UI 尚未开始实现；`features/today/pages/TodayPage.tsx` 只是工程启动占位页。
- 未确定的 Token、字体、动效、依赖、存储、API 和饮食建议规则不得自行补全。
- `app/` 只放 Expo Router 入口和 layout；页面实现在 `features/*/pages/`。
- 体重属于敏感个人数据。在存储方案获批前，不实现持久化或上传。
