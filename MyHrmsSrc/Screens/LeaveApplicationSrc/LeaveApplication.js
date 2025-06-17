import { View, Text, TouchableOpacity, TextInput, FlatList } from 'react-native'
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
import { days_check_url, Leavetypes_url } from '../../NetWorkFile/ApiLink';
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
    // console.log('leaveSubmitData:', leaveSubmitData);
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
            // console.log('response:',response);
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
                    leavetype: selectedLeave,
                    shifttype: selectedLeave,
                    leavestart: dashUserId,
                    leaveend: dashUserId,
                    device_id: DeviceuniqueId,
                },
            };
            const response = await fetch(`${days_check_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });
            console.log('response:', response);
            const json = await response.json();
            // console.log('json:', json);
            // setLeaveSubmitData(json)
            return json;
        } catch (error) {
            console.log('DaysCheckApiError:');
        }
    }

    React.useEffect(() => {
        if (dashUserId) {
            LeaveApi();
            DaysCheckApi();
        }
    }, [dashUserId]);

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
    // console.log('selectedLeaveType:', selectedLeaveType);

    const [selectedLeave, setSelectedLeave] = React.useState(1);
    console.log('selectedLeave:', selectedLeave);


    const handleSubmit = () => {
        console.log('selectedLeave:', selectedLeave, 'selectedLeaveType:', selectedLeaveType, 'fromdate:', fromdate, 'todate:', todate, 'leavedays:', leavedays, 'reason:', reason, 'leaveAddress:', leaveAddress, 'contactNumber:', contactNumber);

        if (!selectedLeave || !selectedLeaveType || !fromdate || !todate || !leavedays || !reason || !leaveAddress || !contactNumber) {
            alert("Please fill all the required fields.");
            return;
        }
        // LeaveSubmitApi();
    };

    const calculateLeaveDays = (start, end) => {
        let count = 0;
        let currentDate = new Date(start);

        while (currentDate <= end) {
            const day = currentDate.getDay(); // 0 = Sunday
            const formattedDate = currentDate.toISOString().split('T')[0]; // Convert to YYYY-MM-DD format

            if (day !== 0 && (formattedDate)) {
                count++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return count;
    };
    const RenderBodyMainView = React.useMemo(() =>
        <View style={{}}>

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
                    value={selectedLeave}
                    onChange={item => setSelectedLeave(item.value)}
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
                    }}
                    onCancel={() => setOpenTo(false)}
                />)}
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
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: 50, color: 'black', flex: 1 }}
                    placeholder="Leave days"
                    keyboardType="numeric"
                    placeholderTextColor="#003f5c"
                    value={leavedays}
                    editable={false} // Disable manual input
                />
                <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />

            </View>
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
                    // placeholderTextColor="#003f5c"
                    value={reason}
                    onChangeText={(text) => setReason(text)}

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
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: 50, color: 'black', flex: 1 }}
                    placeholder="Leave Address"
                    keyboardType="default"
                    placeholderTextColor="#003f5c"
                    value={leaveAddress}
                    onChangeText={setLeaveAddress}
                />
                <IconMap name="map-marker-alt" size={22} color="#4674ed" style={{ marginRight: 10, alignSelf: 'center' }} />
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
                width: responsiveWidth(85),
                paddingHorizontal: 10,
                marginVertical: 10,
            }}>

                <TextInput
                    style={{ height: 50, color: 'black' }}
                    placeholder="Contract Number"
                    keyboardType="numeric"
                    placeholderTextColor="#003f5c"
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
                        // onPress={handleSubmit}
                        style={{ padding: 10, }}>
                        <Text style={{ fontSize: 18, color: 'white', textAlign: 'center' }}>Submit</Text>
                    </TouchableOpacity>

                </View>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: 'grey',
                    borderRadius: 30,
                    borderColor: '#717278',
                    borderWidth: 1,
                    height: responsiveHeight(5),
                    width: responsiveWidth(35),
                    paddingHorizontal: 10,
                    marginVertical: 10,
                }}>

                    <Text style={{ fontSize: 18, color: '#fff' }}>Clear</Text>

                </View>
            </View>
        </View>
    )

    const RenderLeaveData = React.useCallback(({ item }) => {
        return (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 5 }}>
                <Text style={{ fontSize: 16, color: '#4674ed' }}>
                    {item.name} - {item.code}
                </Text>
            </View>
        );
    }, []);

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
            {/* <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        height: responsiveHeight(6),
        width: responsiveWidth(85),
      }}
    >
      <Text style={{ fontSize: 18 }}>Leaves as on date:</Text>
      <FlatList
        data={combinedLeaveData}
        keyExtractor={(item, index) => index.toString()}
        renderItem={RenderLeaveData}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
      />
    </View> */}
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