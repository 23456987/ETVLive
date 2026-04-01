import DeviceInfo from 'react-native-device-info';
import * as Keychain from 'react-native-keychain';
import { Platform } from 'react-native';

const KEYCHAIN_KEY = 'PERSISTENT_DEVICE_ID';

export const getDeviceId = async () => {
  try {
    if (Platform.OS === 'android') {
      // ✅ Stable across reinstall
      return await DeviceInfo.getUniqueId();
    }

    // 🍎 iOS: try Keychain first
    const keychainData = await Keychain.getGenericPassword();    
    if (keychainData) {
      return keychainData.password;
    }

    // First install only
    const newId = await DeviceInfo.getUniqueId();

    await Keychain.setGenericPassword(
      KEYCHAIN_KEY,
      newId,
      { accessible: Keychain.ACCESSIBLE.ALWAYS }
    );

    return newId;
  } catch (error) {
   // console.error('Device ID Error:', error);
    return null;
  }
};
