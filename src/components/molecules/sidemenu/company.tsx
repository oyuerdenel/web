import React from "react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Button,
} from "@nextui-org/react";

import { type Selection } from "@nextui-org/react";

export default function Company({ name }: { name: string }) {
  const [selectedKeys, setSelectedKeys] = React.useState(new Set([""]));
  const handleSelectionChange = (keys: Selection) => {
    setSelectedKeys(keys as Set<string>);
  };
  const selectedValue = React.useMemo(
    () => Array.from(selectedKeys).join(", ").replaceAll("_", " "),
    [selectedKeys]
  );

  return (
    <Dropdown>
      <DropdownTrigger>
        <Button variant="light" className="capitalize">
          {name}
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
