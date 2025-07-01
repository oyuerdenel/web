"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Location } from "@/lib/data/types";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";

const greenIcon = new L.Icon({
  iconUrl: "/images/location-pin.png",
  iconSize: [40, 40],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const grayIcon = new L.Icon({
  iconUrl: "/images/location-pin-gray.svg",
  iconSize: [40, 40],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

function RecenterMap({ location }: { location?: Location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.setView([location.latitude, location.longitude], 14, {
        animate: true,
      });
    }
  }, [location, map]);

  return null;
}

export default function MapView({ locations, selectedLocation, onSelectLocation }: { locations: Location[], selectedLocation?: Location, onSelectLocation?: (loc:Location) => void; }) {
  const defaultLocation = selectedLocation || locations[0];
  console.log("locations::", locations)
  if (!defaultLocation) return null;
  return (
    <MapContainer
      center={[defaultLocation.latitude, defaultLocation.longitude]}
      zoom={14}
      className="h-full w-full relative z-0"
      attributionControl={false}
    >
      <TileLayer
        attribution="OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {locations.map((loc) => (
        <Marker
          key={`${loc.loc_type}_${loc.loc_code}`}
          position={[loc.latitude, loc.longitude]}
          icon={
            selectedLocation && selectedLocation.loc_code === loc.loc_code
              ? greenIcon
              : grayIcon
          }
          eventHandlers={{
            click: (e) => {
              e.target._map.setView([loc.latitude, loc.longitude], 18, {
                animate: true,
              });
              onSelectLocation?.(loc);
            },
          }}
        >
          <Popup>{loc.loc_name}</Popup>
        </Marker>
      ))}

      <RecenterMap location={selectedLocation} />
    </MapContainer>
  );
}


