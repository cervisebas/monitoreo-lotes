'use client';

import { forwardRef, useImperativeHandle, useState } from 'react';
import { BottomSheet, Button, Switch, TextField } from '@/lib/components';
import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { locationActions } from '@/lib/store/slices/locationSlice';

export interface ManualLocationSheetRef {
  open(): void;
  close(): void;
}

export interface ManualLocationSheetProps {
  onClose?(): void;
}

function toInputValue(value: number) {
  return Number.isFinite(value) ? String(value) : '';
}

function parseCoordinate(value: string): number | null {
  if (value.trim() === '') {
    return null;
  }

  const parsed = Number(value.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : null;
}

function isValidLatitude(value: number) {
  return value >= -90 && value <= 90;
}

function isValidLongitude(value: number) {
  return value >= -180 && value <= 180;
}

export const ManualLocationSheet = forwardRef(function (props: ManualLocationSheetProps, ref: React.Ref<ManualLocationSheetRef>) {
  const dispatch = useAppDispatch();
  const { latitude, longitude, manualLocation } = useAppSelector(
    (state) => state.location,
  );

  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(manualLocation.enabled);
  const [latitudeValue, setLatitudeValue] = useState('');
  const [longitudeValue, setLongitudeValue] = useState('');

  const parsedLatitude = parseCoordinate(latitudeValue);
  const parsedLongitude = parseCoordinate(longitudeValue);

  const latitudeInvalid =
    enabled &&
    latitudeValue.trim() !== '' &&
    (parsedLatitude === null || !isValidLatitude(parsedLatitude));
  const longitudeInvalid =
    enabled &&
    longitudeValue.trim() !== '' &&
    (parsedLongitude === null || !isValidLongitude(parsedLongitude));

  useImperativeHandle(
    ref,
    () => ({
      open: () => {
        setEnabled(manualLocation.enabled);
        setLatitudeValue(toInputValue(latitude));
        setLongitudeValue(toInputValue(longitude));
        setOpen(true);
      },
      close: () => setOpen(false),
    }),
    [latitude, longitude, manualLocation.enabled],
  );

  function handleClose() {
    setOpen(false);
    props.onClose?.();
  }

  function commitManualCoordinates(
    nextLatitude: string,
    nextLongitude: string,
  ) {
    const nextLat = parseCoordinate(nextLatitude);
    const nextLng = parseCoordinate(nextLongitude);

    if (
      nextLat === null ||
      nextLng === null ||
      !isValidLatitude(nextLat) ||
      !isValidLongitude(nextLng)
    ) {
      return;
    }

    dispatch(
      locationActions.setManualCoordinates({
        latitude: nextLat,
        longitude: nextLng,
      }),
    );
  }

  function handleEnabledChange(nextEnabled: boolean) {
    setEnabled(nextEnabled);

    if (!nextEnabled) {
      dispatch(locationActions.disableManualCoordinates());
      return;
    }

    // Al habilitar se toman las últimas coordenadas reales, no las manuales.
    setLatitudeValue(toInputValue(latitude));
    setLongitudeValue(toInputValue(longitude));

    dispatch(locationActions.enableManualCoordinates());
    dispatch(
      locationActions.setManualCoordinates({
        latitude: latitude,
        longitude: longitude,
      }),
    );
  }

  function handleLatitudeChange(value: string) {
    setLatitudeValue(value);
    commitManualCoordinates(value, longitudeValue);
  }

  function handleLongitudeChange(value: string) {
    setLongitudeValue(value);
    commitManualCoordinates(latitudeValue, value);
  }

  return (
    <BottomSheet
      open={open}
      onClose={handleClose}
      title={'Ubicación manual'}
      description={'Fija coordenadas en lugar de usar tu ubicación real.'}
      footer={<Button onClick={handleClose}>Listo</Button>}
    >
      <Switch
        label={'Usar ubicación manual'}
        checked={enabled}
        onCheckedChange={handleEnabledChange}
      />

      <div className={'mt-5 grid gap-4 sm:grid-cols-2'}>
        <TextField
          label={'Latitud'}
          type={'number'}
          inputMode={'decimal'}
          step={'any'}
          min={-90}
          max={90}
          value={latitudeValue}
          disabled={!enabled}
          invalid={latitudeInvalid}
          error={
            latitudeInvalid
              ? 'La latitud debe estar entre -90 y 90.'
              : undefined
          }
          placeholder={'-12.345678'}
          onChange={(event) => handleLatitudeChange(event.target.value)}
        />

        <TextField
          label={'Longitud'}
          type={'number'}
          inputMode={'decimal'}
          step={'any'}
          min={-180}
          max={180}
          value={longitudeValue}
          disabled={!enabled}
          invalid={longitudeInvalid}
          error={
            longitudeInvalid
              ? 'La longitud debe estar entre -180 y 180.'
              : undefined
          }
          placeholder={'-77.042793'}
          onChange={(event) => handleLongitudeChange(event.target.value)}
        />
      </div>
    </BottomSheet>
  );
});
