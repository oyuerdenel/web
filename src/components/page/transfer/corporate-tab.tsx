"use client";
import { isCorporate } from "@/lib/utils/server";
import { Tabs, Tab, Card, CardBody } from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { Key } from "react";
import { useCookies } from "react-cookie";

const ROLE_TRANSFER = "TRANSFER";
const ROLE_VERIFY_TRANSFER = "VERIFY";
const ROLE_READ = "READ";

export default function CorporateTab() {
  const pathname = usePathname();
  const t = useTranslations("global");
  const [cookies] = useCookies(["isCorporate", "roles"]);

  var router = useRouter();

  var links = [
    cookies.roles?.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("transfer"),
          href: "/transfer",
        }
      : undefined,
    cookies.roles?.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("verify-transfer"),
          href: "/transfer/verify",
        }
      : undefined,
    cookies.roles?.indexOf(ROLE_VERIFY_TRANSFER) > -1
      ? {
          name: t("pending-transfers"),
          href: "/transfer/pending",
        }
      : undefined,
    cookies.roles?.indexOf(ROLE_READ) > -1
      ? {
          name: t("transfer-history"),
          href: "/transfer/read",
        }
      : undefined,
    cookies.roles?.indexOf(ROLE_TRANSFER) > -1
      ? {
          name: t("batch-transfer"),
          href: "/transfer/batch",
        }
      : undefined,
  ];

  links = links.filter((link) => !!link);

  return (
    <Tabs
      aria-label="Options"
      selectedKey={pathname}
      onSelectionChange={(key: Key) => {
        router.push(key as string);
        return false;
      }}
    >
      {links.map((link) => (
        <Tab key={link?.href} title={link?.name} />
      ))}
    </Tabs>
  );
}
