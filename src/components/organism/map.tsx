"use client";
import { Location, LocationTypes } from "@/lib/data/types";
import GoogleMapReact from "google-map-react";
import { useCallback, useEffect, useRef, useState } from "react";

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
  selected?: Location | undefined;
  hovered?: Location | undefined;
  onItemClicked?: (item: Location) => void
}

const Map = ({ branches, atms, selected, hovered, onItemClicked = (item: Location) => { } }: MapProps) => {
  const [center, setCenter] = useState(defaultProps.center);
  const mapRef = useRef(null);
  const markersRef = useRef([] as any[]); // Store multiple markers

  useEffect(() => {
    changeSelectedMarkerCss(selected);
  }, [selected]);


  useEffect(() => {
    changeHoveredMarkerCss(hovered);
  }, [hovered]);

  const handleApiLoaded = async ({ map, maps }: { map: any; maps: any }) => {
    mapRef.current = map;

    //@ts-ignore
    if (!window.google) return;

    //@ts-ignore
    const { AdvancedMarkerElement } = await window.google.maps.importLibrary("marker");

    updateMarkers(mapRef.current, AdvancedMarkerElement, branches, atms);
  }

  const updateMarkers = (map: any, AdvancedMarkerElement: any, branches?: Location[], atms?: Location[]) => {

    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];


    branches?.forEach((branch) => {
      const beachFlagImg = document.createElement('img');
      beachFlagImg.src = '/images/location-pin.png';
      beachFlagImg.classList.add("marker");
      beachFlagImg.classList.add("pin_image");
      beachFlagImg.id = `marker_${LocationTypes.BRANCH.toLowerCase()}_${branch.loc_code}`;

      const marker = new AdvancedMarkerElement({
        position: { lat: branch.latitude, lng: branch.longitude },
        map,
        title: branch.loc_name,
        content: beachFlagImg
      });
      marker.addListener('click', handleMarkerClicked(branch));

      markersRef.current.push(marker);
    });


    atms?.forEach((atm) => {
      const marker = new AdvancedMarkerElement({
        position: { lat: atm.latitude, lng: atm.longitude },
        map,
        title: atm.loc_name,
        content: buildAtmContent(atm.loc_code)
      });

      marker.addListener('click', handleMarkerClicked(atm));
      markersRef.current.push(marker);
    });
  };

  const handleMarkerClicked = (item: Location) => () => {
    changeSelectedMarkerCss(item);
    onItemClicked(item);
  }

  const changeSelectedMarkerCss = (loc: Location | undefined) => {

    window.document.querySelectorAll(".marker").forEach(el => {
      el.classList.remove("selected");
    });

    if (loc) {
      setCenter({ lat: loc.latitude, lng: loc.longitude });
      window.document.getElementById(`marker_${loc.loc_type.toLowerCase()}_${loc.loc_code}`)?.classList.add("selected");
    }
  }

  const changeHoveredMarkerCss = (loc: Location | undefined) => {
    window.document.querySelectorAll(".marker").forEach(el => {
      el.classList.remove("hovered");
    });

    if (loc) window.document.getElementById(`marker_${loc.loc_type.toLowerCase()}_${loc.loc_code}`)?.classList.add("hovered");
  }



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
        center={center}
        yesIWantToUseGoogleMapApiInternals
        onGoogleApiLoaded={handleApiLoaded} />
    </div>
  );
}


const buildAtmContent = (id: string = "") => {
  const content = document.createElement("div");
  content.classList.add("atm");
  content.classList.add("marker");
  content.id = `marker_${LocationTypes.ATM.toLowerCase()}_${id}`;
  content.innerHTML = `ATM`
  
  return content;
}

export default Map;