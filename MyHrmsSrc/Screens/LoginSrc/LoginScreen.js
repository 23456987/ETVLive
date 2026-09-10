import React from 'react';
import {
  Alert,
  View,
  Text,
  TextInput,
  ImageBackground,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  StyleSheet,
} from 'react-native';

import Icon from 'react-native-vector-icons/FontAwesome5';
import Iconn from 'react-native-vector-icons/Feather';
import EntypoIcon from 'react-native-vector-icons/Entypo';

import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import { Login_url } from '../../NetWorkFile/ApiLink';
import { getDeviceId } from '../../utils/deviceId';

const LoginScreen = ({ navigation }) => {
  const [showLoader, setShowLoader] = React.useState(false);
  const [userName, setUserName] = React.useState('');
  const [passWord, setPassWord] = React.useState('');
  const [ptext, setPtext] = React.useState(true);
  const [location, setLocation] = React.useState(null);

  React.useEffect(() => {
    getCurLocation();
  }, []);
  const getCurLocation = async () => {
    const currlocation = await getCurrentLocation();
    setLocation(currlocation);
  };

  const requestPermissions = async () => {
    try {
      if (Platform.OS === 'android') {
        const camera = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );
        const location = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );

        return (
          camera === PermissionsAndroid.RESULTS.GRANTED &&
          location === PermissionsAndroid.RESULTS.GRANTED
        );
      } else {
        const cam = await check(PERMISSIONS.IOS.CAMERA);
        const loc = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);

        if (cam !== RESULTS.GRANTED || loc !== RESULTS.GRANTED) {
          const newCam = await request(PERMISSIONS.IOS.CAMERA);
          const newLoc = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
          return newCam === RESULTS.GRANTED && newLoc === RESULTS.GRANTED;
        }
        return true;
      }
    } catch {
      return false;
    }
  };

  const login = async () => {
    setShowLoader(true);

    try {
      // If location is not available, fetch it again
      let currentLocation = location;

      if (!currentLocation) {
        console.log("Location not available. Fetching again...");
        currentLocation = await getCurrentLocation();
        if (currentLocation) {
          setLocation(currentLocation);
        }
      }

      if (!currentLocation) {
        console.warn("Unable to fetch location. Proceeding with empty location fallback.");
        currentLocation = {
          latitude: '',
          longitude: '',
          address: { address: '' },
        };
      }

      const deviceId = await getDeviceId();

      const requestBody = {
        params: {
          username: userName,
          password: passWord,
          device_id: deviceId,
          platform: Platform.OS,
          app_version: DeviceInfo.getVersion(),
          geoloc: currentLocation?.address?.address,
          longitude: currentLocation?.longitude,
          latitude: currentLocation?.latitude,
        },
      };

      console.log("========== LOCATION ==========");
      console.log(JSON.stringify(currentLocation, null, 2));

      console.log("========== LOGIN REQUEST ==========");
      console.log(JSON.stringify(requestBody, null, 2));

      const response = await fetch(Login_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log("Status Code:", response.status);

      const text = await response.text();

      console.log("========== RAW RESPONSE ==========");
      console.log(text);

      let json = {};

      try {
        json = JSON.parse(text);
      } catch (e) {
        Alert.alert("Server Error", "Invalid JSON received.");
        return;
      }

      console.log("========== JSON RESPONSE ==========");
      console.log(json);

      if (json.status == 1) {
        await AsyncStorage.multiSet([
          ['@userName', userName],
          ['@passWord', passWord],
          ['@deviceUniqueId', deviceId],
          ['@userData', JSON.stringify(json)],
        ]);

        Alert.alert("Success", "Login Successful");

        navigation.navigate("dashboard");
      } else {
        Alert.alert(
          "Login Failed",
          json.errorDetails || json.message || "Unknown Error"
        );
      }
    } catch (err) {
      console.log("LOGIN ERROR:", err);
      Alert.alert("Error", err.message);
    } finally {
      setShowLoader(false);
    }
  };
  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../Assets/Splash-BG.jpg')}
        style={styles.bg}
      >
        <Image
          style={styles.logo}
          source={require('../../Assets/etv-bharat-logo.png')}
        />

        <Text style={styles.title}>HRMS Login</Text>

        {/* Username */}
        <View style={styles.inputBox}>
          <Icon name="user" size={18} color="#4674ed" />
          <TextInput
            style={styles.input}
            placeholder="Enter Your Employee ID"
            placeholderTextColor="#999"
            keyboardType="numeric"
            maxLength={7}
            value={userName}
            onChangeText={setUserName}
          />
        </View>

        {/* Password */}
        <View style={styles.inputBox}>
          <Iconn name="lock" size={18} color="#4674ed" />
          <TextInput
            style={styles.input}
            secureTextEntry={ptext}
            placeholder="Enter Your Password"
            placeholderTextColor="#999"
            value={passWord}
            onChangeText={setPassWord}
          />
          <TouchableOpacity onPress={() => setPtext(!ptext)}>
            <EntypoIcon
              name={ptext ? 'eye-with-line' : 'eye'}
              size={20}
              color="#4674ed"
            />
          </TouchableOpacity>
        </View>

        {showLoader && <ActivityIndicator size="large" color="#e8384c" />}

        {/* Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={async () => {
            if (!userName.trim()) {
              Alert.alert("Validation", "Please enter Employee ID");
              return;
            }

            if (!passWord.trim()) {
              Alert.alert("Validation", "Please enter Password");
              return;
            }

            const permission = await requestPermissions();

            if (!permission) {
              Alert.alert(
                "Permission Required",
                "Camera and Location permissions are required."
              );
              return;
            }

            login();
          }}
        >
          <Text style={styles.btnText}>Sign In</Text>
        </TouchableOpacity>
      </ImageBackground>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bg: {
    flex: 1,
    alignItems: 'center',
  },
  logo: {
    width: responsiveWidth(35),
    height: responsiveWidth(35),
    marginTop: 50,
  },
  title: {
    color: '#e8384c',
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 20,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderColor: '#717278',
    borderWidth: 1,
    width: responsiveWidth(80),
    height: responsiveHeight(7),
    paddingHorizontal: 15,
    marginVertical: 10,
  },
  input: {
    flex: 1,              // ✅ CRITICAL FIX
    marginLeft: 10,
    color: '#000',        // ✅ ALWAYS BLACK
    fontSize: 16,
  },
  button: {
    backgroundColor: '#e8384c',
    borderRadius: 20,
    width: responsiveWidth(80),
    height: responsiveHeight(7),
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  btnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
