/**
 * Capacitor Android Release Configuration for M Study Tracker – Class 10 CBSE.
 * Used when packaging the compiled `dist/` web bundle into a native Android APK/AAB
 * via Capacitor CLI (`npx cap add android && npx cap sync android`).
 *
 * Permissions Policy:
 * - No camera, microphone, location, contacts, or SMS permissions required.
 * - All student study data is stored locally on-device (offline-first).
 */
export interface AndroidPackagingConfig {
  appId: string;
  appName: string;
  appVersion: string;
  versionCode: number;
  webDir: string;
  bundledWebRuntime: boolean;
  android: {
    minSdkVersion: number;
    targetSdkVersion: number;
    allowMixedContent: boolean;
    captureInput: boolean;
    webContentsDebuggingEnabled: boolean;
    requiredPermissions: string[];
  };
}

const config: AndroidPackagingConfig = {
  appId: 'com.mstudytracker.cbse10',
  appName: 'M Study Tracker – Class 10 CBSE',
  appVersion: '1.0.0-rc.1',
  versionCode: 10001,
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    minSdkVersion: 24,
    targetSdkVersion: 35,
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    requiredPermissions: ['android.permission.INTERNET (optional, for external CBSE portal links only)'],
  },
};

export default config;
