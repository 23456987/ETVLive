// import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// // Async thunk for login
// export const loginUserApiCalling = createAsyncThunk('auth/loginUser', async ({ user, pwd }) => {
//     const response = await fetch("http://125.16.146.114/Etvb_hrms/api/Login", {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//             device: "android",
//             params: {
//                 username: user,
//                 password: pwd,
//                 device_id: "123456", // Replace with actual device ID
//             },
//         }),
//     });

//     const data = await response.json();
//     if (data.status === 1) {
//         return data; // Success
//     } else {
//         throw new Error(data.message || "Login failed");
//     }
// });

// const LoginSliceApi = createSlice({
//     name: 'auth',
//     initialState: {
//         userData: null,
//         loading: false,
//         error: null,
//     },
//     reducers: {
//         logout: (state) => {
//             state.userData = null;
//         },
//     },
//     extraReducers: (builder) => {
//         builder
//             .addCase(loginUser.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })
//             .addCase(loginUser.fulfilled, (state, action) => {
//                 state.loading = false;
//                 state.userData = action.payload;
//             })
//             .addCase(loginUser.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.error.message;
//             });
//     },
// });

// export const { logout } = LoginSliceApi.actions;
// export default LoginSliceApi.reducer;
