import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.systemarise.app',
  appName: 'SYSTEM ARISE',
  webDir: 'dist',
  backgroundColor: '#05070D',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#05070D',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
