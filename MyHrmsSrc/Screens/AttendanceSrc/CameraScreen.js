import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  useNavigation,
  useRoute,
  useIsFocused,
} from '@react-navigation/native';
import RNFS from 'react-native-fs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ImageResizer from 'react-native-image-resizer';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function CameraScreen() {
  const camera = useRef(null);
  const [cameraPosition, setCameraPosition] = useState('front');
  const device = useCameraDevice(cameraPosition);
  const { hasPermission, requestPermission } = useCameraPermission();
  const [isCapturing, setIsCapturing] = useState(false);

  const navigation = useNavigation();
  const route = useRoute();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();

  const { DashUserId } = route.params || {};

  const BUTTON_BOTTOM_OFFSET = insets.bottom + 40;

  /* ---------------- PERMISSION ---------------- */
  useEffect(() => {
  if (!hasPermission) {
  requestPermission().then(result => {
    if (!result) {
      Alert.alert("Permission required", "Camera permission is needed");
    }
  });
}
  }, [hasPermission]);

  /* ---------------- SWITCH CAMERA ---------------- */
  const switchCamera = () => {
    setCameraPosition(prev => (prev === 'front' ? 'back' : 'front'));
  };

  /* ---------------- BACK BUTTON ---------------- */
  const goBack = () => {
    navigation.goBack(); // goes back to Attendance screen
  };

  /* ---------------- TAKE PHOTO ---------------- */
  const takePhoto = async () => {
    if (!camera.current || isCapturing) return;

    setIsCapturing(true);
    try {
      const photo = await camera.current.takePhoto({
        flash: device?.hasFlash ? 'off' : undefined,
      });

      const photoUri =
        Platform.OS === 'android'
          ? `file://${photo.path}`
          : photo.path;

      const resizedImage = await ImageResizer.createResizedImage(
        photoUri,
        800,
        800,
        'JPEG',
        50,
        cameraPosition === 'front' && Platform.OS === 'ios' ? 180 : 0
      );

      const base64Image = await RNFS.readFile(resizedImage.uri, 'base64');
      await RNFS.unlink(resizedImage.uri).catch(() => {});

      const dataUri = `data:image/jpeg;base64,${base64Image}`;

      navigation.navigate('attendance', {
        Base64dataUri: dataUri,
        capturedImage: photoUri,
        DashUserId: DashUserId,
      });
    } catch (error) {
      //console.error('Camera error:', error);
      Alert.alert('Error', 'Failed to capture image');
    } finally {
      setIsCapturing(false);
    }
  };

  /* ---------------- LOADING ---------------- */
  if (!device || !hasPermission) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  /* ---------------- UI ---------------- */
  return (
    <View style={styles.cameraLayoutContainer}>
      <Camera
        style={styles.cameraPreview}
        device={device}
        isActive={isFocused}
        ref={camera}
        photo={true}
      />

      {/* ✅ BACK BUTTON */}
      <TouchableOpacity
        onPress={goBack}
        style={[
          styles.backBtn,
          { top: insets.top + 10 },
        ]}
      >
        <Ionicons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>

      {/* 📸 TAKE PHOTO BUTTON */}
      <TouchableOpacity
        style={[
          styles.captureBtn,
          { bottom: BUTTON_BOTTOM_OFFSET },
        ]}
        onPress={takePhoto}
        disabled={isCapturing}
      >
        <Text style={styles.buttonText}>
          {isCapturing ? 'Processing...' : 'Take Photo'}
        </Text>
      </TouchableOpacity>

      {/* 🔄 SWITCH CAMERA */}
      <TouchableOpacity
        onPress={switchCamera}
        style={[
          styles.switchBtn,
          { bottom: BUTTON_BOTTOM_OFFSET },
        ]}
      >
        <Ionicons
          name="camera-reverse-outline"
          size={30}
          color="#fff"
        />
      </TouchableOpacity>
    </View>
  );
}

export default CameraScreen;

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  cameraLayoutContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraPreview: {
    ...StyleSheet.absoluteFillObject,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  /* BACK BUTTON */
  backBtn: {
    position: 'absolute',
    left: 15,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 25,
    zIndex: 10,
  },

  /* TAKE PHOTO BUTTON */
  captureBtn: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    elevation: 4,
  },

  /* SWITCH BUTTON */
  switchBtn: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 25,
    elevation: 4,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});