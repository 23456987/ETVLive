import React, { useRef, useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Camera } from 'react-native-camera-kit';
import {
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import RNFS from 'react-native-fs';
import ImageResizer from 'react-native-image-resizer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import crashlytics from '@react-native-firebase/crashlytics';

function CameraScreen() {
  const cameraRef = useRef(null);

  // STATES
  // =========================
  const [cameraType, setCameraType] = useState('back');
  const [isCapturing, setIsCapturing] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [loadingCamera, setLoadingCamera] = useState(true);

  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();

  const { DashUserId ,clientName} = route.params || {};

  const BUTTON_BOTTOM_OFFSET = insets.bottom + 40;

  // =========================
  // CAMERA PERMISSION
  // =========================
  useEffect(() => {
    requestPermission();
  }, []);

  const requestPermission = async () => {
    try {

      if (Platform.OS === 'android') {

        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );

        if (result === PermissionsAndroid.RESULTS.GRANTED) {

          setHasPermission(true);

          // Delay camera initialization
          setTimeout(() => {
            setCameraReady(true);
            setLoadingCamera(false);
          }, 1500);

        } else {

          Alert.alert(
            'Permission Required',
            'Camera permission is needed'
          );

          navigation.goBack();
        }

      } else {

        setHasPermission(true);

        setTimeout(() => {
          setCameraReady(true);
          setLoadingCamera(false);
        }, 1500);
      }

    } catch (error) {

      crashlytics().recordError(error);

      Alert.alert(
        'Error',
        'Failed to initialize camera'
      );
    }
  };

  // =========================
  // SWITCH CAMERA
  // =========================
  const switchCamera = () => {

    if (isCapturing || loadingCamera) return;

    setLoadingCamera(true);
    setCameraReady(false);

    setTimeout(() => {

      setCameraType(prev =>
        prev === 'front' ? 'back' : 'front'
      );

      setCameraReady(true);
      setLoadingCamera(false);

    }, 1000);
  };

  // =========================
  // BACK
  // =========================
  const goBack = () => {
    navigation.goBack();
  };

  // =========================
  // TAKE PHOTO
  // =========================
  const takePhoto = async () => {

    if (!cameraRef.current) return;

    if (isCapturing) return;

    try {

      setIsCapturing(true);

      crashlytics().log('Photo capture started');

      const image = await cameraRef.current.capture();

      let photoUri = '';

      if (typeof image === 'string') {
        photoUri = image;
      } else if (image?.uri) {
        photoUri = image.uri;
      } else if (image?.path) {
        photoUri = image.path;
      }

      if (!photoUri) {
        throw new Error('Failed to capture image');
      }

      // Ensure photoUri has file:// prefix for UI rendering (<Image source={{ uri: photoUri }} />)
      const displayUri = photoUri.startsWith('file://') ? photoUri : `file://${photoUri}`;
      // Clean path without file:// for native file operations (ImageResizer & RNFS)
      const rawFilePath = photoUri.replace(/^file:\/\//, '');

      // =========================
      // RESIZE IMAGE
      // =========================
      const resizedImage =
        await ImageResizer.createResizedImage(
          rawFilePath,
          800,
          800,
          'JPEG',
          50
        );

      // Clean path for RNFS.readFile
      const resizedPath = resizedImage.path || (resizedImage.uri ? resizedImage.uri.replace(/^file:\/\//, '') : '');

      // =========================
      // BASE64
      // =========================
      const base64 = await RNFS.readFile(
        resizedPath,
        'base64'
      );

      // =========================
      // CLEANUP
      // =========================
      await RNFS.unlink(resizedPath)
        .catch(() => { });

      const dataUri =
        `data:image/jpeg;base64,${base64}`;

      crashlytics().log('Photo capture success');

      // =========================
      // NAVIGATE
      // =========================
 navigation.navigate('attendance', {
  Base64dataUri: dataUri,
  capturedImage: displayUri,
  DashUserId,
  clientName: clientName || '',
});
    } catch (error) {

      console.log('CAMERA ERROR:', error);

      crashlytics().recordError(error);

      Alert.alert(
        'Camera Error',
        error?.message || 'Failed to capture image'
      );

    } finally {

      setIsCapturing(false);
    }
  };

  // =========================
  // UI
  // =========================
  return (
    <View style={styles.container}>

      {/* CAMERA */}
      {hasPermission && cameraReady ? (

        <Camera
          ref={cameraRef}
          style={styles.camera}
          cameraType={cameraType}
          flashMode="off"
          captureMode="photo"
        />

      ) : (

        <View style={styles.loaderContainer}>

          <ActivityIndicator
            size="large"
            color="#ffffff"
          />

          <Text style={styles.loadingText}>
            Initializing Camera...
          </Text>

        </View>
      )}

      {/* BACK BUTTON */}
      <TouchableOpacity
        onPress={goBack}
        style={[
          styles.backBtn,
          { top: insets.top + 10 }
        ]}
      >
        <Ionicons
          name="arrow-back"
          size={24}
          color="#fff"
        />
      </TouchableOpacity>

      {/* CAPTURE BUTTON */}
      <TouchableOpacity
        style={[
          styles.captureBtn,
          { bottom: BUTTON_BOTTOM_OFFSET }
        ]}
        onPress={takePhoto}
        disabled={isCapturing || loadingCamera}
      >
        <Text style={styles.btnText}>
          {isCapturing
            ? 'Processing...'
            : 'Take Photo'}
        </Text>
      </TouchableOpacity>

      {/* SWITCH CAMERA */}
      <TouchableOpacity
        onPress={switchCamera}
        disabled={loadingCamera}
        style={[
          styles.switchBtn,
          { bottom: BUTTON_BOTTOM_OFFSET }
        ]}
      >
        <Ionicons
          name="camera-reverse-outline"
          size={28}
          color="#fff"
        />
      </TouchableOpacity>

    </View>
  );
}

export default CameraScreen;

// =========================
// STYLES
// =========================

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#000',
  },

  camera: {
    flex: 1,
  },

  loaderContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },

  loadingText: {
    color: '#fff',
    marginTop: 15,
    fontSize: 16,
  },

  backBtn: {
    position: 'absolute',
    left: 15,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 30,
  },

  captureBtn: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
  },

  switchBtn: {
    position: 'absolute',
    right: 20,
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 30,
  },

  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});




