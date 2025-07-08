import { View, Text, TouchableOpacity, TextInput, FlatList, ScrollView, Alert } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ionicon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth, } from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';
import Ionmobile from 'react-native-vector-icons/FontAwesome5'
import IconMap from 'react-native-vector-icons/FontAwesome5';
import DatePicker from 'react-native-date-picker';
import { Dropdown } from 'react-native-element-dropdown';
import { days_check_url, Leavetypes_url, leave_Submit_url } from '../../NetWorkFile/ApiLink';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { log } from '@react-native-firebase/crashlytics';

const LeaveAppilication = () => {
    const navigation = useNavigation();
    const [leaveData, setLeaveData] = React.useState(null);
    // console.log('leaveData',leaveData?.message?.0.leavecode);
    const leaveOptions = React.useMemo(() => {
        if (!leaveData?.message) return [];

        return Object.keys(leaveData.message)
            .filter(key => !isNaN(key))
            .map(key => {
                const item = leaveData.message[key];
                return {
                    label: item["leavetype "], // note: key has a space
                    value: item["leavecode"]
                };
            });
    }, [leaveData]);

    const [leaveSubmitData, setLeaveSubmitData] = React.useState('');
    console.log('leaveSubmitData:', leaveSubmitData);
    const route = useRoute();
    // const { DashUserId } = route.params || {};
    // console.log('DashUserId:', DashUserId);

    const [dashUserId, setDashUserId] = React.useState('');
    console.log('leavedashUserId:', dashUserId);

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

    const LeaveSubmitApi = async () => {
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        console.log('DeviceuniqueId:', DeviceuniqueId);

        const params = {
            username: dashUserId,
            shfttype: `${selectedLeave}`,
            leavetype: selectedLeaveType,
            leavestart: fromdate,
            leaveend: todate,
            leavediff: leaveSubmitData?.message?.toString(),
            reason: reason,
            address: leaveAddress,
            contactno: contactNumber,
            device_id: DeviceuniqueId
        };

        console.log("leave_Submit Params:", params);

        try {
            const response = await fetch(`${leave_Submit_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });

            // console.log('leave_Submit response:', response);

            const json = await response.json();
            console.log('leave_Submit json:', json);

            // return json;
            if (json && json.status.toString() === "1") {
                console.log("Success", json.errorDetails);
                Alert.alert(
                    "Success",
                    json.errorDetails,
                    [
                        {
                            text: "OK",
                            onPress: () => navigation.navigate('dashboard'),
                        },
                    ]
                );
            } else {
                console.log("leave_Submit Failed", json.errorDetails);
                Alert.alert("leave_Submit Failed", json.errorDetails);
            }
        } catch (error) {
            recordError(crashlytics, error);
            log(crashlytics, 'leave_Submit API failed to fetch data');
            console.log('leave_Submit Api Error:', error);
        }
    };
    const LeaveApi = async () => {
        console.log('Leavetypes_url:', Leavetypes_url);
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        console.log('leaveDeviceuniqueId::', DeviceuniqueId);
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
            // console.log('Leavetypes_url response:',response);
            const json = await response.json();
            console.log('json::', json);
            setLeaveData(json)
            return json;
        } catch (error) {
            console.log('Leavetypes_urlError:');
        }
    }
    const DaysCheckApi = async () => {
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
        console.log('leaveDeviceuniqueId::', DeviceuniqueId);
        try {
            const requestBody = {
                params: {
                    username: dashUserId,
                    leavetype: selectedLeaveType,
                    shifttype: selectedLeave,
                    leavestart: fromdate,
                    leaveend: todate,
                    device_id: DeviceuniqueId,
                },
            };
            console.log('requestBody:', requestBody);
            const response = await fetch(`${days_check_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });
            console.log('days_check_url response:', response);
            const json = await response.json();
            console.log('days_check_url json:', json);
            setLeaveSubmitData(json)
            return json;
        } catch (error) {
            console.log('DaysCheckApiError:', error);
        }
    }

    React.useEffect(() => {
        if (dashUserId) {
            LeaveApi();
            // DaysCheckApi();
        }
    }, [dashUserId]);
    const clearFormData = () => {
        setSelectedLeave(1);
        setFromDate(new Date());
        setToDate(new Date());
        setReason();
        setLeaveAddress();
        setContactNumber();
    };
    const app_version = DeviceInfo.getVersion();
    const RenderHeaderView = React.useMemo(() =>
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
                            navigation.dispatch(StackActions.replace('attendance'));
                        }
                    }}>
                        <IonArrow name="arrow-back-outline" size={22} color="#ffff" style={{ marginRight: 10 }} />

                    </TouchableOpacity>
                    <Text style={{ color: '#ffff', fontSize: 20 }}>Leave Appilication</Text>
                    <Text style={{ color: '#ffff', fontSize: 10, marginTop: 8 }}> {app_version}</Text>

                </View>
            }
            ScreenLeft={
                <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '30%' }}>
                    <Ionicon name="notifications-outline" size={22} color="#ffff" style={{ marginLeft: 10 }} />
                </View>
            }
        />
    )

    const [fromdate, setFromDate] = React.useState(new Date());
    // console.log('fromdate:', fromdate);

    const [todate, setToDate] = React.useState(new Date());
    // console.log('todate:', todate);

    const [openFrom, setOpenFrom] = React.useState(false);
    // console.log('openFrom',openFrom);

    const [openTo, setOpenTo] = React.useState(false);
    // console.log('openTo',openTo);

    const [leavedays, setLeavedays] = React.useState('');
    // console.log('leavedays:', leavedays);

    const [contactNumber, setContactNumber] = React.useState('');
    // console.log('contactNumber:', contactNumber);

    const [reason, setReason] = React.useState('');
    // console.log('reason:', reason);

    const [leaveAddress, setLeaveAddress] = React.useState('');
    // console.log('leaveAddress:', leaveAddress);
    const [selectedLeaveType, setSelectedLeaveType] = React.useState(null);
    console.log('selectedLeaveType:', selectedLeaveType);

    const [selectedLeave, setSelectedLeave] = React.useState(1);
    console.log('selectedLeave:', selectedLeave);

    const RenderBodyMainView = React.useMemo(() =>
        <ScrollView style={{}}>

            <View
                style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#fff',
                    borderRadius: 30,
                    borderColor: '#717278',
                    borderWidth: 1,
                    height: responsiveHeight(6),
                    width: responsiveWidth(85),
                    paddingHorizontal: 10,
                    marginVertical: 10,
                    justifyContent: 'space-around',
                    backgroundColor: '#4674ed'
                }}
            >
                {/* Full Day Option */}
                <TouchableOpacity
                    onPress={() => setSelectedLeave(1)}
                    style={{
                        padding: 10,
                        backgroundColor: selectedLeave === 1 ? '#fff' : 'transparent',
                        borderRadius: 20,
                        width: responsiveWidth(23),
                        alignItems: 'center'
                    }}
                >
                    <Text style={{ fontSize: 16, color: selectedLeave === 1 ? '#4674ed' : '#000' }}>
                        Full Day
                    </Text>
                </TouchableOpacity>

                {/* 1st Half Option */}
                <TouchableOpacity
                    onPress={() => setSelectedLeave(2)}
                    style={{
                        padding: 10,
                        backgroundColor: selectedLeave === 2 ? '#fff' : 'transparent',
                        borderRadius: 20,
                        width: responsiveWidth(25),
                        alignItems: 'center'
                    }}
                >
                    <Text style={{ fontSize: 16, color: selectedLeave === 2 ? '#4674ed' : '#000' }}>
                        1st Half
                    </Text>
                </TouchableOpacity>

                {/* 2nd Half Option */}
                <TouchableOpacity
                    onPress={() => setSelectedLeave(3)}
                    style={{
                        padding: 10,
                        backgroundColor: selectedLeave === 3 ? '#fff' : 'transparent',
                        borderRadius: 20,
                        width: responsiveWidth(25),
                        alignItems: 'center'
                    }}
                >
                    <Text style={{ fontSize: 16, color: selectedLeave === 3 ? '#4674ed' : '#000' }}>
                        2nd Half
                    </Text>
                </TouchableOpacity>
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Select leave type</Text>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>
                <Dropdown
                    style={{
                        height: responsiveHeight(6),
                        width: responsiveWidth(82),
                        paddingHorizontal: 10,
                    }}
                    data={leaveOptions}
                    labelField="label"
                    valueField="value"
                    placeholder="Select Leave Type"
                    value={selectedLeaveType}
                    onChange={item => setSelectedLeaveType(item.value)}
                />
                {/* <DatePicker/> */}
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>From Date</Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>
                <Text style={{ marginLeft: 10, fontSize: 16 }}>
                    {fromdate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={() => setOpenFrom(true)}>
                    <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                </TouchableOpacity>
                {leaveData?.message?.min_date && leaveData?.message?.max_date && (
                    <DatePicker
                        modal
                        open={openFrom}
                        date={fromdate}
                        mode="date"
                        locale="auto"
                        minimumDate={new Date(leaveData.message.min_date)}
                        maximumDate={new Date(leaveData.message.max_date)}
                        onConfirm={(selectedDate) => {
                            setOpenFrom(false);
                            setFromDate(selectedDate);
                        }}
                        onCancel={() => setOpenFrom(false)}
                    />
                )}
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>To Date</Text>
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>
                <Text style={{ marginLeft: 10, fontSize: 16 }}>
                    {todate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={() => setOpenTo(true)}>
                    <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                </TouchableOpacity>
                {leaveData?.message?.min_date && leaveData?.message?.max_date && (

                    <DatePicker
                        modal
                        open={openTo}
                        date={todate}
                        mode="date"
                        locale="auto"
                        minimumDate={new Date(leaveData.message.min_date)}
                        maximumDate={new Date(leaveData.message.max_date)}
                        onConfirm={(selectedDate) => {
                            setOpenTo(false);
                            setToDate(selectedDate);
                            DaysCheckApi();
                        }}
                        onCancel={() => setOpenTo(false)}
                    />)}
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Leave Days</Text>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>
                <TextInput
                    style={{ height: 50, color: 'black', flex: 1, fontSize: 17, }}
                    placeholder="No of Days "
                    keyboardType="numeric"
                    placeholderTextColor="#003f5c"
                    value={leaveSubmitData?.message?.toString() || ''}
                    editable={false} // Disable manual input
                />
                <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Reasons</Text>

            <View style={{
                flexDirection: 'row', justifyContent: 'space-between',
                // alignItems: 'center',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(12),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black', }}
                    placeholder="Reasons"
                    keyboardType="default"
                    placeholderTextColor="#717278"
                    value={reason}
                    onChangeText={(text) => setReason(text)}

                />
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Leave Address</Text>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: 50, color: 'black', flex: 1 }}
                    placeholder="Leave Address"
                    keyboardType="default"
                    placeholderTextColor="#717278"
                    value={leaveAddress}
                    onChangeText={setLeaveAddress}
                />
                <IconMap name="map-marker-alt" size={22} color="#4674ed" style={{ marginRight: 10, alignSelf: 'center' }} />
            </View>
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Mobile No</Text>

            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(6),
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: 50, color: 'black' }}
                    placeholder="Contract Number"
                    keyboardType="numeric"
                    placeholderTextColor="#717278"
                    value={contactNumber}
                    onChangeText={(text) => setContactNumber(text)}
                />

                <Ionmobile name="mobile-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />

            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'red',
                    borderRadius: 30,
                    borderColor: '#717278',
                    borderWidth: 1,
                    height: responsiveHeight(5),
                    width: responsiveWidth(35),
                    paddingHorizontal: 10,
                    marginVertical: 10, marginRight: 20
                }}>
                    <TouchableOpacity
                        onPress={LeaveSubmitApi}
                        style={{ padding: 10, }}>
                        <Text style={{ fontSize: 18, color: 'white', textAlign: 'center' }}>Submit</Text>
                    </TouchableOpacity>

                </View>
                <TouchableOpacity
                    onPress={clearFormData}  // Clear all form data
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: 'grey',
                        borderRadius: 10,
                        borderColor: '#717278',
                        borderWidth: 1,
                        height: responsiveHeight(5),
                        width: responsiveWidth(35),
                        paddingHorizontal: 10,
                        marginVertical: 10,
                    }}
                >
                    <Text style={{ fontSize: 18, color: '#fff' }}>Clear</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    )

    const RenderBodyView = React.useMemo(() => (
        <View
            style={{
                flex: 1,
                backgroundColor: '#fff',
                borderWidth: 1,
                alignItems: 'center',
                paddingHorizontal: 2,
                paddingVertical: 2,
                marginHorizontal: 2,
                marginVertical: 2,
                marginLeft: 10,
                marginTop: 10,
                borderRadius: 10,
                borderColor: 'grey',
                height: responsiveHeight(80),
                width: responsiveWidth(95),
            }}
        >
            {RenderBodyMainView}
        </View>
    ), [RenderBodyMainView]);


    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}

            MainBodyChild={RenderBodyView}
        //   MainBottomChild={RenderBottomView}
        />
    );
}

export default LeaveAppilication