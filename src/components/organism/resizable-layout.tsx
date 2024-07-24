"use client";
import { ReactNode, useState } from "react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { cn } from "@nextui-org/react";
import { SidebarObject } from "@/types";
import SidebarMenu from "../molecules/sidemenu/sidemenu";

export default function ResizableLayout({
  children,
  navBarHeight,
  links,
  companyName,
  ...props
}: {
  children: ReactNode;
  navBarHeight: number;
  links: SidebarObject[];
  companyName: string;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const toggleCollapsed = (collapsed: boolean) => {
    setIsCollapsed(collapsed);
    document.cookie = `react-resizable-panels:collapsed=${JSON.stringify(
      collapsed
    )}`;
  };

  return (
    <ResizablePanelGroup
      direction="horizontal"
      className={`max-w-full bg-background rounded`}
      style={{
        width: "calc(100% - 1rem)",
        margin: "0.5rem",
        minHeight: `calc(100vh - ${navBarHeight + 10}px)`,
      }}
    >
      <ResizablePanel
        collapsible={true}
        collapsedSize={1}
        minSize={10}
        maxSize={50}
        defaultSize={20}
        onCollapse={() => {
          toggleCollapsed(true);
        }}
        onExpand={() => {
          toggleCollapsed(false);
        }}
        className={cn("hidden sm:block",
          {
            "min-w-[50px] transition-all duration-150 ease-in-out": isCollapsed,
            "min-w-[150px] max-w-[250px]": !isCollapsed
          }
        )}
      >
        <SidebarMenu
          items={links}
          companyName={companyName}
          isCollapsed={isCollapsed}
        />
      </ResizablePanel>
      <ResizableHandle withHandle className="bg-default hidden sm:flex" />
      <ResizablePanel defaultSize={90}>
        <div className="min-h-full container items-center mx-8 my-4">
          {children}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
