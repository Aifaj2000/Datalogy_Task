package com.example.helloionic;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.IBinder;
import android.app.PendingIntent;
import android.bluetooth.BluetoothDevice;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

public class BleForegroundService extends Service {

    public static final String EXTRA_DEVICE_NAME = "deviceName";
    private static final String SERVICE_CHANNEL_ID = "ble_scan_service_channel";
    private static final String ALERT_CHANNEL_ID = "ble_scan_alert_channel";
    private static final int SERVICE_NOTIFICATION_ID = 1001;
    private static final long ALERT_COOLDOWN_MS = 60_000L;

    public static volatile boolean isRunning = false;

    private BluetoothLeScanner bluetoothLeScanner;
    private String targetDeviceName = "realme Buds T200 Lite";
    private long lastAlertAt = 0L;

    private final ScanCallback scanCallback = new ScanCallback() {
       @Override
        public void onScanResult(int callbackType, ScanResult result) {
            BluetoothDevice device = result.getDevice();
            if (device == null) return;

            String name = device.getName();
            if (name == null && result.getScanRecord() != null) {
                name = result.getScanRecord().getDeviceName();
            }
            if (name == null) {
                name = "Unknown device";
            }
            maybeNotify(name, device.getAddress());
        }

        @Override
        public void onScanFailed(int errorCode) {
            // optional: log / retry with backoff
        }
    };

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannels();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && intent.getStringExtra(EXTRA_DEVICE_NAME) != null) {
            targetDeviceName = intent.getStringExtra(EXTRA_DEVICE_NAME);
        }
        startForeground(SERVICE_NOTIFICATION_ID, buildServiceNotification());
        startScanning();
        isRunning = true;
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        stopScanning();
        isRunning = false;
        super.onDestroy();
    }

    private void startScanning() {
        BluetoothManager bluetoothManager = (BluetoothManager) getSystemService(Context.BLUETOOTH_SERVICE);
        BluetoothAdapter adapter = bluetoothManager != null ? bluetoothManager.getAdapter() : null;
        if (adapter == null || !adapter.isEnabled()) return;

        bluetoothLeScanner = adapter.getBluetoothLeScanner();
        ScanSettings settings = new ScanSettings.Builder()
                .setScanMode(ScanSettings.SCAN_MODE_LOW_POWER)
                .build();

        if (bluetoothLeScanner != null) {
            bluetoothLeScanner.startScan(null, settings, scanCallback);
        }
    }

    private void stopScanning() {
        if (bluetoothLeScanner != null) {
            bluetoothLeScanner.stopScan(scanCallback);
        }
    }

   private void maybeNotify(String name, String address) {
    long now = System.currentTimeMillis();
    if (now - lastAlertAt < ALERT_COOLDOWN_MS) return;
    lastAlertAt = now;

    Intent connectIntent = new Intent(this, BleConnectReceiver.class);
    connectIntent.putExtra(BleConnectReceiver.EXTRA_DEVICE_ADDRESS, address);
    connectIntent.putExtra(BleConnectReceiver.EXTRA_DEVICE_NAME, name);

    int flags = PendingIntent.FLAG_UPDATE_CURRENT;
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        flags |= PendingIntent.FLAG_MUTABLE;
    }

    PendingIntent connectPendingIntent = PendingIntent.getBroadcast(
            this, address.hashCode(), connectIntent, flags);

    Notification notification = new NotificationCompat.Builder(this, ALERT_CHANNEL_ID)
            .setContentTitle("🎧 Device detected")
            .setContentText(name + " is nearby.")
            .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(true)
            .addAction(android.R.drawable.stat_sys_data_bluetooth, "Connect", connectPendingIntent)
            .build();

    NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
    if (manager != null) {
        manager.notify((int) now, notification);
    }
}

    private Notification buildServiceNotification() {
        return new NotificationCompat.Builder(this, SERVICE_CHANNEL_ID)
                .setContentTitle("Scanning for earbuds")
                .setContentText("Looking for " + targetDeviceName + " nearby")
                .setSmallIcon(android.R.drawable.stat_sys_data_bluetooth)
                .setPriority(NotificationCompat.PRIORITY_LOW)
                .setOngoing(true)
                .build();
    }

    private void createNotificationChannels() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        manager.createNotificationChannel(new NotificationChannel(
                SERVICE_CHANNEL_ID, "BLE Scan Service", NotificationManager.IMPORTANCE_LOW));
        manager.createNotificationChannel(new NotificationChannel(
                ALERT_CHANNEL_ID, "Earbuds Detected Alerts", NotificationManager.IMPORTANCE_HIGH));
    }
}