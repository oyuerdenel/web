"use client";
import { Account } from "@/lib/data/types";
import {
  Select,
  SelectItem,
  SelectProps,
  SelectedItemProps,
} from "@nextui-org/react";
import { useEffect, useState, ReactNode } from "react";

import {
  AccountListResponse,
  AccountTypeResponse,
  Bank,
} from "@/lib/data/types";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { useAuth } from "@/components/context/auth";
import { type Selection } from "@nextui-org/react";

export default function AccountSelect({
  defaultAccount,
  onSelectionChange,
  ...props
}: Omit<SelectProps, "children" | "onSelectionChange"> & {
  children?: ReactNode;
  defaultAccount?: string;
  onSelectionChange: (accounts: Account[]) => void;
}) {
  const [accounts, setData] = useState(undefined as Account[] | undefined);
  const { onOpenAuthRequiredModal } = useAuth();
  const [selectedKeys, setSelected] = useState(new Set([] as string[]));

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSelectionChange = (selectedAccounts: Selection) => {
    if (accounts && !!selectedAccounts && selectedAccounts instanceof Set) {
      onSelectionChange(
        accounts.filter(
          (acct) =>
            (
              Array.from(
                (selectedAccounts as Set<React.Key>).values()
              ) as string[]
            ).indexOf(acct.account_no) > -1
        )
      );
    }
    setSelected(selectedAccounts as Set<string>);
  };

  return (
    <Select
      // @ts-ignore
      items={accounts ?? ([] as Account[])}
      labelPlacement="outside"
      placeholder=" "
      className="max-w-xs"
      selectedKeys={selectedKeys}
      onSelectionChange={handleSelectionChange}
      isLoading={!accounts}
      renderValue={(items) =>
        items.map(
          (item) =>
            `${(item as SelectedItemProps<Account>).data?.account_no} - ${
              (item as SelectedItemProps<Account>).data?.account_name
            }`
        )
      }
      {...props}
    >
      {(acct: Account) => (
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
