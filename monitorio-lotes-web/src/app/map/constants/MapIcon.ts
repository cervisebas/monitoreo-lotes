import L from 'leaflet';

const LocationIcon = L.icon({
  iconUrl: './assets/location-icon.webp',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const NavIcon = L.divIcon({
  html: `
    <div class="navigation-marker__rotation">
      <img src="./assets/nav-icon.webp" />
    </div>
  `,
  className: 'navigation-marker',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

const PinIcon = L.icon({
  iconUrl: './assets/pin-icon.webp',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export const MapIcon = { LocationIcon, NavIcon, PinIcon };
