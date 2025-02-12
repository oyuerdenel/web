"use client";
import React, { Key } from "react";
import { fetchLocations } from "@/actions/location";
import { Location, LocationResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import {
  Card,
  CardBody,
  Image,
  Listbox,
  ListboxItem,
  Tab,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import { LiaPhoneSolid } from "react-icons/lia";
import { Icon } from "next/dist/lib/metadata/types/metadata-types";
import { getComponentForName } from "../svg";
import { Tabs } from "../ui/tabs";
import GoogleMapReact from "google-map-react";
import { BsMarkerTip } from "react-icons/bs";
import Map from "./map";
const defaultProps = {
  center: { lat: 47.9221, lng: 106.9155 },
  changedCenter: { lat: 47.9221, lng: 106.9156 },
  zoom: 13,
};
const BranchLocations = () => {
  const [branches, setBranches] = useState(undefined as Location[] | undefined);
  const [atm, setAtms] = useState(undefined as Location[] | undefined);
  const [tab, setTab] = useState("branch");
  const [load, setLoad] = useState(false);
  const [mapCenter, setMapCenter] = useState(defaultProps.center);
  const [zoomLevel, setZoomLevel] = useState(defaultProps.zoom);
  const [count, setCount] = useState(0);
  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      const branchData = response.loc_list.filter(
        (loc) => loc.loc_type === "BR"
      );
      setBranches(branchData);
      setAtms(response.loc_list.filter((loc) => loc.loc_type == "ATM"));
      setLoad(true);
    });
    // eslint-disable-next-line
  }, []);
  useEffect(() => {
    setCount((count) => count + 1);
    // eslint-disable-next-line
  }, []);

  console.log("branches: ", branches);
  return (
    <div className="flex flex-row space-x-lg">
      <div className="min-w-[550px] h-screen w-1/3">
        <Tabs
          fullWidth
          onSelectionChange={(key: Key) => setTab(key as string)}
          selectedKey={tab}
        >
          <Tab key="branch" title="Branch">
            {Array.isArray(branches) && <LocationList locations={branches} />}
          </Tab>
          <Tab key="atm" title="ATM">
            {Array.isArray(atm) && <LocationList locations={atm} />}
          </Tab>
        </Tabs>
      </div>
      <div className="w-2/3 h-screen">
        <Map locations={branches} />
      </div>
    </div>
  );
};
const now = new Date();

function Loc({ location }: { location: Location }) {

  const fullAddress = location.address;
  const address = fullAddress.split(', ').slice(-2).join(', ');

  const FullHours = location.bus_hours;
  const lastHours = FullHours.match(/\d{2}:\d{2}-\d{2}:\d{2}/);
  let endTime = '';
  if (lastHours) {
    endTime = lastHours[0].split('-')[1];
  }

  const [endHour, endMinute] = endTime.split(':').map(Number);
  const closingTime = new Date();
  closingTime.setHours(endHour);
  closingTime.setMinutes(endMinute);
  closingTime.setSeconds(0);


  const diffMs = closingTime.getTime() - now.getTime();
  const diffMinutes = diffMs / (1000 * 60);

  let status = '';
  if (diffMinutes <= 60 && diffMinutes > 0) {
    status = 'Удахгүй хаана';
  } else if (diffMinutes <= 0) {
    status = 'Хаалттай';
  } else {
    status = 'Нээлттэй';
  }

export const LocationList = ({ locations }: { locations: Location[] }) => {
  return (
    <div className="w-full h-screen overflow-y-auto custom-scrollbar">
      <Listbox
        disallowEmptySelection
        aria-label="Single selection example"
        selectionMode="single"
        variant="flat"
      >
        {locations.map((loc, index) => (
          <ListboxItem
            className="py-sm pr-sm "
            key={index}
            textValue={loc.loc_name}
          >
            <LocItem key={loc.loc_code} location={loc} />
          </ListboxItem>
        ))}
      </Listbox>
    </div>
  );
};
function LocItem({ location }: { location: Location }) {
  return (
    <Card shadow="sm" className="cursor-pointer">
      <CardBody className="p-0 flex lg:flex-row h-full">
        <div className="h-full basis-1/3 flex">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            className="w-full h-full object-cover rounded-r-none"
            classNames={{
              wrapper: "rounded-r-none h-full",
              zoomedWrapper: "rounded-r-none h-full",
            }}
          />
        </div>
        <div className="flex-1 flex w-1/2 p-1 overflow-hidden">
          <h6 className="text-bogdPrimary">{location.loc_name}</h6>
        </div>


        <div className="flex-[2] flex flex-col p-1 overflow-hidden gap-1">
          <h6 className="text-bogdPrimary">{location.loc_name}</h6>
          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><TfiLocationPin /></span>
            <p className="ml-2 text-sm font-medium">{address}</p>
          </div>

          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><LuClock4 /></span>
            <p className="ml-2 text-sm">{status} 18:00</p>
          </div>

          <div className="inline-flex items-center">
            <span className="w-[18px] h-[18px]"><LuPhoneIncoming /></span>
            <p className="ml-2 text-sm">{location.phone}</p>
          </div>
          <p></p>
          <p></p>
        </div>
        <div className="basis-2/3 p-sm flex flex-col">
          <div className="flex flex-row mb-sm items-center">
            <div className="border-l-2 border-bogdPrimary h-6 mr-sm"></div>
            <div className="font-semibold text-lg">{location.loc_name}</div>
            <div className="flex-1 border-b-1 border-gray-300 ml-sm"></div>
          </div>
          <Row icon={"LuMapPin"} text={location.address} />
          <Row icon={"LuClock9"} text={location.bus_hours} />
          <Row icon={"LuPhone"} text={location.phone} />
          <Row icon={"LuMail"} text={location.email} />
        </div>
        <div className="flex justify-end w-1/2 flex-[1]">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            className="h-auto rounded-r-none w-[100px] p-2"
            classNames={{
              wrapper: "rounded-r-none",
              zoomedWrapper: "rounded-r-none",
            }}
          />
        </div>



      </CardBody>
    </Card>
  );
}
export const Row = ({
  icon,
  text,
}: {
  text: String;
  icon: string;
  className?: String;
}) => {
  const ItemIcon = getComponentForName(icon);
  return(
    <div className={"flex flex-row gap-sm items-center pb-xs"}>
      {ItemIcon && (
        <div className="text-bogdPrimary">
          <ItemIcon size={18} strokeWidth={1.5} />
        </div>
      )}
      {text}
    </div>
  );
};

export default BranchLocations;
