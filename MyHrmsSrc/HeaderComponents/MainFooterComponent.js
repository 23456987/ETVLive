import React from "react";
import { View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import {
  responsiveHeight,
  responsiveWidth,
} from "react-native-responsive-dimensions";

const MainFooterComponent = ({ ScreenRight, ScreenLeft, ScreenMiddle }) => {
  return (
    <LinearGradient
      colors={["#f03435", "#b21617"]}
      start={{ x: 1, y: 0 }}
      end={{ x: 1.0, y: 1 }}
      style={{
        marginBottom: 10,
        width: responsiveWidth(95),
        height: responsiveHeight(8),
        justifyContent: "space-around",
        alignSelf: "center",
        marginHorizontal: 2,
        paddingHorizontal: 5,
        paddingVertical: 2,
        borderRadius: 25,
      }}
    >
      <View
        collapsable={true}
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginHorizontal: 2,
          marginVertical: 2,
          paddingHorizontal: 2,
          paddingVertical: 2,
        }}
      >
        <View>{ScreenRight}</View>
        <View>{ScreenMiddle}</View>
        <View>{ScreenLeft}</View>
      </View>
    </LinearGradient>
  );
};

export default MainFooterComponent;
