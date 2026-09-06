# 朝夕体重 / 朝晩体重 / Daily Weight

React Native + Expo + Expo Router 的 npm workspace。2026-09-06 已按产品方要求清理旧实现，当前启动后只显示空白页，作为新 UI 重建起点。

启动链：`mobile/app/_layout.tsx` → `mobile/app/index.tsx` → `mobile/features/startup/pages/BlankPage.tsx`。旧页面、业务逻辑、数据层、测试、界面资源和过期文档已移除。

App 的核心数据原则保持不变：**所有用户数据只保存在设备本地，SQLite 是唯一业务数据事实源（single source of truth）**，界面状态、缓存和统计均以 SQLite 为准。具体要求见 [本地数据与 SQLite 强制规范](docs/local-data-requirements.md)；当前空白页尚未接入数据库运行逻辑。

```bash
npm ci
npm start

# 静态与类型检查；空白基线目前没有业务测试
npm run ci
npm run expo:config
```

发布配置 [app.json](mobile/app.json)、[eas.json](mobile/eas.json)、[store.config.json](mobile/store.config.json) 保持原样，其引用的图片、本地化文件与品牌源文件保留。已有构建 / 提交 scripts 仍在 `package.json`；当前空白基线不代表可上架的功能版本。

技术栈及已有依赖版本保留。`react-native-code-rules` 固定使用 [Git Tag v0.2.0](https://github.com/linhaobo0221/react-native-code-rules/tree/v0.2.0) 的归档；上游该标签内的 `package.json` 仍标为 `0.1.0`，实际依赖来源由下载地址与 lockfile 锁定。

后续开发先读 [AGENTS.md](AGENTS.md) 与 [Mobile 规则](mobile/AGENTS.md)。[字体强制规范](docs/typography-requirements.md) 要求中文使用 Noto Sans SC、日文使用 Noto Sans JP、任何语言画面中的英文和数字使用 Inter，并按内容处理混排。保留的 [动画强制规范](docs/ui-animation-requirements.md) 同样是新 UI 必须实现和验收的要求；需要新增动画库时，先取得产品方 approve。原生模拟器与设备验收由产品方负责。
