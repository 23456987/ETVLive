import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import IconClose from 'react-native-vector-icons/Ionicons';

const CircularsWebView = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { Circularfilename, Circulartitle } = route.params;

  const [loading, setLoading] = useState(true);

  const isPDF = Circularfilename?.toLowerCase().trim().endsWith('.pdf');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <Text numberOfLines={2} style={styles.title}>
          {Circulartitle}
        </Text>

       <TouchableOpacity
  style={styles.closeBtn}
  onPress={() => navigation.goBack()}
  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
>
  <IconClose name="close-circle-outline" size={35} color="#4674ed" />
</TouchableOpacity>

      </View>

      {/* WebView */}
      <View style={{ flex: 1 }}>
        <WebView
          source={{
            uri: isPDF
              ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
                  Circularfilename
                )}`
              : Circularfilename,
          }}
          onLoadStart={() => setLoading(true)}
          onLoadEnd={() => setLoading(false)}
          style={styles.webview}
        />

        {/* Center Loader */}
        {loading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color="#4674ed" />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 10,
    marginBottom: 5,
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingRight: 45,
  },
  closeBtn: {
    position: 'absolute',
    right: 10,
    top: 10,
    zIndex: 2,
  },

  webview: {
    flex: 1,
    marginHorizontal: 10,
  },

  loaderOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.6)', // optional
    zIndex: 5,
  },
});

export default CircularsWebView;
