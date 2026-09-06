# 朝夕体重 / 朝晩体重 / Daily Weight Codex 入口

`rules_language: zh-CN`

本仓库是基于 React Native、Expo 与 Expo Router 的体重记录 App。所有移动端代码位于 `mobile/`。

生成或修改 `mobile/` 代码前，必须按顺序完整读取：

1. 本文件
2. [mobile/AGENTS.md](mobile/AGENTS.md)
3. `mobile/AGENTS.md` 要求的 Mobile 共通规约与 App 专属规约
4. 当前任务涉及的产品、设计和验证文档

## 仓库边界

- 根目录只放 workspace 管理、仓库级工具链、lockfile、文档和配置。
- React Native / Expo 代码、运行时依赖、资源和测试只放在 `mobile/`。
- Biome 等跨 workspace 开发工具声明在根目录 `devDependencies`；业务代码不得依赖根目录工具包。
- React Native 共通规约由 `mobile/package.json` 通过固定 Git Tag 声明；不得直接复制后在本仓库独立修改。
- 正式 UI 必须以获批 Figma 节点为视觉事实源，不根据临时占位页推导设计。
- 新 UI 替换及相关动效任务必须完整读取 [新 UI 动画强制实现与验收规范](docs/ui-animation-requirements.md)；对应动画是交付必需项，冲突的旧动效不能沿用，新增动画依赖必须先获得产品方明确 approve。
- 未经明确批准，不新增第三方依赖、真实 API、持久化、Analytics 或健康建议规则。
