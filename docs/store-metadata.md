# 朝夕体重 / 朝晩体重 / Daily Weight 商店元数据

本文是 App 名称、App Store 副标题与 Google Play 简短说明的当前事实源。商店元数据必须按语言分别填写，不把多个语种拼接在同一个名称中。

## 品牌结构

| 语言 | App 名称 | 核心概念 |
| --- | --- | --- |
| 简体中文 `zh-CN` | 朝夕体重 | 朝夕律 |
| 日语 `ja` | 朝晩体重 | 朝晩リズム |
| 英语 `en` | Daily Weight | Morning-to-evening weight changes |

Bundle Identifier、Android package、Expo slug 与 URL scheme 继续使用既有技术标识，不随品牌名称变化。

## Apple App Store

| 语言 | 名称 | 副标题 |
| --- | --- | --- |
| 简体中文 `zh-CN` | 朝夕体重 | 记录晨重晚重，看懂朝夕律 |
| 日语 `ja` | 朝晩体重 | 朝と夜の記録で、体重のリズムが見える |
| 英语 `en-US` | Daily Weight: AM & PM | Morning & Evening Weight Log |

名称与副标题均不得超过 30 个字符。名称用于明确产品类别，副标题用于表达“早晚两次记录与体重节律”的差异化价值。
英语 App Store 名称使用 `Daily Weight: AM & PM` 以避免与其他开发者已占用的名称冲突；设备上的英语原生显示名仍为 `Daily Weight`。

## Google Play

Google Play 没有 App Store 式的副标题字段，使用名称与简短说明：

| 语言 | 名称 | 简短说明 |
| --- | --- | --- |
| 简体中文 `zh-CN` | 朝夕体重 | 每天记录晨重与晚重，看懂体重波动、长期趋势和目标进度。 |
| 日语 `ja` | 朝晩体重 | 朝と夜の体重を記録し、日々の変化、長期的な推移、目標までの進捗を確認できます。 |
| 英语 `en-US` | Daily Weight | Log your weight morning and evening to track daily changes and long-term trends. |

Google Play 名称不得超过 30 个字符，简短说明不得超过 80 个字符。

## 原生显示名

- 简体中文：iOS `CFBundleDisplayName` 与 Android `app_name` 均为「朝夕体重」。
- 日语：iOS `CFBundleDisplayName` 与 Android `app_name` 均为「朝晩体重」。
- 英语及未提供本地化的系统语言：使用 `app.json` 的 `Daily Weight`。
- Splash 与 App Icon 继续只显示无文字品牌图标。
