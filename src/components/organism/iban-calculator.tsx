"use client"

import { useTranslations } from "next-intl";
import BankSelect from "../page/transfer/bank-select";
import { useEffect, useState } from "react";
import { Bank } from "@/lib/data/types";
import SubtitledData from "../atom/subtitle-data";
import { Button, Image, Input } from "@heroui/react";
import { CiImport } from "react-icons/ci";
import {
  LuArrowDown,
  LuArrowUp
} from "react-icons/lu";

export default function IbanCalculator({ onUse = (iban: string) => { } }: { onUse: (iban: string) => void }) {

  const t = useTranslations("transfer");

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined
  );

  const [accountNo, setAccountNo] = useState("");
  const [checksum, setChecksum] = useState("__" as string | number);
  useEffect(() => {
    setChecksum(calculateIbanChecksum("MN", bankCodeToIbanCode(selectedBank?.bank_code) + "" + accountNo.padStart(12, '0')))
  }, [accountNo, selectedBank])

  const subData0Style = { container: "border rounded-md border-default py-sm px-md" };



  return <div className="flex flex-col gap-sm border-1 border-default-300 p-md">
    <span>IBAN шалгах</span>
    <BankSelect
      name="iban_bank"
      label={t("choose-bank")}
      onSelectionChange={(banks) => {
        if (banks.length > 0) setSelectedBank(banks[0]);
        else setSelectedBank(undefined);
      }}
      selectedKeys={
        selectedBank ? new Set([selectedBank.bic_code] as string[]) : []
      }
    />
    <Input
      label={t("account")}
      onValueChange={(value) => {
        setAccountNo(value);
      }}
      value={accountNo}
    />
    <SubtitledData reversed classNames={subData0Style} subtitle="IBAN" icon={
      <Button
        isIconOnly
        onPress={()=> {
          onUse(`MN${checksum}${bankCodeToIbanCode(selectedBank?.bank_code)}${accountNo.padStart(12, '0')}`);
        }}
      >
        <CiImport />
      </Button>
    }>{`MN ${checksum} ${bankCodeToIbanCode(selectedBank?.bank_code)} ${accountNo.padStart(12, '0')}`}
    </SubtitledData>
  </div>
}

const bankCodeToIbanCode = (bankCode?: string) => {
  if (!bankCode) return "0000";
  let trimmed = bankCode.replace(/0+$/, '');

  // Pad with leading zeros to make it 4 characters long
  return trimmed.padStart(4, '0');
}

function calculateIbanChecksum(countryCode: string, bban: string): string {
  // Step 1: Move country code + "00" to the end
  const rearranged = bban + countryCode.toUpperCase() + "00";

  // Step 2: Replace letters with numbers (A=10, B=11, ..., Z=35)
  const converted = rearranged.split('').map(char => {
    if (/[A-Z]/.test(char)) {
      return (char.charCodeAt(0) - 55).toString();
    }
    return char;
  }).join('');

  // Step 3: Calculate (converted number) mod 97
  // Important: number can be too large, so do mod step-by-step
  let remainder = 0;
  for (let i = 0; i < converted.length; i++) {
    remainder = (remainder * 10 + parseInt(converted[i])) % 97;
  }

  // Step 4: Calculate checksum
  const checksum = 98 - remainder;
  return checksum.toString().padStart(2, '0');
}