import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import IconMap from 'react-native-vector-icons/FontAwesome5';
import IconClose from 'react-native-vector-icons/Ionicons';
import { responsiveHeight, responsiveWidth } from 'react-native-responsive-dimensions';
import { useNavigation } from '@react-navigation/native';

const ApplicationDetailView = ({ Applicationappno, Applicationstartdate, Applicationpurpose, Applicationstatus, applicationType,
    Applicationstarttime, Applicationendtime, Applicationno_of_days, Applicationno_of_hrs, Applicationplace,Applicationenddate, Applicationreason,Applicationaddress,Applicationtodate,Applicationtourplace
}) => {
    // console.log('Applicationappno:', Applicationappno);

    const [modalVisible, setModalVisible] = useState(false);

    const RenderOnTourFlatListView = (
        <View
          style={{
            padding: 16,
            backgroundColor: '#fff',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: '#ccc',
          }}
        >
          {[
            { label: 'App No', value: Applicationappno },
            { label: 'Purpose', value: Applicationpurpose },
            { label: 'Start Date', value: Applicationstartdate },
            { label: 'To Date', value: Applicationtodate },
            { label: 'No of Days', value: Applicationno_of_days },
            { label: 'Tour Place', value: Applicationtourplace },
            { label: 'Status', value: Applicationstatus },
          ].map((row, index) => (
            <View key={index} style={{ flexDirection: 'row', marginBottom: 10 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 16, width: 120 }}>
                {row.label}
              </Text>
              <Text style={{ fontSize: 14, flex: 1 }}>{row.value}</Text>
            </View>
          ))}
        </View>
      ); 
  
    const RenderLeaveFlatListView = (
        <View
          style={{
            padding: 16,
            backgroundColor: '#fff',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: '#ccc',
          }}
        >
          {[
            { label: 'App No', value: Applicationappno },
            { label: 'Purpose', value: Applicationpurpose },
            { label: 'Start Date', value: Applicationstartdate },
            { label: 'End Date', value: Applicationenddate },
            { label: 'No of Days', value: Applicationno_of_days },
            { label: 'Reason', value: Applicationreason},
            { label: 'Address', value: Applicationaddress },
            { label: 'Status', value: Applicationstatus },
          ].map((row, index) => (
            <View key={index} style={{ flexDirection: 'row', marginBottom: 10 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 16, width: 120 }}>
                {row.label}
              </Text>
              <Text style={{ fontSize: 14, flex: 1 }}>{row.value}</Text>
            </View>
          ))}
        </View>
      );   

    const RenderOndutyFlatListView = (
        <View
          style={{
            padding: 16,
            backgroundColor: '#fff',
            borderRadius: 10,
            borderWidth: 1,
            borderColor: '#ccc',
          }}
        >
          {[
            { label: 'App No', value: Applicationappno },
            { label: 'Purpose', value: Applicationpurpose },
            { label: 'Start Date', value: Applicationstartdate },
            { label: 'Start Time', value: Applicationstarttime },
            { label: 'End Time', value: Applicationendtime },
            { label: 'No of Hours', value: Applicationno_of_hrs },
            { label: 'No of Days', value: Applicationno_of_days },
            { label: 'Place', value: Applicationplace },
            { label: 'Status', value: Applicationstatus },
          ].map((row, index) => (
            <View key={index} style={{ flexDirection: 'row', marginBottom: 10 }}>
              <Text style={{ fontWeight: 'bold', fontSize: 16, width: 120 }}>
                {row.label}
              </Text>
              <Text style={{ fontSize: 14, flex: 1 }}>{row.value}</Text>
            </View>
          ))}
        </View>
      );      
      
    return (
        <>
            <TouchableOpacity onPress={() => setModalVisible(true)}>
                <View
                    style={{
                        backgroundColor: '#fff',
                        borderRadius: 20,
                        borderColor: '#717278',
                        borderWidth: 1,
                        padding: 15,
                        margin: 20,
                        width: responsiveWidth(90),
                    }}
                >
                    <View style={{ marginBottom: 10 }}>
                        <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', width: 90 }}>Appno</Text>
                            <Text style={{ fontSize: 14, flex: 1 }}>{Applicationappno}</Text>
                        </View>

                        <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', width: 90 }}>Date </Text>
                            <Text style={{ fontSize: 14, flex: 1 }}>{Applicationstartdate}</Text>
                        </View>

                        <View style={{ flexDirection: 'row', marginBottom: 5 }}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', width: 90 }}>Purpose </Text>
                            <Text style={{ fontSize: 14, flex: 1 }}>{Applicationpurpose}</Text>
                        </View>

                        <View style={{ flexDirection: 'row' }}>
                            <Text style={{ fontSize: 16, fontWeight: 'bold', width: 90 }}>Status </Text>
                            <Text style={{ fontSize: 14, flex: 1 }}>{Applicationstatus}</Text>
                        </View>
                    </View>
                </View>
            </TouchableOpacity>


            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <View style={{
                        backgroundColor: '#fff',
                        height: responsiveHeight(60),
                        width: responsiveWidth(85),
                        borderRadius: 15,
                        padding: 20,
                        elevation: 10,
                    }}>
                        <TouchableOpacity style={{ alignSelf: 'flex-end' }} onPress={() => setModalVisible(false)}>
                            <IconClose name="close-circle-outline" size={35} color="#4674ed" style={{}} />
                        </TouchableOpacity>
                        <Text style={{
                            fontSize: 18, fontWeight: 'bold', marginBottom: 10, marginTop: -20,
                            alignItems: 'center',
                        }}>
                            {applicationType} Details
                        </Text>
                        {applicationType === 'On Duty' && RenderOndutyFlatListView}
                        {applicationType === 'Leave' && RenderLeaveFlatListView}
                        {applicationType === 'On Tour' && RenderOnTourFlatListView}
                    </View>
                </View>
            </Modal>
        </>
    );
};

export default ApplicationDetailView;
