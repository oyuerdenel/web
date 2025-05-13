"use client";
import React from "react";
import { SelectItem, SelectProps, SelectedItemProps } from "@heroui/react";
import { useState, useEffect } from "react";
import { fetchCurrencies } from "@/actions/public";
import { processResponse } from "@/lib/utils/client";
import { type Selection } from "@heroui/react";
import Select from "@/components/atom/select";

type TempCurrency = {
  code: string;
};

export default function CurrencySelect({
  onSelectionChange,
  value,
  ...props
}: Omit<SelectProps, "children"> & { value?: string }) {
  const [currencies, setCurrencies] = useState(
    undefined as TempCurrency[] | undefined
  );
  const [selectedKeys, setSelected] = useState(new Set<string>([]));

  const handleSelectionChange = (selectedCurrencies: Selection) => {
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
      if (value) selection.add(value);
      else if (mnt) selection.add(mnt.code);
      handleSelectionChange(selection);
      setCurrencies(resp);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    var selection = new Set<string>();
    if (typeof value === "string" && !selectedKeys.has(value as string)) {
      selection.add(value as string);
      setSelected(selection as Set<string>);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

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
        (curr: TempCurrency) => (
          <SelectItem key={curr.code} textValue={curr.code}>
            {curr.code}
          </SelectItem>
        )
      }
    </Select>
  );
}
