# 品牌资源

产品方于 2026-09-08 要求将旧版绿色安装图标更新为新版 App 品牌，并最终选定杏色底（#FCE8D0）、夜蓝体重曲线（#29344B）。安装图标与启动标志采用这一配色；页面内根据原稿保留对应的深浅版本。各语言共用无文字图形，曲线、圆点与下划线沿用正式矢量几何。

## 资源与平台约定

- `mobile/assets/brand/brand-mark.svg` 保存 Figma 原始品牌标志；发布资源使用独立整理的 `brand-mark-glyph.svg` 作为矢量源。按获批设计保留圆点、曲线及横线的几何与配色，采用闭合填充路径，去除导出的图层 ID、裁切容器和 CSS；不包含嵌入位图、模糊、阴影或高光。
- iOS 的 `DailyWeight.icon/Assets/weight-mark.svg` 与矢量源保持一致；`app-icon.svg` 只增加铺满画布的杏色背景；Android 的 `adaptive-icon-foreground.svg` 和 `adaptive-icon-monochrome.svg` 只调整平台安全边距与单色填充。上述安装图标的 PNG 均在 1024×1024 目标画布直接栅格化 SVG 并无损保存，禁止先导出小位图再放大或通过锐化制造边缘亮圈。
- iOS 安装图标使用 `mobile/assets/brand/DailyWeight.icon`，由 Icon Composer 保存，`expo.ios.icon` 直接引用此目录。背景为纯杏色，前景为 1024×1024 矢量画布；四个图形分别取自 Figma `106:1016` 的圆点、曲线及横线叶子节点，不通过位图放大生成。
- iOS 前景 SVG 使用 Figma 的填充轮廓和描边轮廓，保留原始位置与形状。描边转为闭合填充路径，避免 SVG 导入时横线的描边边界被裁切。图形层关闭 Glass Effects，所在组关闭 Specular、Blur、Translucency 和 Shadow，避免线条出现材质亮边、发灰与模糊。系统仍负责图标外部圆角、边框和用户选择的外观模式。
- 当前 Expo 的原生图标插件会复制 `.icon` 目录并将其名称设为 iOS 的主图标；Xcode 负责生成对应系统版本的图标资源。保留 `mobile/assets/images/icon.png` 作为通用图标和 Web favicon：1024×1024、不透明 RGB PNG，杏色铺满正方形、图形为夜蓝。
- 启动标志使用 `mobile/assets/images/splash-icon.png`：512×512、不透明 RGB PNG，沿用 Figma 的圆角比例。`splash-icon.svg` 在原始图形下铺满与原生启动背景一致的 #FAFAF7，直接按目标尺寸栅格化；圆角外与屏幕背景融合。2026-09-09 修复透明素材经 Expo 图片缩放产生的黑色细边：启动 PNG 不保留透明通道，不将透明黑色参与缩放，也不加描边、阴影或锐化。以后调整原生启动背景时，必须同步 SVG 底色并重新生成 PNG。Expo 中仍按 96 逻辑像素呈现，字体 / 数据库就绪及最短 1.5 秒时序沿用启动合同。
- Android 彩色图标的前景为 1024×1024 夜蓝透明 PNG、背景为杏色；单色版本使用相同尺寸及透明轮廓的白色遮罩，颜色由系统主题决定。使用 108×108 逻辑画布中的中央 72×72 区域承载完整品牌画布。关键图形位于中央直径 66 的安全区内；圆形或其他外轮廓由系统决定，不在前景加入底板或阴影。当前 Expo 图标插件再按设备密度生成 108 / 162 / 216 / 324 / 432 像素的前景与单色资源，源文件无需放大。
- Android 通知强调色使用夜蓝 #29344B；通知小图标仍为原有白色透明遮罩。

PNG、SVG 与 Icon Composer 源文件必须同步维护。安装图标和原生启动资源需要重新构建并安装新包后生效，JavaScript Reload 或热更新不会替换已安装包的原生图标。EAS 构建网页使用独立的项目头像，更新安装资源时也需同步此头像；网页头像不能作为安装包图标的验收依据。

平台要求参见 [Apple Icon Composer](https://developer.apple.com/icon-composer/)、[Apple 图标配置](https://developer.apple.com/documentation/xcode/configuring-your-app-icon)、[Expo 图标与启动页](https://docs.expo.dev/develop/user-interface/splash-screen-and-app-icon/) 和 [Android 自适应图标](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive)。
