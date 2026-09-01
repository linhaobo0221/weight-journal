# 朝夕体重 / 朝晩体重 / Daily Weight Mobile

Expo SDK 57、React Native 0.86 与 Expo Router 移动端 workspace。

## 命令

从仓库根目录安装全部 workspace 依赖并运行 Mobile：

```bash
npm install
npm run start
npm run ios
npm run android
```

仓库级质量检查同样从根目录执行：

```bash
npm run lint
npm run format:check
npm run check
npm run typecheck
```

根目录统一使用 Biome 执行所有 workspace 的 lint、格式化和 import 整理：

```bash
# 写入格式化结果
npm run format

# 应用 lint、格式和 import 的安全修复
npm run check:write
```

React Native Code Rules 由本 Mobile workspace 的 `devDependencies` 声明；根目录只共享 Biome 等全仓库工具。

正式开发前必须先读取本目录的 `AGENTS.md` 和 `docs/agents/app-specific.md`。
