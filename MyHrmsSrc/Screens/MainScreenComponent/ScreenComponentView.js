import { View, Text } from 'react-native'
import React from 'react'

const ScreenComponentView = ({MainHeadingChild,MainBodyChild,MainBottomChild}) => {
  return (
    <View collapsable={false} style={{ flex: 1,}}>
           {MainHeadingChild}
           {MainBodyChild}
           {MainBottomChild}
    
    </View>
  )
}

export default ScreenComponentView