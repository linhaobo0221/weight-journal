# 重构前备份兼容性样本

`before-refactor-v2.png` 于 2026-09-03、任何生产代码重构之前，由当时的 `encryptedBackupImageModule.encrypt` 生成。它使用现有正式 Icon 和日文文字层；仅含 `createTestBackup()` 的虚构资料，不来自任何用户数据库。

- 测试专用口令：`synthetic backup compatibility fixture`。
- 导出时间：`2026-09-03T12:30:00.000Z`，绘图设备时区为 `Asia/Tokyo`。
- 原 PNG 的 SHA-256 与屏蔽 RGB 最低位后的绘图摘要保存在同目录 JSON。
- 测试必须读取这个固定文件，不能通过当前代码现场重新生成来替代旧格式兼容验证。
- PNG 哈希固定了输入文件；绘图哈希独立验证可见输出，避免随机 salt / nonce 使正常测试不稳定。
