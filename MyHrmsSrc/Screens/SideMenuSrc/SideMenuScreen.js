// import { View, Text } from 'react-native';
// import React from 'react';
// import { responsiveWidth } from 'react-native-responsive-dimensions';

// const SideMenuScreen = () => {
//   return (
    
//     <View style={{ flex: 1, width: responsiveWidth(50), backgroundColor: 'rgba(0,0,0,0.01)', borderTopLeftRadius: 15, borderBottomLeftRadius: 15, justifyContent: 'center', alignItems: 'flex-end', }}>
    
//     <View collapsable={false} style={{ backgroundColor: 'rgba(0,0,0,0.02)', borderTopLeftRadius: 15, borderBottomLeftRadius: 15, width: responsiveWidth(50), flex: 1, paddingLeft: 10, }}>
//     <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Side Menu</Text>
//       {/* Add your Side Menu Items here */}
//     </View>
//     </View>
//   );
// };

// export default SideMenuScreen;

import { View, Pressable, Text, BackHandler, Platform } from 'react-native';
import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { responsiveWidth } from 'react-native-responsive-dimensions';

const SideMenuScreen = ({ route }) => {
    const navigation = useNavigation();

    useEffect(() => {
        const backAction = () => {
            navigation.navigate('dashboard');
            return true;
        };
        const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

        return () => backHandler.remove();
    }, []);

    return (
        <View style={{ flex: 1, flexDirection: 'row' }}>
            {/* Side Menu Content (Now on the Left) */}
            <View style={{
                backgroundColor: 'rgba(0,0,0,0.01)',
                borderTopRightRadius: 15,
                borderBottomRightRadius: 15,
                width: responsiveWidth(50),
                flex: 1,
                justifyContent: 'center',
                alignItems: 'flex-start',
            }}>
                <View style={{
                    // backgroundColor: dark === 'dark' ? '#272727' : '#fff',
                    borderTopRightRadius: 15,
                    borderBottomRightRadius: 15,
                    width: responsiveWidth(50),
                    flex: 1,
                    paddingLeft: 10,
                }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Side Menu (Left)</Text>
                    {/* Custom Drawer Content */}
                </View>
            </View>

            {/* Background Overlay with Click to Close */}
            <Pressable 
                onPress={() => {
                    navigation.canGoBack() ? navigation.goBack() : navigation.navigate('dashboard');
                }} 
                style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.02)',
                }} 
            />
        </View>
    );
};

export default React.memo(SideMenuScreen);

