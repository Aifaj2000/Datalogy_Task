package com.example.helloionic;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.widget.Toast;

public class BleConnectReceiver extends BroadcastReceiver {

    public static final String EXTRA_DEVICE_ADDRESS = "deviceAddress";
    public static final String EXTRA_DEVICE_NAME = "deviceName";

    @Override
    public void onReceive(Context context, Intent intent) {
        String address = intent.getStringExtra(EXTRA_DEVICE_ADDRESS);
        String name = intent.getStringExtra(EXTRA_DEVICE_NAME);
        if (address == null) return;

        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null) return;

        BluetoothDevice device = adapter.getRemoteDevice(address);

        if (device.getBondState() == BluetoothDevice.BOND_BONDED) {
            Toast.makeText(context, name + " is already paired", Toast.LENGTH_SHORT).show();
            return;
        }

        boolean started = device.createBond();
        String message = started
                ? "Pairing with " + name + "..."
                : "Could not start pairing with " + name;
        Toast.makeText(context, message, Toast.LENGTH_SHORT).show();
    }
}