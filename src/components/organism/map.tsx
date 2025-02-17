"use client";
import { Location } from "@/lib/data/types";
import GoogleMapReact from "google-map-react";
import { Component } from "react";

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
  locations?: Location[];
}

export default class Map extends Component<MapProps> {
  static defaultProps = defaultProps;

  constructor(props: MapProps) {
    super(props);

    this.renderMarkers = this.renderMarkers.bind(this);
  }

  renderMarkers = ({ map, maps }: { map: any; maps: any }) => {
    this.props.locations?.forEach((branch) => {
      new maps.Marker({
        position: { lat: branch.latitude, lng: branch.longitude },
        map,
        title: branch.loc_name,
      });
    });

    this.forceUpdate();
  };

  render() {
    return (
      <div style={{ height: "100vh", width: "100%" }}>
        <GoogleMapReact
          bootstrapURLKeys={{ key: "AIzaSyDeFR64a3hruFuNDl3_vZcjNfYVVJYVd10" }}
          defaultCenter={defaultProps.center}
          defaultZoom={defaultProps.zoom}
          yesIWantToUseGoogleMapApiInternals
          onGoogleApiLoaded={this.renderMarkers}
        >
          {this.props.locations?.map((branch) => (
            <CustomMarker key={branch.loc_code} lat={branch.latitude} lng={branch.longitude} />
          ))}
        </GoogleMapReact>
      </div>
    );
  }
}
