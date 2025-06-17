import { View, Text } from 'react-native'
import React from 'react'
import {
  responsiveHeight,
  responsiveWidth
} from "react-native-responsive-dimensions";
import LinearGradient from "react-native-linear-gradient";

const MainHeaderComponent = ({ ScreenRight, ScreenLeft }) => {
  return (
    
    <LinearGradient
    colors={["#e3152f", "#c61b5e"]}
      start={{ x: 1, y: 0 }}
      end={{ x: 1.0, y: 0.7 }}
      collapsable={true}
      style={{
        width: responsiveWidth(102), height: responsiveHeight(9),
        justifyContent: 'space-around', alignSelf: 'center', marginHorizontal: 2,
        paddingHorizontal: 5, paddingVertical: 2,
        // borderBottomEndRadius: 25, borderBottomLeftRadius: 25, borderBottomRightRadius: 25, borderBottomStartRadius: 25,
        // borderTopEndRadius: 25, borderTopLeftRadius: 25, borderTopRightRadius: 25, borderTopStartRadius: 25,

     }}>
      <View collapsable={true} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 2, marginVertical: 2, paddingHorizontal: 2, paddingVertical: 2, }}>
        <View>{ScreenRight}</View>

        <View>{ScreenLeft}</View>

      </View>
   </LinearGradient>
  )
}

export default MainHeaderComponent