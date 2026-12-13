'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLocationCrosshairs } from '@fortawesome/free-solid-svg-icons';
import { useGeolocation } from '../hooks/useGeolocation';
import { LoadingActivity, StatusMessage } from '@/lib/components';
import { MapIcon } from '../constants/MapIcon';
import { Map, Marker as NativeMarker } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/map.css';

export default function ClientMapContent() {
  const {
    watching,
    error,
    heading,
    latitude,
    longitude,
    requesting,
    requestPermission,
    showPermissionPrompt,
  } = useGeolocation();

  const refMap = useRef<Map>(null);
  const refMarker = useRef<NativeMarker>(null);


  const permissionPending = showPermissionPrompt && !watching;
  const showRequestCard = permissionPending && !requesting;
  const showRequestLoading = permissionPending && requesting;

  useEffect(() => {
    setTimeout(() => {
      if (watching) {
        console.log(refMap.current);
        refMap.current?.flyTo(
          {
            lat: latitude,
            lng: longitude,
          },
          15,
          {
            animate: true,
          },
        );
      }
    }, 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watching]);

  useEffect(() => {
    const element = refMarker.current?.getElement();
    element?.style.setProperty('--heading', `${heading}deg`);
  }, [heading]);

  return (
    <div className={'size-full relative overflow-hidden'}>
      {!watching && !error && !permissionPending && (
        <div
          className={
            'flex size-full items-center justify-center absolute top-0 left-0 z-60 bg-white/75'
          }
        >
          <LoadingActivity label={'Obteniendo ubicación...'} size={'lg'} />
        </div>
      )}

      {showRequestLoading && (
        <div
          className={
            'flex size-full items-center justify-center absolute top-0 left-0 z-60 bg-white/75'
          }
        >
          <LoadingActivity
            label={'Solicitando permisos de ubicación...'}
            size={'lg'}
          />
        </div>
      )}

      {showRequestCard && (
        <div
          className={
            'flex size-full items-center justify-center absolute top-0 left-0 z-60 bg-white/85'
          }
        >
          <div className={'flex max-w-md flex-col items-center gap-6 px-6'}>
            <StatusMessage
              variant={'info'}
              title={'Permiso de ubicación requerido'}
              description={
                error ||
                'Necesitamos acceso a tu ubicación para mostrarte en el mapa. Acepta el permiso del navegador para continuar.'
              }
              size={'lg'}
            />

            <button
              type={'button'}
              onClick={requestPermission}
              className={
                'inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600'
              }
            >
              <FontAwesomeIcon
                icon={faLocationCrosshairs}
                aria-hidden={'true'}
                className={'size-4'}
              />
              Solicitar permiso
            </button>
          </div>
        </div>
      )}

      {error && !permissionPending && (
        <div
          className={
            'flex size-full items-center justify-center absolute top-0 left-0 z-60 bg-white/85'
          }
        >
          <StatusMessage
            variant={'error'}
            title={'No se pudo obtener tu ubicación'}
            description={error}
            size={'lg'}
            className={'max-w-md px-6'}
          />
        </div>
      )}

      <MapContainer
        ref={refMap}
        className={'size-full z-50'}
        center={[51.505, -0.09]}
        zoom={13}
      // scrollWheelZoom={false}
      >
        <TileLayer
          // attribution={'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}
          url={'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
        />

        <Marker
          ref={refMarker}
          position={{
            lat: latitude,
            lng: longitude,
          }}
          icon={
            heading !== undefined && heading !== null && !isNaN(heading)
              ? MapIcon.NavIcon
              : MapIcon.LocationIcon
          }
        />
      </MapContainer>
    </div>
  );
}
