"use client";
import { getComponentForName } from "@/components/svg";
import { Tabs } from "@/components/ui/tabs";
import { Tab } from "@nextui-org/react";
import { Session } from "next-auth";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { Key } from "react";

const ROLE_TRANSFER = "TRANSFER";
const ROLE_VERIFY_TRANSFER = "VERIFY";
const ROLE_READ = "READ";

export default function TransfersTab({
  session,
  isCorporate,
}: {
  session: Session;
  isCorporate: boolean;
}) {
  const pathname = usePathname();
  const t = useTranslations("transfer");
  const { roles } = session;

  var router = useRouter();

  var links: ({ name: string; href: string; icon?: string } | undefined)[] = [
    !isCorporate || roles?.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("domestic"),
          href: "/transfer",
          icon: "transaction",
        }
      : undefined,
    !isCorporate || roles?.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("international"),
          href: "/transfer/international",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("verify-transfer"),
          href: "/verify/transfer",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("pending-transfers"),
          href: "/verify/transfer/pending",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLE_READ) > -1
      ? {
          name: t("transfer-history"),
          href: "/verify/transfer/read",
        }
      : undefined,
    isCorporate && roles?.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("bulk-transfer"),
          href: "/transfer/bulk",
        }
      : undefined,
  ];

  const actualLinks:{
    name: string;
    href: string;
    icon?: string;
  }[] = links.filter((link) => !!link) as {
    name: string;
    href: string;
    icon?: string;
  }[];

  return (
    <Tabs
      aria-label="Options"
      selectedKey={pathname}
      color="primary"
      onSelectionChange={(key: Key) => {
        router.push(key as string);
      }}
      className="mb-md"
    >
      {actualLinks.map((link) => {
        const ItemIcon = getComponentForName(link.icon);

        return (
          <Tab
            key={link?.href}
            title={
              <div className="flex flex-row gap-xs items-center">
                {!!ItemIcon && <ItemIcon className="text-medium"/>}
                <span>{link.name}</span>
              </div>
            }
          />
        );
      })}
    </Tabs>
  );
}
