import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Linking,
  NativeModules,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const CONFIG = {
  // true = also enforce the gate in debug builds (for testing only).
  ENFORCE_IN_DEV: false,

  // true  = block if Developer options toggle is on (strict).
  // false = block only for USB/wireless debugging or an attached debugger.
  BLOCK_ON_DEVELOPER_OPTIONS: true,

  // Remote kill switch. Endpoint must return JSON: { "securityGateEnabled": false }
  // to disable the gate. Leave '' to turn the kill switch off.
  REMOTE_CONFIG_URL: '', // e.g. 'https://api.yourcompany.com/app-config/security'
  REMOTE_CONFIG_TIMEOUT_MS: 4000,
};

const isBoolean = v => typeof v === 'boolean';

// Returns true only if the server explicitly says the gate is disabled.
// Any network error, timeout or bad response means the gate stays enforced.
const isGateDisabledRemotely = async () => {
  if (!CONFIG.REMOTE_CONFIG_URL) {
    return false;
  }
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    CONFIG.REMOTE_CONFIG_TIMEOUT_MS,
  );
  try {
    const response = await fetch(CONFIG.REMOTE_CONFIG_URL, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (!response.ok) {
      return false;
    }
    const json = await response.json();
    return json?.securityGateEnabled === false;
  } catch (e) {
    return false;
  } finally {
    clearTimeout(timer);
  }
};

const SecurityGate = ({ children }) => {
  const [status, setStatus] = useState('checking'); // checking | allowed | blocked
  const [reason, setReason] = useState('developer'); // developer | error
  const statusRef = useRef('checking');
  const mountedRef = useRef(true);
  const runIdRef = useRef(0);

  const checkSecurity = useCallback(async (showLoader = true) => {
    // Each run gets an id; only the latest run is allowed to update state.
    const runId = ++runIdRef.current;

    const commit = (nextStatus, nextReason = 'developer') => {
      if (!mountedRef.current || runId !== runIdRef.current) {
        return;
      }
      statusRef.current = nextStatus;
      setReason(nextReason);
      setStatus(nextStatus);
    };

    // Do not lock yourself out while developing.
    if (__DEV__ && !CONFIG.ENFORCE_IN_DEV) {
      commit('allowed');
      return;
    }

    // Developer options can only be read on Android.
    if (Platform.OS !== 'android') {
      commit('allowed');
      return;
    }

    // Only show the loader when we are not already inside the app,
    // otherwise children unmount and navigation state is lost.
    if (showLoader) {
      statusRef.current = 'checking';
      setStatus('checking');
    }

    try {
      const { DeviceSecurity } = NativeModules;
      if (!DeviceSecurity?.getSecurityStatus) {
        throw new Error('DeviceSecurity native module is unavailable');
      }

      const result = await DeviceSecurity.getSecurityStatus();

      const valid =
        isBoolean(result?.developerOptionsEnabled) &&
        isBoolean(result?.usbDebuggingEnabled) &&
        isBoolean(result?.wirelessDebuggingEnabled) &&
        isBoolean(result?.debuggerAttached);

      if (!valid) {
        throw new Error('Invalid security status returned from native module');
      }

      const violation =
        result.debuggerAttached ||
        result.usbDebuggingEnabled ||
        result.wirelessDebuggingEnabled ||
        (CONFIG.BLOCK_ON_DEVELOPER_OPTIONS && result.developerOptionsEnabled);

      if (!violation) {
        commit('allowed');
        return;
      }

      // Violation found: ask the server whether the gate is switched off.
      // Only done when we would block, so compliant users never wait on the network.
      const disabled = await isGateDisabledRemotely();
      commit(disabled ? 'allowed' : 'blocked', 'developer');
    } catch (error) {
      console.warn('Security check failed:', error?.message);
      // Unknown state is never treated as safe.
      const disabled = await isGateDisabledRemotely();
      commit(disabled ? 'allowed' : 'blocked', 'error');
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    checkSecurity(true);

    // Re-check whenever the app returns to the foreground
    // (for example after the user visits Settings).
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        checkSecurity(statusRef.current !== 'allowed');
      }
    });

    return () => {
      mountedRef.current = false;
      subscription.remove();
    };
  }, [checkSecurity]);

  const openDeveloperSettings = async () => {
    try {
      if (NativeModules.DeviceSecurity?.openDeveloperSettings) {
        await NativeModules.DeviceSecurity.openDeveloperSettings();
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      try {
        await Linking.openSettings();
      } catch (e) {
        console.warn('Unable to open settings:', e?.message);
      }
    }
  };

  const closeApp = () => {
    if (Platform.OS !== 'android') {
      return;
    }
    if (NativeModules.DeviceSecurity?.closeApp) {
      NativeModules.DeviceSecurity.closeApp();
    } else {
      BackHandler.exitApp();
    }
  };

  if (status === 'checking') {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#F28C00" />
        <Text style={styles.loadingText}>Checking device security...</Text>
      </View>
    );
  }

  if (status === 'blocked') {
    const isError = reason === 'error';
    return (
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.warningIcon}>
            <Text style={styles.warningSymbol}>!</Text>
          </View>

          <Text style={styles.title}>
            {isError ? 'Security Check Failed' : 'Developer Mode Enabled!'}
          </Text>

          <Text style={styles.description}>
            {isError
              ? 'We could not verify your device security. Please tap "Check Again". If the problem continues, contact IT support.'
              : "To protect your organization's data, disable Developer Options or USB debugging before accessing HRMS."}
          </Text>

          {!isError && (
            <TouchableOpacity
              onPress={openDeveloperSettings}
              style={styles.settingsLink}
              accessibilityRole="button"
            >
              <Text style={styles.linkText}>Click here to disable it</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => checkSecurity(true)}
            style={[styles.retryButton, isError && styles.retryButtonSpaced]}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Check Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={closeApp}
            style={styles.closeButton}
            accessibilityRole="button"
          >
            <Text style={styles.closeText}>Close App</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return children;
};

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#10131A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 15,
  },
  overlay: {
    flex: 1,
    backgroundColor: '#F2F3F7',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modal: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 44,
    paddingBottom: 26,
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
  },
  warningIcon: {
    position: 'absolute',
    top: -32,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F52D28',
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningSymbol: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
  },
  title: {
    color: '#515966',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 18,
  },
  description: {
    backgroundColor: '#FCECEB',
    color: '#777D87',
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    padding: 15,
    borderRadius: 14,
  },
  settingsLink: {
    alignSelf: 'flex-start',
    marginTop: 24,
    marginBottom: 22,
  },
  linkText: {
    color: '#149C83',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  retryButton: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#F28C00',
    borderRadius: 30,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  retryButtonSpaced: {
    marginTop: 24,
  },
  retryText: {
    color: '#C77700',
    fontSize: 16,
    fontWeight: '600',
  },
  closeButton: {
    width: '100%',
    backgroundColor: '#F28C00',
    borderRadius: 30,
    paddingVertical: 15,
    alignItems: 'center',
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default SecurityGate;