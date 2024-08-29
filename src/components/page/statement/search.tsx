"use client";

import * as React from "react";
import { Input } from "@nextui-org/react";
import { Button } from "@nextui-org/react";
import StatementTable from "./table";
export default function FilterInput({ search }: { search: boolean }) {
  function formAction() {
    const query = formData.get("filter");
    alert(`You searched for '${query}'`);
  }
  return (
    <div className="w-full">
      <div className="flex items-center py-4">
        <Button onClick={formAction}>h</Button>
      </div>
    </div>
  );
}
