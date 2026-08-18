import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LocalNotifications } from '@capacitor/local-notifications';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { Capacitor, registerPlugin } from '@capacitor/core';

export interface BleForegroundServicePlugin {
  start(options: { deviceName: string }): Promise<void>;
  stop(): Promise<void>;
  isRunning(): Promise<{ running: boolean }>;
}

const BleForegroundService =
  registerPlugin<BleForegroundServicePlugin>('BleForegroundService');

@Component({
  selector: 'app-earbuds-detect',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './earbuds-detect.page.html',
  styleUrls: ['./earbuds-detect.page.scss'],
})
export class EarbudsDetectPage implements OnInit {
  isServiceRunning = false;
  statusMessage = 'Starting scanner...';

  async ngOnInit() {
    await this.requestPermissions();
    await this.autoStartBackgroundService();
  }

private async requestPermissions() {
  try {
    await LocalNotifications.requestPermissions();
    await BleClient.initialize(); // triggers Bluetooth/Location runtime prompts
  } catch (err) {
    this.statusMessage = `Permission error: ${err}`;
  }
}

  private async autoStartBackgroundService() {
    if (Capacitor.getPlatform() !== 'android') {
      this.statusMessage = 'Background scanning is Android-only.';
      return;
    }
    const status = await BleForegroundService.isRunning();
    if (!status.running) {
      await BleForegroundService.start({ deviceName: '' });
    }
    this.isServiceRunning = true;
    this.statusMessage = 'Scanning for nearby Bluetooth devices in the background.';
  }
}