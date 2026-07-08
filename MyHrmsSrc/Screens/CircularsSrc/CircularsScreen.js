import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { getDeviceId } from '../../utils/deviceId';
import { useNavigation, StackActions } from '@react-navigation/native';
import { responsiveHeight } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import CircularsView from './CircularsView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { Circulars_url } from '../../NetWorkFile/ApiLink';
// import { getApp } from '@react-native-firebase/app';
// import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const CircularsScreen = () => {

    const navigation = useNavigation();
    // const crashlytics = getCrashlytics(getApp());
    const app_version = DeviceInfo.getVersion();

    const [circularsdata, setCircularsData] = React.useState(null);
    const [refreshing, setRefreshing] = React.useState(false);
    const [loading, setLoading] = React.useState(true);

    // HEADER (NO useMemo ❌)
    const RenderHeaderView = (
        <MainHeaderComponent
            ScreenRight={                    
                <TouchableOpacity
                    onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.dispatch(StackActions.replace('dashboard'));
                        }
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center' }}
                >
                    <IonArrow name="arrow-back-outline" size={25} color="#fff" />
                    <Text style={{ color: '#fff', fontSize: 20, marginLeft: 8 }}>
                        Circulars Details
                    </Text>
                    <Text style={{ color: '#fff', fontSize: 10, marginTop: 8, marginLeft: 5 }}>
                        {app_version}
                    </Text>
                </TouchableOpacity>
            }
        />
    );

    // API
    const CircularsApi = async () => {
        try {
            const DeviceuniqueId = await getDeviceId();

            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;

            const response = await fetch(`${Circulars_url}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    params: {
                        username: DashUserId,
                        device_id: DeviceuniqueId,
                    },
                }),
            });

            const json = await response.json();
            setCircularsData(json);

        } catch (error) {
            // console.log('CircularsApi Error:', error);
            // recordError(crashlytics, error);
            // log(crashlytics, 'Circulars API failed');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    React.useEffect(() => {
        CircularsApi();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        setLoading(true);
        CircularsApi();
    };

    const RenderCircularsData = ({ item }) => (
        <CircularsView
            Circulartitle={item.title}
            Circularentrydate={item.entrydate}
            Circularfilename={item.filename}
            Circularcatg={item.catg}
        />
    );

    const RenderFlatListView = (
        <FlatList
            data={circularsdata?.message || []}
            keyExtractor={(item, index) => index.toString()}
            renderItem={RenderCircularsData}
            onRefresh={onRefresh}
            refreshing={refreshing}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: responsiveHeight(3) }}

            ListEmptyComponent={
                !loading && (
                    <Text
                        style={{
                            textAlign: 'center',
                            marginTop: responsiveHeight(5),
                            color: '#000',     // ✅ FIXED
                            fontSize: 16
                        }}
                    >
                        No circulars available
                    </Text>
                )
            }

            ListFooterComponent={
                loading ? (
                    <ActivityIndicator
                        size="large"
                        color="#0000ff"
                        style={{ marginVertical: 20 }}
                    />
                ) : null
            }
        />
    );

    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}
            MainBodyChild={RenderFlatListView}
        />
    );
};

export default CircularsScreen;