import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Text, View,BackHandler,Alert } from 'react-native';
import SplashScreen from './SplashSrc/SplashScreen';
import LoginScreen from './LoginSrc/LoginScreen';
import ScreenComponentView from './MainScreenComponent/ScreenComponentView';
import ProfileScreen from './ProfileSrc/ProfileScreen';
import OnDutyScreen from './OnDutysrc/OnDutyScreen';
import LeaveAppilication from './LeaveApplicationSrc/LeaveApplication';
import OnTourScreen from './OnTourSrc/OnTourScreen';
import DashBoardScreen from './DashBoardSrc/DashBoardScreen';
import AttendanceScreen from './AttendanceSrc/AttendanceScreen';
import AttendanceDetailsScreen from './AttendanceDetailsSrc/AttendanceDetailsScreen';
import CircularsScreen from './CircularsSrc/CircularsScreen';
import LockScreen from './LockSrc/LockScreen';
import CameraScreen from './AttendanceSrc/CameraScreen';
import SideMenuScreen from './SideMenuSrc/SideMenuScreen';
import PunchScreen from './PunchSrc/PunchScreen';
import OnDutyDetails from './OnDutysrc/OnDutyDetails';
import CircularsFileView from './CircularsSrc/CircularsFileView';
import Onleavedetails from './DetailsSrc/OnLeaveDetails';
import OnDutyDetail from './OnDutysrc/OnDutyDetail';
import ApplicationDetail from './ApplicationDetails/ApplicationDetail';
// import ApplicationMoreDetails from './ApplicationDetails/ApplicationMoreDetails';
import { NativeModules } from 'react-native';
import TestScreen from './TestScreen';

const Stack = createStackNavigator();

const { DevSettingsModule } = NativeModules;

const NavigationScreen = () => {

  //  React.useEffect(() => {
  //   const checkDevSettings = async () => {
  //     try {
  //       const devOptionsEnabled = await DevSettingsModule.isDeveloperOptionsEnabled();
  //       const usbDebuggingEnabled = await DevSettingsModule.isUsbDebuggingEnabled();

  //       console.log('Dev Options Enabled:', devOptionsEnabled);
  //       console.log('USB Debugging Enabled:', usbDebuggingEnabled);

  //       if (devOptionsEnabled || usbDebuggingEnabled) {
  //         Alert.alert(
  //           "Security Alert",
  //           "You Have Enabled Developer Option/USB debugging on your phone. Please disable both.",
  //           [
  //             {
  //               text: "Ok",
  //               onPress: () => {
  //                 BackHandler.exitApp(); // Exit app
  //               }
  //             }
  //           ],
  //           { cancelable: false }
  //         );
  //       }
  //     } catch (error) {
  //       console.warn("Error checking developer settings:", error);
  //     }
  //   };

  //   checkDevSettings();
  // }, []);

  return (
    <ScreenComponentView
      MainBodyChild={
        <Stack.Navigator>
          {/* <Stack.Screen name="lock" component={LockScreen} options={{ headerShown: false }} /> */}

          <Stack.Screen name="splash" component={SplashScreen} options={{ headerShown: false }} />
          <Stack.Screen name="login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="dashboard" component={DashBoardScreen} options={{ headerShown: false }} />

          <Stack.Screen name="attendance" component={AttendanceScreen} options={{ headerShown: false }} />
          <Stack.Screen name="attendancedetails" component={AttendanceDetailsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="circulars" component={CircularsScreen} options={{ headerShown: false }} />
          <Stack.Screen name="circularsfileview" component={CircularsFileView} options={{ headerShown: false }} />

          <Stack.Screen name="punch" component={PunchScreen} options={{ headerShown: false }} />
          <Stack.Screen name='ondutydetails' component={OnDutyDetails} options={{ headerShown: false }} />
          <Stack.Screen name='ondutydetail' component={OnDutyDetail} options={{ headerShown: false }} />

          <Stack.Screen name='onleavedetails' component={Onleavedetails} options={{ headerShown: false }} />
          <Stack.Screen name='applicationdetail' component={ApplicationDetail} options={{ headerShown: false }} />
          {/* <Stack.Screen name='applicationmoredetails' component={ApplicationMoreDetails} options={{ headerShown: false }} /> */}

          <Stack.Screen name="profile" component={ProfileScreen} options={{ headerShown: false }} />
          <Stack.Screen name='onduty' component={OnDutyScreen} options={{ headerShown: false }} />
          <Stack.Screen name='ontour' component={OnTourScreen} options={{ headerShown: false }} />

          <Stack.Screen name='leaveapplication' component={LeaveAppilication} options={{ headerShown: false }} />

          <Stack.Screen name='camera' component={CameraScreen} options={{ headerShown: false }} />
          <Stack.Screen name='sidemenu' component={SideMenuScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Test" component={TestScreen} options={{ headerShown: false }} />

        </Stack.Navigator>
      }
    />
  );
};

export default NavigationScreen;
