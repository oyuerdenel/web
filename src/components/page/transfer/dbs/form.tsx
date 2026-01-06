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
    const [fromAccount, setFromAccount] = useState("MN470038009099984804" as string);
    const [fromCurrCode, setFromCurrCode] = useState("MNT" as string);
    const [fromAmount, setFromAmount] = useState(0)

    const [availBalance, setAvailBalance] = useState(0);

    //receiver variables
    const [toCurrCode, setToCurrCode] = useState("EUR" as string);
    const [toAmount, setToAmount] = useState(77.24)

    const [selectedCountry, setSelectedCountry] = useState("BE" as string);
    const [country, setCountry] = useState<DbsCountry>();

    const [swift, setSwift] = useState("KREDBEBBXXX" as string);
    const [toAccountNumber, setToAccountNumber] = useState("BE28735063819520" as string);
    const [toAccountName, setToAccountName] = useState("Bold Luvsanvandan" as string);
    const [address, setAddress] = useState("Ave. Besme 18, Brussels" as string);
    const [toBankRoutingCode, setRecipientBankCode] = useState("" as string);
    const [toType, setToType] = useState<RecipientType>("Individual");
    const [purposeCode, setPurposeCode] = useState("" as string);
    const [description, setDescription] = useState("3" as string);

    const [dbsCountryResponse, setDbsCountryResponse] = useState<DbsCountryResponse>([]);

    const [dbsPurposeCodeResponse, setDbsPurposeCodeResponse] = useState<DbsPurposeCodeResponse>([]);

    const [lastChanged, setLastChanged] = useState("" as string);


    //loading states
    const [isQuoteLoading, setIsQuoteLoading] = useState(false);
    const [isCurrencyListLoading, setIsCurrencyListLoading] = useState(false);

    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);

    const [errorMessageQuote, setErrorMessageQuote] = useState("" as string);
    const [errorFormResponse, setErrorFormResponse] = useState("");
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [sending, setSending] = useState(false)
    const [success,setSuccess] = useState(false)
    const prevCode = useRef<string | null>(null);
    const isFirstAccountSelect = useRef(true);

    const reset = () => {
        setFromAccount("");
        setFromCurrCode("");
        setFromAmount(0);
    };
    const handleSelectionAccount = (accts: any) => {
        setErrors(prevErrors => removeError("fromAccount", accts[0], prevErrors));
        if (accts.length > 0) {
            setSelectedAcct(accts[0]);
            setFromAccount(accts[0].account_iban);
            setFromCurrCode(accts[0].currency);
            setAvailBalance(accts[0].avail_balance);
        }
        else {
          setSelectedAcct(undefined);
          setFromAccount("");
          setFromCurrCode("");
          setFromAmount(0);
        }
    }
    const handleOnPress = () => {
        // requestConfirmation().then((rsp)=>{
        //     const response = processResponse(rsp);
        //     console.log(response)
        // })

        const parse = DbsFormSchema().safeParse({
            fromAccount,
            fromAmount,
            toAmount,
            toCurrCode,
            country: selectedCountry,
            swift,
            toAccountNumber,
            toAccountName,
            address,
            toType,
            toBankRoutingCode,
            purposeCode,
            description
        });
        if (!parse.success) {
            setErrors(parse.error.errors as ZodError[])
        }
        else {
            setIsOpenConfirmModal(true)
        }
    }
    const request = () => {
        const body = {
            acntCode : fromAccount,
            remitAmt : toAmount.toString(),
            remitCcy : toCurrCode,
            beneBankCd : swift,
            beneBankCtry : country?.COUNTRY_ISO2,
            beneAcctNo : toAccountNumber,
            beneAcctName : toAccountName,
            beneAdr : address,
            beneTp : toType,
            beneNationality : "MN",
            beneResSts : "",
            beneDOB : "",
            beneRel : "",
            beneGender : "",
            beneMsisdn : "",
            beneAcctTp : "",
            benePrxyVal : "",
            beneDistISO : "",
            beneBankRoutingCd : toBankRoutingCode,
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
    useEffect(() => {
        if (!fromCurrCode) return;

        if (isFirstAccountSelect.current) {
            isFirstAccountSelect.current = false;
            return;
        }

        setLastChanged("receive");
        calculate();

    }, [fromCurrCode]);
    const handleRecipientCurrencyChange = (value: SharedSelection) => {
        if (value instanceof Set) {
            const temp_currency = Array.from(value)[0];
            setToCurrCode(temp_currency as string);
            setErrors(prevErrors => removeError("toCurrCode", temp_currency, prevErrors));
            setToAmount(0);
        }
    };
    useEffect(() => {
        if (!toCurrCode) return;
        if (toCurrCode === prevCode.current) return;
        prevCode.current = toCurrCode;
        setIsCurrencyListLoading(true);
        setSelectedCountry("");
        setCountry(undefined)
        requestDbsCountry({ CCY: toCurrCode })
            .then((rsp) => {
            const response = processResponse(rsp) as DbsCountryResponse;
            setDbsCountryResponse(response);
            })
            .catch((e) => toast.error(e.message))
            .finally(()=>{setIsCurrencyListLoading(false)})
    }, [toCurrCode]);
    useEffect(() => {
        if (dbsCountryResponse?.length === 1) {
            setSelectedCountry(dbsCountryResponse[0].COUNTRY_ISO2);
            setCountry(dbsCountryResponse[0]);
            setErrors(prev => removeError("country",dbsCountryResponse[0].COUNTRY_ISO2,prev));
        }
    }, [dbsCountryResponse]);
    const calculate = () => {
        const result = QuoteSchema.safeParse({
            toCurrCode,
            fromAmount,
            toAmount
        });
        if (!result.success) {
            setErrors(result.error.errors as ZodError[]);
            console.log("result:",result.error.errors)
            return;
        }
        // if (!fromCurrCode){
        //     setErrorMessage("Илгээх дансийг сонгоно уу");
        //     return;
        // }
        // if (senderAmount === 0 && recipientAmount === 0) {
        //     setErrorMessage("Илгээх эсвэл хүлээн авах дүнг оруулна уу");
        //     return;
        // }
        setIsQuoteLoading(true);

        let sendAmount = fromAmount;
        let receiveAmount = toAmount;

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
            receiveCurCode: toCurrCode,
            receiveTxnAmount: receiveAmount.toString()
        }
        requestDbsQuote(body)
            .then((rsp) => {
                const response = processResponse(rsp) as DbsQuoteResponse;
                if (response.txnAmount < 0) {
                    response.txnAmount = 0;
                }
                if (receiveAmount === 0) {
                    setToAmount(response.txnAmount);
                    setErrors(prevErrors => removeError("toAmount", response.txnAmount, prevErrors));
                } else if (sendAmount === 0) {
                    setFromAmount(response.txnAmount);
                    setErrors(prevErrors => removeError("fromAmount", response.txnAmount, prevErrors));
                    if (response.txnAmount > availBalance) {
                        setErrors(prevErrors => removeError("toAmount", response.txnAmount, prevErrors));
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
        setSending(true);
        verifyConfirmation(v_code,v_id).then((rsp)=>{
            const resp = processResponse(rsp)
            if(resp.verify){
                const body = {
                    acntCode : fromAccount,
                    remitAmt : toAmount.toString(),
                    remitCcy : toCurrCode,
                    beneBankCd : swift,
                    beneBankCtry : country?.COUNTRY_ISO2,
                    beneAcctNo : toAccountNumber,
                    beneAcctName : toAccountName,
                    beneAdr : address,
                    beneTp : toType,
                    beneNationality : "MN",
                    beneResSts : "",
                    beneDOB : "",
                    beneRel : "",
                    beneGender : "",
                    beneMsisdn : "",
                    beneAcctTp : "",
                    benePrxyVal : "",
                    beneDistISO : "",
                    beneBankRoutingCd : toBankRoutingCode,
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
                            value={fromAmount}
                            onValueChange={(value) => {setFromAmount(value ?? 0); setLastChanged("send"); setErrors(prevErrors => removeError("fromAmount", value, prevErrors));}}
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
                            value={toAmount}
                            onValueChange={(value) => { setToAmount(value ?? 0); setLastChanged("receive"); setErrors(prevErrors => removeError("toAmount", value, prevErrors))}}
                            currencySymbol={currencySymbol[toCurrCode] || ""}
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
                            isInvalid={!!getError("toAmount", errors)|| !!getError("toCurrCode", errors)}
                            errorMessage={
                                getError("toAmount", errors)?
                                t_dbs(getError("toAmount", errors)?.message)
                                : t_dbs("required-recipient-currency")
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
                <Separator className="my-xs col-span-6"/>
                <div className="col-span-6">
                    <TitleSection>{t("receiver")}</TitleSection>
                </div>
                <Select
                    isLoading={isCurrencyListLoading}
                    className="col-span-3"
                    isRequired
                    aria-label={t("country-code")}
                    name="country"
                    label={t("country-code")}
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
                        setCountry(countryObj);
                    }}
                    isInvalid={!!getError("country", errors)}
                    errorMessage={
                        getError("country", errors)
                            ? t("country-code-required")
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
                    label={t("swift-code")}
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
                    name="toAccountNumber"
                    label={t("receivers-account")}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("toAccountNumber", value, prevErrors));
                        setToAccountNumber(value);
                    }}
                    value={toAccountNumber}
                    isInvalid={!!getError("toAccountNumber", errors)}
                    errorMessage={
                        getError("toAccountNumber", errors)
                            ? t_dbs("account-number-invalid")
                            : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-3"
                    name="toAccountName"
                    label={t("receivers-name")}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("toAccountName", value, prevErrors));
                        setToAccountName(value);
                    }}
                    value={toAccountName}
                    isInvalid={!!getError("toAccountName", errors)}
                    errorMessage={
                    getError("toAccountName", errors)
                        ? t_dbs("account-name-invalid")
                        : undefined
                    }
                />
                <Input
                    isRequired
                    className="col-span-6"
                    name="address"
                    label={t("receivers-address")}
                    placeholder=" "
                    onValueChange={(value) => {
                        setErrors(prevErrors => removeError("address", value, prevErrors));
                        setAddress(value);
                    }}
                    value={address}
                    isInvalid={!!getError("address", errors)}
                    errorMessage={
                        getError("address", errors)
                            ? t_dbs("invalid-address")
                            : undefined
                    }
                />
                {
                    ((country?.COUNTRY_ISO2 as string) === "GB" ||
                      (country?.COUNTRY_ISO2 as string) === "US") &&
                    <Input
                        type="number"
                        isRequired
                        className="col-span-6"
                        name="toBankRoutingCode"
                        label={
                            country?.COUNTRY_ISO2 === "GB"
                            ? t_dbs("sort-code")
                            : t_dbs("routing-number")
                        }
                        placeholder=" "
                        onValueChange={(value) => {
                            setErrors(prevErrors => removeError("toBankRoutingCode", value, prevErrors))
                            setRecipientBankCode(value);
                        }}
                        value={toBankRoutingCode}
                        isInvalid={!!getError("toBankRoutingCode", errors)}
                        errorMessage={getError("toBankRoutingCode", errors)? t_dbs(getError("toBankRoutingCode", errors)?.message ): undefined}
                    />
                }
                <Input
                    isRequired
                    className="col-span-3"
                    name="description"
                    label={t("description")}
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
                <div className="col-span-3 flex items-center gap-4 px-md py-xs pb-sm rounded">
                    <RadioGroup
                        label={t_dbs("recipient-type")}
                        classNames={{label:"text-sm text-content6"}}
                        orientation="horizontal"
                        value={toType}
                        onValueChange={(value) => {
                            setToType(value as RecipientType);
                        }}
                    >
                        <Radio value="Individual">Хувь хүн</Radio>
                        <Radio value="corporate">Байгууллага</Radio>
                    </RadioGroup>
                </div>
                <Select
                    className="col-span-3"
                    label={t("transfer-type")}
                    selectedKeys={purposeCode ? new Set([purposeCode]) : new Set()}
                    onSelectionChange={(keys) => {
                        const code = [...keys][0] as string;
                        setPurposeCode(code);
                    }}
                    isInvalid={!!getError("purposeCode", errors)}
                    errorMessage={getError("purposeCode", errors) ? t_dbs(getError("purposeCode", errors)?.message): undefined}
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
                        fromAcc={fromAccount}
                        fromAmount={fromAmount.toString()}
                        fromCurr={fromCurrCode}
                        toAmount={toAmount.toString()}
                        toCurr={toCurrCode}
                        country={country}
                        swift={swift}
                        toAcc={toAccountNumber}
                        toAccName={toAccountName}
                        address={address}
                        toType={toType === "Individual" ? "Хувь хүн" : "Байгууллага"}
                        description={description}
                        //optional
                        toBankCode={toBankRoutingCode}
                        toNationality={""}
                        toPurpose={purposeCode}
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