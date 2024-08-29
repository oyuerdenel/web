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
import { usePathname } from "next/navigation";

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

  const pathname = usePathname();

  return (
    <ResizablePanelGroup
      direction="horizontal"
      className={`max-w-full bg-background rounded items-stretch`}
      style={{
        width: "calc(100% - 1rem)",
        margin: "0.5rem",
        minHeight: `calc(100vh - ${navBarHeight + 29}px)`,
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
            "min-w-[48px] transition-all duration-150 ease-in-out": isCollapsed,
            "min-w-[150px] max-w-[250px]": !isCollapsed
          }
        )}
      >
        <SidebarMenu
          key={pathname}
          items={links}
          companyName={companyName}
          isCollapsed={isCollapsed}
        />
      </ResizablePanel>
      <ResizableHandle withHandle className="bg-default hidden sm:flex" />
      <ResizablePanel defaultSize={80} className="px-2 py-1 sm:px-4 sm:py-2 md:px-8 md:py-4">
        <div className="min-h-full container items-center">
          {children}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
