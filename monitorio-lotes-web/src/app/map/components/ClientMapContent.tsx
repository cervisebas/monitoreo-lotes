'use client';

import React, { useEffect, useRef } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { useGeolocation } from '../hooks/useGeolocation';
import { LoadingActivity, StatusMessage } from '@/lib/components';
import { MapIcon } from '../constants/MapIcon';
import { Map } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-rotatedmarker';

export default function ClientMapContent() {
  const { watching, error, heading, latitude, longitude } = useGeolocation();
  const refMap = useRef<Map>(null);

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
  }, [watching]);

  return (
    <div className={'size-full relative overflow-hidden'}>
      {!watching && !error && (
        <div
          className={
            'flex size-full items-center justify-center absolute top-0 left-0 z-60 bg-white/75'
          }
        >
          <LoadingActivity label={'Obteniendo obicación...'} size={'lg'} />
        </div>
      )}

      {error && (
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
          position={{
            lat: latitude,
            lng: longitude,
          }}
          rotationAngle={heading}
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
