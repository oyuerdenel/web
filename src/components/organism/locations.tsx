"use client";
import React, { MutableRefObject, ReactNode, useEffect, useRef, } from "react";
import { Location, } from "@/lib/data/types";
import { cn, Image } from "@heroui/react";
import { useState } from "react";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import { MdOutlineEmail } from "react-icons/md";
import { LiaFaxSolid } from "react-icons/lia";
import BranchLocationMenu from "./branch-menu";
import { useResizeDetector } from 'react-resize-detector';
import dynamic from "next/dynamic";

const MapView = dynamic(() => import("./map-view"), {
  ssr: false,
});

const BranchLocations = () => {
  const [selectedLocation, setSelectedLocation] = useState<Location | undefined>(undefined);
  const [branches, setBranches] = useState<Location[]>([]);
  const [atms, setAtms] = useState<Location[]>([]);
  const branchLocationRef = useRef<HTMLDivElement | null>(null);
  const [listHeight, setListHeight] = useState(0);
  const [activeTab, setActiveTab] = useState<"branch" | "atm">("branch");

  useEffect(() => {
    function updateListHeight() {
      if (branchLocationRef.current) {
        const rect = branchLocationRef.current.getBoundingClientRect();
        const offsetTop = rect.top + window.scrollY;
        const height = window.innerHeight - offsetTop - 40;
         
        setListHeight(height);
      }
    }
    updateListHeight();
    window.addEventListener("resize", updateListHeight);
    return () => {
      window.removeEventListener("resize", updateListHeight);
    };
  }, []);

  return (
    <div className="flex h-100vh overflow-hidden" ref={branchLocationRef} >
      <div className="flex flex-col p-4 overflow-y-auto custom-scroll" style={{ height: `${listHeight}px`}}>
        <BranchLocationMenu onSelectLocation={setSelectedLocation} selectedLocation={selectedLocation} setBranches={setBranches} setAtms={setAtms} onTabChange={setActiveTab}/>
      </div>
      
      <div className="flex-1 relative bg-gray-50">
        <MapView
          locations={activeTab === "branch" ? branches : atms}
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
        />
        {selectedLocation && (
          <div
            className="absolute top-6 left-6 z-50 p-6 overflow-y-auto custom-scroll"
          >
            <LocationDetails className="" selectedLocation={selectedLocation}/>
            <p>selectedLocation</p>
          </div>
          
        )}
      </div>
    </div>
  );
};

const LocationDetails = ({selectedLocation, className, ...props }: { className?: string, selectedLocation?: Location | null }) => {

  if (!selectedLocation) return null;
  return (
    <div className={cn("rounded-xl bg-white shadow-md w-[20rem]", className)}
      {...props}
    >
      <div className="flex flex-col ">
        <Image
          src={selectedLocation.img_url}
          alt={selectedLocation.loc_name}
          className="w-full h-auto rounded-t-xl object-cover "
        />
        <div className="p-md">
          <div className="font-bold text-lg mb-2 ">{selectedLocation.loc_name}</div>
          <Row icon={<TfiLocationPin size={16} />} text={selectedLocation.address} />
          <Row icon={<LuClock4 size={14} />} text={selectedLocation.bus_hours} />
          <Row icon={<LuPhoneIncoming size={14} />} text={selectedLocation.phone} />
          <Row icon={<LiaFaxSolid size={14} />} text={selectedLocation.fax} />
          <Row icon={<MdOutlineEmail size={14} />} text={selectedLocation.email} />
        </div>
      </div>
    </div>
  );
};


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

export default BranchLocations;