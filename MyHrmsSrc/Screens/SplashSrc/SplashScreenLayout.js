import { View, Text, ImageBackground, StyleSheet, Image } from 'react-native';
import React from 'react';
import DeviceInfo from 'react-native-device-info';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

const SplashScreenLayout = () => {
  const app_version = DeviceInfo.getVersion();

  return (
    <ImageBackground
      source={require('../../Assets/Splash-BG.jpg')}
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>

        {/* CENTER CONTENT */}
        <View style={styles.centerContainer}>
          <Image
            style={styles.logo}
            source={require('../../Assets/etv-bharat-logo.png')}
          />

          <Text style={styles.text}>HRMS</Text>
        </View>

        {/* VERSION (BOTTOM SAFE) */}
        <View style={styles.bottomContainer}>
          <Text style={styles.version}>
            App version: {app_version}
          </Text>
        </View>

      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
  },

  overlay: {
    flex: 1,
    justifyContent: 'space-between', // 👈 key for layout
    alignItems: 'center',
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logo: {
    width: responsiveWidth(50),
    height: responsiveWidth(50),
    marginBottom: responsiveHeight(2),
  },

  text: {
    color: 'red',
    fontSize: responsiveWidth(10),
    fontWeight: 'bold',
    textAlign: 'center',
  },

  bottomContainer: {
    marginBottom: responsiveHeight(5),
  },

  version: {
    fontSize: responsiveWidth(3.5),
    color: 'red',
    textAlign: 'center',
  },
});

export default SplashScreenLayout;