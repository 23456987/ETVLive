import React from 'react';
import { View, StatusBar, Platform } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {
  responsiveHeight,
  responsiveWidth,
} from 'react-native-responsive-dimensions';

const STATUS_BAR_HEIGHT = Platform.OS === 'android'
  ? StatusBar.currentHeight || 24
  : 44;

const HEADER_CONTENT_HEIGHT = responsiveHeight(5);

const MainHeaderComponent = ({ ScreenRight, ScreenLeft }) => {
  return (
    <>
      {/* Status bar */}
      <StatusBar
        barStyle="light-content"
      // backgroundColor="#e3152f"         
      // translucent={false}
      />

      {/* Header */}
      <LinearGradient
        colors={['#e3152f', '#c61b5e']}
        start={{ x: 1, y: 0 }}
        end={{ x: 1, y: 0.7 }}
        style={{
          width: responsiveWidth(100),
          paddingTop: STATUS_BAR_HEIGHT,
          height: STATUS_BAR_HEIGHT + HEADER_CONTENT_HEIGHT,
        }}
      ><View
        style={{
          height: HEADER_CONTENT_HEIGHT,
          paddingHorizontal: responsiveWidth(4),
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
          {/* LEFT: Dashboard */}
          <View style={{ flex: 1, alignItems: 'flex-start' }}>
            {ScreenRight}
          </View>

          {/* RIGHT: Icons / Profile */}
          <View style={{ alignItems: 'flex-end' }}>
            {ScreenLeft}
          </View>
        </View>

      </LinearGradient>
    </>
  );
};

export default MainHeaderComponent;
