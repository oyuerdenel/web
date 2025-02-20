"use client";
import { Location } from "@/lib/data/types";
import GoogleMapReact from "google-map-react";
import { useCallback, useEffect, useRef } from "react";

import "./map.css";

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY as string;
const GOOGLE_MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;

function CustomMarker({ lat, lng }: { lat: number; lng: number }) {
  return (
    <div className="w-8 h-8 bg-red-600 rounded-full border-4 border-white shadow-xl" />
  );
}

const defaultProps = {
  center: { lat: 47.9221, lng: 106.9155 },
  zoom: 13,
};

interface MapProps {
  branches?: Location[];
  atms?: Location[];
}

const Map = ({ branches, atms }: MapProps) => {

  const mapRef = useRef(null);
  const markersRef = useRef([] as any[]); // Store multiple markers

  const handleApiLoaded = async ({ map, maps }: { map: any; maps: any }) => {
    console.log("handleApiLoaded");
    mapRef.current = map;

    const { AdvancedMarkerElement } = await window.google.maps.importLibrary("marker");

    updateMarkers(mapRef.current, AdvancedMarkerElement, branches, atms);
  }

  const updateMarkers = (map: any, AdvancedMarkerElement: any, branches?: Location[], atms?: Location[]) => {

    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];


    branches?.forEach((branch) => {
      const beachFlagImg = document.createElement('img');
      beachFlagImg.src = '/images/logo-48.png';

      const marker = new AdvancedMarkerElement({
        position: { lat: branch.latitude, lng: branch.longitude },
        map,
        title: branch.loc_name,
        content: beachFlagImg
      });

      markersRef.current.push(marker);
    });


    atms?.forEach((atm) => {

      const marker = new AdvancedMarkerElement({
        position: { lat: atm.latitude, lng: atm.longitude },
        map,
        title: atm.loc_name,
        content: buildAtmContent()
      });

      markersRef.current.push(marker);
    });
  };


  useEffect(() => {
    // @ts-ignore
    if (mapRef.current && window.google?.maps) {
      // @ts-ignore
      window.google.maps.importLibrary("marker").then(({ AdvancedMarkerElement }: { AdvancedMarkerElement: any }) => {
        updateMarkers(mapRef.current, AdvancedMarkerElement, branches, atms);
      });
    }
  }, [branches, atms]);

  return (
    <div style={{ height: "100vh", width: "100%" }}>
      <GoogleMapReact
        bootstrapURLKeys={{
          key: GOOGLE_MAPS_API_KEY,
          libraries: ["core", "marker"]
        }}
        options={{ mapId: GOOGLE_MAP_ID }}
        defaultCenter={defaultProps.center}
        defaultZoom={defaultProps.zoom}
        yesIWantToUseGoogleMapApiInternals
        onGoogleApiLoaded={handleApiLoaded} />
    </div>
  );
}


const buildAtmContent = () => {
  const content = document.createElement("div");
  content.classList.add("atm");
  content.innerHTML = `ATM`

  return content;
}

export default Map;