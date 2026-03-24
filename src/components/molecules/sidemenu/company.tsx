import React, { useCallback } from "react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from "@heroui/react";

import { type Selection } from "@heroui/react";
import { GoVerified } from "react-icons/go";

export default function Company({
  name,
  isCollapsed = false,
}: {
  name: string;
  isCollapsed: boolean;
}) {
  const [selectedKeys, setSelectedKeys] = React.useState(new Set([""]));
  const handleSelectionChange = useCallback((keys: Selection) => {
    setSelectedKeys(keys as Set<string>);
  }, []);

  return (
    <Dropdown>
      <DropdownTrigger>
        <Button
          variant="light"
          className="capitalize p-1 text-[0.75rem]"
          fullWidth
          size="sm"
          isIconOnly={isCollapsed}
          endContent={isCollapsed ? undefined : <GoVerified size="1.5em" />}
        >
          {!isCollapsed ? name : <GoVerified size="1.5em" />}
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        aria-label="Single selection example"
        variant="flat"
        disallowEmptySelection
        selectionMode="single"
        selectedKeys={selectedKeys}
        onSelectionChange={handleSelectionChange}
      >
        <DropdownItem key={name}>{name}</DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
