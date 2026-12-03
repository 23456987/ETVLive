import { View, Text, TouchableOpacity, FlatList, Modal } from 'react-native';
import React from 'react';
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { getDeviceId } from '../../utils/deviceId';
import { useNavigation, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icons from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import DatePicker from 'react-native-date-picker';
import Iconbars from 'react-native-vector-icons/Ionicons';
import IconClose from 'react-native-vector-icons/Ionicons';
import { Get_punches_url } from '../../NetWorkFile/ApiLink';
// import { getApp } from '@react-native-firebase/app';
// import { getCrashlytics, recordError } from '@react-native-firebase/crashlytics';

const PunchScreen = () => {
  const navigation = useNavigation();
  // const crashlytics = getCrashlytics(getApp());

  const [modalVisible, setModalVisible] = React.useState(false);
  const [fromdate, setFromDate] = React.useState(new Date());
  const [todate, setToDate] = React.useState(new Date());
  const [openFrom, setOpenFrom] = React.useState(false);
  const [openTo, setOpenTo] = React.useState(false);
  const [dashUserId, setDashUserId] = React.useState('');
  const [punchData, setPunchData] = React.useState(null);

  // GET USER
  React.useEffect(() => {
    const getUserData = async () => {
      const userDataString = await AsyncStorage.getItem('@userData');
      const userData = userDataString ? JSON.parse(userDataString) : null;
      setDashUserId(userData?.data?.userid);
    };
    getUserData();
  }, []);

  // API CALL
  React.useEffect(() => {
    const fetchData = async () => {
      const DeviceuniqueId = await getDeviceId();

      try {
        const response = await fetch(Get_punches_url, {
          method: 'POST',
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            params: {
              username: dashUserId,
              device_id: DeviceuniqueId,
              fromdate: "",
              todate: ""
            }
          }),
        });

        const json = await response.json();
        setPunchData(json);

      } catch (error) {
        console.warn("PunchData Fetch Error:", error);
        //recordError(crashlytics, error);
      }
    };

    if (dashUserId) fetchData();
  }, [dashUserId]);

  const SubmitPunchAttendance = async () => {
    const DeviceuniqueId = await getDeviceId();

    try {
      const response = await fetch(Get_punches_url, {
        method: 'POST',
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          params: {
            username: dashUserId,
            device_id: DeviceuniqueId,
            fromdate: fromdate.toISOString().split('T')[0],
            todate: todate.toISOString().split('T')[0]
          }
        }),
      });

      const json = await response.json();
      setPunchData(json);

    } catch (error) {
     
      console.warn("PunchData Fetch Error:", error);
    }
  };

  const app_version = DeviceInfo.getVersion();

  // HEADER
  const RenderHeaderView = (
    <MainHeaderComponent
      ScreenRight={
        <TouchableOpacity
          onPress={() => {
            if (navigation.canGoBack()) navigation.goBack();
            else navigation.dispatch(StackActions.replace('dashboard'));
          }}
          style={{ flexDirection: 'row', alignItems: 'center' }}
        >
          <IonArrow name="arrow-back-outline" size={25} color="#fff" />
          <Text style={{ color: '#fff', fontSize: 20, marginLeft: 5 }}>
            Punch Timings
          </Text>
          <Text style={{ color: '#fff', fontSize: 10, marginTop: 8, marginLeft: 5 }}>
            {app_version}
          </Text>
        </TouchableOpacity>
      }

      ScreenLeft={
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <View style={{
            borderWidth: 1,
            width: responsiveWidth(9),
            height: responsiveWidth(9),
            borderRadius: responsiveWidth(20),
            backgroundColor: '#fff',
            justifyContent: 'center',
            marginRight: 20
          }}>
            <Iconbars name="filter-outline" size={25} color="#e3152f" />
          </View>
        </TouchableOpacity>
      }
    />
  );

  // CARD UI
 const RederPunchData = ({ item }) => (
  <View
    style={{
      backgroundColor: '#fff',
      borderRadius: 20,
      borderColor: '#717278',
      borderWidth: 1,
      padding: 15,
      marginVertical: 8,
      marginHorizontal: 20,
    }}
  >
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}
    >
      <Icons
        name="calendar-alt"
        size={20}
        color="#4674ed"
      />

      <Text
        style={{
          fontSize: 15,
          color: '#4674ed',
          marginLeft: 8,
          flex: 1,
        }}
      >
        {item?.punchdate}
      </Text>

      <Text
        style={{
          fontSize: 14,
          fontWeight: 'bold',
          color: '#000',
        }}
      >
        Time:
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: '#000',
        }}
      >
        {item?.time}
      </Text>
    </View>

    {/* LOCATION */}
    <View
      style={{
        flexDirection: 'row',
        marginTop: 8,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: 'bold',
          color: '#000',
          width: 70,
        }}
      >
        Location :
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: '#000',
          flex: 1,
        }}
      >
        {item?.punch_loc}
      </Text>
    </View>

    {/* CLIENT */}
    <View
      style={{
        flexDirection: 'row',
        marginTop: 8,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          fontWeight: 'bold',
          color: '#000',
          width: 70,
        }}
      >
        Purpose  :
      </Text>

      <Text
        style={{
          fontSize: 14,
          color: '#000',
          flex: 1,
        }}
      >
        {item?.client || 'None'}
      </Text>
    </View>
  </View>
);

  return (
    <>
      <ScreenComponentView
        MainHeadingChild={RenderHeaderView}
        MainBodyChild={
          <FlatList
            data={punchData?.message}
            renderItem={RederPunchData}
            keyExtractor={(item, index) => index.toString()}
            contentContainerStyle={{ paddingTop: 10, paddingBottom: 20 }}
            ListEmptyComponent={
              <Text style={{ color: '#000', textAlign: 'center', marginTop: 20 }}>
                No punch records found
              </Text>
            }
          />
        }
      />

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{
            height: responsiveHeight(35),
            width: responsiveWidth(85),
            backgroundColor: '#fff',
            borderRadius: 10,
            padding: 20,
            alignItems: 'center'
          }}>

            <TouchableOpacity onPress={() => setModalVisible(false)} style={{ position: 'absolute', right: 10 }}>
              <IconClose name="close-circle-outline" size={35} color="#4674ed" />
            </TouchableOpacity>

            {/* FROM DATE */}
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#000', marginTop: 10 }}>
              From Date
            </Text>

            <TouchableOpacity onPress={() => setOpenFrom(true)}>
            <TouchableOpacity
  onPress={() => setOpenFrom(true)}
  style={{
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    width: '100%',
    padding: 10,
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }}
>
  <Text style={{ fontSize: 16, color: '#000' }}>
    {fromdate.toLocaleDateString()}
  </Text>

  <Icons name="calendar-alt" size={18} color="#4674ed" />
</TouchableOpacity>
            </TouchableOpacity>

            {/* TO DATE */}
            <Text style={{ fontSize: 16, fontWeight: 'bold', color: '#000', marginTop: 15 }}>
              To Date
            </Text>

            <TouchableOpacity onPress={() => setOpenTo(true)}>
          <TouchableOpacity
  onPress={() => setOpenTo(true)}
  style={{
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    width: '100%',
    padding: 10,
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  }}
>
  <Text style={{ fontSize: 16, color: '#000' }}>
    {todate.toLocaleDateString()}
  </Text>

  <Icons name="calendar-alt" size={18} color="#4674ed" />
</TouchableOpacity>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: '#e3152f',
                padding: 10,
                borderRadius: 10,
                marginTop: 20
              }}
              onPress={() => {
                setModalVisible(false);
                SubmitPunchAttendance();
              }}
            >
              <Text style={{ color: '#fff', fontSize: 18 }}>Submit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

     <DatePicker
  modal
  open={openFrom}
  date={fromdate}
  mode="date"
  onConfirm={(date) => {
    setOpenFrom(false);
    setFromDate(date);
  }}
  onCancel={() => setOpenFrom(false)}
/>

<DatePicker
  modal
  open={openTo}
  date={todate}
  mode="date"
  minimumDate={fromdate}
  onConfirm={(date) => {
    setOpenTo(false);
    setToDate(date);
  }}
  onCancel={() => setOpenTo(false)}
/>
    </>
  );
};

export default PunchScreen;