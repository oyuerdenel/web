"use client";
import React from "react";
import { Select, SelectItem, SelectProps } from "@nextui-org/react";
import { useState, useEffect } from "react";
import { fetchCurrencies } from "@/actions/public";
import { processResponse } from "@/lib/utils/client";

export default function CurrencySelect({
  ...props
}: Omit<SelectProps, "children">) {
  const [currencies, setCurrencies] = useState(
    undefined as object[] | undefined
  );
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = (currencies: Set<string>) => {
    setSelected(currencies);
  };

  useEffect(() => {
    fetchCurrencies().then((rsp) => {
      const resp = (processResponse(rsp) as string[]).map((curr) => ({
        code: curr,
      }));
      var selection = new Set<string>();
      var mnt = resp.find((curr) => curr.code == "MNT");
      if (mnt) selection.add(mnt.code);
      handleSelectionChange(selection);
      setCurrencies(resp);
    });
  }, []);

  return (
    <Select
      items={currencies || ([] as { code: string }[])}
      isLoading={!currencies}
      selectedKeys={selectedKeys}
      {...props}
    >
      {(item) => {
        const curr = item as { code: string };
        return (
          <SelectItem key={curr.code} value={curr.code} textValue={curr.code}>
            {curr.code}
          </SelectItem>
        );
      }}
    </Select>
  );
}
