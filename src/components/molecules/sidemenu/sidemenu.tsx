"use client";
import { SidebarObject } from "@/types";
import { Listbox, ListboxItem, semanticColors } from "@nextui-org/react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { TbChevronRight } from "react-icons/tb";

import Company from "./company";
import { useCookies } from "react-cookie";
import { cn } from "@/lib/tailwindUtils";
import { getComponentForName } from "@/components/svg";
import { useEffect, useState } from "react";

export default function SidebarMenu({
  items,
  companyName,
  isCollapsed = false,
}: {
  items: SidebarObject[];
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
          items={items}
          aria-label="Side menu"
          variant="solid"
          color="primary"
          selectionMode="single"
          hideSelectedIcon
          classNames={{ base: "p-sm", list: "gap-sm" }}
          itemClasses={{
            base: cn(
              "rounded-md py-xs gap-ssm border-b-1 border-b-transparent",
              isCollapsed ? "px-xs" : "px-sm",
              "data-[hover=true]:bg-content2",
              "data-[hover=true]:text-content2-foreground",
              "data-[hover=true]:border-b-1",
              "data-[hover=true]:border-b-content4",
              "data-[selectable=true]:focus:bg-content2",
              "data-[selectable=true]:focus:text-content3-foreground",
              "data-[selectable=true]:focus:border-b-1",
              "data-[selectable=true]:focus:border-b-content4",
              "aria-selected:!bg-primary",
              "aria-selected:!text-primary-foreground"
            ),
          }}
          defaultSelectedKeys={new Set([pathname])}
          disallowEmptySelection
          onSelectionChange={(keys) => {
            items.forEach((item) => {
              if (item.link == Array.from(keys)[0]) {
                router.push(item.link);
              }
            });
          }}
        >
          {(item) => {
            const ItemIcon = getComponentForName(item.icon);
            return (
              <ListboxItem
                key={item.link}
                classNames={{ title: "text-base" }}
                startContent={!!ItemIcon &&
                  <div className="p-xxs">
                    <ItemIcon size="1.25rem" />
                  </div>
                }
                textValue={item.name}
                selectedIcon={({ isSelected }) =>
                  isSelected ? <TbChevronRight /> : undefined
                }
              >
                {item.name}
              </ListboxItem>
            );
          }}
        </Listbox>
      </div>
    </div>
  );
}
