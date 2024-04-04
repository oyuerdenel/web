"use client";
// import { Select } from "@/components/atom";
import { Bank, BankListResponse } from "@/lib/data/types";
import { Select, SelectItem, Image, SelectProps } from "@nextui-org/react";
import React, { ReactNode, ReducerAction, useEffect, useState } from "react";

import { AccountListResponse } from "@/lib/data/types";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/type";
import { useAuth } from "@/components/context/auth";
import { fetchBanks } from "@/actions/public";
import { type Selection } from "@nextui-org/react";

export default function BankSelect({
  label,
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children" | "onSelectionChange"> & {
  children?: ReactNode;
  label: string;
  onSelectionChange: (banks: Bank[]) => void;
}) {
  const [banks, setData] = useState([] as Bank[]);
  const [selectedKeys, setSelected] = useState(new Set([]));
  const { onOpenAuthRequiredModal } = useAuth();

  useEffect(() => {
    (fetchBanks() as Promise<BogdResponse<Bank[]>>)
      .then((data) => {
        var banks = processResponse(data) as Bank[];
        var selected = banks.find((bank) => bank.is_bogd);
        setData(banks);
        if (selected) {
          var selection = new Set<string>();
          selection.add(selected?.bic_code);
          handleSelectionChange(selection);
        }
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transaction");
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectionChange = (bankKeys: Selection | Set<React.Key>) => {
    console.log("selected bank: ", bankKeys);
    if (!!bankKeys && bankKeys instanceof Set) {
      onSelectionChange(
        banks.filter(
          (bank) =>
            (
              Array.from((bankKeys as Set<React.Key>).values()) as string[]
            ).indexOf(bank.bic_code) > -1
        )
      );
    }
    setSelected(bankKeys);
  };

  return (
    <Select
      items={banks || []}
      label={label}
      labelPlacement="outside"
      isLoading={!banks}
      placeholder=" "
      className="max-w-xs"
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      renderValue={(items) =>
        items.map((item) => (
          <div key={item.key} className="flex items-center gap-2">
            <Image
              alt={item.data?.bank_name}
              className="w-6 h-6 object-contain"
              src={item.data?.logo_url}
            />
            <span>{item.data?.bank_name}</span>
          </div>
        ))
      }
      {...props}
    >
      {(bank) => (
        <SelectItem
          key={bank.bic_code}
          value={bank.bic_code}
          textValue={bank.bic_code}
          startContent={
            <Image
              alt={bank.bank_name}
              className="w-6 h-6 object-contain"
              src={bank.logo_url}
            />
          }
        >
          {bank.bank_name}
        </SelectItem>
      )}
    </Select>
  );
}
