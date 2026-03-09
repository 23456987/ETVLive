
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { getDeviceId } from '../../utils/deviceId';
import { useNavigation } from '@react-navigation/native';
import { responsiveHeight} from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import CircularsView from './CircularsView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { Circulars_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const CircularsScreen = () => {
    const navigation = useNavigation();
    const crashlytics = getCrashlytics(getApp());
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
                            paddingVertical: 2,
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
                            <Text style={{ color: '#ffff', fontSize: 20 }}>Circulars Details</Text>
                            <Text style={{ color: '#ffff', fontSize: 10, marginTop: 10 }}> {app_version}</Text>
                        </TouchableOpacity>
                    </View>
                }
                ScreenLeft={
                    <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '30%' }}>
                 

                        {/* <TouchableOpacity onPress={() => navigation.navigate('profile')}>
                            <Icon name="user" size={20} color="#ffff" style={{ marginLeft: 20 }} />
                        </TouchableOpacity> */}
                    </View>
                }
            />
        ),
        []
    );
    const [circularsdata, setCircularsData] = React.useState('');
    // console.log('circularsdata:',circularsdata);

    const [refreshing, setRefreshing] = React.useState(false);
    const [loading, setLoading] = React.useState(true);

    const CircularsApi = async () => {
        try {
         const DeviceuniqueId = await getDeviceId();

            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString != null ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;

            const requestBody = JSON.stringify({
                params: {
                    username: DashUserId,
                    device_id: DeviceuniqueId,
                },
            });

            log(crashlytics, `CircularsApi calling URL: ${Circulars_url} with body: ${requestBody}`);

            const response = await fetch(`${Circulars_url}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: requestBody,
            });

            const json = await response.json();
            // console.log('circulars json',json);

            setCircularsData(json);
        } catch (error) {
            console.log('CircularsApi Error:', error);
            recordError(crashlytics, error);
            log(crashlytics, 'Circulars API failed to fetch data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };


    React.useEffect(() => {
        CircularsApi()
    }, [])

    const RenderCircularsData = React.useCallback(({ item, index }) => {
        // console.log('catg',item.catg);

        return (
            <>
                <CircularsView
                    Circulartitle={item.title}
                    Circularentrydate={item.entrydate}
                    Circularfilename={item.filename}
                    Circularcatg={item.catg}
                />
            </>
        )
    }, [])
    const onRefresh = () => {
        setRefreshing(true);
        CircularsApi();
    };
const RenderFlatListView = React.useMemo(() => {
    return (
        <FlatList
            data={circularsdata?.message || []}
            keyExtractor={(item, index) => index.toString()}
            renderItem={RenderCircularsData}

            onRefresh={onRefresh}
            refreshing={refreshing}

            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}

            contentContainerStyle={{
                paddingBottom: responsiveHeight(3),
            }}

            ListEmptyComponent={
                !loading && (
                    <Text
                        style={{
                            textAlign: 'center',
                            marginTop: responsiveHeight(5),
                            color: '#777',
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
}, [circularsdata, loading, refreshing]);


    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}

            MainBodyChild={RenderFlatListView}

        />
    );
}

export default CircularsScreen;