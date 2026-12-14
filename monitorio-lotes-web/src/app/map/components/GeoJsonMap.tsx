import React, { useEffect, useState } from 'react';
import { PlotFileMetadata, PlotsApi } from '@/lib/api';
import { GeoJSON } from 'react-leaflet';
import { refLoteActionsSheet } from '../constants/Refs';

const METADATA_STORAGE_KEY = 'geojson-metadata';
const GEOJSON_STORAGE_KEY = 'geojson-data';

export function GeoJsonMap() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [geojson, setGeojson] = useState<any | null>(null);

  const checkAndDownloadGeoJson = async () => {
    try {
      const metadata = await PlotsApi.getGeoJsonMetadata();
      const lastMetadataSaved = localStorage.getItem(METADATA_STORAGE_KEY);
      const lastMetadataSavedJson = JSON.parse(lastMetadataSaved ?? '{}') as PlotFileMetadata;

      if (lastMetadataSaved && lastMetadataSavedJson.modifiedAt === metadata.modifiedAt) {
        setGeojson(JSON.parse(localStorage.getItem(GEOJSON_STORAGE_KEY) ?? '{}'));
        return;
      }

      const geojson = await PlotsApi.getGeoJson();
      localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify(metadata));
      localStorage.setItem(GEOJSON_STORAGE_KEY, JSON.stringify(geojson));

      setGeojson(geojson);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    checkAndDownloadGeoJson();
  }, []);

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
}
