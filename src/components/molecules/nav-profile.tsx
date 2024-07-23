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

export default function NavProfile({ user }: { user: User }) {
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
        <DropdownItem key="changePassword">Change password</DropdownItem>
        <DropdownItem key="devices" showDivider>
          My devices
        </DropdownItem>
        <DropdownItem key="signout" className="text-danger" color="danger">
          Sign out
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
