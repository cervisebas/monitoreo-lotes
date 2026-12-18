import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { useEffect, useRef, useState } from 'react';
import { getGeolocationError } from '../utils/getGeolocationError';
import { locationActions } from '@/lib/store/slices/locationSlice';

export function useGeolocation() {
  const location = useAppSelector((state) => state.location);
  const dispatch = useAppDispatch();

  const [watching, setWatching] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [showPermissionPrompt, setShowPermissionPrompt] = useState(false);

  const lastHeading = useRef<number | null>(null);

  function requestPermission() {
    dispatch(locationActions.setError(''));
    setRequesting(true);
  }

  useEffect(() => {
    let status: PermissionStatus | undefined;

    const syncPermission = () => {
      const granted = status?.state === 'granted';

      setShowPermissionPrompt(!granted);
      setRequesting(granted);

      if (!granted) {
        setWatching(false);
      }
    };

    const permissionQuery: Promise<PermissionStatus> = navigator.permissions
      ? navigator.permissions.query({ name: 'geolocation' })
      : Promise.reject(new Error('Permissions API no disponible'));

    permissionQuery
      .then((permissionStatus) => {
        status = permissionStatus;
        status.addEventListener('change', syncPermission);
        syncPermission();
      })
      .catch(() => {
        setShowPermissionPrompt(true);
      });

    return () => {
      status?.removeEventListener('change', syncPermission);
    };
  }, []);

  useEffect(() => {
    let event: number | undefined = undefined;

    if (requesting) {
      event = navigator.geolocation.watchPosition(
        (position) => {
          setWatching(true);
          setShowPermissionPrompt(false);

          const { latitude, longitude, heading, accuracy } = position.coords;

          if (heading) {
            lastHeading.current = heading;
          }

          dispatch(locationActions.setPermissions(true));
          dispatch(locationActions.setError(''));
          dispatch(
            locationActions.setCoordinates({
              heading: heading ?? lastHeading.current,
              accuracy: accuracy,
              latitude: latitude,
              longitude: longitude,
            }),
          );
        },
        (error) => {
          const msg = getGeolocationError(error);
          dispatch(locationActions.setError(msg));

          if (error.code === error.PERMISSION_DENIED) {
            dispatch(locationActions.deniedPermissions());
            setRequesting(false);
            setShowPermissionPrompt(true);
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 2000,
        },
      );
    }

    return () => {
      if (event) {
        navigator.geolocation.clearWatch(event);
      }
    };
  }, [requesting, dispatch]);

  return {
    requesting: requesting,
    requestPermission: requestPermission,
    showPermissionPrompt: showPermissionPrompt,

    error: location.error,
    watching: watching,
    heading: location.heading,
    accuracy: location.accuracy,
    latitude: location.latitude,
    longitude: location.longitude,
    manualLocation: location.manualLocation,
  };
}
