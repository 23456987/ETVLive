import { View, Text } from 'react-native'
import React from 'react'

const MainBodyComponent = ({ScreenTop,ScreenMiddle,ScreenBottom}) => {
  return (
   <View>
     <View> {ScreenTop}</View>
     <View>{ScreenMiddle}</View>
     <View>{ScreenBottom}</View>
   </View>
  )
}

export default MainBodyComponent