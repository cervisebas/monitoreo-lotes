'use client';

import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
} from 'react';
import { GeoJSON } from 'react-leaflet';
import { refLoteActionsSheet } from '../constants/Refs';
import { syncGeoJsonData } from '../scripts/syncGeoJsonData';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import {
  geoJsonActions,
  selectGeoJsonData,
} from '@/lib/store/slices/geoJsonSlice';

export interface GeoJsonMapRef {
  reload(): void;
}

export const GeoJsonMap = forwardRef(function (
  _props: object,
  ref: React.Ref<GeoJsonMapRef>,
) {
  const dispatch = useAppDispatch();
  const geojson = useAppSelector(selectGeoJsonData);

  const checkAndDownloadGeoJson = useCallback(() => {
    syncGeoJsonData()
      .then((value) => {
        dispatch(geoJsonActions.setData(value));
      })
      .catch((error) => {
        console.error(error);
      });
  }, [dispatch]);

  useEffect(() => {
    checkAndDownloadGeoJson();
  }, [checkAndDownloadGeoJson]);

  useImperativeHandle(ref, () => ({
    reload() {
      checkAndDownloadGeoJson();
    },
  }));

  return (
    <React.Fragment>
      {geojson && (
        <GeoJSON
          key={JSON.stringify(geojson)}
          data={geojson}
          style={{
            color: '#3388ff',
            weight: 2,
            fillOpacity: 0.2,
          }}
          eventHandlers={{
            click: (event) => {
              const layer = event.layer;
              const properties = layer.feature?.properties;

              if (properties) {
                refLoteActionsSheet.current?.open(properties);
              }
            },
          }}
        />
      )}
    </React.Fragment>
  );
});
