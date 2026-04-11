import { View, Text, TouchableOpacity, FlatList, Modal, ActivityIndicator, Platform } from 'react-native'
import React from 'react'
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import { getDeviceId } from '../../utils/deviceId';
import { useNavigation, StackActions, useFocusEffect } from '@react-navigation/native';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icons from 'react-native-vector-icons/FontAwesome5';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import DatePicker from 'react-native-date-picker';
import Iconbars from 'react-native-vector-icons/Ionicons';
import IconClose from 'react-native-vector-icons/Ionicons';
import { Attendancedetails_url } from '../../NetWorkFile/ApiLink';

const AttendanceDetailsScreen = () => {

    const navigation = useNavigation();
    const app_version = DeviceInfo.getVersion();

    const [modalVisible, setModalVisible] = React.useState(false);
    const [fromdate, setFromDate] = React.useState(new Date());
    const [todate, setToDate] = React.useState(new Date());
    const [openFrom, setOpenFrom] = React.useState(false);
    const [openTo, setOpenTo] = React.useState(false);
    const [Attendancedata, setAttendancedata] = React.useState(null);
    const [dashUserId, setDashUserId] = React.useState('');
    const [loading, setLoading] = React.useState(false);
    const [isFiltering, setIsFiltering] = React.useState(false);

    // Fixed colors (same for both light and dark mode and both platforms)
    const colors = {
        background: '#f5f5f5',
        cardBackground: '#ffffff',
        text: '#000000',
        textSecondary: '#666666',
        border: '#e0e0e0',
        primary: '#4674ed',
        danger: '#e3152f',
        success: '#4caf50',
        warning: '#ff9800',
        absent: '#ff4444',
        present: '#4caf50',
        modalOverlay: 'rgba(0,0,0,0.5)',
        inputBackground: '#f8f9fa',
        iosModalBg: '#ffffff',
        androidModalBg: '#ffffff'
    };

    useFocusEffect(
        React.useCallback(() => {
            setModalVisible(false);
        }, [])
    );

    React.useEffect(() => {
        const getUserData = async () => {
            try {
                const userDataString = await AsyncStorage.getItem('@userData');
                const userData = userDataString ? JSON.parse(userDataString) : null;
                setDashUserId(userData?.data?.userid);
            } catch (error) {
                console.error('Error getting user data:', error);
            }
        };
        getUserData();
    }, []);

    React.useEffect(() => {
        if (!dashUserId) return;
        fetchAttendance();
    }, [dashUserId]);

    const fetchAttendance = async (from = "", to = "") => {
        setLoading(true);
        try {
            const DeviceuniqueId = await getDeviceId();

            const response = await fetch(`${Attendancedetails_url}`, {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    params: {
                        username: dashUserId,
                        device_id: DeviceuniqueId,
                        fromdate: from,
                        todate: to
                    }
                }),
            });

            const json = await response.json();
            setAttendancedata(json);
        } catch (error) {
            console.error('Error fetching attendance:', error);
            setAttendancedata({ data: [], status: "0", errorDetails: "Failed to fetch data" });
        } finally {
            setLoading(false);
        }
    };

    const SubmitfetchAttendance = async () => {
        setIsFiltering(true);
        setModalVisible(false);
        
        // Format dates for API
        const formatDateForApi = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        await fetchAttendance(formatDateForApi(fromdate), formatDateForApi(todate));
        setIsFiltering(false);
    };

    const resetFilters = async () => {
        setIsFiltering(true);
        setFromDate(new Date());
        setToDate(new Date());
        setModalVisible(false);
        await fetchAttendance("", "");
        setIsFiltering(false);
    };

    // HEADER
    const RenderHeaderView = (
        <MainHeaderComponent
            ScreenRight={
                <TouchableOpacity
                    onPress={() => {
                        if (navigation.canGoBack()) navigation.goBack();
                        else navigation.dispatch(StackActions.replace('dashboard'));
                    }}
                    style={{ flexDirection: 'row', alignItems: 'center' }}
                >
                    <IonArrow name="arrow-back-outline" size={25} color="#fff" />
                    <Text style={{ color: '#fff', fontSize: 20, marginLeft: 8 }}>
                        Attendance Details
                    </Text>
                    <Text style={{ color: '#fff', fontSize: 10, marginLeft: 5, marginTop: Platform.OS === 'ios' ? 5 : 8 }}>
                        {app_version}
                    </Text>
                </TouchableOpacity>
            }

            ScreenLeft={
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <TouchableOpacity 
                        onPress={() => setModalVisible(true)}
                        style={{ marginRight: 10 }}
                    >
                        <View style={{
                            borderWidth: 1,
                            width: responsiveWidth(9),
                            height: responsiveWidth(9),
                            borderRadius: 50,
                            backgroundColor: '#fff',
                            justifyContent: 'center',
                            alignItems: 'center',
                            marginRight: 20,
                        }}>
                            <Iconbars name="filter-outline" size={25} color={colors.danger} />
                        </View>
                    </TouchableOpacity>
                    
                    {isFiltering && (
                        <ActivityIndicator size="small" color="#fff" />
                    )}
                </View>
            }
        />
    );

    // Status Badge Component
    const StatusBadge = ({ status }) => {
        let statusColor = colors.textSecondary;
        let statusText = status;
        let backgroundColor = '#f0f0f0';
        
        if (status === "P" || status === "PR") {
            statusColor = colors.present;
            statusText = "Present";
            backgroundColor = '#e8f5e9';
        } else if (status === "AB") {
            statusColor = colors.absent;
            statusText = "Absent";
            backgroundColor = '#ffebee';
        } else if (status === "HD") {
            statusColor = colors.warning;
            statusText = "Half Day";
            backgroundColor = '#fff3e0';
        } else if (status === "LO") {
            statusColor = colors.primary;
            statusText = "Leave";
            backgroundColor = '#e3f2fd';
        }

        return (
            <View style={{
                backgroundColor: backgroundColor,
                paddingHorizontal: 10,
                paddingVertical: Platform.OS === 'ios' ? 6 : 4,
                borderRadius: 12,
                minWidth: 70,
                alignItems: 'center'
            }}>
                <Text style={{
                    color: statusColor,
                    fontSize: 12,
                    fontWeight: '600'
                }}>
                    {statusText}
                </Text>
            </View>
        );
    };

    // ITEM
    const RederAttendanceData = ({ item }) => (
        <View style={{
            backgroundColor: colors.cardBackground,
            borderRadius: 15,
            borderWidth: 1,
            borderColor: colors.border,
            padding: 16,
            marginVertical: 6,
            marginHorizontal: 16,
            // Shadow for iOS and elevation for Android
            ...Platform.select({
                ios: {
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                },
                android: {
                    elevation: 3,
                    shadowColor: '#000',
                }
            }),
        }}>
            {/* Date and Apply Button Row */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Icons name="calendar-alt" size={18} color={colors.primary} />
                    <Text style={{ 
                        color: colors.primary, 
                        marginLeft: 8,
                        fontWeight: '600',
                        fontSize: 14
                    }}>
                        {item?.schdate || 'N/A'}
                    </Text>
                </View>

                {item?.apply === 1 && (
                    <TouchableOpacity
                        onPress={() => navigation.navigate('leaveapplication')}
                        style={{
                            paddingHorizontal: 12,
                            paddingVertical: Platform.OS === 'ios' ? 8 : 6,
                            borderRadius: 20,
                            backgroundColor: colors.danger,
                        }}>
                        <Text style={{ fontSize: 12, color: "#fff", fontWeight: '600' }}>
                            Apply Leave
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Half Day Status */}
            <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center',
                marginBottom: 10,
                paddingVertical: 8,
                borderTopWidth: 1,
                borderTopColor: colors.border,
                borderBottomWidth: 1,
                borderBottomColor: colors.border,
            }}>
                <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 4 }}>1st Half</Text>
                    <StatusBadge status={item?.first_half} />
                </View>
                
                <View style={{ flex: 1, alignItems: 'center' }}>
                    <Text style={{ color: colors.textSecondary, fontSize: 12, marginBottom: 4 }}>2nd Half</Text>
                    <StatusBadge status={item?.second_half} />
                </View>
            </View>

            {/* Punches Info */}
            {item?.punches && (
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 5 }}>
                    <Icons name="clock" size={14} color={colors.textSecondary} />
                    <Text style={{ 
                        marginLeft: 6, 
                        color: colors.textSecondary,
                        fontSize: 12
                    }}>
                        Punches: <Text style={{ fontWeight: 'bold', color: colors.text }}>{item?.punches}</Text>
                    </Text>
                </View>
            )}

            {/* Check-in/Check-out times if available */}
            {item?.check_in && (
                <View style={{ marginTop: 8 }}>
                    <Text style={{ fontSize: 11, color: colors.textSecondary }}>
                        In: {item?.check_in} | Out: {item?.check_out || '--:--'}
                    </Text>
                </View>
            )}
        </View>
    );

    const RenderFlatListViews = (
        <View style={{ flex: 1, backgroundColor: colors.background }}>
            {loading ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <Text style={{ marginTop: 10, color: colors.text }}>Loading attendance data...</Text>
                </View>
            ) : (
                <FlatList
                    data={Attendancedata?.data || []}
                    renderItem={RederAttendanceData}
                    keyExtractor={(item, index) => item?.schdate || index.toString()}
                    showsVerticalScrollIndicator={true}
                    contentContainerStyle={{
                        paddingTop: 10,
                        paddingBottom: Platform.OS === 'ios' ? 30 : 20,
                    }}
                    ListHeaderComponent={
                        Attendancedata?.data?.length > 0 && (
                            <View style={{ 
                                paddingHorizontal: 16, 
                                paddingVertical: 8,
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                            }}>
                                <Text style={{ color: colors.textSecondary, fontSize: 12 }}>
                                    Total Records: {Attendancedata.data.length}
                                </Text>
                                <TouchableOpacity 
                                    onPress={resetFilters}
                                    style={{
                                        paddingHorizontal: 12,
                                        paddingVertical: Platform.OS === 'ios' ? 6 : 4,
                                        backgroundColor: colors.primary,
                                        borderRadius: 15
                                    }}
                                >
                                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '600' }}>
                                        Clear Filters
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        )
                    }
                    ListEmptyComponent={
                        !loading && (
                            <View style={{ 
                                flex: 1, 
                                justifyContent: 'center', 
                                alignItems: 'center',
                                paddingTop: 50
                            }}>
                                <Icons name="calendar-check" size={60} color={colors.border} />
                                <Text style={{
                                    textAlign: 'center',
                                    marginTop: 20,
                                    color: colors.textSecondary,
                                    fontSize: 16
                                }}>
                                    No attendance records found
                                </Text>
                                <Text style={{
                                    textAlign: 'center',
                                    marginTop: 5,
                                    color: colors.textSecondary,
                                    fontSize: 12
                                }}>
                                    Try adjusting your filters
                                </Text>
                            </View>
                        )
                    }
                />
            )}
        </View>
    );

    return (
        <>
            <ScreenComponentView
                MainHeadingChild={RenderHeaderView}
                MainBodyChild={RenderFlatListViews}
            />

            {/* FILTER MODAL */}
            <Modal 
                visible={modalVisible} 
                transparent 
                animationType={Platform.OS === 'ios' ? 'slide' : 'fade'}
            >
                <View style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: colors.modalOverlay
                }}>
                    <View style={{
                        backgroundColor: colors.cardBackground,
                        padding: 24,
                        borderRadius: Platform.OS === 'ios' ? 20 : 10,
                        width: responsiveWidth(85),
                        // Different shadow for iOS and Android
                        ...Platform.select({
                            ios: {
                                shadowColor: '#000',
                                shadowOffset: { width: 0, height: 2 },
                                shadowOpacity: 0.25,
                                shadowRadius: 4,
                            },
                            android: {
                                elevation: 5,
                            }
                        }),
                    }}>
                        {/* Modal Header */}
                        <View style={{ 
                            flexDirection: 'row', 
                            justifyContent: 'space-between', 
                            alignItems: 'center',
                            marginBottom: 20
                        }}>
                            <Text style={{ 
                                fontSize: 20, 
                                fontWeight: 'bold', 
                                color: colors.text 
                            }}>
                                Filter Attendance
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <IconClose name="close-circle-outline" size={30} color={colors.danger} />
                            </TouchableOpacity>
                        </View>

                        {/* From Date Picker */}
                        <Text style={{ 
                            marginBottom: 5, 
                            fontSize: 14, 
                            fontWeight: '600', 
                            color: colors.text 
                        }}>
                            From Date
                        </Text>
                        <TouchableOpacity
                            onPress={() => setOpenFrom(true)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                backgroundColor: colors.inputBackground,
                                borderRadius: 12,
                                borderWidth: 1,
                                borderColor: colors.border,
                                height: responsiveHeight(6),
                                width: '100%',
                                paddingHorizontal: 15,
                                marginBottom: 15,
                            }}>
                            <Text style={{ fontSize: 16, color: colors.text }}>
                                {fromdate.toLocaleDateString('en-US', { 
                                    year: 'numeric', 
                                    month: 'short', 
                                    day: 'numeric' 
                                })}
                            </Text>
                            <Icons name="calendar-alt" size={22} color={colors.primary} />
                        </TouchableOpacity>

                        {/* To Date Picker */}
                        <Text style={{ 
                            marginBottom: 5, 
                            fontSize: 14, 
                            fontWeight: '600', 
                            color: colors.text 
                        }}>
                            To Date
                        </Text>
                        <TouchableOpacity
                            onPress={() => setOpenTo(true)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                backgroundColor: colors.inputBackground,
                                borderRadius: 12,
                                borderWidth: 1,
                                borderColor: colors.border,
                                height: responsiveHeight(6),
                                width: '100%',
                                paddingHorizontal: 15,
                                marginBottom: 20,
                            }}>
                            <Text style={{ fontSize: 16, color: colors.text }}>
                                {todate.toLocaleDateString('en-US', { 
                                    year: 'numeric', 
                                    month: 'short', 
                                    day: 'numeric' 
                                })}
                            </Text>
                            <Icons name="calendar-alt" size={22} color={colors.primary} />
                        </TouchableOpacity>

                        {/* Date Pickers - Works on both iOS and Android */}
                        <DatePicker
                            modal
                            open={openFrom}
                            date={fromdate}
                            mode="date"
                            title="Select From Date"
                            confirmText="Confirm"
                            cancelText="Cancel"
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
                            title="Select To Date"
                            confirmText="Confirm"
                            cancelText="Cancel"
                            onConfirm={(date) => {
                                setOpenTo(false);
                                setToDate(date);
                            }}
                            onCancel={() => setOpenTo(false)}
                        />

                        {/* Action Buttons */}
                        <View style={{ 
                            flexDirection: 'row', 
                            justifyContent: 'space-between', 
                            marginTop: 10 
                        }}>
                            <TouchableOpacity
                                style={{
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderWidth: 1,
                                    borderColor: colors.border,
                                    height: responsiveHeight(5.5),
                                    flex: 0.48,
                                    borderRadius: 10,
                                    backgroundColor: 'transparent',
                                }}
                                onPress={resetFilters}
                            >
                                <Text style={{
                                    color: colors.textSecondary,
                                    fontSize: 16,
                                    fontWeight: '600'
                                }}>
                                    Reset
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={{
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    height: responsiveHeight(5.5),
                                    flex: 0.48,
                                    borderRadius: 10,
                                    backgroundColor: colors.primary,
                                }}
                                onPress={SubmitfetchAttendance}
                            >
                                <Text style={{
                                    color: '#fff',
                                    fontSize: 16,
                                    fontWeight: '600'
                                }}>
                                    Apply Filter
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </>
    );
};

export default AttendanceDetailsScreen;