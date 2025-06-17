import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Linking, Button } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { WebView } from 'react-native-webview';

const CircularsWebView = () => {
  const route = useRoute();
  const { Circularfilename, Circulartitle } = route.params;

  const isPDF = Circularfilename.toLowerCase().endsWith('.pdf');

  return (
    <View style={styles.container}>
      <Text style={styles.header}>{Circulartitle}</Text>

      {isPDF ? (
        <WebView
          source={{
            uri: `https://docs.google.com/gview?embedded=true&url=${Circularfilename}`,
          }}
          startInLoadingState={true}
          renderLoading={() => (
            <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
          )}
          style={styles.webview}
        />
      ) : (
        <WebView
          source={{ uri: Circularfilename }}
          startInLoadingState={true}
          renderLoading={() => (
            <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
          )}
          style={styles.webview}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 40,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    paddingHorizontal: 10,
  },
  webview: {
    flex: 1,
    marginHorizontal: 10,
  },
  loader: {
    marginTop: 20,
  },
  buttonContainer: {
    padding: 10,
  },
});

export default CircularsWebView;
