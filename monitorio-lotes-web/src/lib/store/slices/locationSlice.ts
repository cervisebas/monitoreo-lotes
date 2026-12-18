import { createSlice } from '@reduxjs/toolkit';

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    error: '',
    heading: 0,
    accuracy: 0,
    latitude: 0,
    longitude: 0,
    permissions: false,
    deniedPermission: false,
    manualLocation: {
      enabled: false,
      accuracy: 0,
      latitude: 0,
      longitude: 0,
    },
  },
  reducers: {
    setError(state, val) {
      state.error = val.payload;
    },
    setCoordinates: (state, val) => {
      state.heading = val.payload['heading'];
      state.accuracy = val.payload['accuracy'];
      state.latitude = val.payload['latitude'];
      state.longitude = val.payload['longitude'];
    },
    enableManualCoordinates: (state) => {
      state.manualLocation.enabled = true;
    },
    disableManualCoordinates: (state) => {
      state.manualLocation.enabled = false;
    },
    setManualCoordinates: (state, val) => {
      state.manualLocation.accuracy = val.payload['accuracy'];
      state.manualLocation.latitude = val.payload['latitude'];
      state.manualLocation.longitude = val.payload['longitude'];
    },
    setPermissions(state, val) {
      state.permissions = val.payload;
    },
    deniedPermissions(state) {
      state.deniedPermission = true;
    },
  },
});

export const locationActions = locationSlice.actions;
export default locationSlice.reducer;
