"use client";
import React, { forwardRef, Key, MutableRefObject, ReactNode, useMemo, useRef } from "react";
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
import { cn } from "@/lib/tailwindUtils";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";

const BranchLocationMenu = ({
  onSelectLocation = (loc: Location | undefined) => { },
  className,
  setBranches,
  setAtms,
  onTabChange = () => {},
  selectedLocation,
}: {
  onSelectLocation?: (loc: Location | undefined) => void,
  className?: string,
  setBranches?: (locs: Location[]) => void;
  setAtms?: (locs: Location[]) => void;
  onTabChange?: (tab: "branch" | "atm") => void;
  selectedLocation?: Location | null;
}) => {
  const [branchesData, setBranchesData] = useState<Location[]>([]);
  const [atmsData, setAtmsData] = useState<Location[]>([]);
  const [tab, setTab] = useState("branch");
  const [load, setLoad] = useState(false);
  const [selected, setSelected] = useState(null as Location | null | undefined)
  const [hovered, setHovered] = useState(null as Location | null)

  const tabRef = useRef(tab);
  const branchRef = useRef(null);
  const atmRef = useRef(null);

  useEffect(() => {
    setSelected(selectedLocation);
  }, [selectedLocation]);

  useEffect(() => {
    tabRef.current = tab;
    onTabChange(tab as "branch" | "atm"); 
  }, [tab]);

  const handleSelectionChange = (loc: Location | undefined) => {
    setSelected(loc);
    onSelectLocation(loc);
  }
  useEffect(() => {
    fetchLocations().then((rsp) => {
      var response = processResponse(rsp) as LocationResponse;
      const branches = response.loc_list.filter(
        (loc) => loc.loc_type === LocationTypes.BRANCH
      );
      const atms = response.loc_list.filter(
        (loc) => loc.loc_type === LocationTypes.ATM
      );
      setBranchesData(branches);
      setAtmsData(atms);
      setBranches?.(branches);
      setAtms?.(atms);
      setLoad(true);
    });
  }, []);
  const handleItemHover = (item?: Location) => {
    setHovered(item || null);
  }

  return (
    <div className={cn("flex flex-row p-4 pr-0 h-full", className)}>
      <div className="w-[400px] h-full">
        <Tabs
          fullWidth
          onSelectionChange={(key: Key) => setTab(key as string)}
          selectedKey={tab}
          className="px-md"
        >
          <Tab key="branch" title="Branch" >
            {Array.isArray(branchesData) && <LocationList ref={branchRef} locations={branchesData} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'br' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
          <Tab key="atm" title="ATM">
            {Array.isArray(atmsData) && <LocationList ref={atmRef} locations={atmsData} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'atm' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};
export const LocationList = forwardRef(({ locations, onChange, onHover = () => { }, selected = "" }: { locations: Location[], onChange: (value: Location | undefined) => void, onHover?: (value?: Location) => void, selected?: string }, ref) => {
  const item_refs = useMemo(() => new Map<string, HTMLDivElement | null>(), []);

  useEffect(() => {
    const selectedItem = item_refs.get(selected);
    if (selectedItem) {
      selectedItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selected]);
  const onHandleChange = (keys: any) => {
    const value = Array.from(keys)[0] as string;
    const selectedLoc = locations.find(loc => `${loc.loc_type}_${loc.loc_code}` === value);
    onChange(selectedLoc);
  }
  return (
    //@ts-ignore
    <div ref={ref} className="flex gap-4 overflow-y-auto">
      <Listbox
        hideSelectedIcon={true}
        aria-label="Multiple selection example"
        selectedKeys={[selected]}
        selectionMode="single"
        onSelectionChange={onHandleChange}
        className="space-y-md"
        classNames={{
          list: cn(
            "gap-md"
          )
        }}
        itemClasses={{
          selectedIcon: cn(
            "w-[0px]"
          ),
        }}
      >
        {locations.map((loc) =>{ 
          const key = `${loc.loc_type}_${loc.loc_code}`;
          return (
          <ListboxItem
            key={key}
            textValue={loc.loc_name}
            classNames={{
              base: cn(
                "bg-transparent",
                "rounded-md p-0 gap-0",
                `${selected === key ? 'ring ring-primary-400' : ''}`
              ),
            }}
            onMouseEnter={() => onHover(loc)}
            onMouseLeave={() => onHover()}
          >
            <div ref = {(element) => {item_refs.set(key, element)}}>
              <LocItem key={loc.loc_code} location={loc} isSelected={selected === `${loc.loc_type}_${loc.loc_code}`} />
            </div>

          </ListboxItem >
        )})}

      </Listbox>
    </div>
  );
});

LocationList.displayName = 'LocationList';
const now = new Date();
function LocItem({ location, isSelected = false }: { location: Location, isSelected?: boolean }) {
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
  let statusClass = '';
  if (diffMinutes <= 60 && diffMinutes > 0) {
    status = 'Удахгүй хаана';
    statusClass = 'text-secondary-400';
  } else if (diffMinutes <= 0) {
    status = 'Хаалттай';
    statusClass = 'text-red-400';
  } else {
    status = 'Нээлттэй';
    statusClass = 'text-primary-400';
  }
  return (
    <Card
      shadow="sm"
      className={cn("cursor-pointer", isSelected && "bg-primary-40")}
    >
      <CardBody className="p-0 flex flex-row w-full">
        <div className="flex-[2] flex flex-col p-1 overflow-hidden gap-1 p-ssm">
          <div className="font-semibold text-lg">{location.loc_name}</div>
          <Row icon={<TfiLocationPin size={16} />} text={address} />
          <Row
            icon={<LuClock4 size={14} />}
            text={
              status === 'Нээлттэй' ? (
                <>
                  <span className={statusClass}>{status}</span> - Хаах 18:00
                </>
              ) : (
                <>
                  <span className={statusClass}>{status}</span> - 18:00
                </>
              )
            } />
          <Row icon={<LuPhoneIncoming size={14} />} text={location.phone} />
        </div>
        <div className="flex justify-center w-1/2 flex-1 items-center">
          <Image
            src={location.img_url}
            alt={location.loc_name}
            className="h-auto rounded-r-sm w-[100px] p-2"
          />
        </div>
      </CardBody>
    </Card>

  );
}


export const Row = ({
  icon = undefined,
  text,
  className = '',
}: {
  text?: React.ReactNode;
  icon?: ReactNode;
  className?: String;
}) => {
  return (
    <div className={`flex flex-row gap-sm items-center pb-xs ${className}`}>
      {icon && <div className="">{icon}</div>}
      <div>{text}</div>
    </div>
  );
};

export default BranchLocationMenu;
