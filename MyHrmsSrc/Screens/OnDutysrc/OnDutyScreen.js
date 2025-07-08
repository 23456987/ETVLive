import { View, Text, TouchableOpacity, TextInput, Button, ScrollView, Alert } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ionicon from 'react-native-vector-icons/Ionicons';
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
import DateTimePicker from '@react-native-community/datetimepicker';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User_onduty_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const OnDutyScreen = () => {
    const navigation = useNavigation();
    const crashlytics = getCrashlytics(getApp());

    const route = useRoute();
    const [dashUserId, setDashUserId] = React.useState('');
    // console.log('OnDutydashUserId:', dashUserId);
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
                    <Ionicon name="notifications-outline" size={22} color="#ffff" style={{ marginLeft: 20 }} />

                    {/* <TouchableOpacity onPress={() => { navigation.navigate('profile') }}>
                        <Icon name="user" size={20} color="#ffff" style={{ marginLeft: 20 }} />
                    </TouchableOpacity> */}
                </View>
            }
        />
    )
    const [selectedLeave, setSelectedLeave] = React.useState(1);
    // console.log('selectedLeave:', selectedLeave);
    const [fromdate, setFromDate] = React.useState(new Date());
    // console.log('fromdate:', fromdate);

    const [todate, setToDate] = React.useState(new Date());
    // console.log('todate:', todate);

    const [openFrom, setOpenFrom] = React.useState(false);
    // console.log('openFrom', openFrom);

    const [openTo, setOpenTo] = React.useState(false);
    // console.log('openTo',openTo);
    const [leavedays, setLeavedays] = React.useState('');
    // console.log('leavedays:', leavedays);
    const [purpose, setPurpose] = React.useState('');
    const [placeOnDuty, setPlaceOnDuty] = React.useState('');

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
        const DeviceuniqueId = await DeviceInfo.getUniqueId();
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
        console.log('onduty Params', params);
        log(crashlytics, `User_onduty api calling URL: ${User_onduty_url} with body: ${params}`);

        try {
            const response = await fetch(`${User_onduty_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });
            console.log('response:', response);

            console.log('Response Status:', response.status);

            const json = await response.json();
            console.log('onduty API Response:', json);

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
                console.log("On Duty Failed", json.errorDetails);
                Alert.alert("On Duty Failed", json.errorDetails);
            }
        } catch (error) {
            recordError(crashlytics, error);
            log(crashlytics, 'User_onduty API failed to fetch data');
            console.error('OnDutyApiSubmitapi error:', error);
            Alert.alert("Error", "An error occurred while submitting the data.");
            return null;
        }
    };
    const backAction = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.dispatch(
                StackActions.replace(
                    'dashboard'
                )
            );
        }
    };

    // const OnDutySubmitdata = async () => {
    //     console.log("DashUserId:", dashUserId);
    //     console.log("fromdate:", fromdate);
    //     console.log("todate:", todate);
    //     console.log("dutyFromTime:", formatDateTime(fromdate, dutyFromTime),);
    //     console.log("dutyToTime:", formatDateTime(todate, dutyToTime));
    //     console.log("leavedays:", leavedays);
    //     console.log('selectedLeave:', selectedLeave);
    //     console.log("hours:", hours);
    //     console.log("minutes:", minutes);
    //     console.log("location:", location?.address);
    //     console.log('placeOnDuty:', placeOnDuty);
    //     console.log('Purpose:', purpose);
    //     if (!dashUserId || !fromdate || !todate || !dutyFromTime || !dutyToTime || !leavedays || !selectedLeave || !location?.longitude || !location?.longitude  || !placeOnDuty || !purpose) {
    //         Alert.alert("Please fill all the required fields.");
    //         return;
    //     }
    //     try {
    //         const response = await OnDutyApiSubmitapi();
    //         console.log('OnDutyApiSubmitapiResponse:', response);
    //         if (response) {
    //             Alert.alert(
    //                 "Success",
    //                 "OnDuty data submitted successfully!",
    //                 [{ text: "OK", onPress: backAction }]
    //             );
    //         } else {
    //             Alert.alert("Failed to OnDuty data submit. Please try again.");
    //         }
    //     } catch (error) {
    //         console.error("On Duty error:", error);
    //         Alert.alert("An error occurred while On Duty.");
    //     }
    // };

    const [location, setLocation] = React.useState(null);

    React.useEffect(() => {
        getCurrentLocation()
            .then(coords => {
                // console.log("User Location: ", coords);
                setLocation(coords);
            })
            .catch(error => console.log("Error fetching location: ", error));
    }, []);

    const [dutyFromTime, setDutyFromTime] = React.useState(new Date());
    // console.log('dutyFromTime dutyFromTime:', dutyFromTime);
    const [dutyToTime, setDutyToTime] = React.useState(new Date());
    const [showDutyFrom, setShowDutyFrom] = React.useState(false);
    const [showDutyTo, setShowDutyTo] = React.useState(false);

    const DutyFromonChange = (event, selectedtime) => {
        if (selectedtime) {
            setDutyFromTime(selectedtime);
        }
        setShowDutyFrom(false);
    };

    const DutyToonChange = (event, selectedtime) => {
        if (selectedtime) {
            setDutyToTime(selectedtime);
        }
        setShowDutyTo(false);
    };

    const calculateDuration = () => {
        const diffMs = dutyToTime - dutyFromTime;
        const diffMinutes = Math.floor(diffMs / (1000 * 60));
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;
        // return `${hours}h ${minutes}m`;
        return { hours, minutes };
    };
    const formatDuration = (hours, minutes) => {
        const formattedHours = String(hours).padStart(2, '0');
        const formattedMinutes = String(minutes).padStart(2, '0');
        return `${formattedHours}:${formattedMinutes}`;
    };
    const { hours, minutes } = calculateDuration();
    const formattedHours = formatDuration(hours, minutes);


    const validateDuration = () => {
        const { hours, minutes } = calculateDuration();
        const totalMinutes = hours * 60 + minutes;

        console.log('Total Minutes:', totalMinutes);

        if (selectedLeave === 1 && totalMinutes < 270) {
            // Show confirmation alert
            Alert.alert(
                "Insufficient Time",
                "Full Day requires at least 4 hours and 30 minutes.",
                [
                    {
                        text: "Fill Details",
                        onPress: () => console.log("Filling details again"),
                        style: "cancel"
                    }
                ]
            );
        } else {
            Alert.alert("Success", "Duty submitted successfully.");
        }
    };
    const formatDateTime = (date, time) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');  // Add leading zero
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
                    <DatePicker
                        modal
                        open={openFrom}
                        date={fromdate}
                        mode="date"
                        locale="auto"
                        onConfirm={(selectedDate) => {
                            setOpenFrom(false);
                            setFromDate(selectedDate);
                            const days = calculateLeaveDays(selectedDate, todate);
                            setLeavedays(days.toString());
                        }}
                        onCancel={() => setOpenFrom(false)}
                    />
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
                    <DatePicker
                        modal
                        open={openTo}
                        date={todate}
                        mode="date"
                        locale="auto"
                        onConfirm={(selectedDate) => {
                            setOpenTo(false);
                            setToDate(selectedDate);
                            const days = calculateLeaveDays(fromdate, selectedDate);
                            setLeavedays(days.toString());
                        }}
                        onCancel={() => setOpenTo(false)}
                    />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginLeft: -10, }}>
                    <Text style={{ marginLeft: -50, fontSize: 16, fontWeight: 'bold' }}>Time From</Text>
                    <Text style={{ marginLeft: -40, fontSize: 16, fontWeight: 'bold' }}>Time To</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', }}>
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
                                {dutyFromTime.toLocaleTimeString()}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                        {showDutyFrom && (
                            <DateTimePicker
                                value={dutyFromTime}
                                mode="time"
                                display="default"
                                onChange={DutyFromonChange}
                            />
                        )}
                    </View>
                    {/* Duty To Picker */}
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
                                {dutyToTime.toLocaleTimeString()}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                        {showDutyTo && (
                            <DateTimePicker
                                value={dutyToTime}
                                mode="time"
                                display="default"
                                onChange={DutyToonChange}
                            />
                        )}
                    </View>
                </View>
                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Duty Days / Hrs</Text>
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
                        value={leavedays}
                        editable={false} // Disable manual input
                    />
                    <Text style={{ fontSize: 18, marginRight: 50, }}>
                        {`Hours:${hours}, Minutes:${minutes}`}
                    </Text>
                    <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                </View>
                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Place On Duty</Text>
                <View style={{
                    flexDirection: 'row',
                    // alignItems: 'center',
                    justifyContent: 'space-between',
                    backgroundColor: '#fff',
                    borderRadius: 30,
                    borderColor: '#717278',
                    borderWidth: 1,
                    height: responsiveHeight(12),
                    width: responsiveWidth(85),
                    paddingHorizontal: 10,
                    marginVertical: 10, marginTop: 10,
                }}>
                    {/* <Text style={{ fontSize: 16, width: responsiveWidth(75), marginTop: 15, textAlign: 'center' }}>{location?.address}</Text> */}
                    <TextInput
                        style={{ height: 50, color: 'black', fontSize: 17, }}
                        placeholder="Location Address"
                        keyboardType='default'
                        placeholderTextColor="#003f5c"
                        value={placeOnDuty}
                        onChangeText={(text) => setPlaceOnDuty(text)}
                    />
                    <IconMap name="map-marker-alt" size={22} color="#4674ed" style={{ marginRight: 20, marginVertical: 10, marginTop: 10, alignItems: 'center', }} />
                </View>
                <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold' }}>Purpose</Text>
                <View style={{
                    flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#fff', borderColor: '#717278', borderWidth: 1,
                    borderRadius: 30, width: responsiveWidth(85), height: responsiveHeight(12), paddingHorizontal: 10, marginVertical: 10,
                }}>
                    <TextInput
                        style={{ height: 50, color: 'black', fontSize: 17, }}
                        placeholder="Purpose"
                        keyboardType='default'
                        placeholderTextColor="#003f5c"
                        value={purpose}
                        onChangeText={(text) => setPurpose(text)}
                    />
                </View>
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

                            OnDutyApiSubmitapi(); // Only submit when duration is valid
                        }}
                        style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'red',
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
        </View>
    )

    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}

            MainBodyChild={RenderBodyView}
        //   MainBottomChild={RenderBottomView}
        />
    );
}

export default OnDutyScreen