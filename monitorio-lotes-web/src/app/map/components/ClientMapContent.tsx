'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Circle, MapContainer, Marker } from 'react-leaflet';
import { useGeolocation } from '../hooks/useGeolocation';
import { MapIcon } from '../constants/MapIcon';
import { ManualLocation } from './ManualLocation';
import { MapAlerts } from './MapAlerts';
import { GeoJsonMap } from './GeoJsonMap';
import { DetectLocationWithinLote } from './DetectLocationWithinLote';
import {
  refGeoJsonMap,
  refLoteActionsSheet,
  refMap,
  refMarker,
  refSelectLoteSheet,
} from '../constants/Refs';
import { LoteActionsSheet } from '../panel/LoteActionsSheet';
import { SelectLoteSheet } from '../panel/SelectLoteSheet';
import { MoreOptions } from './MoreOptions';
import OfflineTileLayer from './OfflineTileLayer';
import 'leaflet/dist/leaflet.css';
import 'leaflet.offline';
import '../styles/map.css';
import { AddNewMonitoring } from './AddNewMonitoring';

export default function ClientMapContent() {
  const router = useRouter();
  const {
    watching,
    error,
    heading,
    accuracy,
    latitude,
    longitude,
    requesting,
    manualLocation,
    requestPermission,
    showPermissionPrompt,
  } = useGeolocation();

  const nav_latitude = manualLocation.enabled
    ? manualLocation.latitude
    : latitude;
  const nav_longitude = manualLocation.enabled
    ? manualLocation.longitude
    : longitude;
  const nav_accuracy = manualLocation.enabled
    ? manualLocation.accuracy
    : accuracy;

  useEffect(() => {
    setTimeout(() => {
      if (watching) {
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
        center={[0, 0]}
        zoom={13}
      // scrollWheelZoom={false}
      >
        <OfflineTileLayer
          url={'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'}
          maxZoom={20}
          parallel={4}
        />

        {/* Circulo de precision */}
        <Circle
          center={{
            lat: nav_latitude,
            lng: nav_longitude,
          }}

          radius={nav_accuracy}
          pathOptions={{
            color: '#3388ff',
            fillColor: '#3388ff',
            fillOpacity: 0.15,
            opacity: 0.5,
            weight: 2,
          }}
        />


        {/* Marcador de navegacion */}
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

        <GeoJsonMap ref={refGeoJsonMap} />
      </MapContainer>
      <AddNewMonitoring />

      <DetectLocationWithinLote />

      <MoreOptions />
      <ManualLocation />
      <LoteActionsSheet
        ref={refLoteActionsSheet}
        onCreateMonitoring={(value) =>
          router.push(`/monitoring-form?loteId=${value.id}`)
        }
        onListMonitorings={(value) =>
          router.push(`/monitoring-list?loteId=${value.id}`)
        }
      />
      <SelectLoteSheet
        ref={refSelectLoteSheet}
        onSelect={(lote) => router.push(`/monitoring-form?loteId=${lote.id}`)}
      />
    </div>
  );
}
