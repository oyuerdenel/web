"use client";

import { User } from "next-auth";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  User as Profile,
} from "@nextui-org/react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Key } from "react";
import { useTranslations } from "next-intl";

export default function NavProfile({ user }: { user: User }) {
  const t = useTranslations("security")
  const { push } = useRouter();
  const handleAction = (key: Key) => {
    switch (key) {
      case "devices":
        push("/devices");
        break;
      case "changePassword":
        push("/changePassword");
        break;
      case "signout":
        signOut();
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
            name: "text-xs",
            description: "text-tiny",
            wrapper: "hidden md:flex",
            base: "my-auto flex"
          }}
        />
      </DropdownTrigger>
      <DropdownMenu aria-label="profile actions" onAction={handleAction}>
        <DropdownItem key="changePassword">{t("change-password")}</DropdownItem>
        <DropdownItem key="devices" showDivider>
          {t("my-devices")}
        </DropdownItem>
        <DropdownItem key="signout" className="text-danger" color="danger">
          {t("sign-out")}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
