import React, { useEffect } from 'react';
import { View, Text, Alert, StyleSheet, BackHandler } from 'react-native';
import { NativeModules } from 'react-native';

const { DevSettingsModule } = NativeModules;

const TestScreen = () => {

 React.useEffect(() => {
    const checkDevSettings = async () => {
      try {
        const devOptionsEnabled = await DevSettingsModule.isDeveloperOptionsEnabled();
        const usbDebuggingEnabled = await DevSettingsModule.isUsbDebuggingEnabled();

        console.log('Dev Options Enabled:', devOptionsEnabled);
        console.log('USB Debugging Enabled:', usbDebuggingEnabled);

        if (devOptionsEnabled || usbDebuggingEnabled) {
          Alert.alert(
            "Security Alert",
            "You Have Enabled Developer Option/USB debugging on your phone. Please disable both.",
            [
              {
                text: "Ok",
                onPress: () => {
                  BackHandler.exitApp(); // Exit immediately when user taps "Ok"
                }
              }
            ],
            { cancelable: false }
          );
        }
      } catch (error) {
        console.warn("Error checking developer settings:", error);
      }
    };

    checkDevSettings();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Developer Mode Alert Example</Text>
    </View>
  );
};

export default TestScreen;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18 }
});
