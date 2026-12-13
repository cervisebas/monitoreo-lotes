import 'react-leaflet';
import 'leaflet';

declare module 'react-leaflet' {
  interface MarkerProps {
    rotationAngle?: number;
    rotationOrigin?: string;
  }
}
