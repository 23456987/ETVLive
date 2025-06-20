import { View, Text } from 'react-native'
import React from 'react'
import NoInternetCon from '../../NetWorkFile/NoInternetCon'

const ScreenComponentView = ({ MainHeadingChild, MainBodyChild, MainBottomChild }) => {
  return (
    <View collapsable={false} style={{ flex: 1, }}>
      <NoInternetCon />
      {MainHeadingChild}
      {MainBodyChild}
      {MainBottomChild}

    </View>
  )
}

export default ScreenComponentView