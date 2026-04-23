"use client";

import { Key, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Tab } from "@heroui/react";
import { usePathname, useRouter } from "next/navigation";
import { getComponentForName } from "@/components/svg";
import { Tabs } from "@/components/ui/tabs";

export default function TransfersTab({
  links = [],
}: {
  links?: {
    name: string;
    href: string;
    icon?: string;
  }[];
}) {
  const pathname = usePathname();
  const t = useTranslations("transfer");

  var router = useRouter();

  const handleSelectionChange = (key: Key) => {
    router.push(key as string);
  }

  const selectedKey = useMemo(() => {
    return links.find((link) => link.href === pathname)?.href;
  }, [links, pathname]);

  return (
    <Tabs
      aria-label="Options"
      selectedKey={selectedKey}
      color="secondary"
      onSelectionChange={handleSelectionChange}
      className="mb-md"
    >
      {links.map((link) => {
        const ItemIcon = getComponentForName(link.icon);

        return (
          <Tab
            key={link?.href}
            title={
              <div className="flex flex-row gap-sm items-center">
                {!!ItemIcon && <ItemIcon className="text-lg" />}
                <span className="font-semibold">{t(link.name)}</span>
              </div>
            }
          />
        );
      })}
    </Tabs>
  );
}
