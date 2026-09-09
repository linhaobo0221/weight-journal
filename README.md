# 朝夕体重 / 朝晩体重 / Daily Weight

React Native + Expo + Expo Router 的 npm workspace，移动端位于 [mobile/](mobile/)。功能的实际结构、状态、交互和样式以当前代码为唯一实现规格。

开发前读取 [仓库规约](AGENTS.md)、[Mobile 规约](mobile/AGENTS.md) 和 [App 开发流程](docs/agents/app-development-workflow.md)。开发规约集中在 AGENTS.md 与 docs/agents/，不维护并行的功能说明文档。

```bash
npm ci
npm start

# 静态检查
npm run check
npm run typecheck

# App 代码变更的双端 bundle 检查，产物放临时目录
cd mobile
npm exec -- expo export --platform ios --platform android --output-dir /tmp/weight-journal-bundle
```

其他命令与依赖直接查看 [根 package.json](package.json) 和 [Mobile package.json](mobile/package.json)。发布配置以 [app.json](mobile/app.json)、[eas.json](mobile/eas.json) 和 [store.config.json](mobile/store.config.json) 为准。
