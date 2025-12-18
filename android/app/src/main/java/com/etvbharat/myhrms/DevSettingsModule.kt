package com.etvbharat.myhrms

import android.provider.Settings
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class DevSettingsModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "DevSettingsModule"
    }

    @ReactMethod
    fun isDeveloperOptionsEnabled(promise: Promise) {
        try {
            val devOptions = Settings.Global.getInt(
                reactApplicationContext.contentResolver,
                Settings.Global.DEVELOPMENT_SETTINGS_ENABLED, 0)
            Log.d("DevSettingsModule", "Developer Options Enabled: $devOptions")
            promise.resolve(devOptions != 0)
        } catch (e: Settings.SettingNotFoundException) {
            Log.e("DevSettingsModule", "Error reading Developer Options", e)
            promise.reject("ERROR", e)
        }
    }

    @ReactMethod
    fun isUsbDebuggingEnabled(promise: Promise) {
        try {
            val adbEnabled = Settings.Global.getInt(
                reactApplicationContext.contentResolver,
                Settings.Global.ADB_ENABLED, 0)
            Log.d("DevSettingsModule", "USB Debugging Enabled: $adbEnabled")
            promise.resolve(adbEnabled != 0)
        } catch (e: Settings.SettingNotFoundException) {
            Log.e("DevSettingsModule", "Error reading USB Debugging", e)
            promise.reject("ERROR", e)
        }
    }
}
