"use client";
import { SidebarObject, SidebarWithSection } from "@/types";
import { Listbox, ListboxItem, ListboxSection } from "@nextui-org/react";
import { useRouter, usePathname } from "next/navigation";
import { TbChevronRight } from "react-icons/tb";

import Company from "./company";
import { useCookies } from "react-cookie";
import { cn } from "@/lib/tailwindUtils";
import { getComponentForName } from "@/components/svg";
import { useEffect, useId, useState } from "react";
import Separator from "@/components/atom/separator";

export default function SidebarMenu({
  items,
  companyName,
  isCollapsed = false,
}: {
  items: SidebarWithSection[];
  companyName: string;
  isCollapsed?: boolean;
}) {
 
  const router = useRouter();
  const pathname = usePathname();
  const [cookies] = useCookies(["isCorporate", "roles"]);
  const [showCompany, setShowCompany] = useState(false);

  useEffect(() => {
    setShowCompany(cookies.isCorporate);
    //eslint-disable-next-line
  }, []);

  return (
    <div>
      {showCompany && (
        <div className="rounded border-b-1 bg-content3 border-primary mx-2 mt-2 items-center">
          <Company isCollapsed={isCollapsed} name={companyName} />
        </div>
      )}
      <div className="flex h-full">
        <Listbox 
          items={items.map((item, index) => (
            item.objects.map((obj, objIndex) => {
                  return obj
              })
          ))} 
          selectionMode="single"
          hideSelectedIcon
          classNames={{ base: "", list: "" }}
          itemClasses={{
            base: cn(
              "rounded-md gap-ssm text-content6 py-sm my-xs",
              isCollapsed ? "px-xs" : "px-sm",
              "data-[hover=true]:bg-white-500",
              "data-[hover=true]:text-content6",
              "data-[hover=true]:border-b-1",
              "data-[hover=true]:border-b-content4",
              "data-[selectable=true]:focus:bg-white-500",
              "data-[selectable=true]:focus:text-content6",
              "data-[selectable=true]:focus:border-b-1",
              "data-[selectable=true]:focus:border-b-content4",
              "aria-selected:!bg-foreground",
              "aria-selected:!text-content2"
            )
          }}        
          defaultSelectedKeys={new Set([pathname])}
          disallowEmptySelection
          onSelectionChange={(keys) => {
            items.map((item, index) => (
              item.objects.map((obj, objIndex) => {
                if (obj.link == Array.from(keys)[0]) {
                  router.push(obj.link);
                }
              } 
            )))
          }}
        > 
          {items.map((item, index) => (
            <ListboxSection key={index} className="m-0" aria-label={`Section for ${item.action} ${index}`} showDivider dividerProps={{as: ()=> <Separator className="mx-sm"/>}}>
              {item.objects.map((obj) => {
                const ItemIcon = getComponentForName(obj.icon);
                return (
                  <ListboxItem
                    key={obj.link}
                    startContent={!!ItemIcon &&
                      <ItemIcon strokeWidth={1.5} size="1.25rem"/>
                    }
                    endContent={
                      obj.hasNumber==true?(
                        <div className="flex items-center justify-center text-default-400 h-5 w-5 rounded-full border-1 border-content4 bg-content3">
                          <span className="text-xs text-primary-400">{"16"}</span>
                        </div>
                      ) : null
                    }
                    textValue={obj.name}
                    selectedIcon={({ isSelected }) =>
                      isSelected ? <TbChevronRight /> : undefined
                    }
                  >
                    {obj.name}
                  </ListboxItem>
                )
              })}
            </ListboxSection>
          ))}   
        </Listbox>
      </div>
    </div>
  );
}
