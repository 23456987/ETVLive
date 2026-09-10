import React, { useEffect, useRef } from "react";
import { Platform, AppState } from "react-native";
import SpInAppUpdates, {
  IAUUpdateKind,
} from "sp-react-native-in-app-updates";
import DeviceInfo from "react-native-device-info";

const AppUpdateChecker = () => {
  const appState = useRef(AppState.currentState);
  const isCheckingRef = useRef(false);

  // --- Core Update Logic ---
  const checkUpdate = async () => {
    if (Platform.OS !== "android" || isCheckingRef.current) {
      return;
    }

    try {
      isCheckingRef.current = true;
      const inAppUpdates = new SpInAppUpdates(false); // false = not debug

      const result = await inAppUpdates.checkNeedsUpdate({
        curVersion: DeviceInfo.getBuildNumber(),
      });

      if (result.shouldUpdate) {
        await inAppUpdates.startUpdate({
          updateType: IAUUpdateKind.IMMEDIATE,
        });
      }
    } catch (error) {
      console.warn("In-App Update check failed:", error);
    } finally {
      isCheckingRef.current = false;
    }
  };

  useEffect(() => {
    // 1. Check immediately when app launches (cold start)
    checkUpdate();

    // 2. Check whenever user returns to the app from background / screen unlock
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        checkUpdate();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return null;
};

export default AppUpdateChecker;





