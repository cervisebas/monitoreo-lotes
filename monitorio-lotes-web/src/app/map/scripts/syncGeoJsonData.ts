import { PlotFileMetadata, PlotsApi } from '@/lib/api';

const METADATA_STORAGE_KEY = 'geojson-metadata';
const GEOJSON_STORAGE_KEY = 'geojson-data';

export async function syncGeoJsonData() {
  const metadata = await PlotsApi.getGeoJsonMetadata();
  const lastMetadataSaved = localStorage.getItem(METADATA_STORAGE_KEY);
  const lastMetadataSavedJson = JSON.parse(lastMetadataSaved ?? '{}') as PlotFileMetadata;

  if (lastMetadataSaved && lastMetadataSavedJson.modifiedAt === metadata.modifiedAt) {
    return JSON.parse(localStorage.getItem(GEOJSON_STORAGE_KEY) ?? '{}');
  }

  const geojson = await PlotsApi.getGeoJson();
  localStorage.setItem(METADATA_STORAGE_KEY, JSON.stringify(metadata));
  localStorage.setItem(GEOJSON_STORAGE_KEY, JSON.stringify(geojson));

  return geojson;
}
