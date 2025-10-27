"use client"
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, confirmIban, ErrorCode, formatNumber, toNumber } from "@/lib/utils";
import NumberInput from "@/components/atom/number-input";
import { useTranslations } from "next-intl"
import Separator from "@/components/atom/separator";
import { useEffect, useState } from "react";
import { Account } from "@/lib/data/types";
import { z } from "zod";
import { DbsFormData, DbsFormSchema } from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import Select from "@/components/atom/select";
import { Radio, RadioGroup, SelectItem } from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRight } from "react-icons/lu";
import { getSession } from "next-auth/react";
type RecipientType = "PERSONAL" | "CORPORATE";
export default function DBS(){
    const t = useTranslations("transfer");

    //sender variables
    const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
    const [senderAccount, setSenderAccount] = useState("" as string);
    const [senderCurrCode, setSenderCurrCode] = useState("" as string);
    const [senderAmount, setSenderAmount] = useState(0)
    const [availBalance, setAvailBalance] = useState(0);
    const [senderName, setSenderName] = useState("" as string)
    const [senderMobile, setSenderMobile] = useState("" as string)
    const [senderEmail, setSenderEmail] = useState("" as string)
    const [senderRegNo, setSenderRegNo] = useState("" as string)

    //receiver variables
    const [recipientCurrCode, setRecipientCurrCode] = useState("" as string);
    const [recipientAmount, setRecipientAmount] = useState(0)
    const [country, setCountry] = useState("" as string);
    const [swift, setSwift] = useState("" as string);
    const [recipientBankName, setRecipientBankName] = useState("" as string);
    const [recipientBankAddress, setRecipientBankAddress] = useState("" as string);
    const [recipientAccountNumber, setRecipientAccountNumber] = useState("" as string);
    const [recipientAccountName, setRecipientAccountName] = useState("" as string);
    const [recipientAddress, setRecipientAddress] = useState("" as string);
    const [recipientType, setRecipientType] = useState<RecipientType>("CORPORATE");

    const [description, setDescription] = useState("" as string);

    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);

    const handleSelectionAccount = (accts: any) => {
        if (accts.length > 0) {
          setSelectedAcct(accts[0]);
          setSenderAccount(accts[0].account_no);
          setSenderCurrCode(accts[0].currency);
          setAvailBalance(accts[0].avail_balance)
          //checkbalnce
        }
        else {
          setSelectedAcct(undefined);
          setSenderAccount("");
          setSenderCurrCode("");
        }
    }
    const handleRecipientChange = (keys: Set<string>) => {
        const selected = Array.from(keys)[0] as RecipientType;
        setRecipientType(selected);
    };
    const handleChangeMNT = (value: number | undefined) => {
    }
    const handleSelectionFromCurrency = (value: Selection) => {
        if (value instanceof Set) {
            const temp_currency = Array.from(value)[0];
            console.log("temp_currency",temp_currency)
            setRecipientCurrCode(String(temp_currency));

        }
    }
    const handleOnPress = () => {
        console.log("data:",senderName,
            senderMobile,
            senderEmail,
            senderRegNo,
            country,
            swift,
            recipientBankName,
            recipientBankAddress,
            recipientAccountNumber,
            recipientAccountName,
            recipientAddress,
            recipientType,
            description)
        const parse = DbsFormSchema(availBalance).safeParse({
            // balance:fromAmount,
            senderName,
            senderMobile,
            senderEmail,
            senderRegNo,
            country,
            swift,
            recipientBankName,
            recipientBankAddress,
            recipientAccountNumber,
            recipientAccountName,
            recipientAddress,
            recipientType,
            description,
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
        }
        else {
           console.log("No Error")
        }
    }
    useEffect(() => {
        getSession().then(session => {
          if (session?.user) {
            const { name, mobile, email, regNo } = session.user;
            setSenderName(name ?? "");
            setSenderMobile(mobile ?? "");
            setSenderEmail(email ?? "");
            setSenderRegNo(regNo ?? "");
          }
        });
    }, []);
    return (
        <div className="p-md w-full max-w-[700px] rounded-lg flex flex-col gap-md">
            <div className="grid grid-cols-6 gap-4">
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6 flex items-center justify-center gap-4">
                    <div className="flex-1 flex flex-row gap-sm">
                        <NumberInput
                            classNames={{ input: "text-end", inputWrapper: "min-h-[3rem]"}}
                            value={1000}
                            onValueChange={handleChangeMNT}
                        />
                        <CurrencySelect
                            onSelectionChange={handleSelectionFromCurrency}
                            label=""
                            name="fromCurrCode"
                            classNames={{
                                base: "flex-none w-[2rem]"
                            }}
                        />
                    </div>
                    <div className="flex justify-center items-center text-content6">
                        <LuArrowRight size="1.5em" />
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
                <div className="col-span-3">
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
                <Input
                    isRequired
                    className="col-span-3"
                    name="senderName"
                    label={"Шилжүүлэгчийн нэр"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("senderName", value, prevErrors));
                        setSenderName(value);
                    }}
                    value={senderName}
                    isInvalid={!!getError("senderName", errors)}
                    errorMessage={
                    getError("senderName", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-3"
                    name="senderMobile"
                    label={"Шилжүүлэгчийн дугаар"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("senderMobile", value, prevErrors));
                        setSenderMobile(value);
                    }}
                    value={senderMobile}
                    isInvalid={!!getError("senderMobile", errors)}
                    errorMessage={
                    getError("senderMobile", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-3"
                    name="senderEmail"
                    label={"Шилжүүлэгчийн и-мэйл"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("senderEmail", value, prevErrors));
                        setSenderEmail(value);
                    }}
                    value={senderEmail}
                    isInvalid={!!getError("senderEmail", errors)}
                    errorMessage={
                    getError("senderEmail", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-3"
                    name="senderRegNo"
                    label={"Шилжүүлэгчийн регистийн дугаар"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("senderRegNo", value, prevErrors));
                        setSenderRegNo(value);
                    }}
                    value={senderRegNo}
                    isInvalid={!!getError("senderRegNo", errors)}
                    errorMessage={
                    getError("senderRegNo", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("receiver")}</TitleSection>
                </div>

                <div className="col-span-6">
                    {/* <Select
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
                    </Select> */}
                </div>
                <Input
                    isRequired
                    className="col-span-3"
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
                        getError("swift", errors)?.message
                            ? t(getError("swift", errors)!.message)
                            : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-3"
                    name="recipientBankName"
                    label={"Хүлээн авагчийн банкны нэр"}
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
                    className="col-span-3"
                    name="recipientAccountNumber"
                    label={"Хүлээн авах дансны дугаар:"}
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
                <Input
                    isRequired
                    className="col-span-3"
                    name="recipientAccountName"
                    label={"Хүлээн авах дансны нэр:"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("recipientAccountName", value, prevErrors));
                        setRecipientAccountName(value);
                    }}
                    value={recipientAccountName}
                    isInvalid={!!getError("recipientAccountName", errors)}
                    errorMessage={
                    getError("recipientAccountName", errors)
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
                <div className="col-span-6">
                    <RadioGroup
                        label="Хүлээн авагчийн төрөл:"
                        classNames={{label:"text-sm text-content6"}}
                        orientation="horizontal"
                        defaultValue="corp"
                        value={recipientType}
                        onValueChange={(val) => {setRecipientType(val as RecipientType)}}
                    >
                        <Radio value="PERSONAL">Иргэн</Radio>
                        <Radio value="CORPORATE">Байгууллага</Radio>
                    </RadioGroup>
                </div>
                {/* <div className="col-span-3">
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
                </div> */}
                <Input
                    isRequired
                    className="col-span-3"
                    name="description"
                    label={"Утга:"}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("description", value, prevErrors));
                        setDescription(value);
                    }}
                    value={description}
                    isInvalid={!!getError("description", errors)}
                    errorMessage={
                    getError("description", errors)
                        ? t("please-enter-valid-phone")
                        : undefined
                    }
                />
                <SubmitButton
                    color="primary"
                    onPress={handleOnPress}
                    >
                    {t("transfer")}
                </SubmitButton>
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
  if (!result.success){
    console.log("result")
    return prevErrors
  }

  return prevErrors?.filter(error => !error.path.includes(name));
}