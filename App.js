import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import NavigationScreen from './MyHrmsSrc/Screens/NavigationScreen';


const App = () => {


  const getActiveRouteName = state => {
    if (!state || !state.routes) return null;
    const route = state.routes[state.index];
    return route.state ? getActiveRouteName(route.state) : route.name;
  };

  return (
   <SafeAreaProvider>
  <SafeAreaView style={{ flex: 1 }} edges={['left', 'right']}>
    <NavigationContainer>
      <NavigationScreen />
    </NavigationContainer>
  </SafeAreaView>
</SafeAreaProvider>

  );
};

export default App;
