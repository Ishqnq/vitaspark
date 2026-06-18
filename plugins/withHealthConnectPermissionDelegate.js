/**
 * Expo config plugin — fixes the native crash when tapping "Connect Health Connect".
 *
 * ROOT CAUSE: react-native-health-connect launches its permission request through an
 * AndroidX `ActivityResultLauncher` that is a `lateinit` inside
 * `HealthConnectPermissionDelegate`. That launcher is ONLY created when the host
 * Activity calls `HealthConnectPermissionDelegate.setPermissionDelegate(this)` from
 * `onCreate` (it must register BEFORE the activity is STARTED). Bare RN apps add this
 * to `MainActivity.onCreate` by hand. The package's bundled Expo plugin
 * (`app.plugin.js`) only injects the rationale intent-filter — it never registers the
 * delegate — so in a managed Expo app the launcher stays uninitialized and the first
 * `requestPermission()` throws `kotlin.UninitializedPropertyAccessException` on a
 * native coroutine, killing the process (not catchable from JS).
 *
 * This plugin injects the missing registration into the generated MainActivity during
 * prebuild. Native change → requires a new dev-client / EAS build.
 */
const { withMainActivity, AndroidConfig } = require('@expo/config-plugins');

const DELEGATE_IMPORT = 'dev.matinzd.healthconnect.permissions.HealthConnectPermissionDelegate';
const DELEGATE_CALL = 'HealthConnectPermissionDelegate.setPermissionDelegate(this)';

module.exports = function withHealthConnectPermissionDelegate(config) {
  return withMainActivity(config, (cfg) => {
    const isJava = cfg.modResults.language === 'java';
    let contents = cfg.modResults.contents;

    if (!contents.includes(DELEGATE_IMPORT)) {
      contents = AndroidConfig.CodeMod.addImports(contents, [DELEGATE_IMPORT], isJava);
    }

    if (!contents.includes(DELEGATE_CALL)) {
      // Append inside onCreate { … } — anywhere in onCreate is before the activity is
      // STARTED, which is all the ActivityResultLauncher registration requires.
      const insertion = `    ${DELEGATE_CALL}${isJava ? ';' : ''}\n`;
      contents = AndroidConfig.CodeMod.appendContentsInsideDeclarationBlock(contents, 'onCreate', insertion);
    }

    cfg.modResults.contents = contents;
    return cfg;
  });
};
