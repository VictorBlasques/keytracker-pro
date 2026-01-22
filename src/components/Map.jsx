import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Corrige o problema com o ícone padrão do marcador no Leaflet com Webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

function Map({ keys }) {
  const defaultPosition = [-23.55052, -46.633308]; // Posição padrão (São Paulo)

  // Se houver chaves, centraliza na primeira. Senão, usa a posição padrão.
  const mapCenter = (Array.isArray(keys) && keys.length > 0 && keys[0]?.location)
    ? [keys[0].location.lat, keys[0].location.lng]
    : defaultPosition;

  // Ajusta o zoom: mais zoom para uma única chave.
  const zoomLevel = (Array.isArray(keys) && keys.length === 1) ? 17 : 13;

  const validKeys = Array.isArray(keys) ? keys.filter(k => k?.location) : [];

  return (
    <MapContainer center={mapCenter} zoom={zoomLevel} style={{ height: '400px', width: '100%' }}>
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
      />
      {validKeys.map(key => (
        <Marker key={key.id} position={[key.location.lat, key.location.lng]}>
          <Popup>
            {key.name} - {key.status}
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}

export default Map;
