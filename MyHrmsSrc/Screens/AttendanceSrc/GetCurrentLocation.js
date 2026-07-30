import Geolocation from 'react-native-geolocation-service';
import { PermissionsAndroid, Platform } from 'react-native';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';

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
    console.log('❌ Location permission denied');
    return null;
  }

  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      async position => {
        try {
          const { latitude, longitude } = position.coords;

          console.log('Latitude :', latitude);
          console.log('Longitude:', longitude);

          const address = await getAddressFromCoordinates(
            latitude,
            longitude,
          );

          const location = {
            latitude,
            longitude,
            address,
          };

          console.log(
            'Location Object:',
            JSON.stringify(location, null, 2),
          );

          resolve(location);
        } catch (error) {
          console.log('Location Error:', error);
          resolve(null);
        }
      },
      error => {
        console.log('GPS Error:', error);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 25000,
        maximumAge: 15000,
      },
    );
  });
};

const getAddressFromCoordinates = async (latitude, longitude) => {
  try {
    // 1. Try Eenadu API with EXACT match
    const urlExact = `https://api.eenadu.net/newmobileapis/getGEOOpenstreetmap.php?lat=${latitude}&lon=${longitude}&fetchtype=EXACT`;
    console.log('Reverse Geo URL (EXACT):', urlExact);

    let response = await fetch(urlExact);
    let data = await response.json();

    if (data && !Array.isArray(data) && data.address && data.address.address) {
      console.log('Reverse Geo Success (EXACT):', data.address.address);
      return data.address;
    }

    // 2. Fallback: Try Eenadu API without EXACT match (normal database lookup)
    const urlNormal = `https://api.eenadu.net/newmobileapis/getGEOOpenstreetmap.php?lat=${latitude}&lon=${longitude}`;
    console.log('Reverse Geo URL (NORMAL):', urlNormal);

    response = await fetch(urlNormal);
    data = await response.json();

    if (data && !Array.isArray(data) && data.address && data.address.address) {
      console.log('Reverse Geo Success (NORMAL):', data.address.address);
      return data.address;
    }

    // 3. Fallback: OpenStreetMap Nominatim Reverse Geocoding
    const urlOsm = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;
    console.log('Reverse Geo URL (OSM):', urlOsm);

    response = await fetch(urlOsm, {
      headers: {
        'User-Agent': 'MyHrmsApp/1.0',
      },
    });
    data = await response.json();

    if (data && data.display_name) {
      console.log('Reverse Geo Success (OSM):', data.display_name);
      return {
        address: data.display_name,
        ...data.address,
      };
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