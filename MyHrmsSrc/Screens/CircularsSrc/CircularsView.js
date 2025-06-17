import { View, Text, TouchableOpacity } from 'react-native'
import React from 'react'
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';


const CircularsView = ({Circulartitle,Circularentrydate,Circularfilename,Circularcatg}) => {
    const navigation=useNavigation();
  return (
      <View style={{   }}>
                <TouchableOpacity onPress={()=>{navigation.navigate("circularsfileview",{Circularfilename:Circularfilename,Circularcatg:Circularcatg,Circulartitle:Circulartitle})}}>
                <View style={{
                    flexDirection: 'row', alignItems: 'center', borderColor: '#717278', borderWidth: 1, backgroundColor: '#fff',
                    height: responsiveHeight(10), width: responsiveWidth(90), borderRadius: 20,
                    paddingHorizontal: 10, marginTop: 20, marginVertical: 10, margin: 20
                }}>
                    <Icons name="calendar-alt" size={25} color="#4674ed" style={{}} />
                    <View style={{ marginLeft: 20 }}>
                        <Text style={{ fontSize: 18, }}>{Circularentrydate}</Text>
                        <Text style={{ fontSize: 16, color: "#4674ed" ,width: responsiveWidth(70)}}>{Circulartitle}</Text>
                    </View>
                </View>
                </TouchableOpacity>
            </View>
  )
}

export default CircularsView