
// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// export const AttendanceDetailsSliceapi = createAsyncThunk('Attendancedata/AttendancefetchData', async ({device_id}) => {
//   const response = await fetch("http://125.16.146.114/Etvb_hrms/api/attendancedetails", {
//     method: 'GET',
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify({
//       params: {
//         device_id: device_id,
//       },
//     }),
// });
// const json = await response.json();
// console.log('AttendanceDetailsSliceapi json :',json);
// return json;
// });



// const AttendanceDetailsSlice = createSlice({
//   name: 'Attendancedata',
//   initialState: {
//     Attendancedata: [],
//     Attendancestatus: 'idle',
//     Attendanceerror: null,
//   },
//   reducers: {},
//   extraReducers: (builder) => {
//     builder
//       .addCase(AttendanceDetailsSliceapi.pending, (state) => {
//         state.status = 'loading';
//       })
//       .addCase(AttendanceDetailsSliceapi.fulfilled, (state, action) => {
//         state.Attendancestatus = 'succeeded';
//         state.Attendancedata = action.payload.app_newsitems ; 
//       })
//       .addCase(AttendanceDetailsSliceapi.rejected, (state, action) => {
//         state.Attendancestatus = 'failed';
//         state.Attendanceerror = action.error.message;
//       });
//   },
// });

// export default AttendanceDetailsSlice.reducer;
import { View, Text } from 'react-native'
import React from 'react'

const AttendanceDetailsSliceapi = async() => {
  try {
    const response = await fetch("http://125.16.146.114/Etvb_hrms/api/attendancedetails", {
        method: 'GET',
        headers: headers,
    });
    console.log('response:',response);
    
    const json = await response.json();
    return json;
} catch (error) {
  console.log("AttendanceDetailsSliceapi", error);
}
}

export default AttendanceDetailsSliceapi