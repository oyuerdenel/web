"use client";
import { Select } from "@/components/atom";
import { Account } from "@/lib/data/types";
import { SelectItem, SelectProps } from "@nextui-org/react";
import { useEffect, useState, ReactNode } from "react";

import {
  AccountListResponse,
  AccountTypeResponse,
  Bank,
} from "@/lib/data/types";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/type";
import { useAuth } from "@/components/context/auth";
import { type Selection } from "@nextui-org/react";

export default function ({
  label,
  defaultAccount,
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children"> & {
  children?: ReactNode;
  label: string;
  defaultAccount?: string;
}) {
  const [accounts, setData] = useState(undefined as Account[] | undefined);
  const { onOpenAuthRequiredModal } = useAuth();
  const [selectedKeys, setSelected] = useState(new Set([]));

  useEffect(() => {
    (fetchAccounts() as Promise<BogdResponse<AccountListResponse>>)
      .then((data) => {
        const accounts = reduceToAccounts(
          processResponse(data) as AccountListResponse
        );
        if (defaultAccount) {
          const selectedAccount = accounts.find(
            (acct) => acct.account_no == defaultAccount
          );
          if (selectedAccount) {
            var selection = new Set<string>();
            selection.add(selectedAccount.account_no);
            handleSelectionChange(selection);
          }
        }
        setData(accounts);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transaction");
        }
      });
  }, []);

  const handleSelectionChange = (
    selectedAccounts: Selection | Set<React.Key>
  ) => {
    onSelectionChange(selectedAccounts);
    setSelected(selectedAccounts);
  };

  return (
    <Select
      items={accounts || []}
      label={label}
      labelPlacement="outside"
      placeholder=" "
      className="max-w-xs"
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      isLoading={!accounts}
      renderValue={(items) =>
        items.map(
          (item) => `${item.data?.account_no} - ${item.data?.account_name}`
        )
      }
      {...props}
    >
      {(acct) => (
        <SelectItem
          key={acct.account_no}
          value={acct.account_no}
          textValue={acct.account_no}
        >
          {acct.account_no} - {acct.account_name}
        </SelectItem>
      )}
    </Select>
  );
}

function reduceToAccounts(response: AccountListResponse): Account[] {
  return response.types
    .map((type: AccountTypeResponse) => type.accounts)
    .flat()
    .filter((acct) => acct.can_transfer);
}
