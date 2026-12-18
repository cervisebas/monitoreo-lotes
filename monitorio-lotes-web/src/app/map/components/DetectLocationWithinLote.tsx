'use client';

import { useEffect } from 'react';
import type { PlotProperties } from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
  geoJsonActions,
  selectGeoJsonData,
} from '@/lib/store/slices/geoJsonSlice';
import {
  lotesUbicacionActions,
  selectLotesEnUbicacion,
} from '@/lib/store/slices/lotesUbicacionSlice';
import { syncGeoJsonData } from '../scripts/syncGeoJsonData';
import { isPointInsidePlot } from '../utils/isPointInsidePlot';

function areSameLotes(
  previous: PlotProperties[] | null,
  next: PlotProperties[] | null,
): boolean {
  if (previous === next) {
    return true;
  }

  if (!previous || !next || previous.length !== next.length) {
    return false;
  }

  return previous.every((lote, index) => lote.id === next[index]?.id);
}

export function DetectLocationWithinLote() {
  const dispatch = useAppDispatch();
  const geojson = useAppSelector(selectGeoJsonData);
  const lotesEnUbicacion = useAppSelector(selectLotesEnUbicacion);
  const { latitude, longitude, accuracy, manualLocation, permissions } = useAppSelector(
    (state) => state.location,
  );

  const usingManualLocation = manualLocation.enabled;
  const currentAccuracy = usingManualLocation
    ? manualLocation.accuracy
    : accuracy;
  const currentLatitude = usingManualLocation
    ? manualLocation.latitude
    : latitude;
  const currentLongitude = usingManualLocation
    ? manualLocation.longitude
    : longitude;
  const hasLocation = usingManualLocation || permissions;

  // Asegura que el GeoJSON esté disponible aunque el mapa aún no lo haya cargado.
  useEffect(() => {
    if (geojson) {
      return;
    }

    let active = true;

    syncGeoJsonData()
      .then((value) => {
        if (active) {
          dispatch(geoJsonActions.setData(value));
        }
      })
      .catch((error) => {
        console.error(error);
      });

    return () => {
      active = false;
    };
  }, [geojson, dispatch]);

  // Recalcula en tiempo real cada vez que cambia la ubicación o el GeoJSON.
  useEffect(() => {
    if (!geojson) {
      if (lotesEnUbicacion !== null) {
        dispatch(lotesUbicacionActions.clearLotesEnUbicacion());
      }
      return;
    }

    const coordinatesValid =
      hasLocation &&
      Number.isFinite(currentLatitude) &&
      Number.isFinite(currentLongitude);

    if (!coordinatesValid) {
      if (lotesEnUbicacion !== null) {
        dispatch(lotesUbicacionActions.clearLotesEnUbicacion());
      }
      return;
    }

    const lotes = geojson.features
      .filter((feature) =>
        isPointInsidePlot(currentLatitude, currentLongitude, feature, currentAccuracy),
      )
      .map((feature) => feature.properties);

    const nextLotes = lotes.length > 0 ? lotes : null;

    if (!areSameLotes(lotesEnUbicacion, nextLotes)) {
      dispatch(lotesUbicacionActions.setLotesEnUbicacion(nextLotes));
    }
  }, [
    geojson,
    hasLocation,
    currentAccuracy,
    currentLatitude,
    currentLongitude,
    lotesEnUbicacion,
    dispatch,
  ]);

  return null;
}
