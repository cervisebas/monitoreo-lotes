
'use client';

import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import {
  tileLayerOffline,
  savetiles,
} from 'leaflet.offline';

interface OfflineTileLayerProps {
  url?: string;
  maxZoom?: number;
  parallel?: number;
}

export default function OfflineTileLayer({
  url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  maxZoom = 17,
  parallel = 2,
}: OfflineTileLayerProps) {
  const map = useMap();

  useEffect(() => {
    const layer = tileLayerOffline(url, {
      minZoom: 3,
      maxZoom,
      // attribution: '© OpenStreetMap contributors',
      crossOrigin: true,
    });

    layer.addTo(map);

    const control = savetiles(layer, {
      parallel,
      zoomlevels: [map.getZoom()],
    });

    control.addTo(map);

    // Ocultar visualmente el control, manteniendo su inicialización.
    const container = control.getContainer();

    if (container) {
      container.style.display = 'none';
    }

    let saving = false;
    let pending = false;
    let timeout: ReturnType<typeof setTimeout>;

    const save = () => {
      if (saving) {
        pending = true;
        return;
      }

      saving = true;

      // Disparar la operación mediante el control.
      container?.querySelector('a')?.click();
    };

    const onSaveEnd = () => {
      saving = false;

      if (pending) {
        pending = false;
        save();
      }
    };

    layer.on('saveend', onSaveEnd);

    const scheduleSave = () => {
      clearTimeout(timeout);

      timeout = setTimeout(save, 1500);
    };

    map.whenReady(scheduleSave);
    map.on('moveend', scheduleSave);

    return () => {
      clearTimeout(timeout);
      map.off('moveend', scheduleSave);
      layer.off('saveend', onSaveEnd);

      map.removeControl(control);
      map.removeLayer(layer);
    };
  }, [map, url, maxZoom, parallel]);

  return null;
}
