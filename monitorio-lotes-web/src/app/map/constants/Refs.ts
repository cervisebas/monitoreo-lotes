import { Map, Marker } from 'leaflet';
import { createRef } from 'react';
import { LoteActionsSheetRef } from '../panel/LoteActionsSheet';
import { GeoJsonMapRef } from '../components/GeoJsonMap';

export const refMap = createRef<Map>();
export const refMarker = createRef<Marker>();
export const refGeoJsonMap = createRef<GeoJsonMapRef>();
export const refLoteActionsSheet = createRef<LoteActionsSheetRef>();
