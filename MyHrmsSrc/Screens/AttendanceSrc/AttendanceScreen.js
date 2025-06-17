
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Image, PermissionsAndroid, Button, Alert } from 'react-native';
import React from 'react';
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ionicon from 'react-native-vector-icons/Ionicons';
import IonArrow from 'react-native-vector-icons/Ionicons';

import IconReload from 'react-native-vector-icons/Ionicons';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';
import Icontime from 'react-native-vector-icons/Ionicons';
import Ionbusiness from 'react-native-vector-icons/Ionicons';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import IconMap from 'react-native-vector-icons/FontAwesome5';
import { AttendanceDetailsSliceapi } from '../../Slice&NetworkApi/AttendanceDetailsSliceapi';
import DeviceInfo from 'react-native-device-info';
import { useDispatch, useSelector } from 'react-redux';
import getCurrentLocation from './GetCurrentLocation';
import RNFS from 'react-native-fs';
import { format } from 'date-fns';
import IconnCamera from 'react-native-vector-icons/Ionicons'
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Attendancedetails_url, punch_data_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const AttendanceScreen = () => {
  const navigation = useNavigation();
  const [selectedOption, setSelectedOption] = React.useState(null);
  const route = useRoute();
  const crashlytics = getCrashlytics(getApp());
  // const userData = route.params?.userData;
  // console.log('route.params?', route.params);

  // console.log('userData===>', userData);
  // const { DashUserId, userData } = route.params || {};
  // console.log('DashUserId:', DashUserId);
  // console.log('AttendanceuserData===>', userData);
  const { Base64dataUri, capturedImage, } = route.params || {};

  const backAction = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.dispatch(
        StackActions.replace(
          'dashboard'
        )
      );
    }
  };
  const RenderHeaderView = React.useMemo(
    () => (
      <MainHeaderComponent
        ScreenRight={
          <View
            collapsable={true}
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginHorizontal: 2,
              marginVertical: 2,
              paddingHorizontal: 2,
              paddingVertical: 2,
            }}
          >
            <TouchableOpacity onPress={() => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.dispatch(StackActions.replace('dashboard'));
              }
            }}
              style={{ flexDirection: 'row' }}>
              <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
              <Text style={{ color: '#ffff', fontSize: 20 }}>Attendance</Text>
            </TouchableOpacity>
          </View>
        }
        ScreenLeft={
          <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '40%' }}>
            <Ionicon name="notifications-outline" size={25} color="#ffff" style={{ marginLeft: 20 }} />

            {/* <TouchableOpacity onPress={() => navigation.navigate('profile')}>
              <Icon name="user" size={20} color="#ffff" style={{ marginLeft: 20 }} />
            </TouchableOpacity> */}
          </View>
        }
      />
    ),
    []
  );

  const [activeButton, setActiveButton] = React.useState('office');

  const handlePress = (option) => {
    setSelectedOption(option);
    if (option === 'office') {
      // navigation.navigate('office');
    } else if (option === 'ontour') {
      navigation.navigate('ontour');
    }
  };

  const [Attendancedata, setAttendancedata] = React.useState('')
  // console.log('Attendancedata==>', Attendancedata?.data);
  const [dashUserId, setDashUserId] = React.useState('');

  React.useEffect(() => {
    const fetchAttendance = async () => {
      const DeviceuniqueId = await DeviceInfo.getUniqueId();
      console.log('uniqueId:', DeviceuniqueId);
      const userDataString = await AsyncStorage.getItem('@userData');
      const userData = userDataString != null ? JSON.parse(userDataString) : null;
      const DashUserId = userData?.data?.userid;
      console.log('fetchAttendanceDashUserId:', DashUserId);
      setDashUserId(DashUserId);

      const requestBody = {
        params: {
          username: DashUserId,
          device_id: DeviceuniqueId
        }
      };

      console.log('Sending params:', requestBody);
      log(crashlytics, "AttendancedetailsCalling: " + Attendancedetails_url + JSON.stringify(requestBody));

      try {
        const response = await fetch(`${Attendancedetails_url}`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        });

        console.log('response:', response);

        const json = await response.json();
        setAttendancedata(json)
        return json;
      } catch (error) {
        log(crashlytics, " Attendancedetails Error occurred during API call");
        recordError(crashlytics, error);
        console.log("fetchAttendance error:", error);
      }
    };

    fetchAttendance();
  }, []);


  const PunchApiData = async (subloc) => {
    const DeviceuniqueId = await DeviceInfo.getUniqueId();
    console.log('uniqueId:', DeviceuniqueId);
    // console.log('location of deviceDetails:', location);
    const requestBody = {
      params: {
        username: dashUserId,
        punch_time: '2025-02-22 4:44:15Pm',
        device_id: DeviceuniqueId,
        location: subloc?.address,
        image: Base64dataUri,
        longitude: subloc?.longitude,
        latitude: subloc?.latitude,
        status: 2
      },
    };
    // console.log('requestBody:', requestBody);
    log(crashlytics, "punch_dataApiCalling: " + punch_data_url + JSON.stringify(requestBody));

    try {
      const response = await fetch(`${punch_data_url}`, {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });
      console.log('response:', response);

      const json = await response.json();
      console.log('json:', json);

      return json;
    } catch (error) {
      log(crashlytics, " punch_data Error occurred during API call");
      recordError(crashlytics, error);
      console.log("PunchApiData", error);
    }
  };
  React.useEffect(() => {
    getCurLocation();
  }, [])

  const getCurLocation = async () => {
    const currlocation = await getCurrentLocation();
    setLocation(currlocation);
  }

 const PunchSubmitdata = async () => {
  const subloc = await getCurrentLocation();

  console.log('subloc====>', subloc);

  if (!subloc) {
    console.log('No location fetched');
    Alert.alert('Error', 'Please check your location while submitting punch.');
    return;
  }

  const DeviceuniqueId = await DeviceInfo.getUniqueId();
  console.log('uniqueId:', DeviceuniqueId);
  console.log('DashUserId:', dashUserId);
  console.log('location:', subloc?.address);
  console.log('location.longitude:', subloc?.longitude);
  console.log('location.latitude:', subloc?.latitude);
  // console.log('Base64dataUri:', Base64dataUri);

  if (!dashUserId || !DeviceuniqueId || !subloc?.address || !Base64dataUri || !subloc.longitude || !subloc.latitude) {
    Alert.alert('Error', 'Please fill all the required fields.');
    return;
  }

  try {
    const response = await PunchApiData(subloc);
    console.log('Response:', response);

    if (response && response.status.toString() === "1") {
      Alert.alert(
        "Success",
        "Punch submitted successfully!",
        [
          {
            text: "OK",
            onPress: () => navigation.navigate('dashboard'),
          },
        ]
      );
    } else if (response && response.status.toString() === "0") {
      Alert.alert(
        "Failed",
        "Failed to submit punch. Please try again.",
        [{ text: "OK" }]
      );
    } else {
      Alert.alert("Error", "Insertion Failed");
    }
  } catch (error) {
    console.error("Punch submission error:", error);
    Alert.alert("Error", "An error occurred while submitting punch.");
  }
};



  const RederAttendanceData = React.useCallback(({ item, index }) => {

    return (
      <View>
        <Text>{item?.today_date}</Text>
      </View>
    );
  }, []);

  const [location, setLocation] = React.useState(null);
  // console.log('location:', location?.address);

  const now = new Date();
  const formattedDate = format(now, "hh:mm a")
  const formattedTime = format(now, "EEEE, dd/MM/yyyy ");
  const RenderBodyView = React.useMemo(
    () => (
      <View style={{ flex: 1, alignItems: 'center', }}>
        <FlatList
          data={Attendancedata?.data}
          keyExtractor={(item, index) => index.toString()}
          renderItem={RederAttendanceData}
        />
        <View
          collapsable={true}
          style={{
            width: responsiveWidth(102), height: responsiveHeight(6),
            justifyContent: 'space-between', alignSelf: 'center', marginHorizontal: 2,
            paddingHorizontal: 5, paddingVertical: 2, backgroundColor: '#f9b93d',
          }}>
          <View collapsable={true} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 2, paddingHorizontal: 2, paddingVertical: 2, }}>
            <IconMap name="map-marker-alt" size={20} color="#fff" style={{ marginLeft: 1 }} />

            <Text style={{ fontSize: 12, width: responsiveWidth(80), }}>{location?.address}</Text>
            <IconReload name="refresh-outline" size={25} color="#fff" style={{ marginRight: 5 }} />

          </View>
        </View>
        <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 25 }}>
          <Text style={{ fontSize: 20 }}>Choose Your Remote Mode</Text>

          <View style={{
            marginTop: 20, width: responsiveWidth(60), height: responsiveHeight(7), justifyContent: 'space-around',
            alignSelf: 'center', marginHorizontal: 2, paddingHorizontal: 5, paddingVertical: 2, backgroundColor: '#4674ed', borderRadius: 20, flexDirection: 'row',
          }} >
            <TouchableOpacity
              onPress={() => handlePress('office')}
              style={{
                width: responsiveWidth(25), height: responsiveHeight(5), alignItems: 'center', flexDirection: 'row',
                paddingHorizontal: 10, backgroundColor: activeButton === 'office' ? '#ffffff' : '#4674ed',
                paddingVertical: 5, borderRadius: 15, marginTop: 5
              }}>
              <Ionbusiness
                name="business-outline"
                size={20}
                color={activeButton === 'office' ? '#4674ed' : '#ffffff'}
                style={{ alignSelf: 'center', marginRight: 10 }}
              />
              <Text style={{ fontSize: 15, color: activeButton === 'office' ? '#4674ed' : '#ffffff' }}>Office</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handlePress('ontour')}
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                backgroundColor: activeButton === 'ontour' ? '#ffffff' : '#4674ed',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 15,
              }}
            >
              <Ionbriefcase name="briefcase-outline" size={20} color={activeButton === 'ontour' ? '#4674ed' : '#ffffff'} style={{ alignSelf: 'center', marginRight: 10 }} />
              <Text style={{ fontSize: 15, color: activeButton === 'ontour' ? '#4674ed' : '#ffffff' }}>On Tour</Text>
            </TouchableOpacity>


          </View>
          <View style={{ alignItems: 'center', marginTop: 20 }}>
            <Text style={{ fontSize: 30, }}>{formattedDate}</Text>
            <Text style={{ fontSize: 20, marginTop: 15 }}>{formattedTime}</Text>
          </View>
        </View>
        <View
          style={{
            width: responsiveWidth(45), height: responsiveHeight(23), borderRadius: responsiveWidth(10), backgroundColor: '#4674ed', alignItems: 'center', justifyContent: 'center', marginTop: 40
          }}>
          <TouchableOpacity onPress={() => { navigation.navigate('camera') }} activeOpacity={0.1} style={{ alignItems: 'center' }}>
            {capturedImage ? (
              <Image
                source={{ uri: capturedImage }}
                style={{
                  width: responsiveWidth(45),
                  height: responsiveHeight(23),
                  borderRadius: responsiveWidth(10),
                  backgroundColor: '#4674ed',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              />
            ) : (
              <>
                <IconnCamera name="camera-outline" size={42} color="#fff" />
                <Text style={{ color: 'white', fontSize: 20, marginTop: 10 }}>Take Photo</Text>
              </>
            )}
          </TouchableOpacity>
          {/* <CameraScreen/> */}
        </View>
      </View>
    ),
    [location?.address, capturedImage]
  );

  const RenderBottomView = React.useMemo(
    () => (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: "100%" }}>


        <TouchableOpacity onPress={() => PunchSubmitdata()}>
          <View style={{
            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'red', borderRadius: 30, borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(35),
            paddingHorizontal: 10, marginVertical: 10, marginRight: 20, marginLeft: 20
          }}>
            <Text style={{ fontSize: 18, color: '#fff' }}>Submit</Text>
          </View>
        </TouchableOpacity>

      </View>
    ),
    [PunchSubmitdata]
  );

  return (
    <ScreenComponentView
      MainHeadingChild={RenderHeaderView}

      MainBodyChild={RenderBodyView}
      MainBottomChild={RenderBottomView}
    />
  );
};


export default AttendanceScreen;
