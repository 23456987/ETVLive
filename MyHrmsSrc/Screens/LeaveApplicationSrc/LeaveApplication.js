import { View, Text, TouchableOpacity, TextInput, FlatList, ScrollView, Alert, StackActions, Platform } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import Ionbriefcase from 'react-native-vector-icons/Ionicons';
import Ionmobile from 'react-native-vector-icons/FontAwesome5'
import IconMap from 'react-native-vector-icons/FontAwesome5';
import DatePicker from 'react-native-date-picker';
import { Dropdown } from 'react-native-element-dropdown';
import { days_check_url, Leavetypes_url, leave_Submit_url } from '../../NetWorkFile/ApiLink';
import DeviceInfo from 'react-native-device-info';
import { getDeviceId } from '../../utils/deviceId';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import crashlytics from '@react-native-firebase/crashlytics';

const LeaveAppilication = () => {
    const navigation = useNavigation();
    const [leaveData, setLeaveData] = React.useState(null);
    
    const leaveOptions = React.useMemo(() => {
        if (!leaveData?.message) return [];
        
        // Handle both array and object responses
        if (Array.isArray(leaveData.message)) {
            return leaveData.message.map(item => ({
                label: item["leavetype "] || item.leavetype,
                value: item["leavecode"] || item.leavecode
            }));
        }
        
        return Object.keys(leaveData.message)
            .filter(key => !isNaN(key))
            .map(key => {
                const item = leaveData.message[key];
                return {
                    label: item["leavetype "] || item.leavetype,
                    value: item["leavecode"] || item.leavecode
                };
            });
    }, [leaveData]);

    const [leaveSubmitData, setLeaveSubmitData] = React.useState('');
    const route = useRoute();
    const [dashUserId, setDashUserId] = React.useState('');

    React.useEffect(() => {
        const getUserData = async () => {
            try {
                const userDataString = await AsyncStorage.getItem('@userData');
                const userData = userDataString ? JSON.parse(userDataString) : null;
                const DashUserId = userData?.data?.userid;
                setDashUserId(DashUserId);
            } catch (error) {
                console.warn('Error getting user data:', error);
            }
        };
        getUserData();
    }, []);

    const LeaveSubmitApi = async () => {
        if (!validateForm()) return;
        
        const DeviceuniqueId = await getDeviceId();

        const params = {
            username: dashUserId,
            shfttype: `${selectedLeave}`,
            leavetype: selectedLeaveType,
            leavestart: formatDate(fromdate),
            leaveend: formatDate(todate),
            leavediff: leaveSubmitData?.message?.toString() || leaveSubmitData?.toString() || '',
            reason: reason,
            address: leaveAddress,
            contactno: contactNumber,
            device_id: DeviceuniqueId
        };


        try {
            const response = await fetch(`${leave_Submit_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ params }),
            });

            const json = await response.json();

            if (json && json.status?.toString() === "1") {
                Alert.alert(
                    "Success",
                    json.errorDetails || "Leave application submitted successfully",
                    [
                        {
                            text: "OK",
                            onPress: () => {
                                clearFormData();
                                navigation.navigate('dashboard');
                            },
                        },
                    ]
                );
            } else {
                Alert.alert("Submission Failed", json.errorDetails || "Failed to submit leave application");
            }
        } catch (error) {
            Alert.alert("Error", "Network error. Please try again.");
        }
    };
    
    const validateForm = () => {
        if (!selectedLeaveType) {
            Alert.alert("Validation Error", "Please select leave type");
            return false;
        }
        if (!reason || reason.trim() === '') {
            Alert.alert("Validation Error", "Please enter purpose");
            return false;
        }
        if (!leaveAddress || leaveAddress.trim() === '') {
            Alert.alert("Validation Error", "Please enter leave address");
            return false;
        }
        if (!contactNumber || contactNumber.trim() === '') {
            Alert.alert("Validation Error", "Please enter contact number");
            return false;
        }
        if (contactNumber.length < 10) {
            Alert.alert("Validation Error", "Please enter valid contact number");
            return false;
        }
        if (fromdate > todate) {
            Alert.alert("Validation Error", "From date cannot be greater than To date");
            return false;
        }
        return true;
    };
    
    const formatDate = (date) => {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    const LeaveApi = async () => {
        if (!dashUserId) return;
        
        const DeviceuniqueId = await getDeviceId();
        
        try {
            const requestBody = {
                params: {
                    username: dashUserId,
                    device_id: DeviceuniqueId,
                },
            };
            
            const response = await fetch(`${Leavetypes_url}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(requestBody),
            });
            
            const json = await response.json();
            setLeaveData(json);
            return json;
        } catch (error) {
            console.warn('Leavetypes_url Error:', error);
            Alert.alert("Error", "Failed to fetch leave types");
        }
    }
    
    const DaysCheckApi = async () => {
        if (!dashUserId || !selectedLeaveType || !selectedLeave || !fromdate || !todate) {
            return;
        }
        
        const DeviceuniqueId = await getDeviceId();
        
        try {
            const requestBody = {
                params: {
                    username: dashUserId,
                    leavetype: selectedLeaveType,
                    shifttype: selectedLeave,
                    leavestart: formatDate(fromdate),
                    leaveend: formatDate(todate),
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
            
            const json = await response.json();
            setLeaveSubmitData(json);
            return json;
        } catch (error) {
            console.warn('DaysCheckApiError:', error);
        }
    }

    React.useEffect(() => {
        if (dashUserId) {
            LeaveApi();
        }
    }, [dashUserId]);
    
    React.useEffect(() => {
        if (dashUserId && selectedLeaveType && fromdate && todate) {
            DaysCheckApi();
        }
    }, [selectedLeaveType, fromdate, todate, selectedLeave]);
    
    const clearFormData = () => {
        setSelectedLeave(1);
        setSelectedLeaveType(null);
        setFromDate(new Date());
        setToDate(new Date());
        setReason('');
        setLeaveAddress('');
        setContactNumber('');
        setLeaveSubmitData('');
    };
    
    const app_version = DeviceInfo.getVersion();
    
    const RenderHeaderView = React.useMemo(() => (
        <MainHeaderComponent
            ScreenRight={
                <View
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
                        <IonArrow name="arrow-back-outline" size={22} color="#fff" style={{ marginRight: 10 }} />
                    </TouchableOpacity>
                    <Text style={{ color: '#fff', fontSize: 20 }}>Leave Application</Text>
                    <Text style={{ color: '#fff', fontSize: 10, marginTop: 8 }}>{app_version}</Text>
                </View>
            }
            ScreenLeft={
                <View style={{ alignSelf: 'center', flexDirection: 'row', marginLeft: '30%' }}>
                </View>
            }
        />
    ), [navigation, app_version]);

    const [fromdate, setFromDate] = React.useState(new Date());
    const [todate, setToDate] = React.useState(new Date());
    
    const colors = {
        text: '#000',
        placeholder: '#999',
    };

    const [openFrom, setOpenFrom] = React.useState(false);
    const [openTo, setOpenTo] = React.useState(false);
    const [contactNumber, setContactNumber] = React.useState('');
    const [reason, setReason] = React.useState('');
    const [leaveAddress, setLeaveAddress] = React.useState('');
    const [selectedLeaveType, setSelectedLeaveType] = React.useState(null);
    const [selectedLeave, setSelectedLeave] = React.useState(1);

    const RenderBodyMainView = React.useMemo(() => (
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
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
            
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: colors.text }}>Select Leave Type</Text>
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
                    placeholderStyle={{ color: colors.placeholder }}
                    selectedTextStyle={{ color: colors.text }}
                    itemTextStyle={{ color: colors.text }}
                />
            </View>
            
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>
  From Date
</Text>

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
    {`${fromdate.getDate()}-${fromdate.getMonth() + 1}-${fromdate.getFullYear()}`}
  </Text>

  <TouchableOpacity onPress={() => setOpenFrom(true)}>
    <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
  </TouchableOpacity>

</View>
            
            {/* DatePicker for From Date - moved outside the View */}
           <DatePicker
  modal
  open={openFrom}
  date={fromdate}
  mode="date"
  onConfirm={(date) => {
    setOpenFrom(false);
    setFromDate(date);
  }}
  onCancel={() => setOpenFrom(false)}
/>

<DatePicker
  modal
  open={openTo}
  date={todate}
  mode="date"
  minimumDate={fromdate}
  onConfirm={(date) => {
    setOpenTo(false);
    setToDate(date);
  }}
  onCancel={() => setOpenTo(false)}
/>
            
           <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: '#000' }}>
  To Date
</Text>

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
    {`${todate.getDate()}-${todate.getMonth() + 1}-${todate.getFullYear()}`}
  </Text>

  <TouchableOpacity onPress={() => setOpenTo(true)}>
    <Icons name="calendar-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
  </TouchableOpacity>

</View>
            
            {/* DatePicker for To Date - moved outside the View */}
            <DatePicker
                modal
                open={openTo}
                date={todate}
                mode="date"
                title="Select To Date"
                confirmText="Confirm"
                cancelText="Cancel"
                minimumDate={fromdate}
                onConfirm={(selectedDate) => {
                    setOpenTo(false);
                    setToDate(selectedDate);
                }}
                onCancel={() => {
                    setOpenTo(false);
                }}
            />
            
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: colors.text }}>Leave Days</Text>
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
                    keyboardType="numeric"
                    placeholderTextColor="#003f5c"
                    value={leaveSubmitData?.message?.toString() || ''}
                    editable={false}
                />
                <Ionbriefcase name="briefcase-outline" size={22} color="#4674ed" style={{ marginRight: 10 }} />
            </View>
            
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: colors.text }}>Purpose</Text>
            <View style={{
                backgroundColor: '#fff',
                borderRadius: 30,
                borderColor: '#717278',
                borderWidth: 1,
                height: responsiveHeight(12),
                width: responsiveWidth(85),
                paddingHorizontal: 15,
                paddingTop: 10,
                marginVertical: 10,
            }}>
                <TextInput
                    style={{
                        fontSize: 16,
                        color: 'black',
                        flex: 1,
                        textAlignVertical: 'top',
                    }}
                    placeholder="Purpose"
                    placeholderTextColor="#717278"
                    value={reason}
                    onChangeText={setReason}
                    multiline
                />
            </View>

            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: colors.text }}>Leave Address</Text>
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
                paddingHorizontal: 15,
                marginVertical: 10,
            }}>
                <TextInput
                    style={{ height: 50, color: 'black', flex: 1 }}
                    placeholder="Leave Address"
                    keyboardType="default"
                    placeholderTextColor="#717278"
                    fontSize={17}
                    value={leaveAddress}
                    onChangeText={setLeaveAddress}
                />
                <IconMap name="map-marker-alt" size={22} color="#4674ed" style={{ marginRight: 10, alignSelf: 'center' }} />
            </View>
            
            <Text style={{ marginLeft: 20, fontSize: 16, fontWeight: 'bold', color: colors.text }}>Mobile No</Text>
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
                paddingHorizontal: 15,
                marginVertical: 10,
            }}>
                <TextInput
                    style={{ height: 50, color: 'black', flex: 1 }}
                    placeholder="Contact Number"
                    keyboardType="numeric"
                    placeholderTextColor="#717278"
                    fontSize={17}
                    value={contactNumber}
                    onChangeText={(text) => setContactNumber(text)}
                    maxLength={10}
                />
                <Ionmobile name="mobile-alt" size={22} color="#4674ed" style={{ marginRight: 10 }} />
            </View>
            
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 }}>
                <TouchableOpacity
                    onPress={LeaveSubmitApi}
                    style={{
                        backgroundColor: '#4674ed',
                        borderRadius: 30,
                        height: responsiveHeight(5),
                        width: responsiveWidth(35),
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginVertical: 10,
                    }}
                >
                    <Text style={{ fontSize: 18, color: 'white', textAlign: 'center' }}>Submit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                    onPress={clearFormData}
                    style={{
                        backgroundColor: '#717278',
                        borderRadius: 30,
                        height: responsiveHeight(5),
                        width: responsiveWidth(35),
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginVertical: 10,
                    }}
                >
                    <Text style={{ fontSize: 18, color: '#fff', textAlign: 'center' }}>Clear</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    ), [selectedLeave, leaveOptions, selectedLeaveType, fromdate, todate, leaveSubmitData, reason, leaveAddress, contactNumber, openFrom, openTo]);

    const RenderBodyView = React.useMemo(() => (
        <View
            style={{
                flex: 1,
                backgroundColor: '#fff',
                alignItems: 'center',
                paddingHorizontal: 2,
                paddingVertical: 2,
                marginHorizontal: 2,
                marginVertical: 2,
                marginLeft: 10,
                marginTop: 10,
                borderRadius: 10,
                borderColor: 'grey',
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
        />
    );
}

export default LeaveAppilication;