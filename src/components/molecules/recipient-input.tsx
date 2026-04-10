import { Image, Spinner } from "@heroui/react";
import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { IbanInfo } from "@/lib/data/types";
import { confirmIban, getBankLogo } from "@/lib/utils";
import { Input } from "../atom";
import IbanInput, { IbanInputProps } from "../molecules/iban-input";
import { camIban } from "@/actions/transfer";
import { useBanks } from "../context/banks";
import { SelectedBankInput } from "../atom/selected-bank-input";

type RecipientInputProps = {
  iban?: string;
  onIbanChange?: (value: string) => void;
  ibanInfo?: IbanInfo;
  onIbanInfoChange: (value?: IbanInfo) => void;
} & IbanInputProps

export default function RecipientIbanInput({
  iban,
  onIbanChange,
  ibanInfo,
  onIbanInfoChange,
  ...inputProps
}: RecipientInputProps) {
  const t = useTranslations("transfer");
  const { banks } = useBanks();
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (iban) {
      fetchIbanInfo(iban);
    }
  }, [iban]);
  const fetchIbanInfo = (_iban: string) => {
    if (confirmIban(_iban)) {
      setIsLoading(true);
      camIban(_iban)
        .then((rsp) => {
          if (rsp) {
            const bank = banks?.find((bank) => bank.bic_code == rsp.bic_code);
            onIbanInfoChange({
              bank: bank,
              account_name: {
                unmasked: rsp.acnt_name,
                masked: rsp.masked_name,
              },
              account_no: rsp.acnt_code,
            });
          } else {
            onIbanInfoChange(undefined);
          }
        })
        .catch((e) => {
          onIbanInfoChange(undefined);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };
  const handleIbanInputChange = useCallback(
    (value: string) => {
      onIbanInfoChange(undefined);
      onIbanChange?.(value);
      fetchIbanInfo(value);
    },
    [fetchIbanInfo],
  );
  return (
    <>
      <IbanInput
        name="uxIban"
        label="IBAN"
        value={iban ?? ""}
        onValueChange={handleIbanInputChange}
        {...inputProps}
      />
      <SelectedBankInput
        bank={ibanInfo?.bank}
        isLoading={isLoading}
      />
      <Input
        isReadOnly
        name="accountName"
        value={ibanInfo?.account_name?.masked ?? ""}
        label={t("receivers-account-name")}
      />
    </>
  );
}
