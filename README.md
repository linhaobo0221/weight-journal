# 朝夕体重 / 朝晩体重 / Daily Weight

React Native + Expo + Expo Router 的 npm workspace。当前从获批空白基线重建了欢迎页、语言选择页及两页间的导航，中日英共用布局。实际视觉和原生运行待产品方确认。

启动先由 AppBootstrap 加载本地字体，然后进入 WelcomePage；点击“开始设置”进入 LanguagePage。代码、三语 Figma 节点、动效和当前边界见 [欢迎与语言选择开发记录](docs/onboarding-implementation.md)。语言页“下一步”暂时禁用，后续单位页实现后接通。

App 的核心数据原则保持不变：**所有用户数据只保存在设备本地，SQLite 是唯一业务数据事实源（single source of truth）**。连续引导逐步编辑内存草稿，最终完成时统一事务保存；当前前两页没有数据库操作，重启会丢弃未提交草稿。数据库实施前必须先说明设计及写入时点，见 [本地数据规范](docs/local-data-requirements.md)。

```bash
npm ci
npm start

# Codex 默认只做静态与双端 bundle 检查
npm run check
npm run typecheck
cd mobile
npm exec -- expo export --platform ios --platform android --output-dir /tmp/weight-journal-bundle
```

发布配置 [app.json](mobile/app.json)、[eas.json](mobile/eas.json)、[store.config.json](mobile/store.config.json) 保持原样，其引用的图片、本地化文件与品牌源文件保留。已有构建 / 提交 scripts 仍在 package.json；本轮两页 UI 不代表可上架的完整功能版本。

技术栈及已有依赖版本保留。`react-native-code-rules` 固定使用 [Git Tag v0.2.0](https://github.com/linhaobo0221/react-native-code-rules/tree/v0.2.0) 的归档；上游该标签内的 `package.json` 仍标为 `0.1.0`，实际依赖来源由下载地址与 lockfile 锁定。

后续开发先读 [AGENTS.md](AGENTS.md)、[Mobile 规则](mobile/AGENTS.md) 与 [App 开发流程](docs/app-development-workflow.md)：组件与样式必须分文件；数据库设计及变动时间点必须先沟通留档；只给中文 Figma 时自行查找日英对应页并更新翻译。

[字体规范](docs/typography-requirements.md) 要求 Noto Sans SC / Noto Sans JP / Inter 按实际文字分段使用；[动画规范](docs/ui-animation-requirements.md) 同样适用。Codex 默认仅做静态与 iOS、Android bundle 检查，不做原生编译、模拟器、实机或浏览器画面验收；这些由产品方确认。
