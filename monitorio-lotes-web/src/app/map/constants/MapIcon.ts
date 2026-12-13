import L from 'leaflet';

const LocationIcon = L.icon({
  iconUrl: './assets/location-icon.webp',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const NavIcon = L.icon({
  iconUrl: './assets/nav-icon.webp',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const PinIcon = L.icon({
  iconUrl: './assets/pin-icon.webp',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export const MapIcon = { LocationIcon, NavIcon, PinIcon };
