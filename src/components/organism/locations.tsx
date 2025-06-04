"use client";
import React, { forwardRef, Key, MutableRefObject, ReactNode, useCallback, useRef } from "react";
import { fetchLocations } from "@/actions/location";
import { Location, LocationResponse, LocationTypes } from "@/lib/data/types";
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
import { Tabs } from "../ui/tabs";
import { LuClock9, LuMail, LuMapPin, LuPhone } from "react-icons/lu";
import { cn } from "@/lib/tailwindUtils";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import Map from "./map";
const BranchLocations = () => {
  const [branches, setBranches] = useState(undefined as Location[] | undefined);
  const [atm, setAtms] = useState(undefined as Location[] | undefined);
  const [tab, setTab] = useState("branch");
  const [load, setLoad] = useState(false);
  const [selected, setSelected] = useState(null as Location | null)
  const [hovered, setHovered] = useState(null as Location | null)

  const tabRef = useRef(tab);
  const branchRef = useRef(null); // Store refs for each item
  const atmRef = useRef(null); // Store refs for each item

  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  const handleSelectionChange = (value: string) => {
    if (!value) return;
    const [type, code] = value.split('_');
    let loc = null;
    if (type.toUpperCase() == LocationTypes.BRANCH) {
      loc = branches?.find(loc => loc.loc_code == code) || null;
    } else {
      loc = atm?.find(loc => loc.loc_code == code) || null;
    }
    setSelected(loc)
  }
  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      const branchData = response.loc_list.filter(
        (loc) => loc.loc_type === LocationTypes.BRANCH
      );
      setBranches(branchData);
      setAtms(response.loc_list.filter((loc) => loc.loc_type == LocationTypes.ATM));
      setLoad(true);
    });
    // eslint-disable-next-line
  }, []);

  const scrollToItem = (ref: MutableRefObject<any>, index: number) => {
    if (ref?.current) {
      const items = ref.current.querySelectorAll("[role='option']");
      if (items[index]) {
        items[index].scrollIntoView({
          behavior: "smooth",
          block: "nearest",
        });
      }
    }
  };

  const handleItemClicked = (item: Location) => {
    if (item?.loc_type == LocationTypes.BRANCH && branches) {
      if (tabRef.current !== "branch") {
        setTab("branch");
      }
      scrollToItem(branchRef, branches.indexOf(item));
    } else if (item?.loc_type == LocationTypes.ATM && atm) {
      if (tabRef.current !== "atm") {
        setTab("atm");
      }
      scrollToItem(atmRef, atm.indexOf(item));
    }
    setSelected(item);
  };

  useEffect(() => {
    if (tab === "branch" && selected && branches) {
      scrollToItem(branchRef, branches.indexOf(selected));
    } else if (tab === "atm" && selected && atm) {
      scrollToItem(atmRef, atm.indexOf(selected));
    }
  }, [tab, selected]); // Runs after `tab` changes

  const handleItemHover = (item?: Location) => {
    setHovered(item || null);
  }

  return (
    <div className="flex flex-row">
      <div className="min-w-[550px] h-screen w-1/3">
        <Tabs
          fullWidth
          onSelectionChange={(key: Key) => setTab(key as string)}
          selectedKey={tab}
          className="px-md"
        >
          <Tab key="branch" title="Branch" >
            {Array.isArray(branches) && <LocationList ref={branchRef} locations={branches} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'br' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
          <Tab key="atm" title="ATM">
            {Array.isArray(atm) && <LocationList ref={atmRef} locations={atm} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'atm' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
        </Tabs>
      </div>
      <div className="w-2/3 h-screen">
        {/* <Map branches={branches} atms={atm} onItemClicked={handleItemClicked} selected={selected || undefined} hovered={hovered || undefined} /> */}
      </div>
    </div>
  );
};
export const LocationList = forwardRef(({ locations, onChange, onHover = () => { }, selected = "" }: { locations: Location[], onChange: (value: string) => void, onHover?: (value?: Location) => void, selected?: string }, ref) => {
  const onHandleChange = (keys: any) => {
    const value = Array.from(keys)[0] as string;
    onChange(value);
  }
  return (
    //@ts-ignore
    <div ref={ref} className="w-full h-screen overflow-y-auto custom-scrollbar">
      <Listbox
        hideSelectedIcon={true}
        aria-label="Multiple selection example"
        selectedKeys={[selected]}
        selectionMode="single"
        onSelectionChange={onHandleChange}
        className="space-y-md"
        classNames={{
          list: cn(
            "px-md pb-md gap-md"
          )
        }}
        itemClasses={{
          selectedIcon: cn(
            "w-[0px]"
          ),
        }}

      >
        {locations.map((loc) => (
          <ListboxItem
            classNames={{
              base: cn(
                "bg-transparent",
                "rounded-md p-0 gap-0",
                " data-[selected=true]:scale-105 data-[selected=true]:shadow-lg data-[selected=true]:border-1 data-[selected=true]:border-primary",
                "data-[hover=true]:scale-105 data-[hover=true]:shadow-lg data-[hover=true]:border-1 data-[hover=true]:border-primary"
              ),
            }}
            key={`${loc.loc_type}_${loc.loc_code}`}
            textValue={loc.loc_name}
            onMouseEnter={() => onHover(loc)}
            onMouseLeave={() => onHover()}
          >
            <LocItem key={loc.loc_code} location={loc} />
          </ListboxItem >
        ))}
      </Listbox>
    </div>
  );
});
LocationList.displayName = 'LocationList';
function LocItem({ location }: { location: Location }) {
  return (
    <Card
      shadow="sm"
      className="group bg-default-50 !rounded-md md:flex-row"
    >
      <CardBody className="flex lg:flex-row items-center h-full p-0 group rounded-none">
        <div className="lg:h-full h-[16rem] basis-1/3 flex-1 grow ">
          <Image
            isZoomed
            src={location.img_url}
            alt={location.loc_name}
            classNames={{
              img: "w-full h-full object-cover rounded-sm overflow-visible flex-1 grow",
              wrapper: "rounded-none h-full object-cover flex-1 grow",
              zoomedWrapper: "rounded-none h-full",
            }}
          />
        </div>
        <div className="basis-2/3 p-sm pl-sm flex flex-col">
          <div className="flex flex-row mb-sm items-center">
            <div className="border-l-2 border-bogdPrimary h-6 mr-sm"></div>
            <div className="font-semibold text-lg">{location.loc_name}</div>
            <div className="flex-1 border-b border-gray-300 ml-sm"></div>
          </div>
          <Row icon={<LuClock9 size={18} strokeWidth={1.5} />} text={location.bus_hours} />
          <Row icon={<LuPhone size={18} strokeWidth={1.5} />} text={location.phone} />
          <Row icon={<LuMail size={18} strokeWidth={1.5} />} text={location.email} />
          <Row icon={<LuMapPin size={18} strokeWidth={1.5} />} text={location.address} />
        </div>
      </CardBody>
    </Card>

  );
}
export const Row = ({
  icon = undefined,
  text,
}: {
  text?: String;
  icon?: ReactNode;
  className?: String;
}) => {
  return (
    <div className={"flex flex-row gap-sm items-center pb-xs"}>
      {icon && <div className="text-bogdPrimary">{icon}</div>}
      <div>{text}</div>
    </div>
  );
};

export default BranchLocations;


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
      <CardBody className="p-0 flex flex-row w-full">
        {/* <div className="flex-1 w-1/2">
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
        </div> */}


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
