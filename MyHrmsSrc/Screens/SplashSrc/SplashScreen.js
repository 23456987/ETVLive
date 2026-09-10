import { Alert,Platform } from 'react-native';
import React from 'react';
import SplashScreenLayout from './SplashScreenLayout';
import AsyncStorage from '@react-native-async-storage/async-storage';
import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import { Login_url } from '../../NetWorkFile/ApiLink';
import DeviceInfo from 'react-native-device-info';
import { getDeviceId } from '../../utils/deviceId';

const SplashScreen = ({ navigation }) => {
  // const crashlytics = getCrashlytics(getApp());

  const login = async () => {
    try {
      const UserName = await AsyncStorage.getItem('@userName');
      const PassWord = await AsyncStorage.getItem('@passWord');

      // ❌ No stored credentials → login screen
      if (!UserName || !PassWord) {
        navigation.replace('login');
        return;
      }

      const DeviceUniqueId = await getDeviceId();

      if (!DeviceUniqueId) {
        throw new Error('Device ID unavailable');
      }

      const app_version = DeviceInfo.getVersion();

      // 📍 Location is OPTIONAL
      let currLocation = null;
      try {
        currLocation = await getCurrentLocation();
      } catch (locErr) {
        //log(crashlytics, 'Location fetch failed in Splash');
      }

      const requestBody = {
        params: {
          username: UserName,
          password: PassWord,
          device_id: DeviceUniqueId,
          platform: Platform.OS,
          app_version,
          geoloc: currLocation?.address?.address || '',
          longitude: currLocation?.longitude || '',
          latitude: currLocation?.latitude || '',
        },
      };

      //log(crashlytics, 'SplashLoginRequest: ' + JSON.stringify(requestBody));

      const response = await fetch(Login_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();

      let jsonResponse;
      try {
        jsonResponse = JSON.parse(responseText);
      } catch (parseErr) {
        throw new Error('Invalid JSON response');
      }

      await AsyncStorage.setItem('@userData', JSON.stringify(jsonResponse));

      if (jsonResponse?.status === 1) {
        navigation.replace('dashboard'); // ✅ prevent back navigation
      } else {
        navigation.replace('login');
      }
    } catch (error) {
      console.warn('Splash Login Error:', error);
      // log(crashlytics, 'Splash login failed');
      //recordError(crashlytics, error);

      let displayMessage = `Unable to login automatically. Reason: ${error?.message || 'Unknown error'}`;
      
      // Translate common technical errors into user-friendly production messages
      if (error?.message) {
        if (error.message.includes('Network request failed')) {
          displayMessage = 'Please check your internet connection and try again.';
        } else if (error.message.includes('Invalid JSON response')) {
          displayMessage = 'Server is currently unavailable. Please try again later.';
        } else if (error.message.includes('Device ID unavailable')) {
          displayMessage = 'Unable to verify device identity. Please login again.';
        }
      }

      Alert.alert('Login Error', displayMessage);

      navigation.replace('login');
    }
  };

  React.useEffect(() => {
    login();
  }, []);

  return <SplashScreenLayout />;
};

export default SplashScreen;



