export function getGeolocationError(error: GeolocationPositionError) {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return 'El usuario denegó el permiso de ubicación.';

    case error.POSITION_UNAVAILABLE:
      return 'No se pudo determinar la ubicación actual.';

    case error.TIMEOUT:
      return 'Se agotó el tiempo de espera para obtener la ubicación.';

    default:
      return 'Error desconocido de geolocalización:' + error.message;
  }
}
