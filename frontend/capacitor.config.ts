import type { CapacitorConfig } from '@capacitor/cli';
import { environment as devEnvironment } from './src/environments/environment';
import { environment as prodEnvironment } from './src/environments/environment.prod';

const appEnvironment =
  process.env['CAPACITOR_ENV'] === 'production' || process.env['NODE_ENV'] === 'production'
    ? prodEnvironment
    : devEnvironment;

const iosPresentationOptions = appEnvironment.iosPushPresentationEnabled
  ? appEnvironment.iosPushPresentationOptions
  : [];

const config: CapacitorConfig = {
  appId: 'app.mobile.starter',
  appName: 'Kancha',
  webDir: 'www',
  "plugins": {
    "Keyboard": {
      "resize": "none",
      "resizeOnFullScreen": false
    },
    "PushNotifications": {
      "presentationOptions": iosPresentationOptions
    }
  }
};

export default config;

