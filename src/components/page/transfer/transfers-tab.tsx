"use client";
import { getComponentForName } from "@/components/svg";
import { Tabs } from "@/components/ui/tabs";
import { Tab } from "@heroui/react";
import { Session } from "next-auth";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { Key } from "react";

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

  return (
    <Tabs
      aria-label="Options"
      selectedKey={links.find((link) => pathname.startsWith(link.href))?.href}
      color="secondary"
      onSelectionChange={(key: Key) => {
        router.push(key as string);
      }}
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
