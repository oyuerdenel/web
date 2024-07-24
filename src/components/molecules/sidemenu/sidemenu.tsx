"use client";
import { SidebarObject } from "@/types";
import { Divider, Listbox, ListboxItem } from "@nextui-org/react";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { TbCheck } from "react-icons/tb";

import Company from "./company";
import SensitivityToggle from "@/components/molecules/sensitivity-toggle";

export default function SidebarMenu({
  items,
  companyName,
  isCollapsed = false,
}: {
  items: SidebarObject[];
  companyName: string;
  isCollapsed?: boolean,
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div>
      {<Listbox aria-label="Listbox company" variant="light">
        <ListboxItem
          key={"company-name"}
          showDivider
          textValue={companyName}
          endContent={<SensitivityToggle />}
          startContent={<Company name={companyName} />}
        />
      </Listbox>}
      <div className="flex h-full">
        <Listbox aria-label="Listbox menu with icons" variant="flat">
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
                className={`text-sm/[14px] ${
                  item.link === pathname ? "primary" : "secondary"
                }`}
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
