import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';

import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

import Ionbusiness from 'react-native-vector-icons/Ionicons';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';

import {
  useNavigation,
  useRoute,
  StackActions,
} from '@react-navigation/native';

import IconMap from 'react-native-vector-icons/FontAwesome5';
import DeviceInfo from 'react-native-device-info';

import getCurrentLocation from './GetCurrentLocation';

import { format } from 'date-fns';

import IconnCamera from 'react-native-vector-icons/Ionicons';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { punch_data_url } from '../../NetWorkFile/ApiLink';
import { getDeviceId } from '../../utils/deviceId';


const AttendanceScreen = () => {

  const navigation = useNavigation();
  const route = useRoute();

  // =========================================================
  // ROUTE PARAMS
  // =========================================================

  const {
    Base64dataUri,
    capturedImage,
    clientName: returnedClientName,
  } = route.params || {};

  // =========================================================
  // STATES
  // =========================================================

  const [selectedOption, setSelectedOption] = React.useState(null);

  const [clientName, setClientName] = React.useState(
    returnedClientName || ''
  );

  const [activeButton, setActiveButton] = React.useState('office');

  const [dashUserId, setDashUserId] = React.useState('');

  const [location, setLocation] = React.useState(null);


  const app_version = DeviceInfo.getVersion();

  // =========================================================
  // WORD COUNT LIMITATION HELPER (MAX 200 WORDS)
  // =========================================================

  const getWordCount = (text) => {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  };

  const handleClientNameChange = (text) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length > 200) {
      Alert.alert(
        'Word Limit Exceeded',
        'Maximum allowed limit is 200 words.'
      );
      // Keep only the first 200 words
      const wordsArray = text.split(/(\s+)/);
      let count = 0;
      let result = '';
      for (let i = 0; i < wordsArray.length; i++) {
        if (wordsArray[i].trim().length > 0) {
          count++;
        }
        if (count > 200) break;
        result += wordsArray[i];
      }
      setClientName(result);
    } else {
      setClientName(text);
    }
  };

  // =========================================================
  // RESTORE CLIENT NAME AFTER RETURNING FROM CAMERA
  // =========================================================

  React.useEffect(() => {

    if (route.params?.clientName !== undefined) {

      setClientName(route.params.clientName);

    }

  }, [route.params?.clientName]);


  // =========================================================
  // HEADER
  // =========================================================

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

            <TouchableOpacity
              onPress={() => {

                if (navigation.canGoBack()) {

                  navigation.goBack();

                } else {

                  navigation.dispatch(
                    StackActions.replace('dashboard')
                  );

                }

              }}
              style={{
                flexDirection: 'row',
              }}
            >

              <IonArrow
                name="arrow-back-outline"
                size={25}
                color="#ffff"
                style={{
                  marginRight: 10,
                }}
              />

              <Text
                style={{
                  color: '#ffff',
                  fontSize: 20,
                }}
              >
                Attendance
              </Text>

              <Text
                style={{
                  color: '#ffff',
                  fontSize: 10,
                  marginTop: 10,
                }}
              >
                {' '}
                {app_version}
              </Text>

            </TouchableOpacity>

          </View>

        }

        ScreenLeft={

          <View
            collapsable={true}
            style={{
              alignSelf: 'center',
              flexDirection: 'row',
              marginLeft: '40%',
            }}
          >
          </View>

        }

      />

    ),
    [app_version, navigation]
  );


  // =========================================================
  // HANDLE REMOTE MODE
  // =========================================================

  const handlePress = React.useCallback(
    (option) => {

      setSelectedOption(option);

      if (option === 'office') {

        // navigation.navigate('office');

      } else if (option === 'ontour') {

        navigation.navigate('ontour');

      }

    },
    [navigation]
  );


  // =========================================================
  // PUNCH API
  // =========================================================

  const PunchApiData = React.useCallback(async () => {

    const DeviceuniqueId = await getDeviceId();


    if (!Base64dataUri) {

      Alert.alert(
        'Punch Failed',
        'Please upload image!'
      );

      return;

    }


    const address =
      location?.address?.address
        ? location?.address?.address
        : null;


    const requestBody = {

      params: {

        username: dashUserId,

        punch_time: '2025-02-22 4:44:15Pm',

        device_id: DeviceuniqueId,

        location: address,

        image: Base64dataUri,

        longitude: location?.longitude,

        latitude: location?.latitude,

        status: 2,

        // CLIENT NAME (UP TO 200 WORDS)
        client: clientName,

      },

    };


    try {

      const response = await fetch(
        `${punch_data_url}`,
        {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify(requestBody),

        }
      );


      const json = await response.json();


      if (
        json &&
        json.status.toString() === '1'
      ) {

        Alert.alert(

          'Success',

          json.message,

          [

            {

              text: 'OK',

              onPress: () =>
                navigation.navigate('dashboard'),

            },

          ]

        );

      } else {

        Alert.alert(
          'Punch Failed',
          json.message
        );

      }

    } catch (error) {

      Alert.alert(
        'Punch Failed',
        'An error occurred while Punch submitting the data.'
      );

    }

  }, [Base64dataUri, clientName, dashUserId, location, navigation]);


  // =========================================================
  // GET CURRENT LOCATION
  // =========================================================

  React.useEffect(() => {

    getCurLocation();

  }, []);


  const getCurLocation = async () => {

    const currlocation =
      await getCurrentLocation();

    setLocation(currlocation);


    const userDataString =
      await AsyncStorage.getItem('@userData');


    const userData =
      userDataString != null
        ? JSON.parse(userDataString)
        : null;


    const DashUserId =
      userData?.data?.userid;


    setDashUserId(DashUserId);

  };


  // =========================================================
  // DATE / TIME
  // =========================================================

  const now = new Date();

  const formattedDate =
    format(now, 'hh:mm a');

  const formattedTime =
    format(now, 'EEEE, dd/MM/yyyy ');


  // =========================================================
  // BODY
  // =========================================================

  const RenderBodyView = React.useMemo(
    () => (

      <View
        style={{
          flex: 1,
          alignItems: 'center',
        }}
      >

        {/* LOCATION */}

        {location?.address?.address ? (

          <View
            collapsable={true}
            style={{
              width: responsiveWidth(102),
              height: responsiveHeight(6),
              alignSelf: 'center',
              marginHorizontal: 2,
              paddingHorizontal: 5,
              paddingVertical: 2,
              backgroundColor: '#f9b93d',
            }}
          >

            <View
              collapsable={true}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginHorizontal: 2,
                paddingHorizontal: 2,
                paddingVertical: 2,
              }}
            >

              <IconMap
                name="map-marker-alt"
                size={20}
                color="#fff"
                style={{
                  marginLeft: 15,
                }}
              />

              <Text
                style={{
                  fontSize: 12,
                  width: responsiveWidth(80),
                  marginLeft: 14,
                }}
              >
                {location?.address?.address}
              </Text>

            </View>

          </View>

        ) : (

          <View
            collapsable={true}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginHorizontal: 2,
              paddingHorizontal: 15,
              paddingVertical: 2,
              backgroundColor: '#4674ed',
              width: responsiveWidth(102),
              height: responsiveHeight(6),
            }}
          >

            <ActivityIndicator
              size="small"
              color="#ffffff"
              style={{
                marginRight: 10,
              }}
            />

            <IconMap
              name="map-marker-alt"
              size={18}
              color="#fff"
              style={{
                marginRight: 10,
              }}
            />

            <Text
              style={{
                fontSize: 13,
                width: responsiveWidth(75),
                color: '#ffffff',
                fontWeight: '600',
              }}
            >
              Fetching your live GPS location... Please wait
            </Text>

          </View>

        )}


        {/* REMOTE MODE */}

        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 25,
          }}
        >

          <Text
            style={{
              fontSize: 20,
              color: '#000',
            }}
          >
            Choose Your Remote Mode
          </Text>


          <View
            style={{
              marginTop: 20,
              width: responsiveWidth(60),
              height: responsiveHeight(7),
              justifyContent: 'space-around',
              alignSelf: 'center',
              marginHorizontal: 2,
              paddingHorizontal: 5,
              paddingVertical: 2,
              backgroundColor: '#4674ed',
              borderRadius: 20,
              flexDirection: 'row',
            }}
          >

            {/* OFFICE */}

            <TouchableOpacity
              onPress={() =>
                handlePress('office')
              }
              style={{
                width: responsiveWidth(25),
                height: responsiveHeight(5),
                alignItems: 'center',
                flexDirection: 'row',
                paddingHorizontal: 10,
                backgroundColor:
                  activeButton === 'office'
                    ? '#ffffff'
                    : '#4674ed',
                paddingVertical: 5,
                borderRadius: 15,
                marginTop: 5,
              }}
            >

              <Ionbusiness
                name="business-outline"
                size={20}
                color={
                  activeButton === 'office'
                    ? '#4674ed'
                    : '#ffffff'
                }
                style={{
                  alignSelf: 'center',
                  marginRight: 10,
                }}
              />

              <Text
                style={{
                  fontSize: 15,
                  color:
                    activeButton === 'office'
                      ? '#4674ed'
                      : '#ffffff',
                }}
              >
                Office
              </Text>

            </TouchableOpacity>


            {/* ON TOUR */}

            <TouchableOpacity
              onPress={() =>
                handlePress('ontour')
              }
              style={{
                alignItems: 'center',
                flexDirection: 'row',
                backgroundColor:
                  activeButton === 'ontour'
                    ? '#ffffff'
                    : '#4674ed',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 15,
              }}
            >

              <Ionbriefcase
                name="briefcase-outline"
                size={20}
                color={
                  activeButton === 'ontour'
                    ? '#4674ed'
                    : '#ffffff'
                }
                style={{
                  alignSelf: 'center',
                  marginRight: 10,
                }}
              />

              <Text
                style={{
                  fontSize: 15,
                  color:
                    activeButton === 'ontour'
                      ? '#4674ed'
                      : '#ffffff',
                }}
              >
                On Tour
              </Text>

            </TouchableOpacity>

          </View>


          {/* DATE / TIME */}

          <View
            style={{
              alignItems: 'center',
              marginTop: 20,
            }}
          >

            <Text
              style={{
                fontSize: 30,
                color: '#000',
              }}
            >
              {formattedDate}
            </Text>

            <Text
              style={{
                fontSize: 20,
                marginTop: 15,
                color: '#000',
              }}
            >
              {formattedTime}
            </Text>

          </View>

        </View>


        {/* CAMERA */}

        <View
          style={{
            width: responsiveWidth(45),
            height: responsiveHeight(23),
            borderRadius: responsiveWidth(10),
            backgroundColor: '#4674ed',
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 40,
          }}
        >

          <TouchableOpacity
            onPress={() => {

              navigation.navigate('camera', {

                DashUserId: dashUserId,

                // KEEP CLIENT NAME
                clientName: clientName,

              });

            }}
            activeOpacity={0.1}
            style={{
              alignItems: 'center',
            }}
          >

            {capturedImage ? (

              <Image
                source={{
                  uri: capturedImage,
                }}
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

                <IconnCamera
                  name="camera-outline"
                  size={42}
                  color="#fff"
                />

                <Text
                  style={{
                    color: 'white',
                    fontSize: 20,
                    marginTop: 10,
                  }}
                >
                  Take Photo
                </Text>

              </>

            )}

          </TouchableOpacity>

        </View>


        {/* PURPOSE / CLIENT NAME */}

        <View
          style={{
            width: responsiveWidth(70),
            marginTop: responsiveHeight(5.5),
          }}
        >
          {/* INPUT FIELD */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#fff',
              borderRadius: 25,
              borderColor: '#717278',
              borderWidth: 1,
              height: responsiveHeight(6),
              width: '100%',
              paddingHorizontal: 16,
            }}
          >
            <TextInput
              style={{
                height: '100%',
                color: '#000',
                flex: 1,
                fontSize: 14,
              }}
              placeholder="Enter Purpose/Client name"
              placeholderTextColor="#717278"
              value={clientName}
              onChangeText={handleClientNameChange}
            />
          </View>
        </View>
      </View>

    ),
    [
      location?.address,
      capturedImage,
      clientName,
      dashUserId,
      activeButton,
      formattedDate,
      formattedTime,
      handlePress,
      navigation,
    ]
  );


  // =========================================================
  // BOTTOM SUBMIT
  // =========================================================

  const RenderBottomView = React.useMemo(
    () => (

      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: responsiveHeight(3),
          marginBottom: responsiveHeight(4),
        }}
      >

        <TouchableOpacity
          onPress={() =>
            PunchApiData()
          }
        >

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'red',
              borderRadius: 30,
              borderColor: '#717278',
              borderWidth: 1,
              height: responsiveHeight(6),
              width: responsiveWidth(35),
              paddingHorizontal: 10,
              marginVertical: 10,
              marginRight: 20,
              marginLeft: 20,
            }}
          >

            <Text
              style={{
                fontSize: 18,
                color: '#fff',
              }}
            >
              Submit
            </Text>

          </View>

        </TouchableOpacity>

      </View>

    ),
    [PunchApiData]
  );


  // =========================================================
  // SCREEN
  // =========================================================

return (
  <ScreenComponentView
    MainHeadingChild={RenderHeaderView}
    MainBodyChild={
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            flexGrow: 1,
            paddingBottom: responsiveHeight(6),
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === 'ios' ? 'interactive' : 'on-drag'
          }
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          showsVerticalScrollIndicator={false}
        >
          {RenderBodyView}
          {RenderBottomView}
        </ScrollView>
      </KeyboardAvoidingView>
    }
  />
);
};


export default AttendanceScreen;