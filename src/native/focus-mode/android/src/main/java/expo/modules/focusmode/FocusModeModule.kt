package expo.modules.focusmode

import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FocusModeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("FocusMode")

    AsyncFunction("enable") {
      val context = appContext.reactContext ?: return@AsyncFunction mapOf("ok" to false, "reason" to "native_unavailable")
      val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      if (!manager.isNotificationPolicyAccessGranted) {
        val intent = Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        return@AsyncFunction mapOf("ok" to false, "reason" to "permission_denied")
      }
      manager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_NONE)
      mapOf("ok" to true, "reason" to "manual_airplane")
    }

    AsyncFunction("disable") {
      val context = appContext.reactContext ?: return@AsyncFunction mapOf("ok" to false, "reason" to "native_unavailable")
      val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
      if (manager.isNotificationPolicyAccessGranted) {
        manager.setInterruptionFilter(NotificationManager.INTERRUPTION_FILTER_ALL)
      }
      mapOf("ok" to true)
    }

    AsyncFunction("listApps") {
      val context = appContext.reactContext ?: return@AsyncFunction emptyList<Map<String, String>>()
      val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      val resolved = context.packageManager.queryIntentActivities(intent, 0)
      resolved
        .map { info ->
          mapOf(
            "identifier" to info.activityInfo.packageName,
            "name" to info.loadLabel(context.packageManager).toString(),
          )
        }
        .distinctBy { it["identifier"] }
        .sortedBy { it["name"] }
    }
  }
}
