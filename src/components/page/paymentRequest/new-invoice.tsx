
"use client";

import { useState, useCallback, useEffect } from "react";
import TitleSection from "@/components/atom/title-section";
import { AccountSelect } from "../transfer";
import { LuChevronDown } from "react-icons/lu";
import { Input, SubmitButton } from "@/components/atom";
import ReceiverSection from "./reciever-component"; // Файлын нэрээ шалгаарай
import { confirmIban, formatNumber } from "@/lib/utils";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { LOCAL_CURR } from "@/global";
import { Account, Bank, BankFee } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import DataInput from "@/components/atom/data-input";
import { Alert, NumberInput, Select, SelectItem } from "@heroui/react";
import { ZodError } from "zod";


const blankFee: BankFee = {
  fee_value: 0,
  fee_name: "",
  fee_curr_code: LOCAL_CURR,
  max_amount: 0,
  min_amount: 0,
};

export default function NewInvoice({
  defaultToAccountNo,
}: {
  defaultToAccountNo?: string;
}) {
  const { banks } = useBanks();

  const [iban, setIban] = useState(
    defaultToAccountNo && confirmIban(defaultToAccountNo) ? defaultToAccountNo : ""
  );
  const t = useTranslations("transfer");
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [accountNo, setAccountNo] = useState(defaultToAccountNo || "");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [currency, setCurrency] = useState(LOCAL_CURR);
  const [selectedBank, setSelectedBank] = useState<Bank | undefined>(undefined);
  const [isIbanLoading, setIsIbanLoading] = useState(false);
  const [ibanInfoOpen, setIbanInfoOpen] = useState(false);
  const [fee, setFee] = useState(blankFee);
  const [errors, setErrors] = useState<any[] | undefined>(undefined);
  const [error, setError] = useState<ZodError[] | undefined>(undefined);

  const getError = (name: string, errors: any[] | undefined) => {
    if (!errors) return undefined;
    return errors.find((error) => error.path.includes(name));
  };

  const fetchIbanInfo = useCallback(
    (_iban: string) => {
      if (confirmIban(_iban)) {
        setIsIbanLoading(true);
        camIban(_iban)
          .then((rsp) => {
            if (rsp) {
              setIban(rsp.iban_code);
              setAccountNo(rsp.acnt_code);
              setAccountName({ unmasked: rsp.acnt_name, masked: rsp.masked_name });
              setSelectedBank(
                banks?.find((bank) => bank.bic_code === rsp.bic_code) || undefined
              );
            } else {
              resetReceiver();
            }
          })
          .catch(() => resetReceiver())
          .finally(() => setIsIbanLoading(false));
      }
    },
    [banks]
  );

  const resetReceiver = () => {
    setAccountNo("");
    setAccountName({ unmasked: "", masked: "" });
    setSelectedBank(undefined);
  };

  const handleIbanChange = (value: string) => {
    const val = value.toUpperCase();
    setIban(val);
    if (confirmIban(val)) {
      fetchIbanInfo(val);
    } else {
      resetReceiver();
    }
  };

  useEffect(() => {
    if (defaultToAccountNo && confirmIban(defaultToAccountNo)) {
      fetchIbanInfo(defaultToAccountNo);
    }
  }, [defaultToAccountNo, fetchIbanInfo]);

  return (
    <div className="w-full max-w-[700px] rounded-lg flex flex-col gap-4 p-4">
      <TitleSection>Илгээгчийн мэдээлэл</TitleSection>
      <div className="grid grid-cols-6 gap-4">
        <div className="col-span-3">
          <AccountSelect
            showCurr={true}
            classNames={{ trigger: "min-h-[3rem]" }}
            isRequired
            aria-label="fromAccount"
            name="fromAccount"
            // onSelectionChange={(keys) => handleAccountChange(keys, "senderAccount")}
            // selectedKeys={
            //   selectedAcct ? new Set([selectedAcct.account_no]) : []
            // }
            useFilter={true}
            selectorIcon={<LuChevronDown size={"1rem"} />}
          // isInvalid={!!getError("formData", 'sendersAddress', errors)}
          // errorMessage={
          //   getError("formData", 'sendersAddress', errors)
          //     ? t("please-enter-account-no")
          //     : undefined
          // }
          />
        </div>
        <div className="col-span-3">
          <Input
            isDisabled
            label={t("available-balance")}
            value={
              formatNumber(selectedAcct?.avail_balance ?? 0) +
              ` ${selectedAcct?.currency ?? ""}`
            }
            classNames={{
              base: "h-full col-span-2",
            }}
          />
        </div>
      </div>

      <div className="border-t border-dashed my-2" />

      <ReceiverSection
        iban={iban}
        accountNo={accountNo}
        accountName={accountName}
        currency={currency}
        selectedBank={selectedBank}
        isIbanLoading={isIbanLoading}
        ibanInfoOpen={ibanInfoOpen}
        setIbanInfoOpen={setIbanInfoOpen}
        handleIbanChange={handleIbanChange}
        fee={fee}
        errors={errors}
        getError={getError}
      />

      <TitleSection>Нэхэмжлэхийн дэлгэрэнгүй</TitleSection>

      <div className="flex flex-row gap-sm">
        <NumberInput
          endContent={
            <span className="text-sm text-content6">{selectedAcct?.currency}</span>
          }
          variant="bordered"
          isRequired
          hideStepper
          name="amount"
          label={t("amount")}
          placeholder="0.00"
          // value={amount === "" ? undefined : amount}
          // onValueChange={handleAmountChange}
          formatOptions={{
            maximumFractionDigits: 2,
            minimumFractionDigits: 2,
          }}
          errorMessage={
            getError("amount", errors)
              ? t("greater-than-0-amount")
              : undefined
          }
          isInvalid={!!getError("amount", errors)}
          classNames={{
            inputWrapper: [
              "py-sm px-md border-1 border-content3 !h-[46px]",
              "hover:border-1 hover:border-content6",
              "group-data-[focus=true]:border-content3 border-1"
            ]
          }}
        />
        <DataInput
          classNames={{
            base: "flex-none w-60",
            input: "text-end !text-content6",
            label: "text-end w-full origin-top-right translate-x-[-24px]",
            inputWrapper: "text-content6"
          }}
          value={
            formatNumber(fee?.fee_value ?? 0) +
            ` ${fee?.fee_curr_code}`
          }
          label={fee.fee_name || t("fee")}
        />
      </div>
      <div>
        <Input
          isDisabled
          label="Хугацаа"
          value="5 хоног"
          classNames={{
            base: "h-full col-span-2",
          }}
        />
      </div>

      <div>
        <Select
          isRequired
          name="feeMethod"
          // value={formData.feeMethod}
          aria-label={`select account`}
          placeholder={t("choose")}
          // selectedKeys={feeSelected
          //   ? new Set([feeSelected.charge_id.toString()] as string[])
          //   : []}
          classNames={{
            trigger: "bg-content2 w-352 min-w-[352px]",
          }}
        // isLoading={loadingSwiftData}
        // onSelectionChange={(keys) => handleFeeChange(keys, "feeMethod")}
        // isInvalid={!!getError('formData', 'feeMethod', error)}
        // errorMessage={
        //   getError('formData', 'feeMethod', error)
        //     ? t("fee-method-required")
        //     : undefined
        // }
        >
          <SelectItem key="invoice" >Зээлийн эргэн төлөлт</SelectItem>
          <SelectItem key="loan" >Цалингийн шилжүүлэг</SelectItem>
          <SelectItem key="salary">Түрээсийн төлбөр</SelectItem>
          <SelectItem key="rent">Бусад зориулалт</SelectItem>

        </Select>
      </div>
      <div>
        <Input
          name="description"
          label={t("description")}
          placeholder=" "
          variant="bordered"
          isRequired
          classNames={{
            inputWrapper: "h-[46px] border-content3 hover:border-content6 focus-within:!border-content3",
            input: "text-sm",
          }}
          // value={description}
          // onValueChange={setDescription}
        />
      </div>
       <div>
                  <Alert
                    color="danger"
                    description="Нэхэмжлэх илгээсний дараа хүлээн авагч тал 5 хоногийн дотор зөвшөөрөх эсвэл татгалзах эрхтэй. Хугацаа дуусвал автоматаар хүчингүй болно"
                    title={t("warning").toUpperCase()}
                  />
                </div>

                <SubmitButton
                          className="col-span-6"
                          color="primary"
                          // onPress={handlePress}
                          // isDisabled={(isQuoteLoading || disabledForCompliance) || complianceCheckState !== "SUCCESS"}
                        >
                          {t("transfer")}
                        </SubmitButton>
    </div>
  );
}