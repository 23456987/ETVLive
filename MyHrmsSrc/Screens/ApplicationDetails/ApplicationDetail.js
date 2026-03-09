
import { View, Text, TouchableOpacity, FlatList, Modal } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApplicationDetailView from './ApplicationDetailView';
import { Onduty_data_url, Onleave_details_url, Ontourdata_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
import { getDeviceId } from '../../utils/deviceId';

const ApplicationDetail = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { fromdate, todate, applicationType } = route.params;
    const crashlytics = getCrashlytics(getApp());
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
        const fetchApplicationData = async () => {
            if (!dashUserId || !applicationType) return;

            try {
               const DeviceuniqueId = await getDeviceId();

                const requestBody = {
                    params: {
                        username: dashUserId,
                        device_id: DeviceuniqueId,
                        fromdate: fromdate.toISOString().split('T')[0],
                        todate: todate.toISOString().split('T')[0],
                    },
                };
                console.log('requestBody Params:', requestBody);

                let url = '';
                switch (applicationType) {
                    case 'On Duty':
                        console.log('OnDuty ====>', Onduty_data_url);
                        url = Onduty_data_url;
                        break;
                    case 'Leave':
                        console.log('OnLeave ====>');
                        url = Onleave_details_url;
                        break;
                    case 'On Tour':
                        console.log('OnTour ====>');
                        url = Ontourdata_url;
                        break;
                    default:
                        console.warn('Invalid applicationType:', applicationType);
                        return;
                }
                // log(crashlytics(), `${applicationType} API Calling: ${url} with body ${JSON.stringify(requestBody)}`);

                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(requestBody),
                });
                console.log('response:', response);


                const responseText = await response.text();

                try {
                    const json = JSON.parse(responseText);
                    console.log(`${applicationType} response:`, json);
                    setondutyData(json);
                } catch (parseError) {
                    log(crashlytics(), `${applicationType} Response parse error`);
                    recordError(crashlytics(), parseError);
                    console.error(`${applicationType} Parse Error:`, responseText);
                    Alert.alert("Error", "Invalid server response.");
                }
            } catch (error) {
                log(crashlytics(), `${applicationType} Fetch Error`);
                recordError(crashlytics(), error);
                console.log(`${applicationType} Fetch Error:`, error);
                Alert.alert("Error", "Something went wrong. Please try again.");
            }
        };


        fetchApplicationData();
    }, [dashUserId, fromdate, todate, applicationType]);
    const app_version = DeviceInfo.getVersion();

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
                            navigation.navigate('dashboard')
                        }} style={{ flexDirection: 'row', }}>
                            <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
                            <Text style={{ color: '#ffff', fontSize: 20 }}>
                                {applicationType === 'On Duty' ? 'On Duty'
                                    : applicationType === 'Leave' ? 'Leave'
                                        : applicationType === 'On Tour' ? 'On Tour'
                                            : ''}</Text>
                            <Text style={{ color: '#ffff', fontSize: 10, marginTop: 10 }}> {app_version}</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        ),
        []
    );

    const RenderApplicationData = React.useCallback(({ item, index }) => {
        console.log('item?.no_of_days:', item?.no_of_days);

        return (
            <ApplicationDetailView
                Applicationappno={item?.appno}
                Applicationstartdate={item?.startdate}
                Applicationpurpose={item?.purpose}
                Applicationstatus={item?.status}
                Applicationstarttime={item?.starttime}
                Applicationendtime={item?.endtime}
                Applicationno_of_days={item?.no_of_days}
                Applicationno_of_hrs={item?.no_of_hrs}
                Applicationplace={item?.place}
                Applicationenddate={item?.enddate}
                Applicationreason={item?.reason}
                Applicationaddress={item?.address}
                Applicationtodate={item?.todate}
                Applicationtourplace={item?.tourplace}
                applicationType={applicationType}
            />
        );
    }, []);
    const RenderFlatListView = React.useMemo(() => {
        const isArray = Array.isArray(ondutyData?.message);

        return (
            <View>
                {isArray ? (
                    <FlatList
                        data={ondutyData?.message}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={RenderApplicationData}
                        ListEmptyComponent={
                            <Text style={{ textAlign: 'center', marginTop: 50 }}>No On Duty data available.</Text>
                        }
                    />
                ) : (
                    <Text style={{ textAlign: 'center', marginTop: 50 }}>
                        {ondutyData?.message || 'No data found'}
                    </Text>
                )}
            </View>
        );
    }, [ondutyData]);


    const RenderBodyView = React.useMemo(() => (
        <View style={{
            flex: 1, backgroundColor: '#eaf6fa', marginTop: -18, borderWidth: 0.5,
            borderTopEndRadius: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25, borderTopStartRadius: 25,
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

export default ApplicationDetail;