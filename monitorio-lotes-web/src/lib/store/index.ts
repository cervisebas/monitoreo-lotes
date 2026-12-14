import { configureStore } from '@reduxjs/toolkit';
import geoJsonReducer from './slices/geoJsonSlice';
import locationReducer from './slices/locationSlice';
import lotesUbicacionReducer from './slices/lotesUbicacionSlice';

export const makeStore = () => {
  return configureStore({
    reducer: {
      geoJson: geoJsonReducer,
      location: locationReducer,
      lotesUbicacion: lotesUbicacionReducer,
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
