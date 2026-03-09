import React from 'react';
import { View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FOOTER_HEIGHT = 70;

const MainFooterComponent = ({ ScreenRight, ScreenMiddle, ScreenLeft }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={{ paddingBottom: insets.bottom }}>
      <LinearGradient
        colors={['#f03435', '#b21617']}
        start={{ x: 1, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          height: FOOTER_HEIGHT,
          marginHorizontal: 16,
          borderRadius: 35,
          justifyContent: 'center',
          paddingHorizontal: 24,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View>{ScreenRight}</View>
          <View>{ScreenMiddle}</View>
          <View>{ScreenLeft}</View>
        </View>
      </LinearGradient>
    </View>
  );
};

export default MainFooterComponent;
