import {
  Tabs as PrimitiveTabs,
  Tab as PrimitiveTab,
  cn,
} from "@nextui-org/react";
import React from "react";

const Tabs = React.forwardRef<
  React.ElementRef<typeof PrimitiveTabs>,
  React.ComponentPropsWithoutRef<typeof PrimitiveTabs>
>(({ className, ...props }, ref) => (
  <Tabs
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    )}
    {...props}
  />
));
Tabs.displayName = "tabs";

const Tab = React.forwardRef<
  React.ElementRef<typeof PrimitiveTab>,
  React.ComponentPropsWithoutRef<typeof PrimitiveTab>
>(({ className, ...props }, ref) => (
  <Tab
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    )}
    {...props}
  />
));
Tabs.displayName = "tabs";

type TabsProps = React.ComponentPropsWithoutRef<typeof Tabs>

type TabProps = React.ReactElement<typeof Tab>

export {
  type TabsProps,
  type TabProps,
  Tabs,
  Tab
}
