"use client";
import { Select } from "@/components/atom";
import { Account } from "@/lib/data/types";
import { SelectItem } from "@nextui-org/react";
import { useEffect, useState } from "react";

import {
  AccountListResponse,
  AccountTypeResponse,
  Bank,
} from "@/lib/data/types";
import { fetchAccounts } from "@/actions/account";
import { AuthError, processResponse } from "@/lib/utils";
import { BogdResponse } from "@/type";
import { useAuth } from "@/components/context/auth";

export default function ({ label, ...props }: { label: string }) {
  const [accounts, setData] = useState(undefined as Account[] | undefined);
  const { onOpenAuthRequiredModal } = useAuth();

  useEffect(() => {
    (fetchAccounts() as Promise<BogdResponse<AccountListResponse>>)
      .then((data) => {
        setData(reduceToAccounts(processResponse(data) as AccountListResponse));
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transaction");
        }
      });
  }, []);

  return (
    <Select
      items={accounts || []}
      label={label}
      labelPlacement="outside"
      placeholder=" "
      className="max-w-xs"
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
    .flat();
}
