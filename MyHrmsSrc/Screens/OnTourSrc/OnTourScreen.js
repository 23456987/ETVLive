import { View, Text, TouchableOpacity, TextInput, Alert, ScrollView } from 'react-native'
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
import DateTimePicker from '@react-native-community/datetimepicker';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usertourduty_url } from '../../NetWorkFile/ApiLink';
import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log, recordError } from '@react-native-firebase/crashlytics';

const OnTourScreen = () => {
    const navigation = useNavigation();
    const crashlytics = getCrashlytics(getApp());
    const app_version = DeviceInfo.getVersion();
    const RenderHeaderView = React.useMemo(() =>
        <MainHeaderComponent
            ScreenRight={
                <View collapsable={true}
                    style={{
                        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 2,
                        marginVertical: 2, paddingHorizontal: 2, paddingVertical: 2,
                    }}  >

                    <TouchableOpacity onPress={() => {
                        if (navigation.canGoBack()) {
                            navigation.goBack();
                        } else {
                            navigation.dispatch(StackActions.replace('attendence'));
                        }
                    }}>
                        <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                    <Text style={{ color: '#ffff', fontSize: 20 }}>On Tour</Text>
                    <Text style={{ color: '#ffff', fontSize: 10, marginTop: 8 }}> {app_version}</Text>
                </View>
            }
            ScreenLeft={
                <View collapsable={true} style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '40%' }}>
                    <Ionicon name="notifications-outline" size={25} color="#ffff" style={{ marginLeft: 20 }} />

                    {/* <TouchableOpacity onPress={() => { navigation.navigate('profile') }}>
                        <Icon name="user" size={20} color="#ffff" style={{ marginLeft: 20 }} />
                    </TouchableOpacity> */}
                </View>
            }
        />
    )
    const backAction = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.dispatch(StackActions.replace('attendence'));
        }
    };
    const [dashUserId, setDashUserId] = React.useState('');

    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            const DashUserId = userData?.data?.userid;
            setDashUserId(DashUserId);
        };
        getUserData();
    }, []);
    const OnTourSubmitApi = async () => {
        const DeviceuniqueId = await DeviceInfo.getUniqueId();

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
            Advance_money: advanceAmount,
            Inwords: amountInWords,
            device_id: DeviceuniqueId
        };
        log(crashlytics, `Usertourduty api calling URL: ${Usertourduty_url} with body: ${params}`);

        console.log("OnTourSubmit Params:", params);

        try {
            const response = await fetch(`${Usertourduty_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });

            // console.log('OnTour response:', response);

            const json = await response.json();
            console.log('OnTour json:', json);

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
                console.log("On Tour Failed", json.errorDetails);
                Alert.alert("On Tour Failed", json.errorDetails);
            }
        } catch (error) {
            recordError(crashlytics, error);
            log(crashlytics, 'Usertourduty API failed to fetch data');
            console.log('OnTourApiError:', error);
        }
    };

    const [instructedBy, setInstructedBy] = React.useState('');
    const [tourPlace, setTourPlace] = React.useState('');
    // const [tourfrom, setTourfrom] = React.useState('');
    // const [openFrom, setOpenFrom] = React.useState(false);
    const [fromdate, setFromDate] = React.useState(new Date());
    const [todate, setToDate] = React.useState(new Date());
    const [openFrom, setOpenFrom] = React.useState(false);
    const [openTo, setOpenTo] = React.useState(false);
    const [dutyFromTime, setDutyFromTime] = React.useState(new Date());
    // console.log('dutyFromTime dutyFromTime:', dutyFromTime);
    const [dutyToTime, setDutyToTime] = React.useState(new Date());
    const [showDutyFrom, setShowDutyFrom] = React.useState(false);
    const [showDutyTo, setShowDutyTo] = React.useState(false);
    const [leavedays, setLeavedays] = React.useState('');
    const [advanceAmount, setAdvanceAmount] = React.useState('');
    const [amountInWords, setAmountInWords] = React.useState('');
    const [purpose, setPurpose] = React.useState('');
    const [selectedLeave, setSelectedLeave] = React.useState(1);

    const formatDateTime = (date, time) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');  // Add leading zero
        const day = String(date.getDate()).padStart(2, '0');

        const hours = String(time.getHours()).padStart(2, '0');
        const minutes = String(time.getMinutes()).padStart(2, '0');
        const seconds = String(time.getSeconds()).padStart(2, '0');

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    };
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
            Alert.alert("Success", "OnTour submitted successfully.");
        }
    };

    const clearFormData = () => {
        setInstructedBy('')
        setTourPlace('')
        setFromDate(new Date());
        setToDate(new Date());
        setDutyFromTime(new Date());
        setDutyToTime(new Date());
        setSelectedLeave(1);
        setLeavedays('');
        setPurpose('');
        setAmountInWords('')
        setAdvanceAmount('')
    };
    const RenderBodyView = React.useMemo(() =>
        <View style={{
            flex: 1, borderWidth: 1, alignItems: 'center', paddingHorizontal: 2,
            paddingVertical: 2, marginHorizontal: 2, marginVertical: 2, marginLeft: 10, marginTop: 10, borderRadius: 10,
            borderColor: 'grey', height: responsiveHeight(80), width: responsiveWidth(95),
        }}>

            <ScrollView>
                <View style={{
                    flexDirection: 'row',
                    alignItems: 'center', backgroundColor: '#fff', borderRadius: 30, borderColor: '#717278',
                    borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(85), paddingHorizontal: 10, marginVertical: 10,
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black', }}
                        placeholder="Instructed By"
                        keyboardType="default"
                        placeholderTextColor="#003f5c"
                        value={instructedBy}
                        onChangeText={(text) => setInstructedBy(text)}

                    />
                </View>
                <View style={{
                    flexDirection: 'row',

                    alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 30,
                    borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(85), paddingHorizontal: 10, marginVertical: 10,
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black', }}
                        placeholder="Tour Place"
                        keyboardType="default"
                        placeholderTextColor="#003f5c"
                        value={tourPlace}
                        onChangeText={(text) => setTourPlace(text)}

                    />
                    {/* <Icons name="calendar-alt" size={25} color="#4674ed" style={{ marginRight: 15, }} /> */}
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
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 30,
                    borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(85), paddingHorizontal: 10, marginVertical: 10,
                }}>

                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black', }}
                        placeholder="Advance Amount"
                        keyboardType="numeric"
                        placeholderTextColor="#003f5c"
                        value={advanceAmount}
                        onChangeText={(text) => setAdvanceAmount(text)}

                    />
                </View>
                <View style={{
                    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#fff', borderRadius: 30,
                    borderColor: '#717278', borderWidth: 1, height: responsiveHeight(6), width: responsiveWidth(85), paddingHorizontal: 10, marginVertical: 10,
                }}>
                    <TextInput
                        style={{ height: responsiveHeight(10), width: responsiveWidth(75), color: 'black', }}
                        placeholder="Amount in Words"
                        keyboardType='default'
                        placeholderTextColor="#003f5c"
                        value={amountInWords}
                        onChangeText={(text) => setAmountInWords(text)}

                    />
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity onPress={() => {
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

                        OnTourSubmitApi();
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
                            marginVertical: 10, marginRight: 20
                        }}>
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
        />
    );
}

export default OnTourScreen