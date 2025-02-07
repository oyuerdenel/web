"use client";
import React, { ReactNode } from "react";
import { fetchLocations } from "@/actions/location";
import { Location, LocationResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils/client";
import { Card, CardBody, Image, Listbox, ListboxItem, Divider } from "@heroui/react";
import { useEffect, useState } from "react";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import { LiaPhoneSolid } from "react-icons/lia";
import { Icon } from "next/dist/lib/metadata/types/metadata-types";
import { getComponentForName } from "../svg";

export const ListboxWrapper = ({children}) => (
  <div className="max-w-[550px] w-full border-small px-1 py-2 rounded-small border-default-200 dark:border-default-100">
    {children}
  </div>
);

const BranchLocations = () => {
  const [locations, setLocations] = useState([] as Location[]);

  const [selectedKeys, setSelectedKeys] = React.useState(new Set(["text"]));

  const selectedValue = React.useMemo(() => Array.from(selectedKeys).join(", "), [selectedKeys]);

  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      setLocations(response.loc_list.filter(loc => loc.loc_type == "BR"));
    });
    // eslint-disable-next-line
  }, []);

  return (
    <div className="flex flex-row">
      <ListboxWrapper>
        <p className="text-small text-default-500">Selected value: {selectedValue}</p>
        <Listbox
          disallowEmptySelection
          aria-label="Single selection example"
          selectedKeys={selectedKeys}
          selectionMode="single"
          variant="flat"
          onSelectionChange={setSelectedKeys}
        >
          {locations.map((loc,index) => (
            <ListboxItem key={index}>
              <Loc key={loc.loc_code} location={loc} />
            </ListboxItem>
          ))}
        </Listbox>
      </ListboxWrapper>
      <div>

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

  return (
    <Card shadow="sm" className="cursor-pointer">
      <CardBody className="p-0 flex lg:flex-row h-full">
        <div className="h-full basis-1/3 flex">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            className="w-full h-full object-cover rounded-r-none"
            classNames={{ wrapper: "rounded-r-none h-full", zoomedWrapper: "rounded-r-none h-full" }}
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
export const Row = ({ icon , text, className }: { text:String, icon : string, className?:String }) => {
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
  )
};

export default BranchLocations;
