// AuthenticationScreen
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import TouchID from 'react-native-touch-id';

const  AuthenticationScreen = () => {
  const [authenticated, setAuthenticated] = useState(false);

  const handleAuthenticate = () => {
    TouchID.authenticate('Authenticate to access your app')
      .then(success => {
        setAuthenticated(true);
      })
      .catch(error => {
        Alert.alert('Authentication Failed');
      });
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      {authenticated ? (
        <Text>Authenticated Successfully!</Text>
      ) : (
        <TouchableOpacity onPress={handleAuthenticate}>
          <Text>Authenticate with Fingerprint</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default  AuthenticationScreen;
