import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.mobile.starter',
  appName: 'frontend',
  webDir: 'www',
  "plugins": {
    "Keyboard": {
      "resizeOnFullScreen": false
    }
  }
};

export default config;
