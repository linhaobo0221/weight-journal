# UI 共通化重构

本轮只整理现有 UI 的复用边界，不重新设计画面，不修改路由、业务 Hook、SQLite、提醒、翻译、字体、资源或 Design Token。

## 检查结论与目录映射

| 原问题 | 落点 | 边界 |
| --- | --- | --- |
| 全屏页面重复背景、安全区配置；普通滚动区重复禁止空内容回弹配置 | `mobile/shared/ui/AppScreen.tsx`、`AppScrollView.tsx` 及相邻样式 | 页面继续决定布局；键盘页的 bottom inset 仍只由 KeyboardStickyFooter 管理 |
| A08 与晨晚录入的数值/单位/空值 JSX 和样式相同 | `mobile/shared/ui/NumericInputValue.tsx` 及相邻样式 | 只接收显示字符串，不解析、保存或转换数据；身高的字重、自动增高与空值文案不同，保留独立实现 |
| TargetWeightFooter 与 WeightEntryFooter 完全重复 | `mobile/shared/ui/AppSaveFooter.tsx` 及相邻样式；替换两个页面调用并删除旧组件 | 业务文案由页面组成；保留原保存、错误 testID 和禁用条件 |
| 历史与趋势的二选一控件重复结构和交互 | `mobile/shared/ui/AppSegmentedControl.tsx` 及相邻样式 | 保留 uniform / emphasized 两种既有字号、间距及按压反馈；原 feature 组件只提供选项与标识，动画 Hook 不变 |
| 首次设置与设置的时间入口 + 独立开关重复 | `mobile/shared/ui/AppToggleRow.tsx` 及相邻样式 | compact / inset 对应既有布局；无提醒业务、导航或存储；开关禁用不影响时间入口 |
| SettingsPage 内联设置行、隐私入口与首次设置单位行重复 | `mobile/shared/ui/AppSettingLinkRow.tsx` 及相邻样式 | inline / inset / card 保留已有布局和颜色，不允许任意内部样式覆盖 |

修改上述直接使用方：`mobile/features/{onboarding,settings,target-weight,weight-entry,history,trends,today,data-backup}/` 的相关页面/展示组件，以及共通首查 loading / error 的全屏壳层。删除被替代的重复组件和私有样式，并同步 `mobile/docs/agents/app-specific.md` 的组件清单。所有新样式只搬移已有值，不建立新的全局 Token。

保留独立：A04 / A06 / A15 记录卡具有不同信息层级；趋势折线与三点节律具有不同含义；法律弹层的可增长分段与页面固定分段不同；备份生成、校验和覆盖确认不适合合为通用状态机。既有跨 feature 业务组件属于项目已批准复用，不为目录形式挪入无业务语义的 shared。

本轮是保持视觉的代码重构，不属于新 Figma 实现；依据现有获批节点、产品例外及仓库验证文档，不修改 Figma 或增加视觉变体。这里的 variant 只命名代码中已存在的布局差异。

## 验证

重构期间使用已有 React DOM、React Native Web 与 Vitest 的 Vite 服务做临时组件验证，不新增依赖，只使用虚构文案和数值。相关临时工具已按产品方要求从仓库移除；以下浏览器结果仅为本轮执行记录，不作为持续测试入口，也不能替代原生验收。

### 自动化结果

- Biome：`npm run check` 通过，检查 325 个文件。
- 组件交互：英文、中文、日文分别通过 7 项，共 21 次检查。覆盖分段受控切换及回调、数值空态/输入/删除、保存禁用和错误、提醒两种布局的独立入口及 pending、三种链接布局、安全区 bottom inset 单一归属、子节点状态不重挂及滚动 ref/位置保留。安全区测试使用真实 Web 实现和明确的测试 inset，不代表原生系统实测。
- Hook 回归：临时宿主中的 17 项真实 React 流程全部通过，包括提交防重入、失败重试、卸载晚到结果、查询竞态与跨午夜时钟。
- 视觉：在迁移使用方之前先保存原组件组合图；使用真实 Inter / Noto SC / Noto JP 字体，在 390 pt 宽、Reduce Motion 下对同一组合逐像素比较。英文 390 × 1837、中文 390 × 1792、日文 390 × 1840，三组变化像素均为 0；人工检查长文换行、数字基线、空态、页脚和提醒行。该组合图不是完整原生页面截图，也不涵盖所有页面状态。
- Expo：公共配置解析通过；最终 iOS / Android Hermes JS bundle 导出成功。没有生成仓库内原生工程、修改包配置、发布或安装到用户设备。
- `git diff --check` 通过。

### 清理后检查与未覆盖范围

产品方要求一次性重构辅助产物不作为正式源码管理：已删除固定旧备份的对照检查、样本说明和临时浏览器验证工具。常规业务测试保留；备份验证后的字节清理测试改用当前公开模块在内存中生成数据，不写样本文件，不 mock 加密/解密核心，也不再承担旧样本兼容性验证。

清理后 `npm run ci` 完整通过：Biome 检查 317 个文件、27 个测试文件共 271 项测试通过，以及 TypeScript 类型检查。CI 配置未修改，未使用 skip 或排除项隐藏失败；固定旧图兼容性检查不再纳入持续测试范围。

浏览器与 bundle 编译不能代替原生运行时：本轮未新增 iOS / Android 设备上的键盘、返回手势、读屏朗读、系统字体缩放和原生动效验收。RN Web 的 `accessibilityState` 映射及 native-driver 动画也不作为本轮浏览器通过结论。既有业务 Hook、动效 Hook、身高挂载保护和键盘粘性组件均未改动。
