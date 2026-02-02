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
import { cn } from "@/lib/tailwindUtils";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import LocationSkeleton from "@/app/[locale]/(secure)/locations/location-skeleton";
import { Tabs } from "../ui/tabs";
import Links from "@/lib/menu";
import { useTranslations } from "next-intl";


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
  const [loading, setLoading] = useState(true);

  const tabRef = useRef(tab);
  const branchRef = useRef(null);
  const atmRef = useRef(null);

  const now = new Date();

  const t = useTranslations("global")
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
      setLoading(false);
    });
  }, []);
  const handleItemHover = (item?: Location) => {
    setHovered(item || null);
  }
  if (loading) {
    return <LocationSkeleton/>;
  }
  return (
    <div className={cn("flex flex-row h-full", className)}>
      <div className="w-[400px] h-full">
        <Tabs
          color="secondary"
          onSelectionChange={(key: Key) => setTab(key as string)}
          selectedKey={tab}
          classNames={{
            base:"!w-full",
            tabList:"!w-full"
          }}
        >
          <Tab key="branch" title={t("branch")}>
            {Array.isArray(branchesData) && <LocationList ref={branchRef} now={now} locations={branchesData} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'br' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
          <Tab key="atm" title="ATM">
            {Array.isArray(atmsData) && <LocationList ref={atmRef} now={now} locations={atmsData} onChange={handleSelectionChange} onHover={handleItemHover} selected={selected?.loc_type.toLowerCase() == 'atm' && `${selected.loc_type}_${selected.loc_code}` || undefined} />}
          </Tab>
        </Tabs>
      </div>
    </div>
  );
};
export const LocationList = forwardRef(({ locations, onChange, onHover = () => { }, selected = "", now }: { locations: Location[], onChange: (value: Location | undefined) => void, onHover?: (value?: Location) => void, selected?: string, now: Date }, ref) => {
  const item_refs = useRef<Map<string, HTMLDivElement | null>>(new Map());

  useEffect(() => {
    const selectedItem = item_refs.current.get(selected);
    if (selectedItem) {
      selectedItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [selected]);

  const sortedLocations = useMemo(() => {
      return [...locations].sort((a, b) => {
        const getStatusWeight = (loc: Location): number => {
          const match = loc.bus_hours?.match(/\d{2}:\d{2}-\d{2}:\d{2}/);
          if (!match) return 2;

          const [_, end] = match[0].split("-");
          const [endHour, endMinute] = end.split(":").map(Number);
          const closingTime = new Date(now);
          closingTime.setHours(endHour);
          closingTime.setMinutes(endMinute);
          closingTime.setSeconds(0);

          const diffMin = (closingTime.getTime() - now.getTime()) / (1000 * 60);
          if (diffMin > 60) return 0;
          if (diffMin > 0) return 1;
          return 2;
        };

        return getStatusWeight(a) - getStatusWeight(b);
      });
    }, [locations, now]);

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
        {sortedLocations.map((loc) =>{
          const key = `${loc.loc_type}_${loc.loc_code}`;
          return (
          <ListboxItem
            key={key}
            textValue={loc.loc_name}
            classNames={{
              base: cn(
                "bg-transparent",
                "rounded-md p-0 gap-0",
                "hover:bg-primary-50",
                `${selected === key ? 'ring ring-primary-400' : ''}`
              ),
            }}
            onMouseEnter={() => onHover(loc)}
            onMouseLeave={() => onHover()}
          >
            <div ref = {(element) => {item_refs.current.set(key, element)}}>
              <LocItem key={loc.loc_code} location={loc} isSelected={selected === key} now={now}/>
            </div>

          </ListboxItem >
        )})}

      </Listbox>
    </div>
  );
});

LocationList.displayName = 'LocationList';
function LocItem({ location, isSelected = false, now }: { location: Location, isSelected?: boolean, now: Date}) {
  const fullAddress = location.address;
  const address = fullAddress.split(', ').slice(-2).join(', ');

  const fullHours = location.bus_hours;
  const lastHours = fullHours.match(/\d{2}:\d{2}-\d{2}:\d{2}/);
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
                  <span className={statusClass}>{status}</span> - Хаах {endTime}
                </>
              ) : (
                <>
                  <span className={statusClass}>{status}</span> - {endTime}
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
