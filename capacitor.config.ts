import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.musclexhealth.ascended',
  appName: 'Ascended',
  webDir: 'dist',
  backgroundColor: '#faf8f2',
  plugins: {
    SplashScreen: { launchShowDuration: 600, backgroundColor: '#faf8f2', showSpinner: false },
  },
}

export default config
