"use client";

import { Bank, CamSearchByAccountResponse } from "@/lib/data/types";
import { BogdResponse } from "@/type";
import { useFormState } from "react-dom";
import { doTransaction } from "@/actions/transaction";
import { fetchAccountName } from "@/actions/account";
import { ChangeEvent, ChangeEventHandler, useEffect, useState } from "react";
import { Input, DebouncedInput, CurrencySelect } from "@/components/atom";
import { Spinner } from "@nextui-org/react";
import { Button } from "@/components/atom";
import TwoFactAuth from "@/components/molecules/two-fact-auth";

import { AccountSelect, BankSelect } from "@/components/page/transaction";
import { processResponse } from "@/lib/utils/client";
import { useRouter } from "next/navigation";

const initialState: BogdResponse<any> = {
  error: null,
};

export default function TransactionForm({
  translations,
  defaultAccount,
}: {
  translations: any;
  defaultAccount?: string;
}) {
  const [response, formAction] = useFormState(doTransaction, initialState);

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined
  );
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [isLoading, setIsLoading] = useState(false);

  var router = useRouter();
  const formResponse = processResponse(response);

  if(formResponse?.success && formResponse?.verify && formResponse?.transactionId) {
    router.replace("/transaction/success?trans_id="+formResponse.transactionId);
  }

  useEffect(() => {
    if (!!accountNo && accountNo?.length > 6 && selectedBank) {
      setIsLoading(true);
      fetchAccountName(selectedBank.bic_code, accountNo)
        .then((rsp: BogdResponse<CamSearchByAccountResponse>) => {
          return processResponse(rsp);
        })
        .then((value: CamSearchByAccountResponse) => {
          setAccountName({
            masked: value.masked_name,
            unmasked: value.acnt_name,
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [selectedBank, accountNo]);

  const handleAccountNoChange = (e: ChangeEvent) => {
    setAccountNo((e.target as HTMLInputElement).value as string);
  };

  return (
    <form action={formAction}>
      <div className="flex flex-col">
        <AccountSelect
          name="account"
          defaultAccount={defaultAccount}
          label={translations["select-account"]}
        />
        <BankSelect
          name="bank"
          label={translations["choose-bank"]}
          onSelectionChange={(banks) => {
            if (banks.length > 0) setSelectedBank(banks[0]);
            else setSelectedBank(undefined);
          }}
        />
        <input
          type="hidden"
          name="bankId"
          value={selectedBank?.bank_code || ""}
        />
        <DebouncedInput
          name="accountNo"
          label={translations["receivers-account"]}
          placeholder="000000000"
          labelPlacement="outside"
          onChange={handleAccountNoChange}
          type="number"
        />
        <Input
          name="accountName"
          label={translations["receivers-account-name"]}
          placeholder={translations["account-name"]}
          labelPlacement="outside"
          value={accountName.masked}
          onValueChange={(value) =>
            setAccountName({ unmasked: value, masked: value })
          }
          endContent={
            isLoading ? (
              <Spinner aria-label="Loading..." color="default" size="sm" />
            ) : undefined
          }
        />
        <input
          type="hidden"
          name="acctUnmaskedName"
          value={accountName.unmasked}
        />
        <div className="flex flex-row">
          <Input
            name="amount"
            label={translations["amount"]}
            labelPlacement="outside"
            placeholder="0.00"
            type="number"
          />
          <CurrencySelect
            label={translations["currency"]}
            labelPlacement="outside"
            name="currency"
          />
        </div>
        <Input
          name="description"
          label={translations["transaction-description"]}
          labelPlacement="outside"
          placeholder=" "
        />
        {!!formResponse && formResponse?.message && (
          <span>{formResponse?.message}</span>
        )}
        {!!formResponse &&
          formResponse?.message &&
          !formResponse?.isCorporate && (
            <Input
              name="otp"
              label={translations["otp"]}
              labelPlacement="outside"
              placeholder="000000"
            />
          )}
        {formResponse?.verify && (
          <Input
            type="password"
            name="password"
            labelPlacement="outside"
            label={
              formResponse?.message && formResponse?.isCorporate
                ? translations["otp"]
                : translations["transfer-password"]
            }
          />
        )}
        <Button type="submit" color="primary">
          {translations["transfer"]}
        </Button>
      </div>
    </form>
  );
}
