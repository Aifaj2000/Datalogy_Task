package com.example.helloionic;

import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(BleScanPlugin.class);
        super.onCreate(savedInstanceState);

        WebView.setWebContentsDebuggingEnabled(true);
    }
}