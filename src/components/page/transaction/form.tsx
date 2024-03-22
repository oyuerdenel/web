"use client";

import { Account, Bank, CamSearchByAccountResponse } from "@/lib/data/types";
import { BogdResponse } from "@/type";
import { useFormState } from "react-dom";
import { doTransaction } from "@/actions/transaction";
import { fetchAccountName } from "@/actions/account";
import { ReactNode, useEffect, useState } from "react";
import { Input, DebouncedInput } from "@/components/atom";
import { Spinner } from "@nextui-org/react";

import { AccountSelect, BankSelect } from "@/components/page/transaction";
import { processResponse } from "@/lib/utils/client";

const initialState: BogdResponse<any> = {
  error: null,
};

export default function TransactionForm({
  translactions,
}: {
  translactions: any;
}) {
  const [response, formAction] = useFormState(doTransaction, initialState);

  const [selectedBank, setSelectedBank] = useState(
    undefined as string | undefined
  );
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!!accountNo && accountNo?.length > 6 && selectedBank) {
      setIsLoading(true);
      fetchAccountName(selectedBank, accountNo)
        .then((rsp: BogdResponse<CamSearchByAccountResponse>) => {
          return processResponse(rsp);
        })
        .then((value: CamSearchByAccountResponse) => {
          setAccountName(value.masked_name || "");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [selectedBank, accountNo]);

  const handleAccountNoChange = (e) => {
    console.log("value", e.target.value);
    setAccountNo(e.target.value as string);
  };

  return (
    <form action={formAction}>
      <AccountSelect name="account" label={translactions["select-account"]} />
      <BankSelect
        name="bank"
        label={translactions["choose-bank"]}
        onSelectionChange={(bankKeys) => {
          if (bankKeys.length > 0) setSelectedBank(bankKeys[0]);
          else setSelectedBank(undefined);
        }}
      />
      <DebouncedInput
        name="accountNo"
        label={translactions["receivers-account"]}
        placeholder="000000000"
        labelPlacement="outside"
        onChange={handleAccountNoChange}
        type="number"
      />
      <Input
        name="accountName"
        label={translactions["receivers-account-name"]}
        placeholder="Овог Нэр"
        labelPlacement="outside"
        value={accountName}
        onValueChange={setAccountName}
        endContent={
          isLoading ? (
            <Spinner aria-label="Loading..." color="default" size="sm" />
          ) : undefined
        }
      />
      <Input
        name="amount"
        label={translactions["amount"]}
        labelPlacement="outside"
        placeholder="0.00"
      />
    </form>
  );
}
