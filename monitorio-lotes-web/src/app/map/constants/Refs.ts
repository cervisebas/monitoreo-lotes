import { Map } from 'leaflet';
import { createRef } from 'react';
import { LoteActionsSheetRef } from '../panel/LoteActionsSheet';

export const refMap = createRef<Map>();
export const refLoteActionsSheet = createRef<LoteActionsSheetRef>();
