import { PlotFeatureCollection, PlotFileMetadata, PlotsApi } from '@/lib/api';

const METADATA_STORAGE_KEY = 'geojson-metadata';
const GEOJSON_STORAGE_KEY = 'geojson-data';

let pendingRequest: Promise<PlotFeatureCollection> | null = null;

async function loadGeoJsonData(): Promise<PlotFeatureCollection> {
  try {
    const metadata = await PlotsApi.getGeoJsonMetadata();
    const lastMetadataSaved = localStorage.getItem(METADATA_STORAGE_KEY);
    const lastMetadataSavedJson = JSON.parse(
      lastMetadataSaved ?? '{}',
    ) as PlotFileMetadata;

    if (
      lastMetadataSaved &&
      lastMetadataSavedJson.modifiedAt === metadata.modifiedAt
    ) {
      const cachedGeoJson = JSON.parse(
        localStorage.getItem(GEOJSON_STORAGE_KEY) ?? 'null',
      ) as PlotFeatureCollection | null;

      if (Array.isArray(cachedGeoJson?.features)) {
        return cachedGeoJson;
      }
    }

    const geojson = await PlotsApi.getGeoJson();
    localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify(metadata));
    localStorage.setItem(GEOJSON_STORAGE_KEY, JSON.stringify(geojson));

    return geojson;
  } catch (error) {
    console.error(error);

    const lastMetadataSaved = localStorage.getItem(METADATA_STORAGE_KEY);
    const lastGeojsonSaved = localStorage.getItem(GEOJSON_STORAGE_KEY);

    if (lastMetadataSaved && lastGeojsonSaved) {
      return JSON.parse(lastGeojsonSaved);
    }

    throw error;
  }
}

/**
 * Obtiene el GeoJSON de lotes (desde caché si no cambió) y reutiliza la misma
 * petición mientras hay una en curso, para que varios consumidores puedan
 * llamarlo sin duplicar descargas.
 */
export function syncGeoJsonData(): Promise<PlotFeatureCollection> {
  if (!pendingRequest) {
    pendingRequest = loadGeoJsonData().finally(() => {
      pendingRequest = null;
    });
  }

  return pendingRequest;
}
