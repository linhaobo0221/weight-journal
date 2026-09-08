# 品牌资源

产品方于 2026-09-08 要求将旧版绿色安装图标更新为新版 App 品牌，并最终选定杏色底（#FCE8D0）、夜蓝体重曲线（#29344B）。安装图标与启动标志采用这一配色；页面内根据原稿保留对应的深浅版本。各语言共用无文字图形，曲线、圆点与下划线沿用正式矢量几何。

## 资源与平台约定

- `mobile/assets/brand/brand-mark.svg` 保存 Figma 原始品牌标志；平台导出只调整画布尺寸、底色铺满方式和安全边距，不重画标志。
- iOS 与通用安装图标使用 `mobile/assets/images/icon.png`：1024×1024、不透明 RGB PNG，杏色铺满正方形、图形为夜蓝，由系统裁出圆角。Web favicon 沿用此资源。
- 启动标志使用 `mobile/assets/images/splash-icon.png`：512×512、圆角外透明，沿用 Figma 的圆角比例。Expo 中仍按 96 逻辑像素呈现，启动背景与字体 / 数据库就绪时序保持原合同。
- Android 彩色图标的前景为夜蓝曲线、背景为杏色；单色版本使用相同图形的白色透明遮罩，颜色由系统主题决定。使用 108×108 逻辑画布中的中央 72×72 区域承载完整品牌画布。关键图形位于中央直径 66 的安全区内；圆形或其他外轮廓由系统决定，不在前景加入底板或阴影。
- Android 通知强调色使用夜蓝 #29344B；通知小图标仍为原有白色透明遮罩。

PNG 与 SVG 源文件必须同步维护。安装图标和原生启动资源需要重新构建并安装新包后生效，JavaScript Reload 或热更新不会替换已安装包的原生图标。平台要求参见 [Expo 图标与启动页](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/) 和 [Android 自适应图标](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)。
