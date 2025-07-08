import { View, Text, TouchableOpacity, FlatList, Modal, } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import Ionicon from 'react-native-vector-icons/Ionicons';
import MainFooterComponent from '../../HeaderComponents/MainFooterComponent';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icons from 'react-native-vector-icons/FontAwesome5';
import DashBoardView from '../../Views/DashBoardView';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import DatePicker from 'react-native-date-picker';
import Iconbars from 'react-native-vector-icons/Ionicons';
import IconClose from 'react-native-vector-icons/Ionicons';
import { Attendancedetails_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const AttendanceDetailsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const userData = route.params?.userData;
    console.log("AttendanceDetailsScreen:", userData);
    const crashlytics = getCrashlytics(getApp());

    // // const { DashUserId } = route.params || {};
    // const DashUserId = userData?.data?.userid
    // console.log('DashUserIdDashUserId:', DashUserId);
    const [modalVisible, setModalVisible] = React.useState(false);
    const [fromdate, setFromDate] = React.useState(new Date());
    console.log('fromdate:', fromdate.toISOString().split('T')[0]);

    const [todate, setToDate] = React.useState(new Date());
    console.log('todate:', todate.toISOString().split('T')[0]);
    const [openFrom, setOpenFrom] = React.useState(false);
    // console.log('openFrom', openFrom);

    const [openTo, setOpenTo] = React.useState(false);

    const [Attendancedata, setAttendancedata] = React.useState([])
    const [dashUserId, setDashUserId] = React.useState('');
    console.log('AttendancedetailsdashUserId:', dashUserId);

    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            console.log('DashUserId:', DashUserId);

            setDashUserId(DashUserId);
        };
        getUserData();
    }, []);


    React.useEffect(() => {
        const fetchAttendance = async () => {
            const DeviceuniqueId = await DeviceInfo.getUniqueId();
            console.log('DeviceuniqueId:', DeviceuniqueId);

            const params = {
                username: dashUserId,
                device_id: DeviceuniqueId,
                fromdate: "",
                todate: ""
            };
            console.log('Attendance details Params:', params);
            try {
                const response = await fetch(`${Attendancedetails_url}`, {
                    method: 'POST',
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ params }),
                });
                const json = await response.json();
                console.log('Attendance details json:', json);
                setAttendancedata(json);
            } catch (error) {
                recordError(crashlytics, error);
                log(crashlytics, 'Attendance details API failed to fetch data');
                console.log("Attendance details Fetch Error:", error);
            }
        };

        fetchAttendance();
    }, [dashUserId,]);

    const SubmitfetchAttendance = async () => {
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        console.log('DeviceuniqueId:', DeviceuniqueId);

        const params = {
            username: dashUserId,
            device_id: DeviceuniqueId,
            fromdate: fromdate,
            todate: todate
        };
        console.log('Attendance details Params:', params);
        log(crashlytics, "AttendancedetailsApiCalling: " + Attendancedetails_url + JSON.stringify(params));

        try {
            const response = await fetch(`${Attendancedetails_url}`, {
                method: 'POST',
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });
            const json = await response.json();
            // console.log('Attendance details json:', json);
            setAttendancedata(json);
        } catch (error) {

            console.log("Attendance details Fetch Error:", error);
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
                            <Text style={{ color: '#ffff', fontSize: 20 }}>Attendance Details</Text>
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

    const backAction = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.dispatch(
                StackActions.replace(
                    'leaveapplication'
                )
            );
        }
    };

    const RenderBodyBottomView = React.useMemo(() => (
        <View style={{}}>
            <View style={{
                flexDirection: 'row', justifyContent: 'space-around',
                alignItems: 'center',
                backgroundColor: '#fff',
                borderRadius: 20,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(7),
                width: responsiveWidth(90),
                paddingHorizontal: 10, marginTop: 20,
                marginVertical: 10, margin: 20
            }}>
                <Icons name="calendar-alt" size={22} color="#4674ed" />
                <View style={{}}>
                    <Text style={{ fontSize: 16, textAlign: 'center' }}>23/01/25</Text>
                </View>
                <Text style={{ fontSize: 16, textAlign: 'center', color: 'red' }}>Full day absent</Text>
                <TouchableOpacity
                    //    onPress={backAction}
                    onPress={() => navigation.navigate('leaveapplication')}
                    style={{ width: responsiveWidth(15), height: responsiveHeight(3), borderRadius: 20, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', backgroundColor: 'lightgray' }}>
                    <Text style={{ fontSize: 12, color: "#fff", textAlign: 'center' }}>Apply</Text>
                </TouchableOpacity>
            </View>
            <View style={{
                flexDirection: 'row', justifyContent: 'space-around',
                alignItems: 'center',
                backgroundColor: '#fff',
                borderRadius: 20,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(7),
                width: responsiveWidth(90),
                paddingHorizontal: 10, marginTop: 20,
                marginVertical: 10, margin: 20
            }}>
                <Icons name="calendar-alt" size={22} color="#4674ed" />
                <View style={{}}>
                    <Text style={{ fontSize: 16, textAlign: 'center' }}>23/01/25</Text>
                    <Text style={{ fontSize: 11, textAlign: 'center' }}>13:00-17-35</Text>
                </View>
                <Text style={{ fontSize: 16, textAlign: 'center', color: 'red' }}>1st half absent</Text>
                <TouchableOpacity
                    //    onPress={backAction}
                    onPress={() => navigation.navigate('leaveapplication')}
                    style={{ width: responsiveWidth(15), height: responsiveHeight(3), borderRadius: 20, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', backgroundColor: 'lightgray' }}>
                    <Text style={{ fontSize: 12, color: "#4674ed", textAlign: 'center' }}>Apply</Text>
                </TouchableOpacity>

            </View>
            <View style={{
                flexDirection: 'row', justifyContent: 'space-around',
                alignItems: 'center',
                backgroundColor: '#fff',
                borderRadius: 20,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(7),
                width: responsiveWidth(90),
                paddingHorizontal: 10, marginTop: 20,
                marginVertical: 10, margin: 20
            }}>


                <Icons name="calendar-alt" size={22} color="#4674ed" />
                <View style={{}}>
                    <Text style={{ fontSize: 16, textAlign: 'center' }}>23/01/25</Text>
                    <Text style={{ fontSize: 11, textAlign: 'center' }}>13:00-17-35</Text>
                </View>
                <Text style={{ fontSize: 16, textAlign: 'center', color: 'red' }}>2st half absent</Text>
                <TouchableOpacity
                    //    onPress={backAction}
                    onPress={() => navigation.navigate('leaveapplication')}
                    style={{ width: responsiveWidth(15), height: responsiveHeight(3), borderRadius: 20, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', backgroundColor: 'lightgray' }}>
                    <Text style={{ fontSize: 12, color: "#4674ed", textAlign: 'center' }}>Apply</Text>
                </TouchableOpacity>

            </View>
        </View>
    ))

    const RederDashBoardData = React.useCallback(({ item, index }) => {
        return (
            <DashBoardView
                DashUserId={item?.userid}
                DashEmpName={item?.empname}
                Dashdesignation={item?.designation}
                Dashdepartment={item?.department}
                Dashunit={item?.unit}
                DashFilepath={item?.filepath}
            />
        );
    }, []);
    const RederAttendanceData = React.useCallback(({ item, index }) => {
        // console.log('apply:',item?.apply);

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
                marginVertical: 10, margin: 20,
            }}>
                <View style={{ flexDirection: 'row', }}>
                    <View style={{
                        height: responsiveHeight(9),
                        width: responsiveWidth(65),
                    }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, marginLeft: 10, }}>
                            <Icons name="calendar-alt" size={22} color="#4674ed" style={{}} />
                            <Text style={{ fontSize: 14, textAlign: 'center', color: "#4674ed", marginLeft: 5, }}>{item?.schdate}</Text>
                            <Text style={{ fontSize: 14, textAlign: 'center', marginLeft: 5, fontWeight: 'bold' }}>1st :</Text>

                            <Text style={{
                                fontSize: 14, textAlign: 'center',
                                color: item?.first_half === "AB" ? 'red' : (item?.first_half === "PR" || item?.first_half === "Wo" ? 'blue' : 'blue')
                            }}>
                                {item?.first_half}
                            </Text>

                            <Text style={{ fontSize: 14, textAlign: 'center', marginLeft: 5, fontWeight: 'bold' }}> 2nd :</Text>
                            {/* <Text style={{ fontSize: 14, textAlign: 'center', color: 'red' }}>{item?.second_half}</Text> */}
                            <Text style={{
                                fontSize: 14, textAlign: 'center',
                                color: item?.second_half === "AB" ? 'red' : (item?.second_half === "PR" || item?.first_half === "Wo" ? 'blue' : 'blue')
                            }}>
                                {item?.second_half}
                            </Text>
                            {item?.apply === 1 && (
                                <TouchableOpacity
                                    onPress={() => navigation.navigate('leaveapplication')}
                                    style={{
                                        width: responsiveWidth(15),
                                        height: responsiveHeight(3),
                                        borderRadius: 10,
                                        borderColor: '#4674ed',
                                        justifyContent: 'center',
                                        alignSelf: 'center',
                                        backgroundColor: 'red', marginLeft: 30,
                                        // marginRight: -20
                                    }}>
                                    <Text style={{ fontSize: 12, color: "#fff", textAlign: 'center' }}>
                                        Apply
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    <View style={{ alignItems: 'center', justifyContent: 'center', }}>

                    </View>
                </View>
                <View style={{ marginTop: -30 }}>
                    <Text style={{ fontSize: 16, marginLeft: 10 }}>Punches :{item?.punches}</Text>
                </View>
            </View>
        );
    }, []);

    const RenderFlatListViews = React.useMemo(() => (
        <View style={{}}>
            <FlatList
                data={Attendancedata?.data}
                keyExtractor={(item, index) => index.toString()}
                renderItem={RederAttendanceData}
                ListEmptyComponent={
                    <View style={{ alignItems: 'center', justifyContent: 'center', padding: 20 }}>
                        <Text style={{ fontSize: 16, color: '#666' }}>No punch records found</Text>
                    </View>
                }
            />
        </View>
    ), [Attendancedata,])

    const RenderBodyView = React.useMemo(() => (
        <View style={{ flex: 1, backgroundColor: '#eaf6fa' }}>
            {/* {RenderFlatListView} */}
            {/* {RenderBodyBottomView} */}
            {RenderFlatListViews}

        </View>
    ), [RenderBodyBottomView, RenderFlatListViews]);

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
                                SubmitfetchAttendance();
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

export default AttendanceDetailsScreen;