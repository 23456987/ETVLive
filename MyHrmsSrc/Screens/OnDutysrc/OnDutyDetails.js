import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import React from 'react';
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import DeviceInfo from 'react-native-device-info';
import { getDeviceId } from '../../utils/deviceId';

import IconMap from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OnDutyDetails = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { fromdate, todate, } = route.params;

  const [ondutyData, setondutyData] = React.useState([]);
  const [dashUserId, setDashUserId] = React.useState('');

  React.useEffect(() => {
    const getUserData = async () => {
      const userDataString = await AsyncStorage.getItem('@userData');
      const userData = userDataString ? JSON.parse(userDataString) : null;
      const DashUserId = userData?.data?.userid;
      setDashUserId(DashUserId);
    };
    getUserData();
  }, []);

  React.useEffect(() => {
    const fetchOndutyData = async () => {

 const DeviceuniqueId = await getDeviceId();

      const params = {
        username: dashUserId,
        device_id: DeviceuniqueId,
        fromdate:fromdate.toISOString().split('T')[0],
        todate:todate.toISOString().split('T')[0]
      };

      console.log('Onduty Params:', params);

      try {
        const response = await fetch("http://125.16.146.114/Etvb_hrms/api/onduty_data", {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ params }),
        });

        const json = await response.json();
        console.log('Onduty response:', json);
        setondutyData(json);
      } catch (error) {
        console.log("Onduty Fetch Error:", error);
      }
    };

    fetchOndutyData();
  }, [dashUserId, fromdate, todate]); 

  const RenderHeaderView = (
    <MainHeaderComponent
      ScreenRight={
        <View style={{ flexDirection: 'row', alignItems: 'center', margin: 5 }}>
          <TouchableOpacity onPress={() => {
            if (navigation.canGoBack()) {
              navigation.goBack();
            } else {
              navigation.dispatch(StackActions.replace('dashboard'));
            }
          }} style={{ flexDirection: 'row' }}>
            <IonArrow name="arrow-back-outline" size={25} color="#fff" style={{ marginRight: 10 }} />
            <Text style={{ color: '#fff', fontSize: 20 }}>Onduty Details</Text>
          </TouchableOpacity>
        </View>
      }
    />
  );

  const RederOndutyData = ({ item }) => {
    const appno =item.appno;
    console.log('appno:', item?.appno);

  
    return (
      // <TouchableOpacity onPress={navigation.navigate('ondutydetail',{dashUserId:dashUserId,appno:appno})}>     
      <View style={{
        backgroundColor: '#fff',
        borderRadius: 20,
        borderColor: '#717278',
        borderWidth: 1,
        height: responsiveHeight(14),
        width: responsiveWidth(90),
        margin: 20,
        padding: 10,
      }}>
        <View style={{ flexDirection: 'row' }}>
          <View>
          <View style={{ flexDirection: 'row', marginBottom: 5 }}>
              <Text style={{ fontWeight: 'bold' }}>Appno: </Text>
              <Text>{item?.appno}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
              <Text style={{ fontWeight: 'bold' }}>Date:</Text>
              <Text>{item?.startdate}</Text>
            </View>
            <View style={{ flexDirection: 'row', marginBottom: 5 }}>
              <Text style={{ fontWeight: 'bold' }}>Purpose: </Text>
              <Text>{item?.purpose}</Text>
            </View>
          </View>
          <View style={{ marginLeft: 'auto', justifyContent: 'center' }}>
            <View style={{
              borderWidth: 1,
              width: responsiveWidth(9),
              height: responsiveWidth(9),
              borderRadius: responsiveWidth(20),
              backgroundColor: '#e3152f',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <IconMap name="map-marker-alt" size={20} color="#fff" />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <Text style={{ fontWeight: 'bold' }}>Status: </Text>
          <Text>{item?.status}</Text>
        </View>
      </View>
      // </TouchableOpacity>
    );
  };
  

  const RenderBodyView = (
    <View style={{
      flex: 1,
      backgroundColor: '#eaf6fa',
      marginTop: -18,
      borderTopLeftRadius: 25,
      borderTopRightRadius: 25,
      borderWidth: 0.5,
    }}>
      <FlatList
        data={ondutyData?.message}
        keyExtractor={(item, index) => index.toString()}
        renderItem={RederOndutyData}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 50 }}>No On Duty data available.</Text>
        }
      />
    </View>
  );

  return (
    <ScreenComponentView
      MainHeadingChild={RenderHeaderView}
      MainBodyChild={RenderBodyView}
    />
  );
};

export default OnDutyDetails;
