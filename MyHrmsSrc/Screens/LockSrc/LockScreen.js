import React, { useEffect, useState } from 'react';
import { AppState, View, Text, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import ReactNativeBiometrics from 'react-native-biometrics';
import { useNavigation } from '@react-navigation/native';

const LockScreen = () => {
    const [isLocked, setIsLocked] = useState(true);
    const rnBiometrics = new ReactNativeBiometrics();
    const navigation = useNavigation(); // Navigation hook

    useEffect(() => {
        const appStateListener = AppState.addEventListener('change', handleAppStateChange);
        return () => appStateListener.remove();
    }, []);

    const handleAppStateChange = (nextAppState) => {
        if (nextAppState === 'background' || nextAppState === 'inactive') {
            setIsLocked(true); // Lock app when backgrounded
        }
    };

    const authenticate = async () => {
        const { available } = await rnBiometrics.isSensorAvailable();

        if (available) {
            rnBiometrics.simplePrompt({ promptMessage: 'Unlock App' })
                .then(result => {
                    if (result.success) {
                        setIsLocked(false);
                        navigation.replace('splash'); // Navigate to SplashScreen
                    } else {
                        Alert.alert('Authentication Failed');
                    }
                })
                .catch(() => Alert.alert('Authentication Error'));
        } else {
            Alert.alert('Biometric authentication not available');
        }
    };

    if (isLocked) {
        return (
            <View style={styles.lockScreen}>
                <Text style={styles.lockText}>App Locked</Text>
                <TouchableOpacity onPress={authenticate} style={styles.unlockButton}>
                    <Text style={styles.unlockText}>Unlock with FaceID / Fingerprint</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {isLocked && <View style={styles.overlay} />}
            <Text style={styles.contentText}>Welcome! Your app is unlocked 🔓</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    lockScreen: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#222',
    },
    lockText: {
        color: 'white',
        fontSize: 20,
        marginBottom: 20,
    },
    unlockButton: {
        backgroundColor: '#007AFF',
        padding: 10,
        borderRadius: 5,
    },
    unlockText: {
        color: 'white',
        fontSize: 16,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'black',
        opacity: 0.9,
    },
    contentText: {
        fontSize: 18,
        marginBottom: 20,
    },
});

export default LockScreen;
