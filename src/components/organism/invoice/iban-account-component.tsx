
"use client";

import { LuArrowUp } from "react-icons/lu";
import { BsSearch } from "react-icons/bs";
import { Spinner, Image } from "@heroui/react";
import { useTranslations } from "next-intl";
import { Bank, BankFee } from "@/lib/data/types";
import { getBankLogo } from "@/lib/utils";
import TitleSection from "@/components/atom/title-section";
import Button from "@/components/atom/tab-button";
import IbanInput from "@/components/molecules/iban-input";
import IbanCalculator from "@/components/organism/iban-calculator";
import { Input } from "@/components/atom";

interface ReceiverSectionProps {
  iban: string;
  accountNo: string;
  accountName: { unmasked: string; masked: string };
  currency: string;
  selectedBank: Bank | undefined;
  isIbanLoading: boolean;
  ibanInfoOpen: boolean;
  setIbanInfoOpen: (open: boolean) => void;
  handleIbanChange: (value: string) => void;
  fee: BankFee;
  errors: any[] | undefined;
  getError: (name: string, errors: any[] | undefined) => any;
}

export default function ReceiverSection({
  iban,
  accountNo,
  accountName,
  currency,
  selectedBank,
  isIbanLoading,
  ibanInfoOpen,
  setIbanInfoOpen,
  handleIbanChange,
  fee,
  errors,
  getError,
}: ReceiverSectionProps) {
  const t = useTranslations("transfer");

  return (
    <div className="flex flex-col gap-sm">
      <TitleSection>{t("receiver-information")}</TitleSection>
      
      <div className="flex flex-row gap-2">
        <div className="w-full">
          <Button onClick={() => setIbanInfoOpen(!ibanInfoOpen)}>
            {ibanInfoOpen ? <LuArrowUp /> : <BsSearch />} {t("iban-search")}
          </Button>
        </div>
      </div>

      {ibanInfoOpen && (
        <IbanCalculator 
          onUse={(calculatedIban) => {
            handleIbanChange(calculatedIban);
          }} 
        />
      )}

      <div className="flex flex-col gap-sm">
        <IbanInput
          name="uxIban"
          label="IBAN"
          value={iban ?? ""}
          onValueChange={handleIbanChange}
          isInvalid={!!getError("accountNo", errors)}
          errorMessage={
            getError("accountNo", errors)
              ? t(getError("accountNo", errors)?.message as string)
              : t("invalid-iban")
          }
        />
        <input name="iban" type="hidden" value={iban ?? ""} />

        <Input
        readOnly
          classNames={{
            input: "hidden",
            inputWrapper: "flex items-center",
            innerWrapper: "gap-sm",
          }}
          startContent={
            (!!selectedBank && !isIbanLoading && (
              <Image
                alt={selectedBank.bank_name}
                className="w-6 h-6 object-contain"
                src={getBankLogo(selectedBank)}
              />
            )) || (isIbanLoading && <Spinner size="sm" />) || undefined
          }
          endContent={
            <div className="flex flex-col items-start">
              <span className={`text-content6 ${selectedBank ? "text-xs" : "text-sm"}`}>
                {t("bank")}
              </span>
              <span className="font-semibold">
                {selectedBank?.bank_name || ""}
              </span>
            </div>
          }
        />

        <input type="hidden" name="bank" value={selectedBank?.bic_code ?? ""} />
        <input type="hidden" name="bankId" value={selectedBank?.bank_code ?? ""} />
        <input type="hidden" name="bankLogoUrl" value={selectedBank?.logo_url ?? ""} />
        <input type="hidden" name="bankName" value={selectedBank?.bank_name ?? ""} />
        <input type="hidden" name="fee" value={JSON.stringify(fee ?? {})} />

        <div className="flex flex-col sm:flex-row items-start gap-sm">
          <Input
          readOnly 
            value={accountNo} 
            label={t("receivers-account")} 
          />
          <Input
          readOnly
            classNames={{
              inputWrapper: "text-content6",
              base: "flex-none w-40",
              input: "text-end !text-content6",
              label: "text-end w-full pr-sm",
            }}
            value={currency}
            label={t("currency")}
          />
          <input type="hidden" name="accountNo" value={accountNo ?? ""} />
          <input type="hidden" name="currency" value={currency ?? ""} />
        </div>

        <Input 
        readOnly
          name="accountName"
          value={accountName.masked ?? ""}
          label={t("receivers-account-name")}
        />
        <input type="hidden" name="accountName" value={accountName.masked ?? ""} />
        <input type="hidden" name="acctUnmaskedName" value={accountName.unmasked ?? ""} />
      </div>
    </div>
  );
}