import { View, Text, ImageBackground, StyleSheet, Image } from 'react-native';
import React from 'react';
import DeviceInfo from 'react-native-device-info';


const SplashScreenLayout = () => {
  const app_version = DeviceInfo.getVersion();
// console.log('app_versionapp_version',app_version);

  return (
    <ImageBackground 
      source={require('../../Assets/Splash-BG.jpg')} 
      style={styles.backgroundImage}
    >
      <View style={styles.overlay}>
        <Image 
          style={styles.logo} 
          source={require('../../Assets/etv-bharat-logo.png')}
        />
        <Text style={styles.text}>HRMS</Text>
              <Text style={styles.version}>App Version: {app_version}</Text>

      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    resizeMode: 'cover',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0)',
  },
  logo: {
    width: 220,
    height: 220,
    marginBottom: 15,
    transform: [{ translateY: '-80%' }],
  },
  text: {
    color: 'red',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop:'-45%'
  },
  version: {
     position: 'absolute',
    bottom: 30, 
    fontSize: 14,
    color: 'red',
    textAlign: 'center',
  },
});

export default SplashScreenLayout;
