
"use client";
import * as React from "react";
import {
  Tabs,
  Tab
} from "@nextui-org/react";
interface TabData {
    key: string;
    icon: React.ComponentType
    title: React.ReactNode;
  }
export default function TabComponent({
    selectedKey,
    onSelectionChange,
    tabData
}: {
    selectedKey?: any,
    onSelectionChange? : (key:React.Key)=> void,
    tabData: TabData[] 
}) {
  return (
    <>
        <Tabs
          selectedKey={selectedKey}
          onSelectionChange={onSelectionChange}
          classNames={
          { 
            tabList:"p-sm",
            cursor:"bg-content6",
            tabContent:"group-data-[selected=true]:text-primary-foreground font-semibold text-foreground",
            tab: "group-hover:bg-primary-foreground hover:bg-primary-foreground"
          }}
        >
            {tabData.map((tab:any) => {
                const Icon = tab.icon;
                return (
                    <Tab 
                        className="m-0"
                        key={tab.key}
                        title={
                            <div className="flex flex-row items-center justify-center space-x-sm">
                                <Icon size="1.25rem" />
                                <span>{tab.title}</span>
                            </div>
                        }
                    />
                )
            })} 
        </Tabs>
    </>
  );
}
