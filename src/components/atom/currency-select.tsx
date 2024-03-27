"use client";
import Select from "./select";
import React from "react";
import { SelectItem } from "@nextui-org/react";
import { useState, useEffect } from "react";
import { fetchCurrencies } from "@/actions/public";
import { processResponse } from "@/lib/utils/client";

export default function CurrencySelect({ ...props }) {
  const [currencies, setCurrencies] = useState(
    undefined as object[] | undefined
  );
  const [selectedKeys, setSelected] = useState(new Set([]));

  const handleSelectionChange = (currencies: Selection | Set<React.Key>) => {
    console.log("selected currencies: ", currencies);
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

  console.log("currencies", currencies);
  return (
    <Select
      items={currencies || []}
      isLoading={!currencies}
      selectedKeys={selectedKeys}
      {...props}
    >
      {(curr) => (
        <SelectItem key={curr.code} value={curr.code} textValue={curr.code}>
          {curr.code}
        </SelectItem>
      )}
    </Select>
  );
}
