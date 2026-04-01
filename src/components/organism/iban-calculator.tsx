"use client"

import { useTranslations } from "next-intl";
import BankSelect from "../page/transfer/bank-select";
import { useEffect, useState } from "react";
import { Bank } from "@/lib/data/types";
import SubtitledData from "../atom/subtitle-data";
import { Button } from "@heroui/react";
import { CiImport } from "react-icons/ci";
import { bankCodeToIbanCode, calculateIbanChecksum } from "@/lib/utils";
import { Input } from "../atom";

export default function IbanCalculator({ onUse = (iban: string) => { } }: { onUse?: (iban: string) => void }) {

  const t = useTranslations("global");

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined
  );

  const [accountNo, setAccountNo] = useState("");
  const [checksum, setChecksum] = useState("__" as string | number);
  useEffect(() => {
    setChecksum(calculateIbanChecksum("MN", bankCodeToIbanCode(selectedBank?.bank_code) + "" + accountNo.padStart(12, '0')))
  }, [accountNo, selectedBank])

  const subData0Style = { container: "border rounded-md border-default py-sm px-md" };

  return <>
  <div className="flex flex-col gap-sm border-1 border-default-300 p-md">
    <BankSelect
      name="iban_bank"
      label={t("iban.choose-bank")}
      onSelectionChange={(banks) => {
        if (banks.length > 0) setSelectedBank(banks[0]);
        else setSelectedBank(undefined);
      }}
      selectedKeys={
        selectedBank ? new Set([selectedBank.bic_code] as string[]) : []
      }
    />
    <Input
      label={t("iban.account")}
      onValueChange={(value) => {
        setAccountNo(value.replaceAll(/\D/g, ""));
      }}
      value={accountNo}
    />
    <SubtitledData reversed classNames={subData0Style} subtitle="IBAN" icon={
      <Button
        isIconOnly
        onPress={() => {
          onUse(`MN${checksum}${bankCodeToIbanCode(selectedBank?.bank_code)}${accountNo.padStart(12, '0')}`);
        }}
      >
        <CiImport />
      </Button>
    }>{`MN ${checksum} ${bankCodeToIbanCode(selectedBank?.bank_code)} ${accountNo.padStart(12, '0')}`}
    </SubtitledData>
    </div>
  </>
}
