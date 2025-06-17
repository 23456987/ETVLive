import { View, Text,TouchableOpacity, Image } from 'react-native'
import React from 'react'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';


const DashBoardView = ({DashUserId,DashEmpName,Dashdesignation,Dashdepartment,Dashunit,DashFilepath}) => {
    
    console.log('DashFilepath:',DashFilepath);
    
  return (
   <View style={{ flex: 1, marginTop: 30, }}>
<View style={{ borderWidth: 2, width: responsiveWidth(93), height: responsiveHeight(14), borderRadius: 30, borderColor: '#4674ed', justifyContent: 'center', alignSelf: 'center' }}>
    <View style={{ margin: 20 }}>
        <View style={{ flexDirection: 'row', }}>
            <View style={{  width: responsiveWidth(22), height: responsiveWidth(22), borderRadius: responsiveWidth(20), }}>
                <Image style={{ width: responsiveWidth(22), height: responsiveWidth(22),borderRadius: responsiveWidth(20),}}
                source={{ uri: DashFilepath }}
                />
            </View>
            <View style={{ marginLeft: 10 }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', width: responsiveWidth(60), color: '#ffcc00',fontFamily: 'Poppins-Bold',marginTop:10 }}>{DashEmpName} ({DashUserId})</Text>
                {/* <Text style={{ fontSize: 17, marginTop: 10, }}>Employee Code: {DashUserId}</Text> */}
                  <Text style={{ fontSize: 17, marginTop: 10, }}>{Dashdesignation}</Text>

            </View>
        </View>
        {/* <Text style={{ fontSize: 17, marginTop: 10, }}>Designation : {Dashdesignation}</Text> */}
        {/* <Text style={{ fontSize: 17, marginTop: 10,}}>Department: {Dashdepartment}/{Dashunit}</Text> */}
    </View>
</View>

</View> 

    
  )
}

export default DashBoardView

