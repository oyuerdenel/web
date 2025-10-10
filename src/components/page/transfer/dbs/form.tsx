"use client"
import { Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, confirmIban, ErrorCode, formatNumber, toNumber } from "@/lib/utils";
import NumberInput from "@/components/atom/number-input";
import { useTranslations } from "next-intl"
import Separator from "@/components/atom/separator";
import { useState } from "react";
import { Account } from "@/lib/data/types";
import { z } from "zod";
import { DbsFormData, DbsFormSchema } from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import Select from "@/components/atom/select";
import { SelectItem } from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRightLeft } from "react-icons/lu";
type RecipientType = "PERSONAL" | "CORPORATE";
export default function DBS(){
    const t = useTranslations("transfer");
    const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
    const [fromCurrCode, setFromCurrCode] = useState("" as string);
    const [fromAccount, setFromAccount] = useState("" as string);
    const [availBalance, setAvailBalance] = useState(0);

    //receiver variables
    const [recipientBank, setRecipientBank] = useState("" as string);
    const [recipientBankAddress, setRecipientBankAddress] = useState("" as string);
    const [recipientBankName, setRecipientBankName] = useState("" as string);
    const [recipientAddress, setRecipientAddress] = useState("" as string);
    const [swift, setSwift] = useState("" as string);
    const [bankCode, setBankCode] = useState("" as string);
    const [recipientAccountNumber, setRecipientAccountNumber] = useState("" as string);
    const [recipientType, setRecipientType] = useState<RecipientType | null>(null);
    const [isPersonal, setIsPersonal] = useState(true); // personal ymu corp baina

    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const handleSelectionAccount = (accts: any) => {
        if (accts.length > 0) {
          setSelectedAcct(accts[0]);
          setFromAccount(accts[0].account_no);
          setFromCurrCode(accts[0].currency);
          setAvailBalance(accts[0].avail_balance)
          //checkbalnce
        }
        else {
          setSelectedAcct(undefined);
          setFromAccount("");
          setFromCurrCode("");
        }
    }
    const handleRecipientChange = (keys: Set<string>) => {
        const selected = Array.from(keys)[0] as RecipientType;
        setRecipientType(selected);
    };
    const handleChangeMNT = (value: number | undefined) => {
        console.log("value",value)
    }
    return (
        <div className="p-md w-full max-w-[500px] rounded-lg flex flex-col gap-md">
            <div className="grid grid-cols-6 gap-4">
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6 flex items-center justify-center gap-4">
                    <div className="flex-1">
                        <NumberInput
                        startContent={<CurrencyFlag currCode="MNT" />}
                        classNames={{ input: "text-end" }}
                        value={1000}
                        onValueChange={handleChangeMNT}
                        endContent={"MNT"}
                        />
                    </div>
                    <div className="flex justify-center items-center text-content6">
                        <LuArrowRightLeft size="1.5em" />
                    </div>
                    <div className="flex-1">
                        <NumberInput
                        startContent={<CurrencyFlag currCode="USD" />}
                        classNames={{ input: "text-end" }}
                        value={35000}
                        onValueChange={handleChangeMNT}
                        endContent={"USD"}
                        />
                    </div>
                </div>
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("sender")}</TitleSection>
                </div>
                <div className="col-span-4">
                    <AccountSelect
                        classNames={{ trigger: "min-h-[3rem]" }}
                        isRequired
                        aria-label="Шилжүүлэгч"
                        name="send_account_no"
                        onSelectionChange={handleSelectionAccount}
                        selectedKeys={
                            selectedAcct ? new Set([selectedAcct.account_no]) : []
                        }
                        useFilter={false}
                    />
                </div>
                <div className="col-span-2">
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
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("receiver")}</TitleSection>
                </div>
                <div className="col-span-6">
                    <Select
                        isRequired
                        name="recipientType"
                        placeholder={"Хүлээн авах улс"}
                        selectedKeys={recipientType ? new Set([recipientType]) : []}
                        classNames={{
                            trigger: "col-span-6 bg-content2",
                        }}
                        onSelectionChange={(keys) =>
                            handleRecipientChange(keys as Set<string>)
                        }
                    >
                        <SelectItem key="PERSONAL">Individual (Personal)</SelectItem>
                        <SelectItem key="CORPORATE">Organization (Corporate)</SelectItem>
                    </Select>
                </div>
                <Input
                    isRequired
                    className="col-span-6"
                    name="recipientBank"
                    label={"Хүлээн авагч банк"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientBank", value, prevErrors));
                        setRecipientBank(value);
                    }}
                    value={recipientBank}
                    isInvalid={!!getError("recipientBank", errors)}
                    errorMessage={
                    getError("recipientBank", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="recipientBankAddress"
                    label={"Хүлээн авагчийн банкны хаяг"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientBankAddress", value, prevErrors));
                        setRecipientBankAddress(value);
                    }}
                    value={recipientBankAddress}
                    isInvalid={!!getError("recipientBankAddress", errors)}
                    errorMessage={
                    getError("recipientBankAddress", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="recipientBankName"
                    label={"Хүлээн авагчийн банкны бүтэн нэр"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientBankName", value, prevErrors));
                        setRecipientBankName(value);
                    }}
                    value={recipientBankName}
                    isInvalid={!!getError("recipientBankName", errors)}
                    errorMessage={
                    getError("recipientBankName", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="recipientAddress"
                    label={"Хүлээн авагчийн хаяг"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientAddress", value, prevErrors));
                        setRecipientAddress(value);
                    }}
                    value={recipientAddress}
                    isInvalid={!!getError("recipientAddress", errors)}
                    errorMessage={
                    getError("recipientAddress", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="swift"
                    label={"SWIFT код:"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("swift", value, prevErrors));
                        setSwift(value);
                    }}
                    value={swift}
                    isInvalid={!!getError("swift", errors)}
                    errorMessage={
                    getError("swift", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="bankCode"
                    label={"Банкны код:"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("bankCode", value, prevErrors));
                        setBankCode(value);
                    }}
                    value={bankCode}
                    isInvalid={!!getError("bankCode", errors)}
                    errorMessage={
                    getError("bankCode", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="recipientAccountNumber"
                    label={"Банкны код:"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientAccountNumber", value, prevErrors));
                        setRecipientAccountNumber(value);
                    }}
                    value={recipientAccountNumber}
                    isInvalid={!!getError("recipientAccountNumber", errors)}
                    errorMessage={
                    getError("recipientAccountNumber", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <div className="col-span-6">
                    <Select
                        isRequired
                        name="recipientType"
                        placeholder={"Хүлээн авах төрөл"}
                        selectedKeys={recipientType ? new Set([recipientType]) : []}
                        classNames={{
                            trigger: "col-span-6 bg-content2 w-full",
                        }}
                        onSelectionChange={(keys) =>
                            handleRecipientChange(keys as Set<string>)
                        }
                    >
                        <SelectItem key="PERSONAL">Individual (Personal)</SelectItem>
                        <SelectItem key="CORPORATE">Organization (Corporate)</SelectItem>
                    </Select>
                </div>

            </div>
        </div>
    )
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
type FormError = {
  code: string;
  path: string[];
  message?: string;
};


const getError = (name: string, errors: FormError[] | undefined) => {
  return errors?.find(err => err.path.includes(name));
};

function removeError(
  name: keyof DbsFormData,
  value: any,
  prevErrors: ZodError[] | undefined,
  availableBalance?: number
): ZodError[] | undefined {
  const fieldSchema = z.object({
    [name]: DbsFormSchema(availableBalance).shape[name],
  });


  const result = fieldSchema.safeParse({ [name]: value });
  if (!result.success) return prevErrors;

  return prevErrors?.filter(error => !error.path.includes(name));
}