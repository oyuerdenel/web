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
    onUse(iban);
  }, [iban, onUse]);

  return (
    <>
      <BankSelect
        name="iban_bank"
        label={t("iban.choose-bank")}
        onSelectionChange={handleSelectionChange}
        selectedKeys={
          selectedBank ? new Set([selectedBank.bic_code] as string[]) : []
        }
      />
      <Input
        label={t("iban.account")}
        onValueChange={handleValueChange}
        value={accountNo}
      />
      <div className={subData0Style}>
        <div>{iban}</div>
        <Button isIconOnly onPress={handleOnPress}>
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
