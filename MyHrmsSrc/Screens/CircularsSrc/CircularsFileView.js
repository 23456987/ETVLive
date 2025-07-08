import React from 'react';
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

  // crude file‑type check
  const isPDF = Circularfilename?.toLowerCase().trim().endsWith('.pdf');

  return (
    <SafeAreaView style={styles.container}>
      {/* header */}
      <View style={styles.headerRow}>
        <Text numberOfLines={2} style={styles.title}>
          {Circulartitle}
        </Text>

        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => navigation.navigate('circulars')}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <IconClose name="close-circle-outline" size={35} color="#4674ed" />
        </TouchableOpacity>
      </View>

      {/* web view */}
      <WebView
        source={{
          uri: isPDF
            ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
                Circularfilename
              )}`
            : Circularfilename,
        }}
        startInLoadingState
        renderLoading={() => (
          <ActivityIndicator size="large" style={styles.loader} />
        )}
        style={styles.webview}
      />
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
  closeBtn: { position: 'absolute', right: 10, top: 10, zIndex: 1 },
  webview: { flex: 1, marginHorizontal: 10 },
  loader: { marginTop: 20 },
});

export default CircularsWebView;
