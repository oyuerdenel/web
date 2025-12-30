"use client"
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, confirmIban, ErrorCode, formatNumber, toNumber } from "@/lib/utils";
import { useTranslations } from "next-intl"
import Separator from "@/components/atom/separator";
import { ReactNode, useEffect, useMemo, useState } from "react";
import { Account, DbsAllRatesResponse, DbsCountry, DbsCountryResponse, DbsCurrListResponse, DbsPurposeCodeResponse, DbsQuoteResponse, DbsResponse, ExchangeRate } from "@/lib/data/types";
import { z } from "zod";
import { DbsFormData, DbsFormSchema } from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import Select from "@/components/atom/select";
import { Radio, RadioGroup, SelectedItemProps, SelectItem, SharedSelection } from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";
import { getSession } from "next-auth/react";
import { error } from "console";
import CurrencySelecter from "@/components/atom/currency-selecter";
import NumberInput from "@/components/atom/number-input";
import { WeekNumberClickEventHandler } from "react-day-picker";
import { fetchDbsAllRates, fetchDbsCurrList, requestDbs, requestDbsPurpose, requestDbsQuote } from "@/actions/transfer/dbs";
import { requestDbsCountry } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import { send } from "process";
import { last } from "lodash";
import { IoRemove } from "react-icons/io5";
import { toast } from "sonner";
import { BogdResponse } from "@/types";
import { Ravi_Prakash } from "next/font/google";
type RecipientType = "corporate" | "Individual";
export default function DBS(){
    const t = useTranslations("transfer");
    const t_dbs = useTranslations("transfer.dbs");
    const currencySymbol: Record<string, string> = {
        USD:"$",
        GBP:"£",
        SGD:"S$",
        CNY:"¥",
        EUR:"€",
        HKD:"HK$",
        JPY:"¥"
    }


    const [currencies, setCurrencies] = useState<DbsCurrListResponse>([]);
    // const uniqueByCCY = Array.from(
    //     data.reduce((map, item) => {
    //         if (!map.has(item.CCY)) {
    //         map.set(item.CCY, item);
    //         }
    //         return map;
    //     }, new Map<string, typeof data[0]>())
    //     .values()
    // );

    //sender variables
    const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
    const [senderCurrCode, setSenderCurrCode] = useState("" as string);
    const [senderAmount, setSenderAmount] = useState(0)
    const [availBalance, setAvailBalance] = useState(0);

    //receiver variables
    const [recipientCurrCode, setRecipientCurrCode] = useState("" as string);
    const [recipientAmount, setRecipientAmount] = useState(0)
    const [recipientCountry, setRecipientCountry] = useState(undefined as DbsCountry | undefined);

    const [swift, setSwift] = useState("" as string);
    const [recipientBankAddress, setRecipientBankAddress] = useState("" as string);
    const [recipientAccountNumber, setRecipientAccountNumber] = useState("" as string);
    const [recipientAccountName, setRecipientAccountName] = useState("" as string);
    const [recipientAddress, setRecipientAddress] = useState("" as string);
    const [recipientBankCode, setRecipientBankCode] = useState("" as string);
    const [recipientType, setRecipientType] = useState<RecipientType>("Individual");
    const [selectedCode, setSelectedCode] = useState("" as string);
    const [description, setDescription] = useState("" as string);

    const [dbsCountryResponse, setDbsCountryResponse] = useState<DbsCountryResponse>([]);
    const [selectedCountry, setSelectedCountry] = useState("" as string);
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const [dbsPurposeCodeResponse, setDbsPurposeCodeResponse] = useState<DbsPurposeCodeResponse>([]);
    const [selectedDetail, setSelectedDetail] = useState("" as string);

    const [lastChanged, setLastChanged] = useState("" as string);
    const [loadingQuote, setLoadingQuote] = useState(false);
    const [errorMessage, setErrorMessage] = useState("" as string);
    const [errorMessageQuote, setErrorMessageQuote] = useState("" as string);

    const handleSelectionAccount = (accts: any) => {
        if (accts.length > 0) {
          setSelectedAcct(accts[0]);
          setSenderCurrCode(accts[0].currency);
          setAvailBalance(accts[0].avail_balance);
        }
        else {
          setSelectedAcct(undefined);
          setSenderCurrCode("");
        }
    }
    const handleOnPress = () => {
        const parse = DbsFormSchema(availBalance).safeParse({
            // balance:fromAmount,
            account: selectedAcct,
            balance: senderAmount,
            recipientAmount,
            recipientCurrCode,
            country: selectedCountry,
            swift,
            recipientAccountNumber,
            recipientAccountName,
            recipientBankAddress,
            recipientType,
            beneBankRoutingCd: recipientBankCode,
            description
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
            console.log("error",errors)
        }
        else {
           console.log("No Error")
        }
        const body = {
            acntCode : selectedAcct,
            remitAmt : recipientAmount,
            remitCcy : recipientCurrCode,
            beneBankCd : swift,
            beneBankCtry : recipientCountry?.COUNTRY_ISO2,
            beneAcctNo : recipientAccountNumber,
            beneAcctName : recipientAccountName,
            beneAdr : recipientAddress,
            beneTp : recipientType,
            beneNationality : "MN",
            beneResSts : "",
            beneDOB : "",
            beneRel : "",
            beneGender : "",
            beneMsisdn : "",
            beneAcctTp : "",
            benePrxyVal : "",
            beneDistISO : "",
            beneBankRoutingCd : recipientBankCode,
            txnType : "",
            paymentDetails : "",
            pymtPurposeCode : "",
        }
        // const body = {
        //     acntCode : "MN860038008080116305",
        //     remitAmt : "2",
        //     remitCcy : "EUR",
        //     beneBankCd : "KREDBEBBXXX",
        //     beneBankCtry : "BE",
        //     beneAcctNo : "BE28735063819520",
        //     beneAcctName : "Bold Luvsanvandan",
        //     beneAdr : "Ave. Besme 18, Brussels",
        //     beneTp : "Individual",
        //     beneNationality : "MN",
        //     beneResSts : "",
        //     beneDOB : "",
        //     beneRel : "",
        //     beneGender : "",
        //     beneMsisdn : "",
        //     beneAcctTp : "",
        //     benePrxyVal : "",
        //     beneDistISO : "",
        //     beneBankRoutingCd : "",
        //     txnType : "",
        //     paymentDetails : "oyuu",
        //     pymtPurposeCode : "",
        // }
        console.log("body",body)
        requestDbs(body).then((rsp)=>{
            const response = processResponse(rsp);
            console.log("response",response)
            if(response.status==="false"){
                console.log("message",response.message)
            }
            if(response.status==="true"){
                console.log("guilgee amjilttai")
            }
        })
    }
    useEffect(() => {
        fetchDbsCurrList().then((rsp) => {
            var response = processResponse(rsp) as DbsCurrListResponse;
            setCurrencies(response);
        });
        requestDbsPurpose().then((rsp) => {
            const response = processResponse(rsp) as DbsPurposeCodeResponse;
            setDbsPurposeCodeResponse(response)
        })
    }, []);
    const handleRecipientCurrencyChange = (value: SharedSelection) => {
        if (value instanceof Set) {
            const temp_currency = Array.from(value)[0];
            setRecipientCurrCode(temp_currency as string);
            setRecipientAmount(0);
            setSelectedCountry("")
        }
    };
    const calculate = () => {
        setErrorMessage("")
        console.log(recipientCurrCode, senderCurrCode, senderAmount, recipientAmount, lastChanged);
        if (!senderCurrCode){
            setErrorMessage("Илгээх дансийг сонгоно уу");
            return;
        }
        if (!recipientCurrCode) {
            setErrorMessage("Хүлээн авагчийн валютыг сонгоно уу");
            return;
        }
        if (senderAmount === 0 && recipientAmount === 0) {
            setErrorMessage("Илгээх эсвэл хүлээн авах дүнг оруулна уу");
            return;
        }
        setLoadingQuote(true);

        let sendAmount = senderAmount;
        let receiveAmount = recipientAmount;

        if (lastChanged === "send") {
            receiveAmount = 0;
        } else if (lastChanged === "receive") {
            sendAmount = 0;
        }

        const body = {
            sendCurCode: senderCurrCode,
            sendTxnAmount: sendAmount.toString(),
            receiveCurCode: recipientCurrCode,
            receiveTxnAmount: receiveAmount.toString()
        }
        requestDbsQuote(body)
            .then((rsp) => {
                const response = processResponse(rsp) as DbsQuoteResponse;
                if (response.txnAmount < 0) {
                    response.txnAmount = 0;
                }
                if (receiveAmount === 0) {
                    setRecipientAmount(response.txnAmount);
                } else if (sendAmount === 0) {
                    setSenderAmount(response.txnAmount);
                    if (response.txnAmount > availBalance) {
                        setErrorMessageQuote("uldegdel hurehgui bna");
                    }
                }
                return requestDbsCountry({ CCY: recipientCurrCode }); // promise butsaana.
            })
            .then((rsp) => {
                const response = processResponse(rsp) as DbsCountryResponse;
                setDbsCountryResponse(response);
            })
            .catch((e) => {
                toast.error(e.message)
            })
            .finally(() => setLoadingQuote(false));
    };
    const handlePurpose = () => {

        // requestDbsPurpose().then((rsp) => {
        //     const response = processResponse(rsp) as DbsPurposeCodeResponse;
        //     console.log("response",response)
        // })
    }
    return (
        <div className="p-md w-full max-w-[700px] rounded-lg flex flex-col gap-md">
            <div className="grid grid-cols-6 gap-4 items-start">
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
                        useFilter={true}
                        selectorIcon={<LuChevronDown size={"1rem"} />}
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
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6 flex items-center justify-center gap-4">
                    <div className="flex-1">
                        <CurrencyAmountInput
                            value={senderAmount}
                            onValueChange={(value) => {setSenderAmount(value ?? 0); setLastChanged("send")}}
                            currencySymbol={currencySymbol[senderCurrCode] || ""}
                            endContent={
                                <div className="w-[12rem] h-[40px] min-h-[40px] px-md flex items-center justify-between rounded-r-md rounded-l-none bg-content3 text-sm font-medium text-default-600">
                                    <div className="flex items-center gap-2">
                                        <CurrencyFlag currCode={senderCurrCode} />
                                        <span>{senderCurrCode}</span>
                                    </div>
                                </div>
                            }
                        />
                    </div>
                    <div className="flex justify-center items-center text-content6">
                        <LuArrowRight size="1.5em" />
                    </div>
                    <div className="flex-1">
                        <CurrencyAmountInput
                            value={recipientAmount}
                            onValueChange={(value) => { setRecipientAmount(value ?? 0); setLastChanged("receive")}}
                            currencySymbol={currencySymbol[recipientCurrCode] || ""}
                            endContent={
                                <CurrencySelecter
                                    aria-label="To currency"
                                    currencies={currencies}
                                    onSelectionChange={handleRecipientCurrencyChange}
                                    classNames={{
                                        base: "w-[12rem] border-0 shadow-none bg-transparent",
                                        trigger:[
                                            "!bg-content3",
                                            "group-hover:!bg-content3",
                                            "group-focus:!bg-content3",
                                            "h-[40px] min-h-[40px] bg-content2 data-[hover=true]:bg-transparent flex items-center rounded-r-md rounded-l-none "
                                        ],
                                        value: "text-sm font-medium text-default-600",
                                    }}
                                    label=""
                                    name="toCurrCode"
                                />
                            }
                        />
                    </div>
                    <SubmitButton
                        color="primary"
                        onPress={calculate}
                        isLoading={loadingQuote}
                    >
                        Тооцоолох
                    </SubmitButton>
                </div>
                <div className="col-span-6 text-end">
                    {errorMessage}
                </div>
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("receiver")}</TitleSection>
                </div>
                <Select
                    className="col-span-3"
                    isRequired
                    aria-label="Хүлээн авах улс"
                    name="recipientCountry"
                    placeholder="Хүлээн авах улс"
                    selectedKeys={
                        selectedCountry
                        ? new Set([selectedCountry])
                        : new Set()
                    }
                    classNames={{
                        trigger: "col-span-6 bg-content2",
                    }}
                    onSelectionChange={(keys) => {
                        const key = [...keys][0] as string;
                        setSelectedCountry(key);
                        const countryObj = dbsCountryResponse.find(
                            (item) => item.COUNTRY_ISO2 === key
                        );
                        setRecipientCountry(countryObj);
                    }}
                    >
                    {dbsCountryResponse.map((item) => (
                        <SelectItem key={item.COUNTRY_ISO2}>
                            {item.COUNTRY_NAME1}
                        </SelectItem>
                    ))}
                </Select>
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
                        getError("swift", errors)
                            ? t_dbs("swift-invalid")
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
                            ? t_dbs("account-number-invalid")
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
                        ? t_dbs("account-name-invalid")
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
                {
                    ((recipientCountry?.COUNTRY_ISO2 as string) === "GB" ||
                      (recipientCountry?.COUNTRY_ISO2 as string) === "US") &&
                    <Input
                        type="number"
                        isRequired
                        className="col-span-6"
                        name="recipientBankCode"
                        label={
                            recipientCountry?.COUNTRY_ISO2 === "GB"
                            ? "Sort Code"
                            : "Routing Number"
                        }
                        placeholder=" "
                        onValueChange={(value) => {
                            recipientCountry?.COUNTRY_ISO2 === "GB" ? setErrors(prevErrors => removeError("recipientSortCode", value, prevErrors))
                            : setErrors(prevErrors => removeError("recipientRoutingNumber", value, prevErrors))
                            setRecipientBankCode(value);
                        }}
                        value={recipientBankCode}
                        isInvalid={!!getError("recipientSortCode", errors) || !!getError("recipientRoutingNumber",errors)}
                        errorMessage={
                            recipientCountry?.COUNTRY_ISO2 === "GB" ?
                            getError("recipientSortCode", errors)
                                ? "recipientSortCode buruu baina"
                                : undefined
                            :
                            getError("recipientRoutingNumber", errors)
                                ? "recipientRoutingNumber buruu baina"
                                : undefined
                        }
                    />
                }
                <Select
                    className="col-span-3"
                    label="Шилжүүлгийн төрөл"
                    selectedKeys={selectedCode ? new Set([selectedCode]) : new Set()}
                    onSelectionChange={(keys) => {
                        const code = [...keys][0] as string;
                        setSelectedCode(code);
                        setSelectedDetail("");
                    }}
                    >
                    {dbsPurposeCodeResponse.map((item) => (
                        <SelectItem key={item.code}>
                            {item.name}
                        </SelectItem>
                    ))}
                </Select>
                <Select
                    className="col-span-3"
                    label="Дэлгэрэнгүй зорилго"
                    isDisabled={!selectedCode}
                    selectedKeys={selectedDetail ? new Set([selectedDetail]) : new Set()}
                    onSelectionChange={(keys) => {
                        setSelectedDetail([...keys][0] as string);
                    }}
                    >
                    {dbsPurposeCodeResponse
                        .find((item) => item.code === selectedCode)
                        ?.details.map((detail) => (
                        <SelectItem key={detail}>
                            {detail}
                        </SelectItem>
                        ))}
                </Select>
                <div className="col-span-3 flex items-center gap-4">
                    <span className="text-sm text-content6 whitespace-nowrap">
                        Хүлээн авагчийн төрөл:
                    </span>
                    <RadioGroup
                        classNames={{label:"text-sm text-content6"}}
                        orientation="horizontal"
                        value={recipientType}
                        onValueChange={(value) => {
                            setRecipientType(value as RecipientType);
                        }}
                    >
                        <Radio value="Individual">Хувь хүн</Radio>
                        <Radio value="corporate">Байгууллага</Radio>
                    </RadioGroup>
                </div>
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
  if (!result.success) return prevErrors;

  return prevErrors?.filter(error => !error.path.includes(name));
}

function CurrFlag({ currCode }: { currCode?: string }) {
  return(
    <div className="pointer-events-none flex items-center gap-sm">
      <CurrencyFlag currCode={currCode} />
      <span className="text-default-600 text-small text-nowrap">
        {currCode}
      </span>
    </div>
  )
}

export const CurrencyAmountInput = ({
  value,
  onValueChange,
  currencySymbol,
  endContent,
  placeholder = "0.00",
}:{
  value: number;
  onValueChange: (value: number | undefined) => void;
  currencySymbol: string;
  endContent: ReactNode;
  placeholder?: string;
}) => {
  return (
    <NumberInput
      variant="bordered"
      value={value}
      onValueChange={onValueChange}
      placeholder={placeholder}
      classNames={{
        inputWrapper: [
          "!bg-content2",
          "border border-default-200",
          "group-hover:border-primary-300",
          "group-focus:!border-blue-300",
          "group-focus-visible:border-primary-300",
          "group-focus-within:border-primary-300",
          "!pr-0 h-[42px] min-h-[42px] w-full rounded-md",
        ],
        input: "text-end text-base",
      }}
      startContent={
        <span className="text-lg font-medium text-default-500">
          {currencySymbol}
        </span>
      }
      endContent={endContent}
    />
  );
};