import Geolocation from '@react-native-community/geolocation';
import { PermissionsAndroid, Platform } from 'react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const fetchPosition = options => {
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      position => resolve(position),
      error => {
        console.log(
          `Geolocation error (enableHighAccuracy: ${options.enableHighAccuracy}):`,
          error,
        );
        resolve(null);
      },
      options,
    );
  });
};

const getLastPosition = () => {
  return new Promise(resolve => {
    if (typeof Geolocation.getLastKnownPosition === 'function') {
      Geolocation.getLastKnownPosition(
        position => resolve(position),
        error => {
          console.log('GetLastKnownPosition error:', error);
          resolve(null);
        },
      );
    } else {
      resolve(null);
    }
  });
};

const getCurrentLocation = async () => {
  const hasLocationPermission = async () => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 31) {
          const granted = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
            PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          ]);
          return (
            granted[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
              PermissionsAndroid.RESULTS.GRANTED ||
            granted[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] ===
              PermissionsAndroid.RESULTS.GRANTED
          );
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } else {
        const result = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
        return result === RESULTS.GRANTED;
      }
    } catch (err) {
      console.log('Permission request error:', err);
      return false;
    }
  };

  const permissionGranted = await hasLocationPermission();

  if (!permissionGranted) {
    console.log('❌ Location permission denied');
    return null;
  }

  // 1. Fast Path: Check Last Known Position first (< 50ms)
  let position = await getLastPosition();

  // 2. Fast Path: Try Low Accuracy / Network / Cached position (< 3s timeout, 60s max age)
  if (!position) {
    console.log('Last position unavailable. Trying fast low accuracy / cached fix...');
    position = await fetchPosition({
      enableHighAccuracy: false,
      timeout: 3000,
      maximumAge: 60000,
    });
  }

  // 3. Fallback: Try High Accuracy GPS with reduced timeout (5s)
  if (!position) {
    console.log('Fast fix failed. Retrying with high accuracy GPS...');
    position = await fetchPosition({
      enableHighAccuracy: true,
      timeout: 5000,
      maximumAge: 60000,
    });
  }

  if (!position) {
    console.log('❌ Failed to fetch location with all strategies');
    return null;
  }

  try {
    const { latitude, longitude } = position.coords;

    console.log('Latitude :', latitude);
    console.log('Longitude:', longitude);

    const address = await getAddressFromCoordinates(latitude, longitude);

    const location = {
      latitude,
      longitude,
      address,
    };

    console.log('Location Object:', JSON.stringify(location, null, 2));

    return location;
  } catch (error) {
    console.log('Location Processing Error:', error);
    return null;
  }
};

const fetchWithTimeout = async (url, options = {}, timeoutMs = 4000) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    // 1. Try Eenadu API with EXACT match (4s timeout)
    const urlExact = `https://api.eenadu.net/newmobileapis/getGEOOpenstreetmap.php?lat=${latitude}&lon=${longitude}&fetchtype=EXACT`;
    console.log('Reverse Geo URL (EXACT):', urlExact);

    try {
      let response = await fetchWithTimeout(urlExact, {}, 4000);
      let data = await response.json();

      if (data && !Array.isArray(data) && data.address && data.address.address) {
        console.log('Reverse Geo Success (EXACT):', data.address.address);
        return data.address;
      }
    } catch (e) {
      console.log('Reverse Geo EXACT failed or timed out:', e.message);
    }

    // 2. Fallback: Try Eenadu API without EXACT match (normal database lookup, 4s timeout)
    const urlNormal = `https://api.eenadu.net/newmobileapis/getGEOOpenstreetmap.php?lat=${latitude}&lon=${longitude}`;
    console.log('Reverse Geo URL (NORMAL):', urlNormal);

    try {
      let response = await fetchWithTimeout(urlNormal, {}, 4000);
      let data = await response.json();

      if (data && !Array.isArray(data) && data.address && data.address.address) {
        console.log('Reverse Geo Success (NORMAL):', data.address.address);
        return data.address;
      }
    } catch (e) {
      console.log('Reverse Geo NORMAL failed or timed out:', e.message);
    }

    // 3. Fallback: OpenStreetMap Nominatim Reverse Geocoding (4s timeout)
    const urlOsm = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
    console.log('Reverse Geo URL (OSM):', urlOsm);

    try {
      let response = await fetchWithTimeout(
        urlOsm,
        {
          headers: {
            'User-Agent': 'MyHrmsApp/1.0',
          },
        },
        4000,
      );
      let data = await response.json();

      if (data && data.display_name) {
        console.log('Reverse Geo Success (OSM):', data.display_name);
        return {
          address: data.display_name,
          ...data.address,
        };
      }
    } catch (e) {
      console.log('Reverse Geo OSM failed or timed out:', e.message);
    }
  } catch (error) {
    console.log('Reverse Geo Error:', error);
  }

  // 4. Final Fallback: Return coordinates so UI never gets stuck on "Fetching address..."
  console.log('Reverse Geo Fallback to coordinates');
  return {
    address: `Lat: ${latitude.toFixed(5)}, Lon: ${longitude.toFixed(5)}`,
  };
};

export default getCurrentLocation;