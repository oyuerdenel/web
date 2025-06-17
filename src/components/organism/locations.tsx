"use client";
import React, { MutableRefObject, ReactNode, useEffect, useRef, } from "react";
import { Location, } from "@/lib/data/types";
import { cn, Image, Popover, PopoverContent, PopoverTrigger, } from "@heroui/react";
import { useState } from "react";
import { LuClock4, LuPhoneIncoming } from "react-icons/lu";
import { TfiLocationPin } from "react-icons/tfi";
import { MdOutlineEmail } from "react-icons/md";
import { LiaFaxSolid } from "react-icons/lia";
import BranchLocationMenu from "./branch-menu";

const BranchLocations = () => {
  const [selectedLocation, setSelectedLocation] = useState<Location | undefined>(undefined);
  const parentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalOverflow || 'auto';
    };
  }, []);



  return (
    // h-lvh
    <div className="h-lvh overflow-hidden">
      {/* flex flex-col md:flex-row items-start gap-4 overflow-y-scroll h-[calc(100%-5rem)] */}
      {/* flex flex-col md:flex-row items-start gap-4 flex-grow overflow-auto */}
      <div className="flex items-start h-[calc(100%-20%)] overflow-y-auto" ref={parentRef}>
        <BranchLocationMenu onSelectLocation={setSelectedLocation} />
      </div>
      <LocationDetails selectedLocation={selectedLocation} parentRef={parentRef} className="absolute" />
      {/* <Map branches={branches} atms={atm} onItemClicked={handleItemClicked} selected={selected || undefined} hovered={hovered || undefined} /> */}
    </div>
  );

};

const LocationDetails = ({ parentRef, selectedLocation, className, ...props }: { className?: string, parentRef: MutableRefObject<HTMLElement | null>, selectedLocation?: Location | null }) => {
  const childRef = useRef();
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!parentRef.current) return;

    const updatePosition = () => {
      if (!parentRef.current) return;
      const rect = parentRef.current.getBoundingClientRect();
      setPosition({
        top: rect.top + window.scrollY,
        left: 400 + 8 + rect.left + window.scrollX
      });
    };

    updatePosition();
    window.addEventListener('scroll', updatePosition);
    window.addEventListener('resize', updatePosition);

    return () => {
      window.removeEventListener('scroll', updatePosition);
      window.removeEventListener('resize', updatePosition);
    };
  }, [parentRef]);

  console.log("position", position);

  if (!selectedLocation) return null;



  return (
    // absolute z-10 rounded-xl bg-white shadow-md w-[320px] left-full ml-4 top-0
    <div className={cn("rounded-xl bg-white shadow-md w-[20rem] lg:w-48 md:w-40 xl:w-60 2xl:w-80", className)}
      style={{
        top: position.top,
        left: position.left,
      }}
      {...props}
    >
      <div className="flex flex-col ">
        <Image
          src={selectedLocation.img_url}
          alt={selectedLocation.loc_name}
          className="w-full h-auto xl:w-40 rounded-t-xl 2xl:w-full xl:ml-10 2xl:ml-0 xl:rounded-none 2xl:rounded-t-xl xl:mt-3 2xl:mt-0  object-cover "
        />
        <div className="p-md">
          <div className="font-bold text-lg mb-2 ">{selectedLocation.loc_name}</div>
          <Row icon={<TfiLocationPin size={16}/>} text={selectedLocation.address}/>
          <Row icon={<LuClock4 size={14}/>} text={selectedLocation.bus_hours} />
          <Row icon={<LuPhoneIncoming size={14}/>} text={selectedLocation.phone} />
          <Row icon={<LiaFaxSolid size={14}/>} text={selectedLocation.fax} />
          <Row icon={<MdOutlineEmail size={14}/>} text={selectedLocation.email} />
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