import DeviceInfo from 'react-native-device-info';
import * as Keychain from 'react-native-keychain';
import { Platform } from 'react-native';

const KEYCHAIN_CONFIG = {
  service: 'com.etvbharat.myhrms',
  accessible: Keychain.ACCESSIBLE.ALWAYS_THIS_DEVICE_ONLY,
};

export const getDeviceId = async () => {
  try {
    // Android: Hardware-based, always same
    if (Platform.OS === 'android') {
      return await DeviceInfo.getUniqueId();
    }

    // iOS: Keychain-based, survives reinstalls
    if (Platform.OS === 'ios') {
      const credentials = await Keychain.getGenericPassword(KEYCHAIN_CONFIG);
      
      if (credentials?.password) {
        return credentials.password; // ← SAME ID!
      }

      const newId = await DeviceInfo.getUniqueId();
      
      await Keychain.setGenericPassword(
        'DEVICE_ID',
        newId,
        KEYCHAIN_CONFIG
      );
      
      return newId;
    }

    return await DeviceInfo.getUniqueId();
    
  } catch (error) {
    console.error('Device ID Error:', error);
    // Return consistent fallback based on device info
    return `${DeviceInfo.getBrand()}_${DeviceInfo.getModel()}`;
  }
};





// import DeviceInfo from 'react-native-device-info';
// import * as Keychain from 'react-native-keychain';
// import { Platform } from 'react-native';

// const KEYCHAIN_KEY = 'PERSISTENT_DEVICE_ID';

// export const getDeviceId = async () => {
//   try {
//     if (Platform.OS === 'android') {
//       // ✅ Stable across reinstall
//       return await DeviceInfo.getUniqueId();
//     }

//     // 🍎 iOS: try Keychain first
//     const keychainData = await Keychain.getGenericPassword();    
//     if (keychainData) {
//       return keychainData.password;
//     }

//     // First install only
//     const newId = await DeviceInfo.getUniqueId();

//     await Keychain.setGenericPassword(
//       KEYCHAIN_KEY,
//       newId,
//       { accessible: Keychain.ACCESSIBLE.ALWAYS }
//     );

//     return newId;
//   } catch (error) {
//    // console.error('Device ID Error:', error);
//     return null;
//   }
// };
