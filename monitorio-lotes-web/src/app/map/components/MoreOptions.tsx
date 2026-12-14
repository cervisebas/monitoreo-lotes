import React, { useRef } from 'react';
import { MoreOptionsSheet, MoreOptionsSheetRef } from '../panel/MoreOptionsSheet';
import { refDialogLoading } from '@/lib/global/Refs';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import { PlotsApi } from '@/lib/api';
import { refGeoJsonMap, refMarker } from '../constants/Refs';
import { syncGeoJsonData } from '../scripts/syncGeoJsonData';

export function MoreOptions() {
  const refMoreOptionsSheet = useRef<MoreOptionsSheetRef>(null);

  const moveAllShapes = async () => {
    refMoreOptionsSheet.current?.close();
    refDialogLoading.current?.open({ message: 'Espere por favor...' });

    try {
      const location = refMarker.current?.getLatLng();
      if (!location) {
        return;
      }

      console.info(`Moviendo cerca de: ${location.lat}, ${location.lng}`);
      await PlotsApi.movePlots(location.lat, location.lng);

      try {
        await syncGeoJsonData();
        refGeoJsonMap.current?.reload();
      } catch (error) {
        console.error(error);
      }
    } catch (error) {
      console.error(error);
    } finally {
      refDialogLoading.current?.close();
    }
  };

  return (
    <React.Fragment>
      <button
        className={'absolute z-60 top-0 right-0 m-6 p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-400 active:bg-indigo-800'}
        onClick={() => refMoreOptionsSheet.current?.open()}
      >
        <FontAwesomeIcon
          icon={faEllipsisVertical}
          size={'sm'}
        />
      </button>

      <MoreOptionsSheet
        ref={refMoreOptionsSheet}
        moveAllShapes={moveAllShapes}
      />
    </React.Fragment>
  );
}
