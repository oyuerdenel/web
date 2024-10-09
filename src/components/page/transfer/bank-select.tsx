"use client";

import { Bank, BankListResponse } from "@/lib/data/types";
import {
  SelectItem,
  Image,
  SelectProps,
  SelectedItemProps,
} from "@nextui-org/react";
import React, { ReactNode, useCallback, useEffect, useState } from "react";
import Select from "@/components/atom/select";

import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { useAuth } from "@/components/context/auth";
import { fetchBanks } from "@/actions/public";
import { type Selection } from "@nextui-org/react";

export default function BankSelect({
  defaultBankCode,
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children" | "onSelectionChange"> & {
  children?: ReactNode;
  defaultBankCode?: string;
  onSelectionChange: (banks: Bank[]) => void;
}) {
  const [banks, setBanks] = useState(undefined as Bank[] | undefined);
  const [selectedKeys, setSelected] = useState(new Set([] as string[]));
  const { onOpenAuthRequiredModal } = useAuth();

  const handleSelectionChange = (bankKeys: Selection) => {
    if (banks && !!bankKeys) {
      onSelectionChange(
        banks.filter(
          (bank) =>
            (
              Array.from((bankKeys as Set<string>).values()) as string[]
            ).indexOf(bank.bic_code) > -1
        )
      );
    }
    setSelected(bankKeys as Set<string>);
  };

  useEffect(() => {
    (fetchBanks() as Promise<BogdResponse<Bank[]>>)
      .then((data) => {
        var banks = processResponse(data) as Bank[];
        setBanks(banks);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          throw e;
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (banks?.length && banks.length > 0) {
      var selected: Bank | undefined;
      if (defaultBankCode) {
        selected = banks.find(
          (bank) =>
            bank.bank_code == defaultBankCode ||
            bank.bank_name.toLowerCase() == defaultBankCode.toLowerCase()
        );
      } else {
        selected = banks.find((bank) => bank.is_bogd);
      }
      if (selected) {
        var selection = new Set<string>();
        selection.add(selected?.bic_code);
        handleSelectionChange(selection);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banks]);

  return (
    <Select
      // @ts-ignore
      items={banks ?? ([] as Bank[])}
      isLoading={!banks}
      placeholder=" "
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      renderValue={(items) =>
        items.map((item) => {
          const bankItem = item as SelectedItemProps<Bank>;
          return (
            <div key={bankItem.key} className="flex items-center gap-2">
              <Image
                alt={bankItem.data?.bank_name}
                className="w-6 h-6 object-contain"
                src={bankItem.data?.logo_url}
              />
              <span>{bankItem.data?.bank_name}</span>
            </div>
          );
        })
      }
      {...props}
    >
      {
        //@ts-ignore
        (bank: Bank) => (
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
        )
      }
    </Select>
  );
}
