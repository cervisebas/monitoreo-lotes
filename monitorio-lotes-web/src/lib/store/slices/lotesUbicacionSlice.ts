import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { PlotProperties } from '@/lib/api';

export interface LotesUbicacionState {
  /** Lotes que contienen la ubicación actual, o `null` si está fuera. */
  lotes: PlotProperties[] | null;
}

const initialState: LotesUbicacionState = {
  lotes: null,
};

const lotesUbicacionSlice = createSlice({
  name: 'lotesUbicacion',
  initialState,
  reducers: {
    setLotesEnUbicacion(state, action: PayloadAction<PlotProperties[] | null>) {
      state.lotes = action.payload;
    },
    clearLotesEnUbicacion(state) {
      state.lotes = null;
    },
  },
});

export const lotesUbicacionActions = lotesUbicacionSlice.actions;

export const selectLotesEnUbicacion = (state: {
  lotesUbicacion: LotesUbicacionState;
}) => state.lotesUbicacion.lotes;

export const selectEstaDentroDeAlgunLote = (state: {
  lotesUbicacion: LotesUbicacionState;
}) => (state.lotesUbicacion.lotes?.length ?? 0) > 0;

export default lotesUbicacionSlice.reducer;
