"use client";
import React, { Key, ReactNode } from "react";
import {
  Card,
  CardBody,
  Listbox,
  ListboxItem,
  Skeleton,
  Tab,
  Tabs,
} from "@heroui/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/tailwindUtils";
const LocationSkeleton = () => {
  const [tab, setTab] = useState("branch");
  return (
    <div className="flex flex-row">
      <div className="lg:min-w-[400px] h-screen lg:w-1/3 w-full">
        <Tabs
          fullWidth
          onSelectionChange={(key: Key) => setTab(key as string)}
          selectedKey={tab}
          className="px-md"
          isDisabled
        >
          <Tab key="branch" title="Branch" >
            {<LocationList/>}
          </Tab>
          <Tab key="atm" title="ATM">
            {<LocationList/>}
          </Tab>
        </Tabs>
      </div>
        <div className="relative w-full h-[300px] md:h-[600px] rounded-lg hidden lg:block px-md">
            <Skeleton className="relative w-full h-[300px] md:h-[600px]">
                <div className="h-full w-full rounded-lg bg-default-200"/>
            </Skeleton>
            <Skeleton className="absolute top-1/3 left-1/4 w-6 h-6 bg-default-300 rounded-full">
                <div className="h-full w-full rounded-lg bg-default-400" />
            </Skeleton>
            <Skeleton className="absolute top-1/2 left-1/2 w-6 h-6 bg-default-300 rounded-full">
                <div className="h-full w-full rounded-lg bg-default-400" />
            </Skeleton>
            <Skeleton className="absolute bottom-1/4 right-1/3 w-6 h-6 bg-default-300 rounded-full">
                <div className="h-full w-full rounded-lg bg-default-400" />
            </Skeleton>
        </div>
    </div>
  );
};
export const LocationList = () => {
  return (
    <div className="w-full h-screen overflow-y-auto custom-scrollbar">
      <Listbox
        hideSelectedIcon={false}
        selectionMode="single"
        aria-label="Multiple selection example"
        className="space-y-md"
        classNames={{
          list:cn(
            "px-md pb-md gap-md"
          )
        }}
        itemClasses={{
          selectedIcon: cn(
            "w-[0px]"
          ),
        }}
      >
        {Array.from({ length: 7 }, (v:number, i:number) => (
            <ListboxItem className="rounded-md p-0 gap-0" key={i} textValue="">
                <LocItem/>
            </ListboxItem >
        ))}
      </Listbox>
    </div>
  );
};

function LocItem() {
  return (
    <Card
      shadow="none"
      className="group bg-white !rounded-md md:flex-row"
    >
      <CardBody className="flex flex-row items-center p-0 group rounded-none">
        <div className="lg:h-full basis-1/3 flex-1 ">
            <Skeleton className="rounded-lg">
                <div className="h-24 rounded-lg bg-default-300" />
            </Skeleton>
        </div>
        <div className="basis-2/3 p-sm pl-sm flex flex-col">
            <div className="space-y-2">
                <Skeleton className="w-4/5 rounded-lg">
                    <div className="h-3 w-4/5 rounded-lg bg-default-200" />
                </Skeleton>
                <Skeleton className="w-2/5 rounded-lg">
                    <div className="h-3 w-2/5 rounded-lg bg-default-200" />
                </Skeleton>
                <Skeleton className="w-4/5 rounded-lg">
                    <div className="h-3 w-4/5 rounded-lg bg-default-200" />
                </Skeleton>
                <Skeleton className="w-3/5 rounded-lg">
                    <div className="h-3 w-3/5 rounded-lg bg-default-200" />
                </Skeleton>
            </div>
        </div>
      </CardBody>
    </Card>

  );
}
export default LocationSkeleton;
