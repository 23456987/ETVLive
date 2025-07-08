import { View, Text, TouchableOpacity, FlatList, Modal, Alert, Button } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import Ionicon from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ioncalender from 'react-native-vector-icons/FontAwesome5';
import Ioncircle from 'react-native-vector-icons/Ionicons';
import MainFooterComponent from '../../HeaderComponents/MainFooterComponent';
import { useNavigation, useRoute } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IconnCalender from 'react-native-vector-icons/FontAwesome5';
import Iconbars from 'react-native-vector-icons/FontAwesome5';
import Iconcalendar from 'react-native-vector-icons/MaterialIcons'
import DashBoardView from '../../Views/DashBoardView';
import Iconndocument from 'react-native-vector-icons/Ionicons'
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icons from 'react-native-vector-icons/FontAwesome5';
import DatePicker from 'react-native-date-picker';
import { Dropdown } from 'react-native-element-dropdown';
import IconClose from 'react-native-vector-icons/Ionicons';
import crashlytics from '@react-native-firebase/crashlytics';
import { Leavetypes_url } from '../../NetWorkFile/ApiLink';
import DeviceInfo from 'react-native-device-info';

const DashBoardScreen = () => {
    //     React.useEffect(() => {
    //     crashlytics().crash(); // This causes a native crash
    //   }, []);
    const route = useRoute();
    const navigation = useNavigation();
    const [userData, setUserData] = React.useState('');
    // console.log('DashBoarduserData:', userData);
    const [modalVisible, setModalVisible] = React.useState(false);
    const [fromdate, setFromDate] = React.useState(new Date());
    // console.log('fromdate:', fromdate);

    const [todate, setToDate] = React.useState(new Date());
    // console.log('todate:', todate);

    const [openFrom, setOpenFrom] = React.useState(false);
    // console.log('openFrom', openFrom);

    const [openTo, setOpenTo] = React.useState(false);
    // console.log('openTo',openTo);
    const DropdownData = [
        { label: 'On Duty', value: 'On Duty' },
        { label: 'Leave', value: 'Leave' },
        { label: 'On Tour', value: 'On Tour' },
    ];

    const [applicationType, setApplicationType] = React.useState('')

    React.useEffect(() => {
        const fetchData = async () => {
            try {
                const userDataString = await AsyncStorage.getItem('@userData');
                const userData = userDataString != null ? JSON.parse(userDataString) : null;
                if (userData !== null) {
                    setUserData(userData);
                }
            } catch (error) {
                console.log('Error reading value from AsyncStorage:', error);
            }
        };

        fetchData();
    }, []);

    const [dashUserId, setDashUserId] = React.useState('');
    // console.log('leavedashUserId:', dashUserId);

    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            console.log('DashUserId:DashUserId:', DashUserId);
            setDashUserId(DashUserId);
        };
        getUserData();
    }, []);
    const [leaveData, setLeaveData] = React.useState('');
    // console.log('leaveData:', leaveData?.message?.Sl);

    const LeaveApi = async () => {
        // console.log('Leavetypes_url:', Leavetypes_url);
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        // console.log('leaveDeviceuniqueId::', DeviceuniqueId);
        try {
            const requestBody = {
                params: {
                    username: dashUserId,
                    device_id: DeviceuniqueId,
                },
            };
            // console.log('requestBody::', requestBody);
            const response = await fetch(`${Leavetypes_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });
            // console.log('response:',response);
            const json = await response.json();
            // console.log('Leavetypesjson::', json);
            setLeaveData(json)
            return json;
        } catch (error) {
            console.log('Leavetypes_urlError:');
        }
    }
    React.useEffect(() => {
        if (dashUserId) {
            LeaveApi();
        }
    }, [dashUserId]);
    const app_version = DeviceInfo.getVersion();
    const RenderHeaderView = React.useMemo(
        () => (
            <MainHeaderComponent
                ScreenRight={
                    <View collapsable={true}
                        style={{
                            flexDirection: 'row',
                            justifyContent: 'space-between', alignItems: 'center',
                            marginHorizontal: 2, marginVertical: 2, paddingHorizontal: 2, paddingVertical: 2,
                        }}>
                        <TouchableOpacity style={{}}
                        //   onPress={() => navigation.navigate('sidemenu')}
                        >
                            <Iconbars name="bars" size={25} color="#ffff" style={{ marginRight: 10 }} />

                        </TouchableOpacity>
                        <Text style={{ color: '#ffff', fontSize: 20 }}>DashBoard</Text>
                        <Text style={{ color: '#ffff', fontSize: 10,marginTop:8 }}> {app_version}</Text>

                    </View>
                }
                ScreenLeft={
                    <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '40%' }}>

                        <TouchableOpacity
                        //  onPress={() => navigation.navigate('camera')}
                        >
                            <Ionicon name="notifications-outline" size={25} color="#ffff" style={{ marginLeft: 20 }} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => navigation.navigate('profile', { userData })}>
                            <Icon name="user" size={20} color="#ffff" style={{ marginLeft: 20 }} />
                        </TouchableOpacity>

                    </View>
                }
            />
        ),
        []
    );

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
    const RenderFlatListView = React.useMemo(() => (
        <View style={{ flex: 0.6 }}>
            <FlatList
                data={[userData?.data]}
                keyExtractor={(item, index) => index.toString()}
                renderItem={RederDashBoardData}
            />
        </View>
    ), [userData])
    // const triggerCrash = () => {
    //     crashlytics().log('Test crash triggered');
    //     crashlytics().crash(); // Causes a native crash
    //   };
    const RenderBodyBottomView = React.useMemo(() => (
        <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', }}>
                <View style={{ borderWidth: 2, width: responsiveWidth(35), height: responsiveHeight(14), borderRadius: 30, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', }}>
                    <TouchableOpacity onPress={() => navigation.navigate('attendancedetails')} style={{ alignItems: 'center', margin: 10 }} >
                        <IconnCalender name="calendar-alt" size={30} color="#4674ed" />
                        <Text style={{ fontSize: 18 }}>Attendance </Text>
                        <Text style={{ fontSize: 18 }}> Details</Text>
                    </TouchableOpacity>
                </View>
                <View style={{ borderWidth: 2, width: responsiveWidth(35), height: responsiveHeight(14), borderRadius: 30, borderColor: '#4674ed', justifyContent: 'center', }}>
                    <TouchableOpacity onPress={() => { navigation.navigate('circulars') }} style={{ alignItems: 'center', margin: 10 }} >
                        <IconnCalender name="envelope-open-text" size={30} color="#4674ed" />
                        <Text style={{ fontSize: 18, marginTop: 5 }}>Circulars </Text>
                    </TouchableOpacity>
                </View>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-around', }}>
                <View style={{ borderWidth: 2, width: responsiveWidth(35), height: responsiveHeight(14), borderRadius: 30, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', marginTop: 30, }}>
                    <TouchableOpacity onPress={() => navigation.navigate('punch')} style={{ alignItems: 'center', margin: 10 }} >
                        <Iconndocument name="document-text-outline" size={35} color="#4674ed" />
                        <Text style={{ fontSize: 18, marginTop: 5, }}>Punch </Text>
                        <Text style={{ fontSize: 18, marginTop: 5, }}> Details</Text>

                    </TouchableOpacity>
                </View>
                <View style={{ borderWidth: 2, width: responsiveWidth(35), height: responsiveHeight(14), borderRadius: 30, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center', marginTop: 30, }}>
                    <TouchableOpacity onPress={() => setModalVisible(true)} style={{ alignItems: 'center', margin: 10 }} >
                        <Iconndocument name="document-text-outline" size={35} color="#4674ed" />
                        <Text style={{ fontSize: 18, marginTop: 5, }}>Application</Text>
                        <Text style={{ fontSize: 18, marginTop: 5, }}> Details</Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* <Button title="Crash App" onPress={triggerCrash} /> */}

            {/* <TouchableOpacity onPress={() => navigation.navigate('Test', )}>
                            <Text style = {{textAlign:'center'}}>TestScreen</Text>
                        </TouchableOpacity> */}
        </View>
    ), []);

    const RenderLeaveListView = React.useMemo(() => (
        <View style={{ flex: 0.2 }}>
            <View style={{ alignItems: 'center', justifyContent: 'center', borderWidth: 2, width: responsiveWidth(93), height: responsiveHeight(11), borderRadius: 15, borderColor: '#4674ed', marginTop: -40, marginLeft: 15, }}>
                <View>
                    <Text style={{ fontSize: 18, color: '#4674ed', fontFamily: 'Poppins-Bold', fontWeight: 'bold', }}> Available Leaves </Text>
                </View>
                <View style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'row', width: responsiveWidth(93), height: responsiveHeight(6), borderRadius: 15, borderColor: '#4674ed', marginLeft: 15, }}>

                    {/* <Text style={{ fontSize: 18, color: '#4674ed', marginLeft: -55, }}> AvailableLeaves: </Text> */}
                    <Text style={{ fontSize: 18 }}>CL : {leaveData?.message?.cl} </Text>
                    <Text style={{ fontSize: 18 }}>SL : {leaveData?.message?.Sl} </Text>
                    <Text style={{ fontSize: 18 }}>EL : {leaveData?.message?.EL} </Text>
                </View>
            </View>
        </View>
    ), [leaveData]);

    const RenderBodyView = React.useMemo(() => (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>
            {RenderFlatListView}
            {RenderLeaveListView}
            {RenderBodyBottomView}
        </View>
    ), [RenderFlatListView, RenderLeaveListView, RenderBodyBottomView]);

    const RenderBottomView = React.useMemo(
        () => (
            <MainFooterComponent
                ScreenRight={
                    <View collapsable={true}
                        style={{
                            justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 2, marginVertical: 2, paddingHorizontal: 2, paddingVertical: 2, marginLeft: 20,
                        }} >
                        <TouchableOpacity onPress={() => navigation.navigate('leaveapplication', { DashUserId: userData?.data?.userid })}>
                            <Ioncalender name="calendar" size={20} color="#000" style={{ alignSelf: 'center' }} />
                            <Text style={{ color: '#ffff', fontSize: 15 }}>Leave</Text>
                        </TouchableOpacity>
                    </View>
                }
                ScreenMiddle={
                    <View collapsable={true} style={{ alignSelf: 'center', }}>
                        <TouchableOpacity
                            // onPress={() => { navigation.navigate('attendance', { DashUserId: userData?.data?.userid, userData: userData }) }} >
                            onPress={() => { navigation.navigate('attendance') }} >

                            <View style={{ borderWidth: 1, width: responsiveWidth(8), height: responsiveWidth(8), borderRadius: responsiveWidth(20), backgroundColor: '#ffff', alignSelf: 'center', justifyContent: 'center', }}>
                                <Ioncircle name="person-circle-outline" size={25} color="#000" style={{ alignSelf: 'center', justifyContent: 'center' }} />
                            </View>
                            <Text style={{ color: '#ffff', fontSize: 15 }}>Attendance</Text>
                        </TouchableOpacity>
                    </View>
                }
                ScreenLeft={
                    <View collapsable={true} style={{ alignSelf: 'center', marginRight: 20 }}>
                        <TouchableOpacity
                            // onPress={() => { navigation.navigate('onduty', { DashUserId: userData?.data?.userid }) }}>
                            onPress={() => { navigation.navigate('onduty') }}>

                            <Ioncalender name="map-marker-alt" size={20} color="#000" style={{ alignSelf: 'center' }} />
                            <Text style={{ color: '#ffff', fontSize: 15 }}>On Duty</Text>
                        </TouchableOpacity>
                    </View>
                }
            />
        ),
        []
    );
    return (
        <>
            <ScreenComponentView
                MainHeadingChild={RenderHeaderView}
                MainBodyChild={RenderBodyView}
                MainBottomChild={RenderBottomView}
            />
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => {
                    setModalVisible(false);
                }}
            >
                <View
                    style={{
                        flex: 1,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: 'rgba(0,0,0,0.5)',
                    }}
                >
                    <View
                        style={{
                            height: responsiveHeight(45),
                            width: responsiveWidth(85),
                            backgroundColor: '#fff',
                            borderRadius: 10,
                            padding: 20,
                            alignItems: 'center',
                        }}
                    >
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
                            marginVertical: 10,
                        }}>
                            <Dropdown
                                style={{
                                    height: responsiveHeight(6),
                                    width: responsiveWidth(70),
                                    paddingHorizontal: 10,
                                }}
                                data={DropdownData}
                                labelField="label"
                                valueField="value"
                                placeholder="Select type"
                                value={applicationType}
                                onChange={item => {
                                    setApplicationType(item.value);
                                }}
                            />
                        </View>
                        <TouchableOpacity style={{ alignItems: 'center', borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(35), borderRadius: 10, backgroundColor: '#e3152f' }}
                            onPress={() => {
                                if (!applicationType || !fromdate || !todate) {
                                    Alert.alert('Invalid selection', 'Please fill all the fields');
                                    return;
                                }
                                console.log('applicationType:', applicationType);
                                if (applicationType) {
                                    // navigation.navigate('ondutydetails', { fromdate: fromdate, todate: todate,applicationType:applicationType });
                                    navigation.navigate('applicationdetail', { fromdate: fromdate, todate: todate, applicationType: applicationType });
                                }
                                // else if (applicationType === 'OnLeave') {
                                //     navigation.navigate('onleavedetails', { fromdate: fromdate, todate: todate });
                                // } 
                                else {
                                    console.log('Invalid selection');

                                    Alert.alert('Invalid selection');

                                }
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

export default DashBoardScreen
