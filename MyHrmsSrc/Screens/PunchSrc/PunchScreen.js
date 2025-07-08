import { View, Text, TouchableOpacity, FlatList, Modal, ActivityIndicator, Alert } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import Ionicon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icons from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import DatePicker from 'react-native-date-picker';
import Iconbars from 'react-native-vector-icons/Ionicons';
import IconClose from 'react-native-vector-icons/Ionicons';
import { Get_punches_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const PunchScreen = () => {
    const navigation = useNavigation();
    const crashlytics = getCrashlytics(getApp());

    // const route = useRoute();
    // const userData = route.params?.userData;
    // console.log("PunchScreen:", userData);
    // const DashUserId = userData?.data?.userid
    // console.log('PunchDashUserId:', DashUserId);
    const [modalVisible, setModalVisible] = React.useState(false);
    const [fromdate, setFromDate] = React.useState(new Date());
    // console.log('fromdate:', fromdate.toISOString().split('T')[0]);

    const [todate, setToDate] = React.useState(new Date());
    // console.log('todate:', todate.toISOString().split('T')[0]);
    const [openFrom, setOpenFrom] = React.useState(false);
    // console.log('openFrom', openFrom);

    const [openTo, setOpenTo] = React.useState(false);

    const [dashUserId, setDashUserId] = React.useState('');
    // console.log('PunchdetailsdashUserId:', dashUserId);

    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            setDashUserId(DashUserId);
        };
        getUserData();
    }, []);

    const [punchData, setPunchData] = React.useState('');
    // console.log('punchData:', punchData);
    // const [submitpunchData, setSubmitPunchData] = React.useState('');

    React.useEffect(() => {
        const PunchAttendance = async () => {
            const DeviceuniqueId = await DeviceInfo.getUniqueId();
            const params = {
                username: dashUserId,
                device_id: DeviceuniqueId,
                fromdate: "",
                todate: ""
            };
            log(crashlytics, "PunchAttendance Get_punches ApiCalling: " + Get_punches_url + params);

            // console.log('PunchAttendance Params:', params);        
            try {
                const response = await fetch(`${Get_punches_url}`, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ params }),
                });
                const json = await response.json();
                console.log('PunchAttendance json:', json);
                setPunchData(json);
            } catch (error) {
                log(crashlytics, "  PunchAttendance Get_punches Error occurred during API call");
                recordError(crashlytics, error);
                console.log("PunchAttendance Fetch Error:", error);
            }
        };

        PunchAttendance();
    }, [dashUserId,]); // Depend on dashUserId

    const SubmitPunchAttendance = async () => {
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        const params = {
            username: dashUserId,
            device_id: DeviceuniqueId,
            fromdate: fromdate.toISOString().split('T')[0],
            todate: todate.toISOString().split('T')[0]
        };
        log(crashlytics, " SubmitPunchAttendance Get_punches ApiCalling: " + Get_punches_url + params);
        console.log('PunchAttendance Params:', params);
        try {
            const response = await fetch(`${Get_punches_url}`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });
            const json = await response.json();
            console.log('SubmitPunchAttendancejson:', json);
            setPunchData(json);
        } catch (error) {
            log(crashlytics, " SubmitPunchAttendance Get_punches Error occurred during API call");
            recordError(crashlytics, error);
            console.log("SubmitPunchAttendance Fetch Error:", error);
        }
    };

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
                            <Text style={{ color: '#ffff', fontSize: 20 }}>Punch Timings</Text>
                            <Text style={{ color: '#ffff', fontSize: 10, marginTop: 10 }}> {app_version}</Text>
                        </TouchableOpacity>
                    </View>
                }
                ScreenLeft={
                    // <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '30%' }}>
                    <TouchableOpacity onPress={() => setModalVisible(true)}>
                        <View style={{ alignSelf: 'center', borderWidth: 1, width: responsiveWidth(9), height: responsiveWidth(9), borderRadius: responsiveWidth(20), backgroundColor: '#ffff', borderColor: '#ffff', alignSelf: 'center', justifyContent: 'center', marginRight: 20, marginTop: -10 }}>
                            <Iconbars name="filter-outline" size={25} color="#e3152f" style={{ marginLeft: 5 }} />
                        </View>
                    </TouchableOpacity>
                }
            />
        ),
        []
    );

    const RederPunchData = React.useCallback(({ item, index }) => {
        // console.log('punchdate:', item?.punchdate);

        return (
            <View style={{
                justifyContent: 'flex-start',
                alignItems: 'flex-start',
                backgroundColor: '#fff',
                borderRadius: 20,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(9),
                width: responsiveWidth(90),
                paddingHorizontal: 10, marginTop: 20,
                marginVertical: 10, margin: 20
            }}>
                <View style={{ flexDirection: 'row', }}>
                    <View style={{
                        height: responsiveHeight(9),
                        width: responsiveWidth(65),
                    }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, }}>
                            <Icons name="calendar-alt" size={22} color="#4674ed" style={{ paddingHorizontal: 10, }} />
                            <Text style={{ fontSize: 16, textAlign: 'center', color: "#4674ed", }}>{item?.punchdate}</Text>
                            <Text style={{ fontSize: 14, textAlign: 'center', marginLeft: 10, fontWeight: 'bold' }}>Time:</Text>

                            <Text style={{ fontSize: 14, textAlign: 'center', }}>{item?.time}</Text>
                        </View>
                        <View style={{ flexDirection: 'row', marginTop: 5, marginLeft: 10, }}>
                            {/* <IconMap name="map-marker-alt" size={20} color="#4674ed" style={{ alignSelf: 'center', }} /> */}
                            <Text style={{ fontSize: 16, textAlign: 'center', fontWeight: 'bold' }}>Location: </Text>

                            <Text style={{ fontSize: 14, textAlign: 'center', marginTop: 2, }}>{item?.punch_loc}</Text>
                        </View>
                    </View>

                </View>
            </View>
        );
    }, []);

    const RenderFlatListView = React.useMemo(() => (
        <View style={{}}>
            <FlatList
                data={punchData?.message}
                keyExtractor={(item, index) => index.toString()}
                renderItem={RederPunchData}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <Text style={{ fontSize: 16, color: '#666' }}>No punch records found</Text>
                    </View>
                }
            />
        </View>
    ), [punchData,])

    const RenderBodyView = React.useMemo(() => (
        <View style={{ flex: 1, backgroundColor: '#eaf6fa' }}>
            {RenderFlatListView}

        </View>
    ), [RenderFlatListView,]);

    return (
        <>
            <ScreenComponentView
                MainHeadingChild={RenderHeaderView}
                MainBodyChild={RenderBodyView}
            />
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    setModalVisible(false);
                }}>
                <View
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                    }}>
                    <View
                        style={{
                            height: responsiveHeight(35),
                            width: responsiveWidth(85),
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            padding: 20,
                            alignItems: 'center',
                        }}>
                        <TouchableOpacity style={{ position: 'absolute', zIndex: 1, right: 10, marginTop: 10 }}
                            onPress={() => setModalVisible(false)}>
                            <IconClose name="close-circle-outline" size={35} color="#4674ed" style={{}} />
                        </TouchableOpacity>
                        <Text style={{ marginLeft: -150, fontSize: 16, fontWeight: 'bold', marginTop: 10 }}>From Date</Text>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: '#fff',
                            borderRadius: 30,
                            borderColor: '#717278',
                            borderWidth: 1,
                            height: responsiveHeight(6),
                            width: responsiveWidth(75),
                            paddingHorizontal: 10,
                            marginVertical: 10, marginTop: -0
                        }}>
                            <Text style={{ marginLeft: 10, fontSize: 16 }}>
                                {fromdate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </Text>
                            <TouchableOpacity onPress={() => setOpenFrom(true)}>
                                <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                            </TouchableOpacity>
                            <DatePicker
                                modal
                                open={openFrom}
                                date={fromdate}
                                mode="date"
                                locale="auto"
                                onConfirm={(selectedDate) => {
                                    setOpenFrom(false);
                                    setFromDate(selectedDate);
                                }}
                                onCancel={() => setOpenFrom(false)}
                            />
                        </View>
                        <Text style={{ marginLeft: -170, fontSize: 16, fontWeight: 'bold' }}>To Date</Text>
                        <View style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: '#fff',
                            borderRadius: 30,
                            borderColor: '#717278',
                            borderWidth: 1,
                            height: responsiveHeight(6),
                            width: responsiveWidth(75),
                            paddingHorizontal: 10,
                            marginVertical: 10, marginTop: -0
                        }}>
                            <Text style={{ marginLeft: 10, fontSize: 16 }}>
                                {todate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </Text>
                            <TouchableOpacity onPress={() => setOpenTo(true)}>
                                <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                            </TouchableOpacity>
                            <DatePicker
                                modal
                                open={openTo}
                                date={todate}
                                mode="date"
                                locale="auto"
                                onConfirm={(selectedDate) => {
                                    setOpenTo(false);
                                    setToDate(selectedDate);
                                }}
                                onCancel={() => setOpenTo(false)}
                            />
                        </View>
                        <TouchableOpacity style={{ alignItems: 'center', borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(35), borderRadius: 10, backgroundColor: '#e3152f' }}
                            onPress={() => {

                                setModalVisible(false);
                                SubmitPunchAttendance();
                            }}
                        >
                            <Text style={{ color: '#FFF', padding: 10, fontSize: 18 }}>Submit</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

        </>


    );
}

export default PunchScreen;