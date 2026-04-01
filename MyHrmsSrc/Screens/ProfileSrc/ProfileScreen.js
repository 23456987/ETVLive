import { View, Text, TouchableOpacity, Platform, FlatList, Image, ScrollView } from 'react-native';
import React from 'react';
import ScreenComponentView from '../MainScreenComponent/ScreenComponentView';
import MainHeaderComponent from '../../HeaderComponents/MainHeaderComponent';
import IonArrow from 'react-native-vector-icons/Ionicons';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ionicon from 'react-native-vector-icons/Ionicons';
import {
    responsiveHeight,
    responsiveWidth,
} from 'react-native-responsive-dimensions';
import { useNavigation, useRoute } from '@react-navigation/native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

const ProfileScreen = () => {
    const navigation = useNavigation();
    const app_version = DeviceInfo.getVersion();

    const RenderHeaderView = React.useMemo(
        () => (
            <MainHeaderComponent
                ScreenRight={
                    <View collapsable={true}
                        style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 2, marginVertical: 2, paddingHorizontal: 2, paddingVertical: 2, }}>
                        <TouchableOpacity onPress={() => {
                            if (navigation.canGoBack()) {
                                navigation.goBack();
                            } else {
                                navigation.dispatch(StackActions.replace('dashboard'));
                            }
                        }}>
                            <IonArrow name="arrow-back-outline" size={25} color="#ffff" style={{ marginRight: 10 }} />
                        </TouchableOpacity>
                        <Text style={{ color: '#ffff', fontSize: 20 }}>My Profile</Text>
                        <Text style={{ color: '#ffff', fontSize: 10, marginTop: 8 }}> {app_version}</Text>
                    </View>
                }
            />
        ),
        []
    );
    const requestGalleryPermission = async () => {
        try {
            let galleryPermission;

            if (Platform.OS === 'android') {
                if (Platform.Version >= 33) { // Android 13+
                    galleryPermission = await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
                } else {
                    galleryPermission = await request(PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE);
                }
            } else if (Platform.OS === 'ios') {
                galleryPermission = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
            }

            if (galleryPermission === RESULTS.GRANTED) {
                console.log('Gallery access granted');
            } else if (galleryPermission === RESULTS.DENIED) {
                console.log('Gallery access denied');
            } else if (galleryPermission === RESULTS.BLOCKED) {
                console.log('Gallery access blocked; guide user to settings');
            }
        } catch (error) {
           // console.error('Error requesting gallery permission:', error);
        }
    };
    const [profileData, setProfileData] = React.useState('');
    console.log('profileData:', profileData);

    React.useEffect(() => {
        const getUserData = async () => {
            const userDataString = await AsyncStorage.getItem('@userData');
            const userData = userDataString ? JSON.parse(userDataString) : null;
            setProfileData(userData)
        };
        getUserData();
    }, []);
    const RederDashBoardData = React.useCallback(({ item, index }) => {
        // console.log('itemfile:',item.filepath);

        return (
            <View
                style={{
                    flex: 1, borderWidth: 1, justifyContent: 'center', alignItems: 'center', height: responsiveHeight(85), width: responsiveWidth(95),
                    paddingHorizontal: 2, paddingVertical: 2, marginHorizontal: 2, marginVertical: 2,
                    marginLeft: 10, marginTop: 15, borderRadius: 10, borderColor: 'grey', backgroundColor: '#fff'
                }}  >
                {/* Profile Circle */}
                <View
                    style={{
                        width: responsiveWidth(35), height: responsiveWidth(35), borderRadius: responsiveWidth(20),
                        backgroundColor: '#ffff', alignItems: 'center', justifyContent: 'center',
                        position: 'relative', borderWidth: 1, borderColor: 'gray', marginTop: 5
                    }} >

                    {
                        item?.filepath ? <Image style={{ width: responsiveWidth(35), height: responsiveWidth(35), borderRadius: responsiveWidth(20), }}
                            source={{ uri: item.filepath }}
                        /> : null
                    }
                    {/* Camera Icon */}
                    {/* <TouchableOpacity onPress={requestGalleryPermission}>
                        <Ionicon name="camera" size={30} color="#4674ed"
                            style={{ position: 'absolute', borderRadius: 20, backgroundColor: 'white', marginTop: 20, marginLeft: 40, padding: 5, backgroundColor: 'lightgray' }} />
                    </TouchableOpacity> */}
                </View>

                {/* Profile Name */}
                <Text style={{ fontSize: 18, marginTop: 15, fontWeight: 'bold', marginBottom: 10 }}>{item?.empname}</Text>

                {/* Employee Code and Department */}
                <ScrollView>
                    <View style={{ width: responsiveWidth(85), marginTop: 15 }}>
                        {/* Employee Code */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Employee Code</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.userid}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10, width: responsiveWidth(85), }} />

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Designation</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.designation}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10, }} />
                        {/* Designation */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Place of Work</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.unit}</Text>
                            </View>
                        </View>

                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Company</Text>
                            <View style={{ width: responsiveWidth(55), marginRight: -35 }}>
                                <Text style={{ fontSize: 16, }}>{item?.comp}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Date of Birth</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.dob}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Date of Joining</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.doj}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />

                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>PF Number</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.pf}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>UAN Number</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.uan}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Mobile Number</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.mob}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, }}>Blood Group</Text>
                            <View style={{ width: responsiveWidth(45) }}>
                                <Text style={{ fontSize: 16, }}>{item?.bloodgrp}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: '#e3e8e5', marginVertical: 10 }} />

                    </View>
                </ScrollView>
            </View>
        );
    }, []);

    const RenderBodyMainView = React.useMemo(() => (
        <View style={{}}>
            <FlatList
                data={[profileData?.data]}
                keyExtractor={(item, index) => index.toString()}
                renderItem={RederDashBoardData}
            />
        </View>
    ), [profileData,])
    const RenderBodyView = React.useMemo(() => (
        <View style={{ flex: 1, backgroundColor: '#fff' }}>

            {RenderBodyMainView}
        </View>
    ), [RenderBodyMainView]);
    return (
        <ScreenComponentView
            MainHeadingChild={RenderHeaderView}
            MainBodyChild={RenderBodyView}
        />
    );
};

export default ProfileScreen;

