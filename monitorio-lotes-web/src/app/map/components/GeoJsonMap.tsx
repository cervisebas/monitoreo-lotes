import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { GeoJSON } from 'react-leaflet';
import { refLoteActionsSheet } from '../constants/Refs';
import { syncGeoJsonData } from '../scripts/syncGeoJsonData';

export interface GeoJsonMapRef {
  reload(): void;
}

export const GeoJsonMap = forwardRef(function (_props: object, ref: React.Ref<GeoJsonMapRef>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [geojson, setGeojson] = useState<any | null>(null);

  const checkAndDownloadGeoJson = () => {
    syncGeoJsonData()
      .then((value) => {
        setGeojson(value);
      })
      .catch((error) => {
        console.error(error);
      });
  };

  useEffect(() => {
    checkAndDownloadGeoJson();
  }, []);

  useImperativeHandle(ref, () => ({
    reload() {
      checkAndDownloadGeoJson();
    },
  }));

  return (
    <React.Fragment>
      {geojson && (
        <GeoJSON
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
