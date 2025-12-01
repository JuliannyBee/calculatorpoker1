import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chipev.app',
  appName: 'Chip EV',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Para desenvolvimento, você pode usar:
    // url: 'http://localhost:5173',
    // cleartext: true
  },
  android: {
    buildOptions: {
      keystorePath: undefined,
      keystoreAlias: undefined,
    },
  },
};

export default config;

