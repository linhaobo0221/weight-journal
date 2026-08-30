# Weight Journal

用于记录每日早晚体重、观察差额与趋势的 React Native / Expo App。

## 当前状态

项目处于工程初始化阶段。Expo Router 可运行骨架和共通规约接入已经完成，正式 UI、数据存储和饮食建议逻辑尚未实现。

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

本仓库使用 npm workspaces。代码 lint、格式化和 import 整理由根目录 Biome 统一负责；项目不使用 ESLint。Mobile 与未来的 Backend 分别声明各自的运行时、专属开发依赖和适用规约。

## 规约

Mobile workspace 固定使用 `LinHaobo0221/react-native-code-rules` 的 `v0.1.0` Tag，规约语言为简体中文。

```bash
npm install --save-dev --workspace mobile https://github.com/LinHaobo0221/react-native-code-rules/archive/refs/tags/v0.1.0.tar.gz
```

npm 可能将 workspace 依赖 hoist 到根 `node_modules`，但依赖所有权以 `mobile/package.json` 为准。
