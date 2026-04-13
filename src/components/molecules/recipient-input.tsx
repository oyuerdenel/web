import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { CamIbanResponse, IbanInfo } from "@/lib/data/types";
import { BogdError, confirmIban, ErrorCode } from "@/lib/utils";
import { Input } from "../atom";
import IbanInput, { IbanInputProps } from "../molecules/iban-input";
import { camIban } from "@/actions/transfer";
import { useBanks } from "../context/banks";
import { SelectedBankInput } from "../atom/selected-bank-input";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";

type RecipientInputProps = {
  iban?: string;
  onIbanChange?: (value: string) => void;
  ibanInfo?: IbanInfo;
  onIbanInfoChange: (value?: IbanInfo) => void;
} & IbanInputProps;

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
  const [error, setError] = useState("");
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
          const resp = processResponse(rsp) as CamIbanResponse;
          const bank = banks?.find((bank) => bank.bic_code == resp.bic_code);
          onIbanInfoChange({
            bank: bank,
            account_name: {
              unmasked: resp.acnt_name,
              masked: resp.masked_name,
            },
            account_no: resp.acnt_code,
          });
        })
        .catch((e) => {
          if (e instanceof BogdError && e.code === ErrorCode.ApiSpecificError) {
            setError(e.message);
          } else if (e instanceof Error || e instanceof BogdError) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
          onIbanInfoChange(undefined);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };
  const handleIbanInputChange = useCallback(
    (value: string) => {
      setError("");
      onIbanInfoChange(undefined);
      onIbanChange?.(value);
      fetchIbanInfo(value);
    },
    [fetchIbanInfo],
  );
  return (
    <>
      <IbanInput
        {...inputProps}
        name="uxIban"
        label="IBAN"
        value={iban ?? ""}
        onValueChange={handleIbanInputChange}
        isInvalid={!!error || !!inputProps.isInvalid}
        errorMessage={error?.toString() || inputProps.errorMessage}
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
