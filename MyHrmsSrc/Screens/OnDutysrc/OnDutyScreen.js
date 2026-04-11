import { View, Text, TouchableOpacity, TextInput, ScrollView, Alert } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import { getDeviceId } from '../../utils/deviceId';
import { useNavigation, useRoute, StackActions } from '@react-navigation/native';
import {
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import Icontime from 'react-native-vector-icons/Ionicons';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';
import IconMap from 'react-native-vector-icons/FontAwesome5';
import DatePicker from 'react-native-date-picker';
import getCurrentLocation from '../AttendanceSrc/GetCurrentLocation';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User_onduty_url } from '../../NetWorkFile/ApiLink';
// import { getApp } from '@react-native-firebase/app';
// import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const OnDutyScreen = () => {
    const navigation = useNavigation();
    // const crashlytics = getCrashlytics(getApp());
    const purposeRef = React.useRef(null);
    const placeRef = React.useRef(null);

    const [dashUserId, setDashUserId] = React.useState('');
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
                    <Text style={{ color: '#ffff', fontSize: 20 }}>On Duty</Text>
                    <Text style={{ color: '#ffff', fontSize: 10, marginTop: 8 }}> {app_version}</Text>
                </View>
            }
            ScreenLeft={
                <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '40%' }}>
                </View>
            }
        />
    )
    
    const [selectedLeave, setSelectedLeave] = React.useState(1);
    const [fromdate, setFromDate] = React.useState(new Date());
    const [todate, setToDate] = React.useState(new Date());
    const [openFrom, setOpenFrom] = React.useState(false);
    const [openTo, setOpenTo] = React.useState(false);
    const [leavedays, setLeavedays] = React.useState('');
    const [purpose, setPurpose] = React.useState('');
    const [placeOnDuty, setPlaceOnDuty] = React.useState('');

    const calculateLeaveDays = (start, end) => {
        let count = 0;
        let currentDate = new Date(start);

        while (currentDate <= end) {
            const day = currentDate.getDay();
            const formattedDate = currentDate.toISOString().split('T')[0];

            if (day !== 0 && (formattedDate)) {
                count++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return count;
    };
    
    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            setDashUserId(DashUserId);
        };
        getUserData();
    }, []);

    const OnDutyApiSubmitapi = async () => {
        const DeviceuniqueId = await getDeviceId();
        const params = {
            username: dashUserId,
            shifttype: `${selectedLeave}`,
            dutystartdate: formatDateTime(fromdate, dutyFromTime),
            dutyenddate: formatDateTime(todate, dutyToTime),
            dutystarttime: formatDateTime(fromdate, dutyFromTime),
            dutyendtime: formatDateTime(todate, dutyToTime),
            no_of_days: leavedays,
            no_of_hrs: formattedHours,
            place: placeOnDuty,
            purpose: purpose,
            geoloc: location?.address?.address,
            longitude: location?.longitude,
            latitude: location?.latitude,
            device_id: DeviceuniqueId,
        }
        // log(crashlytics, `User_onduty api calling URL: ${User_onduty_url} with body: ${params}`);

        try {
            const response = await fetch(`${User_onduty_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });
          
            const json = await response.json();

            if (json && json.status.toString() === "1") {
                console.warn("Success", json.errorDetails);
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
                Alert.alert("On Duty Failed", json.errorDetails);
            }
        } catch (error) {
            //recordError(crashlytics, error);
            //log(crashlytics, 'User_onduty API failed to fetch data');
            Alert.alert("Error", "An error occurred while submitting the data.");
            return null;
        }
    };

    const [location, setLocation] = React.useState(null);

    React.useEffect(() => {
        getCurrentLocation()
            .then(coords => {
                setLocation(coords);
            })
            .catch(error => console.warn("Error fetching location: ", error));
    }, []);

    const [dutyFromTime, setDutyFromTime] = React.useState(new Date());
    const [dutyToTime, setDutyToTime] = React.useState(new Date());
    const [showDutyFrom, setShowDutyFrom] = React.useState(false);
    const [showDutyTo, setShowDutyTo] = React.useState(false);

    const calculateDuration = () => {
        const diffMs = dutyToTime - dutyFromTime;
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;
        return { hours, minutes };
    };
    
    const formatDuration = (hours, minutes) => {
        const formattedHours = String(hours).padStart(2, '0');
        const formattedMinutes = String(minutes).padStart(2, '0');
        return `${formattedHours}:${formattedMinutes}`;
    };
    
    const { hours, minutes } = calculateDuration();
    const formattedHours = formatDuration(hours, minutes);

    const formatDateTime = (date, time) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(time.getHours()).padStart(2, '0');
        const minutes = String(time.getMinutes()).padStart(2, '0');
        const seconds = String(time.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    const clearFormData = () => {
        setSelectedLeave(1);
        setFromDate(new Date());
        setToDate(new Date());
        setDutyFromTime(new Date());
        setDutyToTime(new Date());
        setLeavedays('');
        setPlaceOnDuty('');
        setPurpose('');
    };

    const RenderBodyView = React.useMemo(() =>
        <View style={{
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
        }}>
            <ScrollView
                showsVerticalScrollIndicator={true}
                contentContainerStyle={{ paddingBottom: 20 }}
            >
                <View
                    style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#4674ed',
                        borderRadius: 30,
                        height: responsiveHeight(6),
                        width: responsiveWidth(85),
                        paddingHorizontal: 10,
                        marginVertical: 10,
                        justifyContent: 'space-around',
                    }}
                >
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
                        <Text style={{ fontSize: 16, color: selectedLeave === 1 ? '#4674ed' : '#fff' }}>
                            Full Day
                        </Text>
                    </TouchableOpacity>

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
                        <Text style={{ fontSize: 16, color: selectedLeave === 2 ? '#4674ed' : '#fff' }}>
                            1st Half
                        </Text>
                    </TouchableOpacity>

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
                        <Text style={{ fontSize: 16, color: selectedLeave === 3 ? '#4674ed' : '#fff' }}>
                            2nd Half
                        </Text>
                    </TouchableOpacity>
                </View>
                
                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>From Date</Text>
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
                    <Text style={{ marginLeft: 10, fontSize: 16, color: '#000' }}>
                        {fromdate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </Text>
                    <TouchableOpacity onPress={() => setOpenFrom(true)}>
                        <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                </View>
                
                {/* From Date Picker */}
                <DatePicker
                    modal
                    open={openFrom}
                    date={fromdate}
                    mode="date"
                    onConfirm={(selectedDate) => {
                        setOpenFrom(false);
                        setFromDate(selectedDate);
                        const days = calculateLeaveDays(selectedDate, todate);
                        setLeavedays(days.toString());
                    }}
                    onCancel={() => setOpenFrom(false)}
                />
                
                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>To Date</Text>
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
                    <Text style={{ marginLeft: 10, fontSize: 16, color: '#000' }}>
                        {todate.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                    </Text>
                    <TouchableOpacity onPress={() => setOpenTo(true)}>
                        <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                </View>
                
                {/* To Date Picker */}
                <DatePicker
                    modal
                    open={openTo}
                    date={todate}
                    mode="date"
                    onConfirm={(selectedDate) => {
                        setOpenTo(false);
                        setToDate(selectedDate);
                        const days = calculateLeaveDays(fromdate, selectedDate);
                        setLeavedays(days.toString());
                    }}
                    onCancel={() => setOpenTo(false)}
                />
                
                <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginLeft: -10 }}>
                    <Text style={{ marginLeft: -50, fontSize: 16, fontWeight: 'bold', color: '#000' }}>Time From</Text>
                    <Text style={{ marginLeft: -40, fontSize: 16, fontWeight: 'bold', color: '#000' }}>Time To</Text>
                </View>
                
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: '#fff',
                            borderRadius: 30,
                            borderColor: '#717278',
                            borderWidth: 1,
                            height: responsiveHeight(6),
                            width: responsiveWidth(40),
                            paddingHorizontal: 10,
                            marginVertical: 10,
                        }}>
                        <TouchableOpacity onPress={() => setShowDutyFrom(true)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: '#003f5c', fontSize: 16, marginRight: 25 }}>
                                {dutyFromTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                    </View>
                    
                    <View
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: '#fff',
                            borderRadius: 30,
                            borderColor: '#717278',
                            borderWidth: 1,
                            height: responsiveHeight(6),
                            width: responsiveWidth(40),
                            paddingHorizontal: 10,
                            marginVertical: 10,
                        }}>
                        <TouchableOpacity onPress={() => setShowDutyTo(true)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: '#003f5c', fontSize: 16, marginRight: 25 }}>
                                {dutyToTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* From Time Picker */}
                <DatePicker
                    modal
                    open={showDutyFrom}
                    date={dutyFromTime}
                    mode="time"
                    onConfirm={(selectedTime) => {
                        setShowDutyFrom(false);
                        setDutyFromTime(selectedTime);
                    }}
                    onCancel={() => setShowDutyFrom(false)}
                />

                {/* To Time Picker */}
                <DatePicker
                    modal
                    open={showDutyTo}
                    date={dutyToTime}
                    mode="time"
                    onConfirm={(selectedTime) => {
                        setShowDutyTo(false);
                        setDutyToTime(selectedTime);
                    }}
                    onCancel={() => setShowDutyTo(false)}
                />

                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>Duty Days / Hrs</Text>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderRadius: 30,
                    borderColor: '#717278',
                    borderWidth: 1,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    marginVertical: 10,
                    width: '100%',
                    minHeight: responsiveHeight(6),
                    backgroundColor: '#fff',
                }}>
                    <TextInput
                        style={{ color: '#000', flex: 1, fontSize: 16 }}
                        placeholder="No of Days "
                        keyboardType="numeric"
                        placeholderTextColor="#003f5c"
                        value={leavedays}
                        editable={false}
                    />
                    
                    <Text style={{
                        fontSize: 15,
                        color: '#003f5c',
                        marginHorizontal: 8,
                        textAlign: 'right',
                        flexShrink: 1,
                    }}>
                        {`${hours}h ${minutes}m`}
                    </Text>

                    <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                </View>

                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>
                    Place On Duty
                </Text>
                <View
                    onStartShouldSetResponder={() => true}
                    onResponderGrant={() => placeRef.current?.focus()}
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        backgroundColor: '#fff',
                        borderRadius: 30,
                        borderColor: '#717278',
                        borderWidth: 1,
                        height: responsiveHeight(12),
                        width: responsiveWidth(85),
                        paddingHorizontal: 10,
                        marginVertical: 10,
                        marginTop: 10,
                    }}
                >
                    <TextInput
                        ref={placeRef}
                        style={{
                            height: 50,
                            color: '#000',
                            fontSize: 17,
                            flex: 1,
                        }}
                        placeholder="Location Address"
                        keyboardType="default"
                        placeholderTextColor="#003f5c"
                        value={placeOnDuty}
                        onChangeText={setPlaceOnDuty}
                    />
                    <IconMap
                        name="map-marker-alt"
                        size={22}
                        color="#4674ed"
                        style={{ marginRight: 20, marginVertical: 10, marginTop: 10 }}
                    />
                </View>

                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>
                    Purpose
                </Text>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => purposeRef.current?.focus()}
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        backgroundColor: '#fff',
                        borderColor: '#717278',
                        borderWidth: 1,
                        borderRadius: 30,
                        width: '100%',
                        minHeight: responsiveHeight(12),
                        paddingHorizontal: 10,
                        marginVertical: 10,
                    }}
                >
                    <TextInput
                        ref={purposeRef}
                        style={{
                            flex: 1,
                            color: '#000',
                            fontSize: 17,
                            paddingTop: 10,
                        }}
                        placeholder="Purpose"
                        keyboardType="default"
                        placeholderTextColor="#003f5c"
                        value={purpose}
                        onChangeText={setPurpose}
                        multiline
                        textAlignVertical="top"
                    />
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity
                        onPress={() => {
                            const { hours, minutes } = calculateDuration();
                            const totalMinutes = hours * 60 + minutes;

                            if (totalMinutes === 0) {
                                Alert.alert("Invalid Time", "Please select a valid From and To time.");
                                return;
                            }

                            if (selectedLeave === 1 && totalMinutes < 270) {
                                Alert.alert(
                                    "Insufficient Time",
                                    "Full Day requires at least 4 hours and 30 minutes.",
                                    [
                                        {
                                            text: "Fill Details",
                                            style: "cancel",
                                        },
                                    ]
                                );
                                return;
                            }

                            OnDutyApiSubmitapi();
                        }}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#4674ed',
                            borderRadius: 10,
                            borderColor: '#717278',
                            borderWidth: 1,
                            height: responsiveHeight(5),
                            width: responsiveWidth(35),
                            paddingHorizontal: 10,
                            marginVertical: 10,
                            marginRight: 20,
                        }}
                    >
                        <Text style={{ fontSize: 18, color: '#fff' }}>Submit</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={clearFormData}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: '#717278',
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
        </View>
    , [selectedLeave, fromdate, todate, leavedays, placeOnDuty, purpose, dutyFromTime, dutyToTime, hours, minutes, openFrom, openTo, showDutyFrom, showDutyTo]);

    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}
            MainBodyChild={RenderBodyView}
        />
    );
}

export default OnDutyScreen;