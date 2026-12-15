import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.fieldline.ballistics',
  appName: 'Fieldline',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  ios: {
    // The CSS already pads for the notch/home indicator with env(safe-area-inset-*).
    contentInset: 'never',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
