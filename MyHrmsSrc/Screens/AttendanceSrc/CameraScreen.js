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
import { useNavigation, useRoute, useIsFocused } from '@react-navigation/native';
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
  console.log('DashUserId:', DashUserId);

  /* 🔑 BUTTON POSITION (MOVED UP) */
  const BUTTON_BOTTOM_OFFSET = insets.bottom + 40; // was +20

  /* ---------------- PERMISSION ---------------- */
  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  /* ---------------- CAMERA SWITCH ---------------- */
  const switchCamera = () => {
    setCameraPosition(prev => (prev === 'front' ? 'back' : 'front'));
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
      console.error('Camera error:', error);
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

      {/* Take Photo Button */}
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

      {/* Switch Camera Button */}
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
  captureBtn: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 30,
    elevation: 4,
  },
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


// import React, { useRef, useState, useEffect } from 'react';
// import {View, ActivityIndicator,TouchableOpacity,Text, StyleSheet,Platform,} from 'react-native';
// import {Camera,useCameraDevice, useCameraPermission,} from 'react-native-vision-camera';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import RNFS from 'react-native-fs';
// import Ionicons from 'react-native-vector-icons/Ionicons';
// import ImageResizer from 'react-native-image-resizer';


// function CameraScreen() {
//   const camera = useRef(null);
//   const [cameraPosition, setCameraPosition] = useState('front');
//   const device = useCameraDevice(cameraPosition);
//   const { hasPermission, requestPermission } = useCameraPermission();
//   const [imageBase64, setImageBase64] = useState(null);
//   // console.log('imageBase64:',imageBase64);
//   const navigation = useNavigation();
//   const route = useRoute();
//   const { DashUserId } = route.params || {};
// console.log('DashUserId:',DashUserId);

//   // Ask for permission on mount
//   useEffect(() => {
//     if (!hasPermission) {
//       requestPermission();
//     }
//   }, [hasPermission, requestPermission]);

//   const switchCamera = () => {
//     setCameraPosition((prev) => (prev === 'front' ? 'back' : 'front'));
//   };

//   const takePhoto = async () => {
//     if (!camera.current) {
//       console.log('No camera reference available');
//       return;
//     }

//     try {
//       const photo = await camera.current.takePhoto({
//         flash: 'off',
//       });

//       const photoUri = Platform.OS === 'android' ? `file://${photo.path}` : photo.path;
//       // console.log('Photo captured and saved:', photoUri);

//       const compressedImage = await ImageResizer.createResizedImage(
//         photoUri,
//         800, // width
//         800, // height
//         'JPEG',
//         50, // quality (0-100)
//         0 // rotation
//       );
//       const base64Image = await RNFS.readFile(compressedImage.uri, 'base64');

//       // console.log('Base64 Image:', base64Image);
//       const dataUri = `data:image/jpeg;base64,${base64Image}`;
//       setImageBase64(dataUri);

//       if (dataUri) {
//         navigation.navigate('attendance', {
//           Base64dataUri: dataUri,
//           capturedImage: photoUri,
//           DashUserId: DashUserId
//         });
//       } else {
//         Alert.alert('Something went wrong while punching in.');
//       }
//     } catch (error) {
//       console.error('Error taking photo:', error);
//     }
//   };

//   if (!device || !hasPermission) {
//     return (
//       <View style={styles.centered}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.cameraLayoutContainer}>
//       <Camera
//         style={styles.cameraPreview}
//         device={device}
//         isActive={true}
//         ref={camera}
//         photo={true}
//       />
//       <TouchableOpacity style={{ position: 'absolute', bottom: 15, alignSelf: 'center', backgroundColor: '#007AFF', paddingVertical: 14, paddingHorizontal: 24, borderRadius: 30, elevation: 4, }}
//         onPress={takePhoto}>
//         <Text style={styles.buttonText}>Take Photo</Text>
//       </TouchableOpacity>
//       <TouchableOpacity onPress={switchCamera} style={{ position: 'absolute', bottom: 20, right: 20, backgroundColor: '#007AFF', padding: 12, borderRadius: 25, elevation: 4, }}>
//         <Ionicons name="camera-reverse-outline" size={30} style={{ color: '#fff', }} />
//       </TouchableOpacity>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   cameraLayoutContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   cameraPreview: {
//     position: 'absolute',
//     width: '100%',
//     height: '100%',
//   },
//   centered: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   captureButton: {

//   },
//   switchButton: {
//     position: 'absolute', bottom: 20, right: 20, backgroundColor: '#FF9500', padding: 12, borderRadius: 25, elevation: 4,
//   },
//   buttonText: {
//     color: '#fff',
//     fontSize: 16,
//     fontWeight: '600',
//   },
// });

// export default CameraScreen;

