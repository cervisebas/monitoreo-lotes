import { useAppDispatch, useAppSelector } from '@/lib/store/hooks';
import { useEffect, useState } from 'react';
import { getGeolocationError } from '../utils/getGeolocationError';
import { locationActions } from '@/lib/store/slices/locationSlice';

export function useGeolocation() {
  const location = useAppSelector((state) => state.location);
  const dispatch = useAppDispatch();

  const [watching, setWatching] = useState(false);

  useEffect(() => {
    const event = navigator.geolocation.watchPosition(
      (position) => {
        setWatching(true);

        const { latitude, longitude, heading } = position.coords;
        dispatch(locationActions.setPermissions(true));
        dispatch(
          locationActions.setCoordinates({
            heading: heading,
            latitude: latitude,
            longitude: longitude,
          }),
        );
      },
      (error) => {
        const msg = getGeolocationError(error);
        dispatch(locationActions.setError(msg));
        
        if (error.PERMISSION_DENIED) {
          dispatch(locationActions.deniedPermissions());
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 2000,
      },
    );

    return () => {
      navigator.geolocation.clearWatch(event);
    };
  }, [dispatch]);

  return {
    error: location.error,
    watching: watching,
    heading: location.heading,
    latitude: location.latitude,
    longitude: location.longitude,
  };
}
