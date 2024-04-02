"use client";

import { Bank, CamSearchByAccountResponse } from "@/lib/data/types";
import { BogdResponse } from "@/type";
import { useFormState } from "react-dom";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
  doTransaction,
} from "@/actions/transaction";
import { fetchAccountName } from "@/actions/account";
import { ChangeEvent, ChangeEventHandler, useEffect, useState } from "react";
import {
  Input,
  DebouncedInput,
  CurrencySelect,
  SubmitButton,
} from "@/components/atom";
import { Spinner } from "@nextui-org/react";
import { Button } from "@/components/atom";
import TwoFactAuth from "@/components/molecules/two-fact-auth";

import { AccountSelect, BankSelect } from "@/components/page/transaction";
import { processResponse } from "@/lib/utils/client";
import { useRouter } from "next/navigation";
import { getSystemErrorMap } from "util";
import ConfirmForm from "./confirm-form";
import { AuthError, BogdError, ErrorCode } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/context/auth";

const initialState: BogdResponse<any> = {
  error: null,
};

export type TransactionFormProps = {
  defaultAccount?: string;
};

export default function TransactionForm({
  defaultAccount,
}: TransactionFormProps) {
  const t = useTranslations("transaction");
  const [response, formAction] = useFormState(doTransaction, initialState);

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined
  );
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [approveVisible, setApproveVisible] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  var router = useRouter();
  var formResponse: TransactionFormResponse;
  var formErrors: ZodError[] = [];
  try {
    formResponse = processResponse(response) as TransactionFormResponse;
  } catch (e) {
    if (e instanceof BogdError) {
      if (e.code === ErrorCode.ValidationError) {
        formErrors = e.data;
      }
    }

    if (e instanceof AuthError) {
      onOpenAuthRequiredModal("/transaction");
    }
    formResponse = { verify: false };
  }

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
    setErrors(formErrors);
    setApproveVisible(formResponse?.verify);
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

  const handleConfirmClose = (approveResponse: ApproveTransactionResponse) => {
    setApproveVisible(false);
  };

  return (
    <>
      <form action={formAction}>
        <div className="flex flex-col">
          <AccountSelect
            isRequired
            name="account"
            defaultAccount={defaultAccount}
            label={t("select-account")}
            errorMessage={
              getError("account", errors) ? "Данс сонгоно уу" : undefined
            }
            onSelectionChange={() => {
              setErrors(removeError("account", errors));
            }}
            isInvalid={!!getError("account", errors)}
          />
          <BankSelect
            isRequired
            name="bank"
            label={t("choose-bank")}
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
              isRequired
              name="accountNo"
              label={t("receivers-account")}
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
              isRequired
              label={t("currency")}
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
            isRequired
            name="accountName"
            label={t("receivers-account-name")}
            placeholder={t("account-name")}
            labelPlacement="outside"
            value={accountName.masked}
            onValueChange={(value) => {
              setErrors(removeError("acctUnmaskedName", errors));
              setAccountName({ unmasked: value, masked: value });
            }}
            startContent={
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
            isRequired
            name="amount"
            label={t("amount")}
            labelPlacement="outside"
            placeholder="0.00"
            type="number"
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
            label={t("transaction-description")}
            labelPlacement="outside"
            placeholder=" "
          />

          <SubmitButton color="primary">{t("transfer")}</SubmitButton>
        </div>
      </form>
      <ConfirmForm
        onClose={handleConfirmClose}
        visible={approveVisible}
        transactionFormResponse={formResponse}
      />
    </>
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

function getError(name: string, errors: ZodError[] | undefined) {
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
