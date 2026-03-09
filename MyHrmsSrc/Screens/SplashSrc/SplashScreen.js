import { View, Alert } from 'react-native';
import React from 'react';
import SplashScreenLayout from './SplashScreenLayout';
import AsyncStorage from '@react-native-async-storage/async-storage';
import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import { Login_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
import DeviceInfo from 'react-native-device-info';
import { getDeviceId } from '../../utils/deviceId';

const SplashScreen = ({ navigation }) => {
  const crashlytics = getCrashlytics(getApp());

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
        log(crashlytics, 'Location fetch failed in Splash');
      }

      const requestBody = {
        params: {
          username: UserName,
          password: PassWord,
          device_id: DeviceUniqueId,
          app_version,
          geoloc: currLocation?.address?.address || '',
          longitude: currLocation?.longitude || '',
          latitude: currLocation?.latitude || '',
        },
      };

      log(crashlytics, 'SplashLoginRequest: ' + JSON.stringify(requestBody));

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
      log(crashlytics, 'Splash login failed');
      recordError(crashlytics, error);

      Alert.alert(
        'Login Error',
        'Unable to login automatically. Please login again.'
      );

      navigation.replace('login');
    }
  };

  React.useEffect(() => {
    login();
  }, []);

  return <SplashScreenLayout />;
};

export default SplashScreen;




//  import { View, Text, Alert } from 'react-native';
// import React from 'react';
// import SplashScreenLayout from './SplashScreenLayout';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
// import { Login_url } from '../../NetWorkFile/ApiLink';
// import { getApp } from '@react-native-firebase/app';
// import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
// import DeviceInfo from 'react-native-device-info';
// import { getDeviceId } from '../../utils/deviceId';


// const SplashScreen = ({ navigation }) => {
//   const crashlytics = getCrashlytics(getApp());

//   // const [location, setLocation] = React.useState(null);
//   // console.log('location location:',location?.address?.address);

//   const [showLoader, setShowLoader] = React.useState(false); // added loader state
//   // React.useEffect(() => {
//   //   crashlytics().crash(); // This causes a native crash
//   //   log(crashlytics, "LoginApiCalling");
//   // }, []);

//   const login = async (currLocation) => {
//     // setShowLoader(true);
//     const UserName = await AsyncStorage.getItem('@userName');
//     // console.log('UserName:', UserName);
//     const PassWord = await AsyncStorage.getItem('@passWord');
//     // console.log('PassWord:', PassWord);
//     const DeviceUniqueId = await getDeviceId();

//     console.log('DeviceUniqueId:', DeviceUniqueId);
//     const app_version = DeviceInfo.getVersion();
//     // console.log('version',app_version);
//     console.log('Splash location:', currLocation?.address,currLocation?.longitude,currLocation?.latitude);
//     try {
//       const requestBody = {
//         params: {
//           username: UserName,
//           password: PassWord,
//           device_id: DeviceUniqueId,
//           app_version: app_version,
//           geoloc: currLocation?.address?.address,
//           longitude: currLocation?.longitude,
//           latitude: currLocation?.latitude,
//         },
//       };
//       log(crashlytics, "SplashLoginApiCalling: " + JSON.stringify(requestBody));

//       // console.log("SplashLogin Request Body:", JSON.stringify(requestBody, null, 2));

//       const response = await fetch(`${Login_url}`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(requestBody),
//       });

//       const responseText = await response.text();
//       // console.log("Response Text:", responseText);

//       let jsonResponse = JSON.parse(responseText);
//       await AsyncStorage.setItem('@userData', JSON.stringify(jsonResponse));
//       console.log('jsonResponse:', jsonResponse);

//       if (jsonResponse.status === 1) {
//         setTimeout(() => {
//           navigation.navigate("dashboard");
//         }, 200);
//       } else {
//          navigation.navigate("login");
//       }
//     } catch (error) {
//       log(crashlytics, "Splash Login Error occurred during API call");
//       recordError(crashlytics, error);
//       console.error("Splash Login Error:", error);
//       Alert.alert("Error", "Something went wrong. Please try again.");
//       navigation.navigate("login");
//     } finally {
//       setShowLoader(false);
//     }
//   };

//   React.useEffect(() => {
//     const fetchLocationAndLogin = async () => {
//       const currLocation = await getCurrentLocation();
//       // setLocation(currLocation); 
//       login(currLocation);
//     };
//     fetchLocationAndLogin();
//   }, []);


//   const RenderReturnView = React.useMemo(() => (
//     <SplashScreenLayout />
//   ), []);

//   return RenderReturnView;
// };

// export default SplashScreen;
