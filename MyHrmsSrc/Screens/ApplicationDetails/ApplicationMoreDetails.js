import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import React from 'react';
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import { getDeviceId } from '../../utils/deviceId';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ApplicationDetailView from './ApplicationDetailView';

const ApplicationMoreDetails = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { Applicationappno, applicationType } = route.params;

    const [ondutyData, setondutyData] = React.useState('');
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
    const DeviceuniqueId = await getDeviceId();

            const params = {
                username: dashUserId,
                device_id: DeviceuniqueId,
                appno: Applicationappno,
            };
            // console.log('params:', params);
    
            let url = '';
            if (applicationType === 'On Duty') {
                url = 'http://125.16.146.114/Etvb_hrms/api/ondutydetails';
            } else if (applicationType === 'Leave') {
                url = 'http://125.16.146.114/Etvb_hrms/api/onleave_details';
            } else if (applicationType === 'On Tour') {
                url = 'http://125.16.146.114/Etvb_hrms/api/ontourdetails';
            } else {
                return;
            }
    
            try {
                const response = await fetch(url, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ params }),
                });

                const json = await response.json();
                // console.log(`${applicationType} response:`, json);
                setondutyData(json);
            } catch (error) {
                console.warn(`${applicationType} Fetch Error:`, error);
                // console.log(`${applicationType} Fetch Error:`, error);
            }
        };
    
        fetchApplicationData();
    }, [dashUserId, applicationType]);
    

    const RenderHeaderView = (
        <MainHeaderComponent
            ScreenRight={
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 }}>
                    <TouchableOpacity onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.dispatch(StackActions.replace('dashboard'));
                        }
                    }} style={{ flexDirection: 'row' }}>
                        <IonArrow name="arrow-back-outline" size={25} color="#fff" />
                        <Text style={{ color: '#fff', fontSize: 20, marginLeft: 5 }}>
                            {applicationType === 'On Duty' ? 'On Duty Details' :
                                applicationType === 'Leave' ? 'Leave Details' :
                                    applicationType === 'On Tour' ? 'On Tour Details' : ''}
                        </Text>
                    </TouchableOpacity>
                </View>
            }
        />
    );
    const RenderApplicationDetails = React.useCallback(({ item, index }) => {

    })
    const RenderFlatListView = (
        <View>
            {Array.isArray(ondutyData?.message) ? (
                <FlatList
                    data={ondutyData?.message}
                    keyExtractor={(item, index) => index.toString()}
                    renderItem=
                    {({ item }) => (
                        <ApplicationDetailView
                            Applicationappno={item?.appno}
                            Applicationstartdate={item?.startdate}
                            Applicationpurpose={item?.purpose}
                            Applicationstatus={item?.status}
                            applicationType={applicationType}
                        />
                    )}
                    ListEmptyComponent={
                        <Text style={{ textAlign: 'center', marginTop: 50 }}>No data available.</Text>
                    }
                />
            ) : (
                <Text style={{ textAlign: 'center', marginTop: 50 }}>
                    {ondutyData?.message || 'No data found'}
                </Text>
            )}
        </View>
    );

    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}
            MainBodyChild={
                <View style={{
                    flex: 1,
                    backgroundColor: '#eaf6fa',
                    marginTop: -18,
                    borderTopLeftRadius: 25,
                    borderTopRightRadius: 25,
                    borderWidth: 0.5
                }}>
                    {RenderFlatListView}
                </View>
            }
        />
    );
};

export default ApplicationMoreDetails;
