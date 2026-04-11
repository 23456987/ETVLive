import Geolocation from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const getCurrentLocation = async () => {
  const hasLocationPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const result = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
      return result === RESULTS.GRANTED;
    }
  };

  const permissionGranted = await hasLocationPermission();
  if (!permissionGranted) {
    // console.log("Location permission not granted");
    return null; // Return null to signal location not available
  }

  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      async position => {
        try {
          const { latitude, longitude } = position.coords;
          const address = await getAddressFromCoordinates(latitude, longitude);
          resolve({ latitude, longitude, address });
        } catch (error) {
          // console.log('Getting location error in getCurrentLocation: ', error);
          resolve(null); // Return null if address fails
        }
      },
      error => {
        // console.log('Error getting location in getCurrentLocation: ', error);
        resolve(null); // Return null instead of infinite retry
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    );
  });
};

const getAddressFromCoordinates = async (latitude, longitude) => {
  const EXACT = EXACT
  try {
    const response = await fetch(
      // `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
      `https://api.eenadu.net/newmobileapis/getGEOOpenstreetmap.php?lat=${latitude}&lon=${longitude}&fetchtype=EXACT`
    );
    if (!response.ok) {
      // console.log(`HTTP error! status in getAddressFromCoordinates: ${response.status}`);
    }
    const data = await response.json();
    // console.log('data:', data.address.address);
    return data.address;
  } catch (error) {
    // console.log('Error fetching address in getAddressFromCoordinates: ', error);
    return null;
  }
};

export default getCurrentLocation;
