import React from 'react';
import {
  Alert, View, Text, TextInput, ImageBackground, ActivityIndicator,
  Image, TouchableOpacity, PermissionsAndroid, Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Iconn from 'react-native-vector-icons/Feather';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import DeviceInfo from 'react-native-device-info';
import { useFocusEffect } from '@react-navigation/native';
import EntypoIcon from 'react-native-vector-icons/Entypo';
import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Login_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const LoginScreen = ({ navigation }) => {
  const [showLoader, setShowLoader] = React.useState(false);
  const [userName, setUserName] = React.useState('');
  // console.log('userName:',userName);

  const [passWord, setPassWord] = React.useState('');
  // console.log('passWord:',passWord);
  const [ptext, setPtext] = React.useState(true);

  const [deviceUniqueId, setDeviceUniqueId] = React.useState(null);
  // console.log('deviceUniqueId:', deviceUniqueId);
  const [location, setLocation] = React.useState(null);
  const crashlytics = getCrashlytics(getApp());


  React.useEffect(() => {
    getCurLocation();
  }, [])
  const getCurLocation = async () => {
    const currlocation = await getCurrentLocation();
    setLocation(currlocation);
  }
  const ReadDetails = async () => {
    const DeviceuniqueId = await DeviceInfo.getUniqueId();
    // console.log('deviceUniqueId:', DeviceuniqueId);
    setDeviceUniqueId(`${DeviceuniqueId}`);
  };

  useFocusEffect(
    React.useCallback(() => {
      ReadDetails();
    }, [])
  );
  const requestPermissions = async () => {
    try {
      if (Platform.OS === 'android') {
        const cameraPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        const locationPermission = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        return (
          cameraPermission === PermissionsAndroid.RESULTS.GRANTED &&
          locationPermission === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        const cameraPermission = await check(PERMISSIONS.IOS.CAMERA);
        const locationPermission = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

        if (cameraPermission !== RESULTS.GRANTED || locationPermission !== RESULTS.GRANTED) {
          const newCameraPermission = await request(PERMISSIONS.IOS.CAMERA);
          const newLocationPermission = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

          return newCameraPermission === RESULTS.GRANTED && newLocationPermission === RESULTS.GRANTED;
        }
        return true;
      }
    } catch (error) {
      console.error("Permission Request Error:", error);
      return false;
    }
  };
  // React.useEffect(() => {
  //   crashlytics().crash(); // This causes a native crash
  // }, []);
  const login = async () => {
    const app_version = DeviceInfo.getVersion();
    try {
      const requestBody = {
        params: {
          username: userName,
          password: passWord,
          device_id: deviceUniqueId,
          app_version: app_version,
          geoloc: location?.address,
          longitude: location?.longitude,
          latitude: location?.latitude,
        },
      };
      console.log("requestBody:", requestBody);

      log(crashlytics, "LoginApiCalling: " + Login_url + JSON.stringify(requestBody));

      console.log("Login Request Body:", JSON.stringify(requestBody, null, 2));

      const response = await fetch(`${Login_url}`, {
        // const response = await fetch("https://mobileapi.etvbharathrms.com/Etvb_hrms/api/Login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        Alert.alert("Login Failed", "Invalid response from server.");
        return;
      }

      const responseText = await response.text();
      console.log("Response Text:", responseText);

      if (!responseText) {
        Alert.alert("Login Failed", "Server returned an empty response.");
        return;
      }

      let jsonResponse;
      try {
        jsonResponse = JSON.parse(responseText);
      } catch (parseError) {
        Alert.alert("Login Failed", "Invalid response from server.");
        return;
      }

      console.log("Login Response:", jsonResponse);

      switch (jsonResponse.status) {
        case 1:
          await AsyncStorage.setItem('@userName', userName);
          await AsyncStorage.setItem('@passWord', passWord);
          await AsyncStorage.setItem('@deviceUniqueId', deviceUniqueId);
          await AsyncStorage.setItem('@userData', JSON.stringify(jsonResponse));
          Alert.alert("Success", "Login Successfully");
          // navigation.navigate("dashboard", { userData: jsonResponse });
          navigation.navigate("dashboard");

          break;
        case 2:
          Alert.alert("Login Failed", "Please contact HR");
          break;
        case 3:
          Alert.alert("Login Failed", "Missing Device ID or Invalid Credentials");
          break;
        case 4:
          Alert.alert("Login Failed", "Invalid Username and Password");
          break;
        case 5:
          Alert.alert("Login Failed", "Missing Location");
          break;
        default:
          Alert.alert("Login Failed", "Mobile app is not Activated");
          break;
      }
    } catch (error) {
      log(crashlytics, "Login Error occurred during API call");
      recordError(crashlytics, error);
      console.error("Login Error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    } finally {
      setShowLoader(false);
    }
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', }}>
      <ImageBackground
        source={require('../../Assets/Splash-BG.jpg')}
        style={{ resizeMode: 'cover', width: responsiveWidth(100), height: responsiveHeight(100) }}>
        <Image
          style={{ width: responsiveWidth(35), height: responsiveWidth(35), alignSelf: 'center', marginTop: 50 }}
          source={require('../../Assets/etv-bharat-logo.png')}
        />
        <Text style={{ color: '#e8384c', fontSize: 28, fontWeight: 'bold', textAlign: 'center', marginTop: 20 }}>
          HRMS-login
        </Text>

        {/* Username Input */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, marginLeft: 40,
          borderColor: '#717278', borderWidth: 1, width: responsiveWidth(80), height: responsiveHeight(7), paddingHorizontal: 10, marginVertical: 10
        }}>
          <Icon name="user" size={20} color="#4674ed" style={{ marginRight: 10 }} />
          <TextInput
            style={{ height: 50, color: 'black', fontSize: 16, }}
            placeholder="Enter Your Employee ID"
            keyboardType="numeric"
            placeholderTextColor="#003f5c"
            onChangeText={text => setUserName(text)}
          />
        </View>

        {/* Password Input */}
        <View style={{
          flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 20, marginLeft: 40,
          borderColor: '#717278', borderWidth: 1, width: responsiveWidth(80), height: responsiveHeight(7), paddingHorizontal: 10, marginVertical: 10, marginHorizontal: 32, position: 'relative',
        }}>
          <Iconn name="lock" size={20} color="#4674ed" style={{ marginRight: 10 }} />
          <TextInput
            style={{ height: 50, color: 'black', fontSize: 16, }}
            secureTextEntry={ptext}
            placeholder="Enter Your Password"
            placeholderTextColor="#003f5c"
            onChangeText={text => setPassWord(text)}
          />
          <TouchableOpacity style={{ right: 20, position: 'absolute', }}
            onPress={() => setPtext(!ptext)}>
            {ptext === false ? (

              <EntypoIcon name="eye" size={24} color="#4674ed" style={{}} />
            ) : (
              <EntypoIcon name="eye-with-line" size={22} color="#4674ed" style={{}} />
            )}
          </TouchableOpacity>
        </View>

        {/* Loader */}
        {showLoader && <ActivityIndicator size="large" color="#e8384c" />}

        {/* Sign In Button */}
        <TouchableOpacity
          style={{
            justifyContent: "center", alignItems: 'center', backgroundColor: '#e8384c', borderRadius: 20, marginLeft: 40,
            borderColor: '#717278', borderWidth: 1, width: responsiveWidth(80), height: responsiveHeight(7), paddingHorizontal: 10, marginVertical: 10
          }}
          onPress={async () => {

            setShowLoader(true);

            const hasPermissions = await requestPermissions();
            if (!hasPermissions) {
              Alert.alert("Permissions Required", "Please allow Camera and Location access to continue.");
              setShowLoader(false);
              return;
            }

            await login();
          }}
        >
          <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center' }}>
            Signin
          </Text>
        </TouchableOpacity>
      </ImageBackground>
    </View>
  );
};

export default LoginScreen;
