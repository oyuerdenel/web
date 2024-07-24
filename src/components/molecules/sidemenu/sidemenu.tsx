"use client";
import { SidebarObject } from "@/types";
import { Divider, Listbox, ListboxItem } from "@nextui-org/react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { TbCheck } from "react-icons/tb";

import Company from "./company";
import SensitivityToggle from "@/components/molecules/sensitivity-toggle";
import { useCookies } from "react-cookie";
import { cn } from "@/lib/tailwindUtils";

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

  return (
    <div>
      {cookies.isCorporate && (
        <div className="rounded border-b-1 bg-content3 border-default-600 mx-2 mt-2 items-center">
          <Company isCollapsed={isCollapsed} name={companyName} />
        </div>
      )}
      <div className="flex h-full">
        <Listbox
          aria-label="Listbox menu with icons"
          variant="flat"
          classNames={{ base: "p-2" }}
        >
          {items.map((item) => {
            const icon = require("@public/images/" + item.icon);

            return (
              <ListboxItem
                selectedIcon
                key={item.link}
                startContent={
                  <Image
                    priority
                    src={icon}
                    alt={item.icon}
                    width={25}
                    height={25}
                  />
                }
                endContent={item.link === pathname ? <TbCheck /> : ""}
                textValue={item.name}
                onClick={() => {
                  router.push(item.link || "");
                }}
                color="primary"
                className={cn(
                  `text-sm/[14px] `,
                  item.link === pathname ? "primary" : "secondary",
                  {
                    "bg-primary-200": item.link === pathname,
                  }
                )}
              >
                {item.name}
              </ListboxItem>
            );
          })}
        </Listbox>
      </div>
    </div>
  );
}
