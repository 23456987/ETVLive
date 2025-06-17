import React, { useState } from 'react';
import { View, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import NavigationScreen from './MyHrmsSrc/Screens/NavigationScreen';
import TouchID from 'react-native-touch-id';

import { getApp } from '@react-native-firebase/app';
import { getCrashlytics, log } from '@react-native-firebase/crashlytics';

const App = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const crashlytics = getCrashlytics(getApp());

  const handleAuthenticate = () => {
    TouchID.authenticate('Authenticate to access your app')
      .then(() => {
        setAuthenticated(true);
      })
      .catch(() => {
        Alert.alert('Authentication Failed');
      });
  };

  const getActiveRouteName = state => {
    if (!state || !state.routes) return null;
    const route = state.routes[state.index];
    return route.state ? getActiveRouteName(route.state) : route.name;
  };

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer
        onStateChange={(state) => {
          if (!state) return;
          const currentRoute = getActiveRouteName(state);
          log(crashlytics, `Navigated to: ${currentRoute}`);
        }}
      >
        {/* <LockScreen /> */}
        <NavigationScreen />
      </NavigationContainer>
    </View>
  );
};

export default App;
