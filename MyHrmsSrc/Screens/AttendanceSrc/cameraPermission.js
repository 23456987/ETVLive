import { PermissionsAndroid, Platform } from 'react-native';

const cameraPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const cameraGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA
      );
      const audioGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
      );

      const storageGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
      );

      if (
        cameraGranted === PermissionsAndroid.RESULTS.GRANTED &&
        audioGranted === PermissionsAndroid.RESULTS.GRANTED &&
        storageGranted === PermissionsAndroid.RESULTS.GRANTED
      ) {
        // console.log('All permissions granted');
        return true;
      } else {
        console.warn('Camera, Audio, or Storage permission denied');
        // console.log('Permissions denied');
        return false;
      }
    }
  } catch (error) {
    console.warn(error);
    return false;
  }
};
