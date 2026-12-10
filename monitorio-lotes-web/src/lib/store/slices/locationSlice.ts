import { createSlice } from '@reduxjs/toolkit';

const locationSlice = createSlice({
  name: 'location',
  initialState: {
    latitude: 0,
    longitude: 0,
    permissions: false,
  },
  reducers: {
    setCoordinates: (state, val) => {
      state.latitude = val.payload['latitude'];
      state.longitude = val.payload['longitude'];
    },
    setPermissions(state, val) {
      state.permissions = val.payload;
    },
  },
});

export const locationActions = locationSlice.actions;
export default locationSlice.reducer;
