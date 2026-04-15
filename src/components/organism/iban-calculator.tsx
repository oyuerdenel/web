"use client";

import { useTranslations } from "next-intl";
import BankSelect from "../page/transfer/bank-select";
import { ReactNode, useCallback, useMemo, useState } from "react";
import { Bank } from "@/lib/data/types";
import { Button } from "@heroui/react";
import { bankCodeToIbanCode, calculateIbanChecksum } from "@/lib/utils";
import { Input } from "../atom";
import { LuCopy } from "react-icons/lu";

const subData0Style = "flex flex-row items-center justify-between border rounded-md border-default py-sm px-md mb-md";

const MIN_ACCOUNT_NO_LENGTH = 9;
const MAX_ACCOUNT_NO_LENGTH = 12;

export default function IbanCalculator({
  onUse = () => {},
  submitLabel,
}: {
  onUse: (iban: string) => void;
  submitLabel?: ReactNode;
}) {
  const t = useTranslations("global");

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined,
  );
  const [accountNo, setAccountNo] = useState("");

  const isInvalid = !selectedBank || !accountNo || accountNo.length < MIN_ACCOUNT_NO_LENGTH;
  const [submitted, setSubmitted] = useState(false);

  const iban = useMemo(() => {
    return generateIban(selectedBank?.bank_code || "", accountNo);
  }, [accountNo, selectedBank]);

  const handleValueChange = useCallback((value: string) => {
    setAccountNo(value.replaceAll(/\D/g, ""));
  }, []);

  const handleSelectionChange = useCallback((banks: Bank[]) => {
    if (banks.length > 0) setSelectedBank(banks[0]);
    else setSelectedBank(undefined);
  }, []);

  const handleOnPress = useCallback(() => {
    setSubmitted(true);
    if (isInvalid) return;
    onUse(iban);
  }, [iban, onUse, isInvalid]);

  return (
    <>
      <BankSelect
        name="iban_bank"
        label={t("iban.choose-bank")}
        onSelectionChange={handleSelectionChange}
        selectedKeys={
          selectedBank ? new Set([selectedBank.bic_code] as string[]) : []
        }
        description={submitted && !selectedBank ? t("iban.choose-bank") : ""}
      />
      <Input
        label={t("iban.account")}
        onValueChange={handleValueChange}
        value={accountNo}
        maxLength={MAX_ACCOUNT_NO_LENGTH}
        description={
          submitted && !accountNo
            ? t("iban.error.required-account")
            : submitted && accountNo.length < MIN_ACCOUNT_NO_LENGTH
              ? t("iban.error.invalid-account")
              : ""
        }
      />
      <div className={subData0Style}>
        <div>{iban}</div>
        <Button
          isIconOnly
          onPress={handleOnPress}
          isDisabled={submitted && isInvalid}
        >
          {submitLabel ?? <LuCopy size="1rem" />}
        </Button>
      </div>
    </>
  );
}

export function generateIban(bankCode: string, accountNo: string) {
  const bban = `${bankCodeToIbanCode(bankCode)}${accountNo.padStart(12, "0")}`;
  const checksum = calculateIbanChecksum("MN", bban);
  return `MN${checksum}${bban}`;
}
