"use client";

import { User } from "next-auth";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  User as Profile,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import { Key } from "react";
import { useTranslations } from "next-intl";
import { ROLES } from "@/global";

export default function NavProfile({ user, roles }: { user: User, roles: string[] }) {
  const t = useTranslations("security")
  const { push } = useRouter();
  const handleAction = (key: Key) => {
    switch (key) {
      case "devices":
        push("/devices");
        break;
      case "changePassword":
        push("/settings?tab=password");
        break;
      case "twoFaAuth":
        push("/settings?tab=autoOn");
        break;
    }
  };
  return (
    <Dropdown>
      <DropdownTrigger>
        <Profile
          as="button"
          name={user.name}
          description={user.email}
          avatarProps={{ size: "sm" }}
          classNames={{
            description: "text-tiny",
            wrapper: "hidden md:flex",
            base: "my-auto flex"
          }}
        />
      </DropdownTrigger>
      <DropdownMenu aria-label="profile actions" onAction={handleAction}>
        <DropdownItem key="changePassword">{t("change-password")}</DropdownItem>
        {roles?.includes(ROLES.TRANSFER)?
          <DropdownItem key="twoFaAuth">{t("two-fa-auth")}</DropdownItem> :
          null
        }
        {/* <DropdownItem key="devices" showDivider>
          {t("my-devices")}
        </DropdownItem> */}
      </DropdownMenu>
    </Dropdown>
  );
}
