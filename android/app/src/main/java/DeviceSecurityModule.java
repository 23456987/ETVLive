package com.etvbharat.myhrms;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.Intent;
import android.os.Debug;
import android.provider.Settings;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

public class DeviceSecurityModule extends ReactContextBaseJavaModule {

    public DeviceSecurityModule(ReactApplicationContext context) {
        super(context);
    }

    @Override
    public String getName() {
        return "DeviceSecurity";
    }

    // Reads a global setting; returns false if missing or unreadable.
    private boolean isGlobalSettingOn(ContentResolver cr, String key) {
        try {
            return Settings.Global.getInt(cr, key, 0) == 1;
        } catch (Exception e) {
            return false;
        }
    }

    @ReactMethod
    public void getSecurityStatus(Promise promise) {
        try {
            ContentResolver cr = getReactApplicationContext().getContentResolver();

            boolean developerOptions =
                    isGlobalSettingOn(cr, Settings.Global.DEVELOPMENT_SETTINGS_ENABLED);
            boolean usbDebugging =
                    isGlobalSettingOn(cr, Settings.Global.ADB_ENABLED);
            // Wireless debugging (Android 11+); missing key on older versions reads as off.
            boolean wirelessDebugging =
                    isGlobalSettingOn(cr, "adb_wifi_enabled");
            boolean debuggerAttached =
                    Debug.isDebuggerConnected() || Debug.waitingForDebugger();

            WritableMap result = Arguments.createMap();
            result.putBoolean("developerOptionsEnabled", developerOptions);
            result.putBoolean("usbDebuggingEnabled", usbDebugging);
            result.putBoolean("wirelessDebuggingEnabled", wirelessDebugging);
            result.putBoolean("debuggerAttached", debuggerAttached);

            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("SECURITY_CHECK_ERROR", e);
        }
    }

    @ReactMethod
    public void openDeveloperSettings(Promise promise) {
        try {
            Intent intent = new Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getReactApplicationContext().startActivity(intent);
            promise.resolve(true);
        } catch (Exception e) {
            try {
                // Some devices don't expose the developer settings screen.
                Intent fallback = new Intent(Settings.ACTION_SETTINGS);
                fallback.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                getReactApplicationContext().startActivity(fallback);
                promise.resolve(true);
            } catch (Exception inner) {
                promise.reject("OPEN_SETTINGS_ERROR", inner);
            }
        }
    }

    @ReactMethod
    public void closeApp(Promise promise) {
        try {
            final Activity activity = getCurrentActivity();
            if (activity != null) {
                activity.runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        activity.finishAffinity();
                    }
                });
            }
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("CLOSE_APP_ERROR", e);
        }
    }
}