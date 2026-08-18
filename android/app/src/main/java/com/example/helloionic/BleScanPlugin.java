package com.example.helloionic;

import android.content.Intent;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "BleForegroundService")
public class BleScanPlugin extends Plugin {

    @PluginMethod
    public void start(PluginCall call) {
        String deviceName = call.getString("deviceName", "realme Buds T200 Lite");

        Intent intent = new Intent(getContext(), BleForegroundService.class);
        intent.putExtra(BleForegroundService.EXTRA_DEVICE_NAME, deviceName);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(intent);
        } else {
            getContext().startService(intent);
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent intent = new Intent(getContext(), BleForegroundService.class);
        getContext().stopService(intent);
        call.resolve();
    }

    @PluginMethod
    public void isRunning(PluginCall call) {
        JSObject result = new JSObject();
        result.put("running", BleForegroundService.isRunning);
        call.resolve(result);
    }
}