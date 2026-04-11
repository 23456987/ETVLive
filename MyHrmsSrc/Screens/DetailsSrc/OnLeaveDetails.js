import { View, Text, TouchableOpacity, FlatList, Modal } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import { getDeviceId } from '../../utils/deviceId';
import IconMap from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OnLeaveDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { fromdate, todate, applicationType } = route.params;
    // console.log('OnLeaveDetailsparams -----=>', route);

    const [ondutyData, setondutyData] = React.useState('');
    // console.log('ondutyData:', ondutyData);

    const [dashUserId, setDashUserId] = React.useState('');

    React.useEffect(() => {

        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            setDashUserId(DashUserId);
        };
        getUserData();
    }, [applicationType]);

    React.useEffect(() => {
        const fetchOndutyData = async () => {

           const DeviceuniqueId = await getDeviceId();

            const params = {
                username: dashUserId,
                device_id: DeviceuniqueId,
                fromdate: fromdate.toISOString().split('T')[0],
                todate: todate.toISOString().split('T')[0]
            };

            // console.log('Onduty Params:', params);

            try {
                const response = await fetch("http://125.16.146.114/Etvb_hrms/api/onduty_data", {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ params }),
                });

                const json = await response.json();
                // console.log('Onduty response:', json);
                setondutyData(json);
            } catch (error) {
                console.warn("Onduty Fetch Error:", error);
                // console.log("Onduty Fetch Error:", error);
            }
        };

        fetchOndutyData();
    }, [dashUserId, fromdate, todate]);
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
                            paddingVertical: 2, marginTop: -10
                        }}
                    >
                        <TouchableOpacity onPress={() => {
                            if (navigation.canGoBack()) {
                                navigation.goBack();
                            } else {
                                navigation.dispatch(StackActions.replace('dashboard'));
                            }
                        }} style={{ flexDirection: 'row', }}>
                            <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
                            <Text style={{ color: '#ffff', fontSize: 20 }}>{applicationType === 'OnLeave'
                                ? 'onleavedetails'
                                : applicationType === 'OnDuty'
                                    ? 'ondutydetails'
                                    : ''}</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        ),
        []
    );

    const RederLeaveData = React.useCallback(({ item, index }) => {
        return (
            <View style={{
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                backgroundColor: '#fff',
                borderRadius: 20,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(14),
                width: responsiveWidth(90),
                paddingHorizontal: 10, marginTop: 20,
                marginVertical: 10, margin: 20,

            }}>
                <View style={{ flexDirection: 'row', }}>
                    <View style={{}}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, }}>
                            <Text style={{ fontSize: 16, textAlign: 'center', marginLeft: 10, fontWeight: 'bold' }}>Date: </Text>

                            <Text style={{ fontSize: 14, textAlign: 'center', }}>{item?.startdate}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5, marginLeft: 10, }}>
                            <Text style={{ fontSize: 16, textAlign: 'center', fontWeight: 'bold' }}>Purpose: </Text>

                            <Text style={{ fontSize: 14, textAlign: 'center', marginTop: 2, }}>{item?.purpose}</Text>
                        </View>
                    </View>
                    <View style={{ marginTop: 10, marginLeft: 140 }}>
                        <View style={{ borderWidth: 1, width: responsiveWidth(9), height: responsiveWidth(9), borderRadius: responsiveWidth(20), backgroundColor: '#e3152f', borderColor: '#e3152f', alignSelf: 'center', justifyContent: 'center', }}>

                            <IconMap name="map-marker-alt" size={20} color="#fff" style={{ alignSelf: 'center', }} />

                        </View>
                    </View>
                </View>

                <View style={{ flexDirection: 'row', marginTop: 5, marginLeft: 10, }}>
                    <Text style={{ fontSize: 16, textAlign: 'center', fontWeight: 'bold' }}>Status: </Text>

                    <Text style={{ fontSize: 14, textAlign: 'center', marginTop: 2, }}>{item?.status}</Text>
                </View>
            </View>
        );
    }, []);

    const RenderFlatListView = React.useMemo(() => (
        <View style={{}}>
            <FlatList
                data={ondutyData?.message}
                keyExtractor={(item, index) => index.toString()}
                renderItem={RederLeaveData}
            />
        </View>
    ), [ondutyData,])

    const RenderBodyView = React.useMemo(() => (
        <View style={{
            flex: 1, backgroundColor: '#eaf6fa', marginTop: -18,
            borderTopEndRadius: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25, borderTopStartRadius: 25,
            borderWidth: 0.5,
        }}>
            {RenderFlatListView}
        </View>
    ), [RenderFlatListView,]);

    return (
        <>
            <ScreenComponentView
                MainHeadingChild={RenderHeaderView}
                MainBodyChild={RenderBodyView}
            />
        </>


    );
}

export default OnLeaveDetails;