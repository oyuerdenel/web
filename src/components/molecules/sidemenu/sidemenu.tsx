"use client";
import { SidebarWithSection } from "@/types";
import { Listbox, ListboxItem, ListboxSection } from "@heroui/react";
import { useRouter, usePathname } from "next/navigation";
import { TbChevronRight } from "react-icons/tb";

import Company from "./company";
import { useCookies } from "react-cookie";
import { cn } from "@/lib/tailwindUtils";
import { getComponentForName } from "@/components/svg";
import { useEffect, useMemo, useState } from "react";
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
  const disabledKeys = useMemo(() => {
    return items.map(section => section.filter(item => !item.link).map(item => item.name)).flat();
  }, [items]);

  const selectedKeys = useMemo(() => {
    const selected = items
      .reduce((strings, section) => ([...strings, ...section.filter(item => !!item.link && pathname.indexOf(item.link) == 0)
        .map(item => (item.name))]), [] as string[]);
    return new Set(selected);
  }, [items, pathname]);

  return (
    <div>
      <Header companyName={companyName} isCollapsed={isCollapsed} />
      <div className="flex h-full">
        <Listbox
          disabledKeys={disabledKeys}
          selectedKeys={selectedKeys}
          aria-label="Side menu"
          selectionMode="single"
          hideSelectedIcon
          classNames={{ base: "", list: "gap-sm" }}
          itemClasses={{
            base: cn(
              "rounded-md gap-ssm text-default-700 border-b-1 border-b-transparent",
              "data-[hover=true]:bg-background",
              "data-[hover=true]:text-content6",
              "data-[hover=true]:border-b-content4",
              "data-[selectable=true]:focus:bg-background",
              "data-[selectable=true]:focus:text-content6",
              "data-[selectable=true]:focus:border-b-content4",
              "aria-selected:!bg-foreground",
              "aria-selected:!text-content2"
            ),
            title: "text-base"
          }}
          defaultSelectedKeys={new Set(
            items
              .reduce((strings, section) => ([...strings, ...section.filter(item => !!item.link && pathname.indexOf(item.link) == 0)
                .map(item => (item.name))]), [] as string[]))}
          disallowEmptySelection
          onSelectionChange={(keys) => {
            items.map((item) => (
              item.map((obj) => {
                if (!!obj.link && obj.name == Array.from(keys)[0]) {
                  router.push(obj.link);
                }
              }
              )))
          }}
        >
          {items.map((section, index) => (
            <ListboxSection key={index} className="m-0" aria-label={`Section for ${index}`} showDivider dividerProps={{ as: () => <Separator className="mx-sm" /> }}
              classNames={{
                group: "gap-sm flex flex-col"
              }}
            >
              {section.map((item) => {
                const ItemIcon = getComponentForName(item.icon);
                return (
                  <ListboxItem
                    isReadOnly={!item.link}
                    key={item.name}
                    onPress={(e) => {
                      if (!item.link) return;
                      if (e.ctrlKey || e.metaKey) {
                        window.open(item.link, '_blank');
                      } else {
                        router.push(item.link);
                      }
                    }}
                    startContent={!!ItemIcon &&
                      <div className="p-xxs">
                        <ItemIcon strokeWidth={1.5} size="1.25rem" />
                      </div>
                    }
                    // endContent={
                    //   item.hasNumber == true ? (
                    //     <div className="flex items-center justify-center text-default-400 h-5 w-5 rounded-full border-1 border-content4 bg-content3">
                    //       <span className="text-xs text-primary-400">{"16"}</span>
                    //     </div>
                    //   ) : null
                    // }
                    selectedIcon={({ isSelected }) =>
                      isSelected ? <TbChevronRight /> : undefined
                    }
                  >
                    {!isCollapsed && item.name}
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



const Header = ({
  companyName,
  isCollapsed = false,
}: {
  companyName: string;
  isCollapsed?: boolean;
}) => {
  const [mounted, setMounted] = useState(false);

  const [cookies] = useCookies(["isCorporate", "roles"]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div>
      {!!cookies?.isCorporate && (
        <div className="rounded border-b-1 bg-content3 border-primary mx-2 mt-2 items-center">
          <Company isCollapsed={isCollapsed} name={companyName} />
        </div>
      )}
    </div>);
}