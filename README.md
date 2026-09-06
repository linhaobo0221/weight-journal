# 朝夕体重 / 朝晩体重 / Daily Weight

用于记录每日早晚体重、观察差额与趋势的 React Native / Expo App。

## 当前状态

Expo Router 页面骨架、高保真核心流程与设备本地 SQLite 数据层正在持续实现；饮食建议规则和云同步尚未确认。

## 目录

```text
weight-journal/
├── AGENTS.md
├── biome.json
├── package.json
├── docs/
│   ├── product-requirements.md
│   └── rules-validation.md
└── mobile/
    ├── app/
    ├── features/
    ├── assets/
    └── docs/agents/
```

## 开发

```bash
npm install
npm run start
```

常用检查：

```bash
npm run lint
npm run format:check
npm run check
npm run typecheck
npm run expo:doctor
npm run expo:config
```

记录日默认在设备本地时间 `00:00` 切换。Expo 项目根目录是 `mobile/`；开发测试时从仓库根目录执行 `cp mobile/.env.example mobile/.env.local`，再把 `EXPO_PUBLIC_RECORDING_DAY_START_TIME` 改为其他 `HH:mm`。非午夜值只用于把当天该时刻模拟成下一次午夜：切换前仍是今天，到点后进入明天，避免真机今天已有记录干扰跨日验证。修改后需要完整 reload App。

本仓库使用 npm workspaces。代码 lint、格式化和 import 整理由根目录 Biome 统一负责；项目不使用 ESLint。Mobile 与未来的 Backend 分别声明各自的运行时、专属开发依赖和适用规约。

## 规约

Mobile workspace 固定使用 `LinHaobo0221/react-native-code-rules` 的 `v0.1.0` Tag，规约语言为简体中文。

替换旧 UI 前必须读取 [新 UI 动画强制实现与验收规范](docs/ui-animation-requirements.md)，按新 Figma 的 M01–M10 同步实现动效；新增动画库须先获得产品方明确 approve。

```bash
npm install --save-dev --workspace mobile https://github.com/LinHaobo0221/react-native-code-rules/archive/refs/tags/v0.1.0.tar.gz
```

npm 可能将 workspace 依赖 hoist 到根 `node_modules`，但依赖所有权以 `mobile/package.json` 为准。
