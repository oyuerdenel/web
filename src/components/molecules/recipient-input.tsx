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
  const fetchIbanInfo = useCallback(
    (_iban: string) => {
      if (confirmIban(_iban)) {
        setIsLoading(true);
        camIban(_iban)
          .then((resp) => {
            const rsp = processResponse(resp) as CamIbanResponse;
            const bank = banks?.find((bank) => bank.bic_code === rsp.bic_code);
            onIbanInfoChange({
              bank: bank,
              account_name: {
                unmasked: rsp.acnt_name,
                masked: rsp.masked_name,
              },
              account_no: rsp.acnt_code,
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
    },
    [banks, onIbanInfoChange],
  );
  useEffect(() => {
    if (iban) {
      fetchIbanInfo(iban);
    }
  }, [iban, fetchIbanInfo]);
  const handleIbanInputChange = useCallback(
    (value: string) => {
      setError("");
      onIbanInfoChange(undefined);
      onIbanChange?.(value);
      fetchIbanInfo(value);
    },
    [fetchIbanInfo, onIbanChange, onIbanInfoChange],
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
        errorMessage={error || inputProps.errorMessage}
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
