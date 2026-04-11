import { View, Text, TouchableOpacity, TextInput, Alert, ScrollView, Platform } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import { useNavigation, StackActions } from '@react-navigation/native';
import {
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import Icontime from 'react-native-vector-icons/Ionicons';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';
import DatePicker from 'react-native-date-picker'; // Use this instead of datetimepicker
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usertourduty_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';
import { getDeviceId } from '../../utils/deviceId';

const OnTourScreen = () => {
    const navigation = useNavigation();
    const crashlytics = getCrashlytics(getApp());
    const app_version = DeviceInfo.getVersion();
    
    // State declarations
    const [dashUserId, setDashUserId] = React.useState('');
    const [instructedBy, setInstructedBy] = React.useState('');
    const [tourPlace, setTourPlace] = React.useState('');
    const [fromdate, setFromDate] = React.useState(new Date());
    const [todate, setToDate] = React.useState(new Date());
    const [openFrom, setOpenFrom] = React.useState(false);
    const [openTo, setOpenTo] = React.useState(false);
    const [dutyFromTime, setDutyFromTime] = React.useState(new Date());
    const [dutyToTime, setDutyToTime] = React.useState(new Date());
    const [showDutyFrom, setShowDutyFrom] = React.useState(false);
    const [showDutyTo, setShowDutyTo] = React.useState(false);
    const [leavedays, setLeavedays] = React.useState('');
    const [advanceAmount, setAdvanceAmount] = React.useState('');
    const [amountInWords, setAmountInWords] = React.useState('');
    const [purpose, setPurpose] = React.useState('');
    const [selectedLeave] = React.useState(1);

    // Get user data
    React.useEffect(() => {
        const getUserData = async () => {
            try {
                const userDataString = await AsyncStorage.getItem('@userData');
                const userData = userDataString ? JSON.parse(userDataString) : null;
                const DashUserId = userData?.data?.userid;
                setDashUserId(DashUserId);
            } catch (error) {
                console.error('Error getting user data:', error);
                recordError(crashlytics, error);
            }
        };
        getUserData();
    }, [crashlytics]);

    // Helper functions
    const formatDateTime = (date, time) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(time.getHours()).padStart(2, '0');
        const minutes = String(time.getMinutes()).padStart(2, '0');
        const seconds = String(time.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };

    const calculateLeaveDays = (start, end) => {
        let count = 0;
        let currentDate = new Date(start);
        const endDate = new Date(end);
        
        while (currentDate <= endDate) {
            const day = currentDate.getDay();
            if (day !== 0) {
                count++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return count;
    };

    const calculateDuration = () => {
        const diffMs = dutyToTime - dutyFromTime;
        if (diffMs < 0) {
            return { hours: 0, minutes: 0 };
        }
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

    // API submission
    const OnTourSubmitApi = async () => {
        if (!dashUserId) {
            Alert.alert("Error", "User not found. Please login again.");
            return;
        }
        
        if (!instructedBy || !tourPlace || !purpose) {
            Alert.alert("Error", "Please fill all required fields.");
            return;
        }

        try {
            const DeviceuniqueId = await getDeviceId();
            
            const params = {
                username: dashUserId,
                instructedby: instructedBy,
                tourplace: tourPlace,
                tourstartdate: formatDateTime(fromdate, dutyFromTime),
                tourenddate: formatDateTime(todate, dutyToTime),
                tourstarttimehrs: formatDateTime(fromdate, dutyFromTime),
                tourendtimehrs: formatDateTime(todate, dutyToTime),
                tourdiffhrs: formattedHours,
                purpose: purpose,
                Advance_money: advanceAmount || "0",
                Inwords: amountInWords || "",
                device_id: DeviceuniqueId
            };
            
            log(crashlytics, `Usertourduty api calling URL: ${Usertourduty_url} with body: ${JSON.stringify(params)}`);

            const response = await fetch(`${Usertourduty_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(params),
            });

            const json = await response.json();

            if (json && json.status?.toString() === "1") {
                Alert.alert(
                    "Success",
                    json.errorDetails || "Tour duty submitted successfully",
                    [
                        {
                            text: "OK",
                            onPress: () => navigation.navigate('dashboard'),
                        },
                    ]
                );
            } else {
                Alert.alert("On Tour Failed", json.errorDetails || "Something went wrong");
            }
        } catch (error) {
            recordError(crashlytics, error);
            log(crashlytics, 'Usertourduty API failed to fetch data');
            Alert.alert("Error", "Failed to submit. Please check your network connection.");
        }
    };

    const clearFormData = () => {
        setInstructedBy('');
        setTourPlace('');
        setFromDate(new Date());
        setToDate(new Date());
        setDutyFromTime(new Date());
        setDutyToTime(new Date());
        setLeavedays('');
        setPurpose('');
        setAmountInWords('');
        setAdvanceAmount('');
    };

    const handleSubmit = () => {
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
                [{ text: "OK", style: "cancel" }]
            );
            return;
        }

        OnTourSubmitApi();
    };

    const backAction = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.dispatch(StackActions.replace('attendence'));
        }
    };

    // Header Component
    const RenderHeaderView = React.useMemo(() => (
        <MainHeaderComponent
            ScreenRight={
                <View style={{
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    marginHorizontal: 2,
                    marginVertical: 2, 
                    paddingHorizontal: 2, 
                    paddingVertical: 2,
                }}>
                    <TouchableOpacity onPress={backAction}>
                        <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                    <Text style={{ color: '#ffff', fontSize: 20 }}>On Tour</Text>
                    <Text style={{ color: '#ffff', fontSize: 10, marginTop: 8 }}> {app_version}</Text>
                </View>
            }
            ScreenLeft={<View />}
        />
    ), [backAction, app_version]);

    // Body Component
    const RenderBodyView = React.useMemo(() => (
        <View style={{
            flex: 1, 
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
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Instructed By */}
                <View style={{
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
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black' }}
                        placeholder="Instructed By *"
                        placeholderTextColor="#003f5c"
                        value={instructedBy}
                        onChangeText={setInstructedBy}
                    />
                </View>

                {/* Tour Place */}
                <View style={{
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
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black' }}
                        placeholder="Tour Place *"
                        placeholderTextColor="#003f5c"
                        value={tourPlace}
                        onChangeText={setTourPlace}
                    />
                </View>

                {/* From Date */}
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
                        onConfirm={(selectedDate) => {
                            setOpenFrom(false);
                            setFromDate(selectedDate);
                            const days = calculateLeaveDays(selectedDate, todate);
                            setLeavedays(days.toString());
                        }}
                        onCancel={() => setOpenFrom(false)}
                    />
                </View>

                {/* To Date */}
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
                        onConfirm={(selectedDate) => {
                            setOpenTo(false);
                            setToDate(selectedDate);
                            const days = calculateLeaveDays(fromdate, selectedDate);
                            setLeavedays(days.toString());
                        }}
                        onCancel={() => setOpenTo(false)}
                    />
                </View>

                {/* Time Pickers - Using react-native-date-picker */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    {/* From Time */}
                    <View style={{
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
                        <TouchableOpacity 
                            onPress={() => setShowDutyFrom(true)} 
                            style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: '#003f5c', fontSize: 16, marginRight: 25 }}>
                                {dutyFromTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                        
                        <DatePicker
                            modal
                            open={showDutyFrom}
                            date={dutyFromTime}
                            mode="time"
                            onConfirm={(selectedDate) => {
                                setShowDutyFrom(false);
                                setDutyFromTime(selectedDate);
                            }}
                            onCancel={() => setShowDutyFrom(false)}
                        />
                    </View>

                    {/* To Time */}
                    <View style={{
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
                        <TouchableOpacity 
                            onPress={() => setShowDutyTo(true)} 
                            style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ color: '#003f5c', fontSize: 16, marginRight: 25 }}>
                                {dutyToTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </Text>
                            <Icontime name="time-outline" size={30} color="#4674ed" />
                        </TouchableOpacity>
                        
                        <DatePicker
                            modal
                            open={showDutyTo}
                            date={dutyToTime}
                            mode="time"
                            onConfirm={(selectedDate) => {
                                setShowDutyTo(false);
                                setDutyToTime(selectedDate);
                            }}
                            onCancel={() => setShowDutyTo(false)}
                        />
                    </View>
                </View>

                {/* Days and Hours */}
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
                        style={{ height: 50, color: 'black', flex: 1, fontSize: 17 }}
                        placeholder="No of Days"
                        placeholderTextColor="#003f5c"
                        value={leavedays}
                        editable={false}
                    />
                    <Text style={{ fontSize: 18, marginRight: 50 }}>
                        {`Hours: ${hours}, Minutes: ${minutes}`}
                    </Text>
                    <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />
                </View>

                {/* Purpose */}
                <View style={{
                    backgroundColor: '#fff', 
                    borderColor: '#717278', 
                    borderWidth: 1,
                    borderRadius: 30, 
                    width: responsiveWidth(85), 
                    minHeight: responsiveHeight(12), 
                    paddingHorizontal: 10, 
                    marginVertical: 10,
                    justifyContent: 'center'
                }}>
                    <TextInput
                        style={{ color: 'black', fontSize: 17, textAlignVertical: 'top', paddingVertical: 10 }}
                        placeholder="Purpose *"
                        placeholderTextColor="#003f5c"
                        value={purpose}
                        onChangeText={setPurpose}
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Advance Amount */}
                <View style={{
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
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black' }}
                        placeholder="Advance Amount"
                        keyboardType="numeric"
                        placeholderTextColor="#003f5c"
                        value={advanceAmount}
                        onChangeText={setAdvanceAmount}
                    />
                </View>

                {/* Amount in Words */}
                <View style={{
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
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black' }}
                        placeholder="Amount in Words"
                        placeholderTextColor="#003f5c"
                        value={amountInWords}
                        onChangeText={setAmountInWords}
                    />
                </View>

                {/* Buttons */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                    <TouchableOpacity 
                        onPress={handleSubmit}
                        style={{
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'red',
                            borderRadius: 10,
                            height: responsiveHeight(5),
                            width: responsiveWidth(35),
                            marginVertical: 10, 
                            marginRight: 20
                        }}>
                        <Text style={{ fontSize: 18, color: '#fff' }}>Submit</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity
                        onPress={clearFormData}
                        style={{
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'grey',
                            borderRadius: 10,
                            height: responsiveHeight(5),
                            width: responsiveWidth(35),
                            marginVertical: 10,
                        }}>
                        <Text style={{ fontSize: 18, color: '#fff' }}>Clear</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    ), [instructedBy, tourPlace, fromdate, todate, dutyFromTime, dutyToTime, leavedays, hours, minutes, purpose, advanceAmount, amountInWords, openFrom, openTo, showDutyFrom, showDutyTo]);

    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}
            MainBodyChild={RenderBodyView}
        />
    );
}

export default OnTourScreen