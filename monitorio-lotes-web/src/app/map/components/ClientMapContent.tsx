'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapIcon } from '../constants/MapIcon';
import { Map, Marker as NativeMarker } from 'leaflet';
import { ManualLocation } from './ManualLocation';
import { MapAlerts } from './MapAlerts';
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
    manualLocation,
    requestPermission,
    showPermissionPrompt,
  } = useGeolocation();

  const nav_latitude = manualLocation.enabled ? manualLocation.latitude : latitude;
  const nav_longitude = manualLocation.enabled ? manualLocation.longitude : longitude;

  const refMap = useRef<Map>(null);
  const refMarker = useRef<NativeMarker>(null);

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
      <MapAlerts
        error={error}
        watching={watching}
        requesting={requesting}
        showPermissionPrompt={showPermissionPrompt}
        requestPermission={requestPermission}
      />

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
            lat: nav_latitude,
            lng: nav_longitude,
          }}
          icon={
            heading !== undefined && heading !== null && !isNaN(heading)
              ? MapIcon.NavIcon
              : MapIcon.LocationIcon
          }
        />
      </MapContainer>

      <ManualLocation />
    </div>
  );
}
