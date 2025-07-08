import { View, Text, TouchableOpacity } from 'react-native';
import React from 'react';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import Icons from 'react-native-vector-icons/FontAwesome5';
import { useNavigation } from '@react-navigation/native';

const CircularsView = ({Circulartitle,Circularentrydate,Circularfilename,Circularcatg}) => {
    const navigation=useNavigation();
  return (
    <TouchableOpacity onPress={()=>{navigation.navigate("circularsfileview",{Circularfilename:Circularfilename,Circularcatg:Circularcatg,Circulartitle:Circulartitle})}}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          borderColor: '#717278',
          borderWidth: 1,
          backgroundColor: '#fff',
          minHeight: responsiveHeight(10),   // card can grow past this
          width: responsiveWidth(90),
          borderRadius: 20,
          paddingHorizontal: 10,
          paddingVertical: 10,
          marginVertical: 10,
          alignSelf: 'center',
        }}>
        <Icons name="calendar-alt" size={25} color="#4674ed" style={{alignSelf: 'center',}}/>
        <View style={{ marginLeft: 20, flex: 1 }}>
          <Text style={{ fontSize: 18 }}>{Circularentrydate}</Text>
          <Text
            style={{
              fontSize: 16,
              color: '#4674ed',
              flexWrap: 'wrap', // allow multi-line title
            }}>
            {Circulartitle}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default CircularsView;
