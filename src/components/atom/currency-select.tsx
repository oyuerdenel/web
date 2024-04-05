"use client";
import React from "react";
import {
  Select,
  SelectItem,
  SelectProps,
  SelectedItemProps,
} from "@nextui-org/react";
import { useState, useEffect } from "react";
import { fetchCurrencies } from "@/actions/public";
import { processResponse } from "@/lib/utils/client";
import { type Selection } from "@nextui-org/react";

type TempCurrency = {
  code: string;
};

export default function CurrencySelect({
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children">) {
  const [currencies, setCurrencies] = useState(
    undefined as TempCurrency[] | undefined
  );
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = (selectedCurrencies: Selection) => {
    console.log("selectedCurrencies", selectedCurrencies);
    if (!!selectedCurrencies && selectedCurrencies instanceof Set) {
      setSelected(selectedCurrencies as Set<string>);
    }
    if (onSelectionChange) onSelectionChange(selectedCurrencies);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Select
      items={currencies ?? ([] as TempCurrency[])}
      isLoading={!currencies}
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      {...props}
    >
      {
        // @ts-ignore
        (curr: TempCurrency) => {
          console.log("item", curr);
          return (
            <SelectItem key={curr.code} value={curr.code} textValue={curr.code}>
              {curr.code}
            </SelectItem>
          );
        }
      }
    </Select>
  );
}
