import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';
import { Component, OnInit } from '@angular/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';

export interface BleForegroundServicePlugin {
  start(options: { deviceName: string }): Promise<void>;
  stop(): Promise<void>;
  isRunning(): Promise<{ running: boolean }>;
}

const BleForegroundService =
  registerPlugin<BleForegroundServicePlugin>('BleForegroundService');

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
   constructor() {}

  async ngOnInit() {
  if (Capacitor.getPlatform() !== 'android') return;
  try {
    await LocalNotifications.requestPermissions();
    await BleClient.initialize(); // must run BEFORE starting the foreground service
    const status = await BleForegroundService.isRunning();
    if (!status.running) {
      await BleForegroundService.start({ deviceName: '' });
    }
  } catch (err) {
    console.error('Failed to auto-start BLE scan service', err);
  }
}

}
