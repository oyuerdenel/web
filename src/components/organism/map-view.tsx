"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Location } from "@/lib/data/types";
import { useEffect } from "react";
import "leaflet/dist/leaflet.css";

const customIcon = new L.Icon({
  iconUrl: "/images/location-pin.png",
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

  export default function MapView({ location }: { location?: Location }) {
  if (!location) return null;
  return (
    <MapContainer
      center={[location.latitude, location.longitude]}
      zoom={14}
      className="h-full w-full relative z-0"
    >
      <TileLayer
        attribution="OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        position={[location.latitude, location.longitude]}
        icon={customIcon}
        eventHandlers={{
          click: (e) => {
            e.target._map.setView([location.latitude, location.longitude], 18, {
              animate: true,
            });
          },
        }}
      >
        <Popup>{location.loc_name}</Popup>
      </Marker>
      <RecenterMap location={location} />
    </MapContainer>
  );
}
