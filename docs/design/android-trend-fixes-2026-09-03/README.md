# Android 图标、口令光标与趋势配色修正

2026-09-03。依据产品方提供的两张 Android 照片及「晨重黄色、晚重紫色」的明确要求，修正三个问题。使用已有品牌矢量与语义颜色，不新增设计资产或依赖。

## 修改

| 问题 | 原因与处理 | 代码入口 |
| --- | --- | --- |
| Android 桌面图标比例不同 | 前景在系统裁切后偏大。保留正式品牌路径，将 64 单位品牌画布映射到 108 dp 图层中央的 72 dp；重新机械导出透明前景和单色 PNG。 | `mobile/assets/brand/android-brand-glyph.svg`、`mobile/assets/images/android-brand-{foreground,monochrome}.png` |
| Android 空口令框光标过长 | 原输入固定高 52、纵向内边距为 0，Android 的空光标占满内容区。Android 改为内容自适应高度、上下内边距 15，并关闭额外字体内边距；外框最小高度仍为 52。iOS 保留原固定高度与纵向内边距。 | `mobile/features/data-backup/ui/BackupPassphraseField.styles.ts` |
| 趋势图晨晚颜色不一致 | 周 / 月的圆点、折线与图例统一使用 `colors.morningAccent`（#D19C45）和 `colors.eveningAccent`（#645BA8），移除晚重的半透明处理。 | `mobile/features/trends/ui/TrendChartCard.tsx` |

Android 的圆形 / 其他外框和主题图标着色由桌面控制。本次修正内部比例及安全留白，不改变系统蒙版。图标资源随原生应用打包，需重新构建并安装才能看到更新。[Android 官方规范](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)说明了 108 dp 图层、中央 72 dp 可视区及 66 dp 安全圆；[React Native 字体样式文档](https://reactnative.dev/docs/text-style-props#includefontpadding)说明了 Android 的额外字体内边距。

## 验证

- `npm run check`、`npm run typecheck`、`npm run expo:config` 通过。
- `npm test -- mobile/features/trends/utils mobile/features/data-backup/data/backupPassphrase.test.ts`：5 个文件、33 项测试通过，覆盖趋势计算与口令规则；没有新增样式对象断言测试。
- 前景 / 单色 PNG 均为 512 × 512、白色透明底，几何一致；栅格非透明像素距中心最远约 29.93 dp，位于半径 33 dp 的安全圆内。原资源约 35.88 dp。正式品牌曲线、圆点与底线未修改。
- Android：独立 Pixel 10 / Android 17（API 37）只读 AVD，临时原生项目成功构建并安装调试 APK。复现并修正空口令光标，验证备份口令、确认口令、恢复口令及显隐切换；两次口令匹配时生成按钮启用并自动收起键盘。安装后对比桌面图标，核对周 / 月的黄紫点与图例。
- iOS：独立 iPhone 16e / iOS 26.5 的 Expo Go，验证备份与恢复口令输入、显隐切换及确认口令匹配，核对周 / 月的黄紫点与图例。iOS 输入框沿用原尺寸。
- 所有操作使用虚构资料与独立测试设备；趋势图为 61.8 / 62.4 kg 的两条测试记录。恢复页只选择固定测试图片并检查输入，没有执行数据恢复。此次不包含商店发行包或用户手机验收。

## 实际截图

截图由模拟器直接采集，未加工。Android 桌面底部的浅色外环是系统推荐区域样式。

| 检查 | 修改前 | 修改后 |
| --- | --- | --- |
| Android 桌面图标 | [原比例](android-launcher-before.png) | [调整比例](android-launcher-after.png) |
| Android 空口令光标 | [过长光标](android-cursor-before.png) | [正常光标](android-cursor-after.png) |

| 页面 | Android | iOS |
| --- | --- | --- |
| 备份口令 | [空口令聚焦](android-cursor-after.png) | [输入框](ios-backup-empty.png) |
| 恢复口令 | [空口令聚焦](android-restore-empty.png) | [输入框](ios-restore-empty.png) |
| 周趋势 | [晨黄晚紫](android-trends-week.png) | [晨黄晚紫](ios-trends-week.png) |
| 月趋势 | [晨黄晚紫](android-trends-month.png) | [晨黄晚紫](ios-trends-month.png) |
