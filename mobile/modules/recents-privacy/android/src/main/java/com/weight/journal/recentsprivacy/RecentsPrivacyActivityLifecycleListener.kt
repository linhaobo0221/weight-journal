package com.weight.journal.recentsprivacy

import android.app.Activity
import android.os.Build
import android.os.Bundle
import expo.modules.core.interfaces.ReactActivityLifecycleListener

class RecentsPrivacyActivityLifecycleListener : ReactActivityLifecycleListener {
  override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      return
    }

    // 在页面出现前设置，避免后台事件传到 JS 时系统已经截取体重内容。
    // 此接口只影响最近任务预览，保留前台正常截图、录屏与分享能力。
    activity.setRecentsScreenshotEnabled(false)
  }
}
