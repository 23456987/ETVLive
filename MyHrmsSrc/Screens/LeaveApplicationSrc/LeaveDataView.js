import { View, Text } from 'react-native'
import React from 'react'

const LeaveDataView = ({Leavetoday_date,Leavetoday_dt}) => {
  return (
    <View>
         <Text>{Leavetoday_date}</Text>
      <Text>{Leavetoday_dt}</Text>
    </View>
  )
}

export default LeaveDataView