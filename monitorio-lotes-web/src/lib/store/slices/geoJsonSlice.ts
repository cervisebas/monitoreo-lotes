import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PlotFeatureCollection } from '@/lib/api';

export interface GeoJsonState {
  data: PlotFeatureCollection | null;
}

const initialState: GeoJsonState = {
  data: null,
};

const geoJsonSlice = createSlice({
  name: 'geoJson',
  initialState,
  reducers: {
    setData(state, action: PayloadAction<PlotFeatureCollection>) {
      state.data = action.payload;
    },
    clearData(state) {
      state.data = null;
    },
  },
});

export const geoJsonActions = geoJsonSlice.actions;

export const selectGeoJsonData = (state: { geoJson: GeoJsonState }) =>
  state.geoJson.data;

export default geoJsonSlice.reducer;
