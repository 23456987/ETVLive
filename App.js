import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import NavigationScreen from './MyHrmsSrc/Screens/NavigationScreen';
import AppUpdateChecker from './MyHrmsSrc/appupdate/AppUpdateChecker';
import ErrorBoundary from './MyHrmsSrc/errorBoundary/ErrorBoundary';


const App = () => {


  const getActiveRouteName = state => {
    if (!state || !state.routes) return null;
    const route = state.routes[state.index];
    return route.state ? getActiveRouteName(route.state) : route.name;
  };

  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
          <NavigationContainer>
            <NavigationScreen />
            <AppUpdateChecker />
          </NavigationContainer>
        </SafeAreaView>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
};

export default App;
