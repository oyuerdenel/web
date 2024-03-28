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
import { getSystemErrorMap } from "util";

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
  const formResponse = processResponse(response);
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);

  var router = useRouter();

  if (
    formResponse?.success &&
    formResponse?.verify &&
    formResponse?.transactionId
  ) {
    router.replace(
      "/transaction/success?trans_id=" + formResponse.transactionId
    );
  }

  useEffect(() => {
    setErrors(formResponse?.errors);
  }, [response]);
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
    setErrors(removeError("accountNo", errors));
    setAccountNo((e.target as HTMLInputElement).value as string);
  };

  return (
    <form action={formAction}>
      <div className="flex flex-col">
        <AccountSelect
          required
          name="account"
          defaultAccount={defaultAccount}
          label={translations["select-account"]}
          errorMessage={
            getError("account", errors) ? "Данс сонгоно уу" : undefined
          }
          onSelectionChange={() => {
            setErrors(removeError("account", errors));
          }}
          isInvalid={!!getError("account", errors)}
        />
        <BankSelect
          required
          name="bank"
          label={translations["choose-bank"]}
          onSelectionChange={(banks) => {
            setErrors(removeError("bankId", errors));
            if (banks.length > 0) setSelectedBank(banks[0]);
            else setSelectedBank(undefined);
          }}
          errorMessage={
            getError("bankId", errors) ? "Банк сонгоно уу" : undefined
          }
          isInvalid={!!getError("bankId", errors)}
        />
        <input
          type="hidden"
          name="bankId"
          value={selectedBank?.bank_code || ""}
        />
        <div className="flex flex-row items-start">
          <DebouncedInput
            required
            name="accountNo"
            label={translations["receivers-account"]}
            placeholder="000000000"
            labelPlacement="outside"
            onChange={handleAccountNoChange}
            type="number"
            errorMessage={
              getError("accountNo", errors)
                ? "Шилжүүлэх данс оруулна уу"
                : undefined
            }
            isInvalid={!!getError("accountNo", errors)}
          />
          <CurrencySelect
            label={translations["currency"]}
            labelPlacement="outside"
            name="currency"
            onSelectionChange={() => {
              setErrors(removeError("currency", errors));
            }}
            errorMessage={
              getError("currency", errors) ? "Валют сонгоно уу" : undefined
            }
            isInvalid={!!getError("currency", errors)}
          />
        </div>
        <Input
          name="accountName"
          label={translations["receivers-account-name"]}
          placeholder={translations["account-name"]}
          labelPlacement="outside"
          value={accountName.masked}
          onValueChange={(value) => {
            setErrors(removeError("acctUnmaskedName", errors));
            setAccountName({ unmasked: value, masked: value });
          }}
          endContent={
            isLoading ? (
              <Spinner aria-label="Loading..." color="default" size="sm" />
            ) : undefined
          }
          isInvalid={!!getError("acctUnmaskedName", errors)}
          errorMessage={
            getError("acctUnmaskedName", errors)
              ? "Шилжүүлэх дансны нэр оруулна уу"
              : undefined
          }
        />
        <input
          type="hidden"
          name="acctUnmaskedName"
          value={accountName.unmasked}
        />
        <Input
          name="amount"
          label={translations["amount"]}
          labelPlacement="outside"
          placeholder="0.00"
          type="number"
          required
          onValueChange={() => {
            setErrors(removeError("amount", errors));
          }}
          errorMessage={
            getError("amount", errors)
              ? "Тэгээс дээш дүн оруулна уу"
              : undefined
          }
          isInvalid={!!getError("amount", errors)}
        />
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

type ZodError = {
  code: string;
  minimum: number;
  type: string;
  inclusive: boolean;
  exact: boolean;
  message: string;
  path: string[];
};

function getError(name: string, errors: ZodError[]) {
  if (!errors) return undefined;
  return errors.find((error) => error.path.indexOf(name) > -1);
}

function removeError(name: string, errors: ZodError[] | undefined) {
  if (!errors) return errors;
  var tmpErrors = [...errors];
  tmpErrors.splice(
    errors.findIndex((error) => error.path.indexOf(name) > -1),
    1
  );

  return tmpErrors;
}
