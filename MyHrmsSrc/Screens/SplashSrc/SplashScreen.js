import { View, Text, Alert } from 'react-native';
import React from 'react';
import SplashScreenLayout from './SplashScreenLayout';
import AsyncStorage from '@react-native-async-storage/async-storage';
import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import { Login_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
import DeviceInfo from 'react-native-device-info';


const SplashScreen = ({ navigation }) => {
  const crashlytics = getCrashlytics(getApp());

  // const [location, setLocation] = React.useState(null);
  // console.log('location location:',location?.address);

  const [showLoader, setShowLoader] = React.useState(false); // added loader state
  // React.useEffect(() => {
  //   crashlytics().crash(); // This causes a native crash
  //   log(crashlytics, "LoginApiCalling");
  // }, []);

  const login = async (currLocation) => {
    // setShowLoader(true);
    const UserName = await AsyncStorage.getItem('@userName');
    // console.log('UserName:', UserName);
    const PassWord = await AsyncStorage.getItem('@passWord');
    // console.log('PassWord:', PassWord);
    const DeviceUniqueId = await AsyncStorage.getItem('@deviceUniqueId');
    // console.log('DeviceUniqueId:', DeviceUniqueId);
    const app_version = DeviceInfo.getVersion();
    // console.log('version',app_version);
    console.log('Splash location:', currLocation?.address);
    try {
      const requestBody = {
        params: {
          username: UserName,
          password: PassWord,
          device_id: DeviceUniqueId,
          app_version: app_version,
          geoloc: currLocation?.address,
          longitude: currLocation?.longitude,
          latitude: currLocation?.latitude,
        },
      };
      log(crashlytics, "SplashLoginApiCalling: " + JSON.stringify(requestBody));

      // console.log("SplashLogin Request Body:", JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${Login_url}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const responseText = await response.text();
      // console.log("Response Text:", responseText);

      let jsonResponse = JSON.parse(responseText);
      await AsyncStorage.setItem('@userData', JSON.stringify(jsonResponse));
console.log('jsonResponse:',jsonResponse);


      switch (jsonResponse.status) {
        case 1:
          // navigation.navigate("dashboard", { userData: jsonResponse });
          setTimeout(() => {
            navigation.navigate("dashboard");
          }, 1000);
          // Alert.alert("Success", "Login Successfully");
          break;
        case 2:
          Alert.alert("Login Failed", "Please contact HR");
          navigation.navigate("login");
          break;
        case 3:
          Alert.alert("Login Failed", "Missing Device ID or Invalid Credentials");
          navigation.navigate("login");
          break;
        case 4:
          Alert.alert("Login Failed", "Invalid Username and Password");
          navigation.navigate("login");
          break;
        case 5:
          Alert.alert("Login Failed", "Missing Location");
          navigation.navigate("login");
          break;
        default:
          Alert.alert("Login Failed", "Mobile app is not Activated");
          navigation.navigate("login");
          break;
      }
    } catch (error) {
      log(crashlytics, "Splash Login Error occurred during API call");
      recordError(crashlytics, error);
      console.error("Splash Login Error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
      navigation.navigate("login");
    } finally {
      setShowLoader(false);
    }
  };

  React.useEffect(() => {
    const fetchLocationAndLogin = async () => {
      const currLocation = await getCurrentLocation();
      // setLocation(currLocation); 
      login(currLocation);
    };
    fetchLocationAndLogin();
  }, []);


  const RenderReturnView = React.useMemo(() => (
    <SplashScreenLayout />
  ), []);

  return RenderReturnView;
};

export default SplashScreen;
