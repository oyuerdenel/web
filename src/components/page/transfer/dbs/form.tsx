"use client"
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, confirmIban, ErrorCode, formatNumber, toNumber } from "@/lib/utils";
import { useTranslations } from "next-intl"
import Separator from "@/components/atom/separator";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Account, DbsAllRatesResponse, DbsCountry, DbsCountryResponse, DbsCurrListResponse, DbsPurposeCodeResponse, DbsQuoteResponse, DbsRequest, DbsResponse, DbsResponseResponse, ExchangeRate } from "@/lib/data/types";
import { z } from "zod";
import { DbsFormBaseSchema, DbsFormData, DbsFormSchema, QuoteSchema } from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import Select from "@/components/atom/select";
import { NumberInputProps, Radio, RadioGroup, SelectedItemProps, SelectItem, SelectSection, SharedSelection } from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";
import CurrencySelecter from "@/components/atom/currency-selecter";
import NumberInput from "@/components/atom/number-input";
import { WeekNumberClickEventHandler } from "react-day-picker";
import { fetchDbsAllRates, fetchDbsCurrList, requestConfirmation, requestDbs, requestDbsPurpose, requestDbsQuote, verifyConfirmation } from "@/actions/transfer/dbs";
import { requestDbsCountry } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import ConfirmDetail from "./confirm-detail";
import ConfirmOtpModal from "./confirm-otp";
import { BogdResponse } from "@/types";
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

    //sender variables
    const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
    const [fromAccount, setFromAccount] = useState("" as string);
    const [fromCurrCode, setFromCurrCode] = useState("" as string);
    const [senderAmount, setSenderAmount] = useState(0)
    const [availBalance, setAvailBalance] = useState(0);

    //receiver variables
    const [recipientCurrCode, setRecipientCurrCode] = useState("" as string);
    const [recipientAmount, setRecipientAmount] = useState(0)
    const [selectedCountry, setSelectedCountry] = useState("" as string);
    const [recipientCountry, setRecipientCountry] = useState(undefined as DbsCountry | undefined);
    const [swift, setSwift] = useState("" as string);
    const [recipientAccountNumber, setRecipientAccountNumber] = useState("" as string);
    const [recipientAccountName, setRecipientAccountName] = useState("" as string);
    const [recipientAddress, setRecipientAddress] = useState("" as string);
    const [recipientBankCode, setRecipientBankCode] = useState("" as string);
    const [recipientType, setRecipientType] = useState<RecipientType>("Individual");
    const [purposeCode, setPurposeCode] = useState("" as string);
    const [description, setDescription] = useState("" as string);

    const [dbsCountryResponse, setDbsCountryResponse] = useState<DbsCountryResponse>([]);
    const [dbsPurposeCodeResponse, setDbsPurposeCodeResponse] = useState<DbsPurposeCodeResponse>([]);

    const [lastChanged, setLastChanged] = useState("" as string);


    //loading states
    const [isQuoteLoading, setIsQuoteLoading] = useState(false);
    const [isCurrencyListLoading, setIsCurrencyListLoading] = useState(false);


    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const [errorMessage, setErrorMessage] = useState("" as string);
    const [errorMessageQuote, setErrorMessageQuote] = useState("" as string);
    const [errorFormResponse, setErrorFormResponse] = useState("");
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [sending, setSending] = useState(false)
    const [success,setSuccess] = useState(false)
    const prevCode = useRef<string | null>(null);

    const reset = () => {
        setFromAccount("");
        setFromCurrCode("");
        setSenderAmount(0);
    };
    const handleSelectionAccount = (accts: any) => {
        setErrors(prevErrors => removeError("fromAccount", accts[0], prevErrors));
        if (accts.length > 0) {
            setSelectedAcct(accts[0]);
            setFromAccount(accts[0].account_iban);
            setFromCurrCode(accts[0].currency);
            // if(fromCurrCode !== accts[0].currency) {
            //     setSenderAmount(0);
            // }
            setAvailBalance(accts[0].avail_balance);
            setErrors(prev => removeError("fromAmount", senderAmount, prev, accts[0].avail_balance));
        }
        else {
          setSelectedAcct(undefined);
          setFromAccount("");
          setFromCurrCode("");
          setSenderAmount(0)
        }
    }
    const handleOnPress = () => {
        // requestConfirmation().then((rsp)=>{
        //     const response = processResponse(rsp);
        //     console.log(response)
        // })

        const parse = DbsFormSchema(availBalance).safeParse({
            fromAmount:senderAmount,
            // balance: senderAmount,
            recipientAmount,
            fromAccount,
            recipientCurrCode,
            country: selectedCountry,
            swift,
            recipientAccountNumber,
            recipientAccountName,
            recipientAddress,
            recipientType,
            beneBankRoutingCd: recipientBankCode,
            purposeCode,
            description
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
            console.log("error",errors)
        }
        else {
            setIsOpenConfirmModal(true)
        }
    }
    const request = () => {
        const body = {
            acntCode : fromAccount,
            remitAmt : recipientAmount.toString(),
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
            paymentDetails : description,
            pymtPurposeCode : "",
        } as DbsRequest
        requestDbs(body).then((rsp)=>{
            const response = processResponse(rsp);
            if(response.status==="false"){
            }
            if(response.status==="true"){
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
            setErrors(prevErrors => removeError("recipientCurrCode", temp_currency, prevErrors));
            setRecipientAmount(0);
        }
    };
    useEffect(() => {
        if (!recipientCurrCode) return;
        if (recipientCurrCode === prevCode.current) return;

        prevCode.current = recipientCurrCode;
        setIsCurrencyListLoading(true);
        requestDbsCountry({ CCY: recipientCurrCode })
            .then((rsp) => {
            const response = processResponse(rsp) as DbsCountryResponse;
            setDbsCountryResponse(response);
            })
            .catch((e) => toast.error(e.message))
            .finally(()=>{setIsCurrencyListLoading(false)})
    }, [recipientCurrCode]);
    const calculate = () => {
        setErrorMessage("")
        console.log(recipientCurrCode, fromCurrCode, senderAmount, recipientAmount, lastChanged);
        const result = QuoteSchema.safeParse({
            recipientCurrCode,
            fromAmount: senderAmount,
            recipientAmount
        });
        if (!result.success) {
            setErrors(result.error.errors as ZodError[]);
            console.log(result.error.errors  as ZodError[])
            return;
        }
        if (!fromCurrCode){
            setErrorMessage("Илгээх дансийг сонгоно уу");
            return;
        }
        if (senderAmount === 0 && recipientAmount === 0) {
            setErrorMessage("Илгээх эсвэл хүлээн авах дүнг оруулна уу");
            return;
        }
        setIsQuoteLoading(true);

        let sendAmount = senderAmount;
        let receiveAmount = recipientAmount;

        if (lastChanged === "send") {
            if(sendAmount!==0){
                receiveAmount = 0;
            }
        } else if (lastChanged === "receive") {
            if(receiveAmount!==0){
                sendAmount = 0
            }
        }

        const body = {
            sendCurCode: fromCurrCode,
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
                    setErrors(prevErrors => removeError("recipientAmount", response.txnAmount, prevErrors));
                } else if (sendAmount === 0) {
                    setSenderAmount(response.txnAmount);
                    setErrors(prevErrors => removeError("fromAmount", response.txnAmount, prevErrors));
                    if (response.txnAmount > availBalance) {
                        setErrorMessageQuote("uldegdel hurehgui bna");
                    }
                }
            })
            .catch((e) => {
                toast.error(e.message)
            })
            .finally(() => setIsQuoteLoading(false));
    };
    const handleConfirmModalClose = () => {
        setIsOpenConfirmModal(false);
    }
    const handleConfirmModal = (v_code: string, v_id: string) => {
        console.log("v_code",v_code,v_id)
        setSending(true);
        verifyConfirmation(v_code,v_id).then((rsp)=>{
            const resp = processResponse(rsp)
            console.log("resp.verify",resp.verify)
            if(resp.verify){
                const body = {
                    acntCode : fromAccount,
                    remitAmt : recipientAmount.toString(),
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
                    paymentDetails : description,
                    pymtPurposeCode : "",
                } as DbsRequest
                    (
                    requestDbs(body).then(
                        (rsp=>{
                            const resp = processResponse(rsp)
                            if(resp.status==="true"){
                                setIsOpenConfirmModal(false);
                                setSuccess(true);
                                // setIsOpenResultModal(true);
                                reset();
                            }
                            else{
                                setErrorFormResponse(resp.message)
                            }
                        })
                    )).catch((e) => {
                    if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
                    setErrors(e.data);
                    setIsOpenConfirmModal(false);
                    toast.error(t("validation-error-message"));
                    }
                    else if (e instanceof Error) {
                    setErrorFormResponse(e.message);
                    toast.error(e.message);
                    } else if (!!e) {
                    setErrorFormResponse(e as string);
                    toast.error(e as string);
                    }
                })
                .finally(() => {
                    setSending(false);
                });
            }
            else{
                setErrorFormResponse(resp.message);
            }
        })
    }
    const amountError = getError("amount", errors)?.message;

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
                        name="  "
                        onSelectionChange={handleSelectionAccount}
                        selectedKeys={
                            selectedAcct ? new Set([selectedAcct.account_no]) : []
                        }
                        useFilter={true}
                        selectorIcon={<LuChevronDown size={"1rem"} />}
                        isInvalid={!!getError("fromAccount", errors)}
                        errorMessage={
                            getError("fromAccount", errors)
                                ? t("please-enter-account-no")
                                : undefined
                        }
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
                <div className="col-span-6 flex items-start justify-center gap-4 items-stretch">
                    <div className="flex-1">
                        <CurrencyAmountInput
                            value={senderAmount}
                            onValueChange={(value) => {setSenderAmount(value ?? 0); setLastChanged("send"); setErrors(prevErrors => removeError("fromAmount", value, prevErrors));}}
                            currencySymbol={currencySymbol[fromCurrCode] || ""}
                            endContent={
                                <div className="w-[12rem] h-[40px] min-h-[40px] px-md flex items-center justify-between rounded-r-md rounded-l-none bg-content3 text-sm font-medium text-default-600">
                                    <div className="flex items-center gap-2">
                                        <CurrencyFlag currCode={fromCurrCode} />
                                        <span>{fromCurrCode}</span>
                                    </div>
                                </div>
                            }
                            isInvalid={!!getError("fromAmount", errors) || !!getError("balance", errors)}
                            errorMessage={
                                getError("fromAmount", errors) ? t("greater-than-0-amount") : t("insufficient balance")
                            }
                        />
                    </div>
                    <div className="flex justify-center items-center text-content6">
                        <LuArrowRight size="1.5em" />
                    </div>
                    <div className="flex-1">
                        <CurrencyAmountInput
                            value={recipientAmount}
                            onValueChange={(value) => { setRecipientAmount(value ?? 0); setLastChanged("receive"); setErrors(prevErrors => removeError("recipientAmount", value, prevErrors))}}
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
                            isInvalid={!!getError("recipientAmount", errors)|| !!getError("recipientCurrCode", errors)}
                            errorMessage={
                                getError("recipientAmount", errors) ?
                                getError("recipientAmount", errors)?.message || t("greater-than-0-amount")
                                : "curr error"
                            }
                        />
                    </div>
                    <SubmitButton
                        className="min-w-[8rem]"
                        color="primary"
                        onPress={calculate}
                        isLoading={isQuoteLoading}
                    >
                        Тооцоолох
                    </SubmitButton>
                </div>
                {amountError && (
  <p className="text-danger text-sm">{amountError}</p>
)}
                <div className="col-span-6 text-end">
                    {errorMessage}
                </div>
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("receiver")}</TitleSection>
                </div>
                <Select
                    isLoading={isCurrencyListLoading}
                    className="col-span-3"
                    isRequired
                    aria-label="Хүлээн авах улс"
                    name="country"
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
                        setErrors(prevErrors => removeError("country", key, prevErrors));
                        const countryObj = dbsCountryResponse.find(
                            (item) => item.COUNTRY_ISO2 === key
                        );
                        setRecipientCountry(countryObj);
                    }}
                    isInvalid={!!getError("country", errors)}
                        errorMessage={
                            getError("country", errors)
                                ? t_dbs("invalid-country")
                                : undefined
                        }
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
                        ? t("invalid-address")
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
                            setErrors(prevErrors => removeError("beneBankRoutingCd", value, prevErrors))
                            setRecipientBankCode(value);
                        }}
                        value={recipientBankCode}
                        isInvalid={!!getError("beneBankRoutingCd", errors)}
                        errorMessage={getError("beneBankRoutingCd", errors)? t_dbs(getError("beneBankRoutingCd", errors)?.message ): undefined}
                    />
                }
                <Select
                    className="col-span-3"
                    label="Шилжүүлгийн төрөл"
                    selectedKeys={purposeCode ? new Set([purposeCode]) : new Set()}
                    onSelectionChange={(keys) => {
                        const code = [...keys][0] as string;
                        setPurposeCode(code);
                    }}
                    isInvalid={!!getError("purposeCode", errors)}
                    errorMessage={getError("purposeCode", errors)? t_dbs(getError("purposeCode", errors)?.message ): undefined}
                >
                    {dbsPurposeCodeResponse.map((item) => (
                        <SelectSection
                            key={item.code}
                            title={item.name}
                            classNames={{
                                heading: "text-md font-semibold",
                                group: "ml-md"
                            }}
                        >
                            {item.details.map((detail) => (
                                <SelectItem
                                    // className="ml-sm"
                                    key={`${item.code}-${detail}`}
                                    textValue={detail}
                                    >
                                    {detail}
                                </SelectItem>
                            ))}
                        </SelectSection>
                    ))}
                </Select>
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
                        ? t_dbs("description-invalid")
                        : undefined
                    }
                />
                <div className="col-span-6 flex items-center gap-4">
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
                <SubmitButton
                    className="col-span-6"
                    color="primary"
                    onPress={handleOnPress}
                >
                    {t("transfer")}
                </SubmitButton>
                <ConfirmOtpModal
                    onClose={handleConfirmModalClose}
                    onSubmit={handleConfirmModal}
                    isOpen={isOpenConfirmModal}
                    sending={sending}
                >
                    <ConfirmDetail
                        from_acc={'jsf'}
                        to_curr={'jsf'}
                        to_amount={'jsf'}
                        country={'jsf'}
                        address={'jsf'}
                        description={'jsf'}
                    />
                    {
                        errorFormResponse && (
                            <span className="text-warning">{errorFormResponse}</span>
                        )
                    }

                </ConfirmOtpModal>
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

  const baseSchema = DbsFormBaseSchema(availableBalance);

  const fieldSchema = z.object({
    [name]: baseSchema.shape[name], // ✅ ОДОО OK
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
  isInvalid,
  errorMessage
}:NumberInputProps&{currencySymbol: string, onValueChange: (value: number | undefined) => void;}) => {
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
      isInvalid={isInvalid}
      errorMessage={errorMessage}
    />
  );
};