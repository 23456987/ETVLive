import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { WebView } from 'react-native-webview';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveHeight,
  responsiveWidth,
  responsiveFontSize,
} from 'react-native-responsive-dimensions';

const CircularsWebView = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { Circularfilename, Circulartitle } = route.params;

  const [loading, setLoading] = useState(true);

  const isPDF = Circularfilename?.toLowerCase().endsWith('.pdf');

  const pdfUrl = `https://drive.google.com/viewerng/viewer?embedded=true&url=${encodeURIComponent(
    Circularfilename 
  )}`;

  const injectedJS = `
    const style = document.createElement('style');
    style.innerHTML = "img, iframe { width: 100% !important; height: 100% !important; object-fit: contain !important; background: white !important; } body { margin:0; background:white; }";
    document.head.appendChild(style);
    true;
  `;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      {/* ✅ STATUS BAR FIX FOR IOS + ANDROID */}
      <StatusBar
        barStyle="light-content"
        // translucent
        // backgroundColor="transparent"
      />

      {/* ✅ MAIN CONTAINER (REST OF UI) */}
      <View style={styles.container}>
        
        {/* 🔴 GRADIENT HEADER */}
        <LinearGradient
          colors={['#e3152f', '#c61b5e']}
          start={{ x: 1, y: 0 }}
          end={{ x: 1, y: 0.7 }}
          style={styles.header}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <Text numberOfLines={1} style={styles.headerTitle}>
            {Circulartitle}
          </Text>

          <View style={{ width: 24 }} />
        </LinearGradient>

        {/* 📄 VIEWER */}
        <View style={styles.viewerContainer}>
          <WebView
            source={{ uri: isPDF ? pdfUrl : Circularfilename }}
            style={styles.webview}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
            injectedJavaScript={injectedJS}
            javaScriptEnabled
            domStorageEnabled
            scalesPageToFit
            mixedContentMode="always"
            showsVerticalScrollIndicator={false}
          />

          {/* 🔄 LOADER */}
          {loading && (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color="#e3152f" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CircularsWebView;

const styles = StyleSheet.create({
  // 🔴 IMPORTANT: This controls STATUS BAR COLOR ON IOS
  safeArea: {
    flex: 1,
    backgroundColor: '#e3152f',
  },

  // ✅ MAIN CONTENT AREA
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveWidth(4),
    paddingVertical: responsiveHeight(1.5),
  },

  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: responsiveFontSize(2),
    fontWeight: '600',
    color: '#fff',
    marginHorizontal: 10,
  },

  viewerContainer: {
    flex: 1,
    margin: responsiveWidth(3),
    marginTop: responsiveHeight(1),
    backgroundColor: '#fff',

    borderRadius: 16,
    overflow: 'hidden',

    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.07)',

    elevation: 1,
  },

  webview: {
    flex: 1,
    backgroundColor: '#fff',
  },

  loader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
  },

  loadingText: {
    marginTop: 10,
    color: '#555',
  },
});