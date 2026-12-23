import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.obedklein.neonarrows',
  appName: 'Neon Arrows',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: { allowMixedContent: false },
  plugins: { SplashScreen: { launchShowDuration: 1200, backgroundColor: '#070b1f' } }
};
export default config;
