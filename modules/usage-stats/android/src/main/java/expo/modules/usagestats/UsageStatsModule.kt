package expo.modules.usagestats

import android.app.AppOpsManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.Process
import android.provider.Settings
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.util.Calendar

/**
 * Custom Expo native module (§ Prompt PART 3) wrapping Android's
 * UsageStatsManager for per-app screen time.
 *
 * PACKAGE_USAGE_STATS is special-access (an appop), NOT a runtime popup:
 *  - `hasUsageAccess` checks the appop via AppOpsManager.
 *  - `openUsageAccessSettings` deep-links to Settings.ACTION_USAGE_ACCESS_SETTINGS
 *    so the user can grant it; the app then re-checks on foreground.
 *  - `getUsageToday` aggregates foreground time per package for "today". A
 *    20–30 min reporting lag is expected; we refresh on app open, not live.
 *
 * Privacy: per-app usage is computed and kept ON-DEVICE — it never leaves here.
 */
class UsageStatsModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("UsageStats")

    // Special-access check — true once the user grants "Usage access" in Settings.
    Function("hasUsageAccess") {
      hasUsageAccess()
    }

    // Deep-link to the system "Usage access" settings screen.
    Function("openUsageAccessSettings") {
      val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      context.startActivity(intent)
    }

    // Returns { packageName: foregroundMinutesToday } for the requested packages.
    // Empty map if access hasn't been granted (caller shows an honest state).
    AsyncFunction("getUsageToday") { packages: List<String> ->
      if (!hasUsageAccess()) {
        return@AsyncFunction emptyMap<String, Double>()
      }
      val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
      val start = Calendar.getInstance().apply {
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
      }.timeInMillis
      val end = System.currentTimeMillis()

      // queryAndAggregateUsageStats merges fragments into one UsageStats per pkg.
      val stats = usm.queryAndAggregateUsageStats(start, end)
      val result = HashMap<String, Double>()
      for (pkg in packages) {
        val ms = stats[pkg]?.totalTimeInForeground ?: 0L
        result[pkg] = ms / 60000.0 // → minutes
      }
      result
    }
  }

  private fun hasUsageAccess(): Boolean {
    val appOps = context.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
    val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      appOps.unsafeCheckOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        Process.myUid(),
        context.packageName
      )
    } else {
      @Suppress("DEPRECATION")
      appOps.checkOpNoThrow(
        AppOpsManager.OPSTR_GET_USAGE_STATS,
        Process.myUid(),
        context.packageName
      )
    }
    return mode == AppOpsManager.MODE_ALLOWED
  }
}
