package com.weight.journal.recentsprivacy

import android.app.Activity
import android.app.ActivityManager
import android.os.Build
import android.os.Bundle
import expo.modules.core.interfaces.ReactActivityLifecycleListener

private fun applyRecentsPrivacy(activity: Activity): Unit {
  if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
    return
  }

  // 在页面出现前设置，避免后台事件传到 JS 时系统已经截取体重内容。
  // 此接口只影响最近任务预览，保留前台正常截图、录屏与分享能力。
  activity.setRecentsScreenshotEnabled(false)

  val backgroundColor = activity.getColor(R.color.daily_weight_recents_background)
  val applicationInfo = activity.applicationInfo

  // 系统保护预览读取 TaskDescription，不会使用 React 页面的背景色。
  // 名称和图标沿用安装包资源，背景统一纸色，不把页面内容写入任务描述。
  val taskDescription = ActivityManager.TaskDescription.Builder()
    .setLabel(applicationInfo.loadLabel(activity.packageManager).toString())
    .setIcon(applicationInfo.icon)
    .setPrimaryColor(backgroundColor)
    .setBackgroundColor(backgroundColor)
    .build()

  activity.setTaskDescription(taskDescription)
}

class RecentsPrivacyActivityLifecycleListener : ReactActivityLifecycleListener {
  override fun onCreate(activity: Activity, savedInstanceState: Bundle?) {
    applyRecentsPrivacy(activity)
  }

  override fun onResume(activity: Activity) {
    // Expo 的系统主题适配可能在创建阶段重新应用主题，恢复前台后再次统一预览颜色。
    applyRecentsPrivacy(activity)
  }
}
