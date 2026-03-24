"use client";
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, Currencies, ErrorCode, formatNumber } from "@/lib/utils";
import { useLocale, useTranslations } from "next-intl";
import Separator from "@/components/atom/separator";
import React, { Key, ReactNode, useCallback, useEffect, useRef, useState } from "react";
import {
  Account,
  CountryItem,
  DbsCheckReceiverJobId,
  DbsCheckReceiverRequest,
  DbsCheckReceiverStatusRequestResponse,
  DbsCountry,
  DbsCountryResponse,
  DbsCurr,
  DbsCurrListResponse,
  DbsPurposeResponse,
  DbsQuoteResponse,
  PurposeItem,
  PurposeItemCode,
} from "@/lib/data/types";
import { z } from "zod";
import {
  DbsFormBaseSchema,
  DbsFormData,
  DbsFormSchema,
} from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import {
  Alert,
  Autocomplete,
  AutocompleteItem,
  NumberInputProps,
  Progress,
  Radio,
  RadioGroup,
  SharedSelection,
  Spinner,
  Tooltip,
} from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";
import NumberInput from "@/components/atom/number-input";
import {
  fetchDbsCurrList,
  fetchPurpose,
  requestChecker,
  requestCheckerStatus,
  requestDbs,
  requestDbsQuote
} from "@/actions/transfer/dbs";
import { requestDbsCountry } from "@/actions/transfer/dbs";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import ConfirmOtpModal from "./confirm-otp";
import ResponseModal, { ResponseSuccess } from "@/components/modal/response";
import { useDebouncedCallback } from "use-debounce";
import { DbsCountryCode } from "@/lib/data/consts";
import ConfirmDetail from "../../ticket/request/confirm-detail";
import CountrySelect from "@/components/atom/country-select";
import MoneySpan from "@/components/atom/money-span";
import PurposeSelectGroup from "@/components/molecules/transaction-purpose";
import { cn } from "@/lib/tailwindUtils";
import { InfoIcon } from "lucide-react";
import { AiOutlineCheckCircle } from "react-icons/ai";
type RecipientType = "corporate" | "individual";
type Limit = {
  amount: number;
  curr: string;
};
export type DbsTransferForm = {
  fromAccount: string;
  fromAmount: number;
  toCurrCode: string;
  toAmount: number;
  country: string;
  swift: string;
  toAccountNumber: string;
  toAccountName: string;
  address: string;
  toType: RecipientType;
  recipientBankCode: string;
  nationality: string;
  purposeCode: string;
  description: string;
};
type CalculateArgs = {
  direction: string;
  fromAmount: number;
  fromCurrency: string;
  toAmount: number;
  toCurrency: string;
};
type QuoteError =
  | { field: "from"; message: string }
  | { field: "to"; message: string }
  | null;
export default function DbsForm() {
  const t = useTranslations("transfer");
  const t_dbs = useTranslations("transfer.dbs");

  const TRANSFER_CURRENCIES: string[] = ["USD", "MNT"] as const;
  const [currencies, setCurrencies] = useState<DbsCurrListResponse>([]);

  //sender variables
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined,
  );
  const [fromAccount, setFromAccount] = useState("" as string);
  const [fromCurrCode, setFromCurrCode] = useState("" as string);
  const [fromAmount, setFromAmount] = useState<number>(0);

  const [availBalance, setAvailBalance] = useState(0);
  const [limit, setLimit] = useState<Limit | null>(null);

  //receiver variables
  const [toCurrCode, setToCurrCode] = useState<DbsCurr | null>(null);
  const [toAmount, setToAmount] = useState<number>(0);

  const [country, setCountry] = useState<DbsCountry>();

  const [swift, setSwift] = useState("" as string);
  const [toAccountNumber, setToAccountNumber] = useState("" as string);
  const [toAccountName, setToAccountName] = useState("" as string);
  const [address, setAddress] = useState("" as string);
  const [recipientBankCode, setRecipientBankCode] = useState("" as string);
  const [toType, setToType] = useState<RecipientType>("individual");
  const [nationality, setNationality] = useState(
    undefined as CountryItem | undefined,
  );
  const [purposes, setPurposes] = useState<DbsPurposeResponse>([]);
  const [purpose, setPurpose] = useState("" as string);
  const [purposeCode, setPurposeCode] = useState("" as string);
  const [purposeName, setPurposeName] = useState("" as string);
  const [purposeCodeName, setPurposeCodeName] = useState("" as string);

  const [description, setDescription] = useState("" as string);

  const [dbsCountryResponse, setDbsCountryResponse] =
    useState<DbsCountryResponse>([]);
  const [lastChanged, setLastChanged] = useState("" as string);
  //loading states
  const [isQuoteLoading, setIsQuoteLoading] = useState(false);
  const [isCurrencyListLoading, setIsCurrencyListLoading] = useState(false);

  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [loading, setLoading] = useState(false);
  const [errorFormResponse, setErrorFormResponse] = useState("");
  const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [quoteError, setQuoteError] = useState<QuoteError>(null);

  /**
   * @TODO compliance-тэй хамааралтай бүх state болон event handling юмнууд
   * болон api дуудалд тусдаа RecepientName гэсэн шинэ component дотор хэрэгжүүлж
   * нүүлгэх
   *
   * onDisabledChanged
   * onErrorMessageChanged
   */
  const [jobId, setJobId] = useState<number | null>(null);
  const [startedStatusCheck, setStartedStatusCheck] = useState(false);
  const [receiverCheckMessage, setReceiverCheckMessage] = useState("");
  const [complianceCheckState, setComplianceCheckState] = useState("UNINIT"  as "UNINIT" | "INIT" | "PENDING" | "SUCCESS" | "FAIL" | "ERROR" | string);

  const locale = useLocale();
  const prevCode = useRef<string | null>(null);
  const calculate = ({
    direction,
    fromAmount,
    fromCurrency,
    toAmount,
    toCurrency,
  }: CalculateArgs) => {
    setQuoteError(null);
    const fromCurr = fromCurrency;
    const toCurr = toCurrency;
    const fromAmt = direction === "send" ? fromAmount : 0;
    const toAmt = direction === "receive" ? toAmount : 0;

    if (
      (direction === "send" && fromAmount === 0) ||
      (direction === "receive" && toAmount === 0)
    ) {
      setFromAmount(0);
      setToAmount(0);
      setQuoteError({
        field: direction === "send" ? "from" : "to",
        message: t_dbs("required-fromAmount-toAmount"),
      });
      return;
    }

    if (!fromCurr) {
      setQuoteError({
        field: "from",
        message: t("please-enter-account-no"),
      });
      return;
    }

    if (!toCurr) {
      setQuoteError({
        field: "to",
        message: t_dbs("required-recipient-currency"),
      });
      return;
    }
    const body = {
      sendCurCode: fromCurr,
      sendTxnAmount: String(fromAmt),
      receiveCurCode: toCurr,
      receiveTxnAmount: String(toAmt),
    };
    setIsQuoteLoading(true);
    requestDbsQuote(body)
      .then((rsp) => {
        const response = processResponse(rsp) as DbsQuoteResponse;
        if (response.txnAmount <= 0) {
          setQuoteError({
            field: "from",
            message: t_dbs("min-amount-error"),
          });
          if (direction === "send") {
            setToAmount(0);
          } else {
            setFromAmount(0);
          }
          return;
        }
        if (direction === "send") {
          setToAmount(response.txnAmount);
          setLimit({
            amount: response.limitAmount,
            curr: response.limitCurCode,
          });
          setErrors((prevErrors) =>
            removeError("toAmount", response.txnAmount, prevErrors),
          );
        }
        if (direction === "receive") {
          setFromAmount(response.txnAmount);
          setLimit({
            amount: response.limitAmount,
            curr: response.limitCurCode,
          });
          setErrors((prev) =>
            removeError("fromAmount", response.txnAmount, prev),
          );
        }
      })
      .catch((e) => {
        toast.error(e.message);
      })
      .finally(() => setIsQuoteLoading(false));
  };
  useEffect(() => {
    setLoading(true);
    Promise.all([fetchDbsCurrList(), fetchPurpose()])
      .then(([currRsp, purposeRsp]) => {
        const curr = processResponse(currRsp) as DbsCurrListResponse;
        const purpose = processResponse(purposeRsp) as DbsPurposeResponse;
        setCurrencies(curr);
        setPurposes(purpose);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  useEffect(() => {
    if (!toCurrCode) return;
    if (toCurrCode.CCY === prevCode.current) return;
    prevCode.current = toCurrCode.CCY;
    setIsCurrencyListLoading(true);
    setCountry(undefined);
    setRecipientBankCode("");
    requestDbsCountry({ CCY: toCurrCode.CCY })
      .then((rsp) => {
        const response = processResponse(rsp) as DbsCountryResponse;
        setDbsCountryResponse(response);
      })
      .catch((e) => toast.error(e.message))
      .finally(() => {
        setIsCurrencyListLoading(false);
      });
  }, [toCurrCode]); // Улсаа татаж байгаа
  useEffect(() => {
    if (dbsCountryResponse?.length === 1) {
      setCountry(dbsCountryResponse[0]);
      setErrors((prev) =>
        removeError("country", dbsCountryResponse[0].COUNTRY_ISO2, prev),
      );
    }
  }, [dbsCountryResponse]);
  useEffect(() => {
    setErrors((prev) =>
      (prev ?? []).filter((e) => e.path[0] !== "toBankRoutingCode"),
    );
  }, [toCurrCode, country?.COUNTRY_ISO2]);
  const handleSelectionAccount = (accts: any) => {
    setErrors((prevErrors) => removeError("fromAccount", accts[0], prevErrors));
    if (accts.length > 0) {
      setSelectedAcct(accts[0]);
      setFromAccount(accts[0].account_iban);
      setFromCurrCode(accts[0].currency);
      calculate({
        direction: lastChanged,
        fromAmount: fromAmount,
        fromCurrency: accts[0].currency,
        toAmount: toAmount,
        toCurrency: toCurrCode?.CCY ?? "",
      });
      setAvailBalance(accts[0].avail_balance);
    } else {
      setSelectedAcct(undefined);
      setFromAccount("");
      setFromCurrCode("");
      setFromAmount(0);
    }
  };
  const handleFromAmountChange = useDebouncedCallback(
    (value: number | undefined) => {
      const safeValue: number =
        typeof value === "number" && Number.isFinite(value) ? value : 0;

      setFromAmount(safeValue ?? 0);
      setErrors((prevErrors) =>
        removeError("fromAmount", safeValue, prevErrors),
      );
      setLastChanged("send");
      calculate({
        direction: "send",
        fromAmount: safeValue,
        fromCurrency: fromCurrCode,
        toAmount: toAmount,
        toCurrency: toCurrCode?.CCY ?? "",
      });
    },
    50,
  );
  const handleToAmountChange = useDebouncedCallback(
    (value: number | undefined) => {
      const safeValue: number =
        typeof value === "number" && Number.isFinite(value) ? value : 0;

      setToAmount(safeValue ?? 0);
      setErrors((prevErrors) => removeError("toAmount", safeValue, prevErrors));
      setLastChanged("receive");
      calculate({
        direction: "receive",
        fromAmount: fromAmount,
        fromCurrency: fromCurrCode,
        toAmount: safeValue,
        toCurrency: toCurrCode?.CCY ?? "",
      });
    },
    50,
  );
  const handleRecipientCurrencyChange = (value: SharedSelection) => {
    if (value instanceof Set) {
      const temp_currency = Array.from(value)[0];
      const selectedCurr = currencies.find(
        (item) => item.CCY === temp_currency,
      );
      setToCurrCode(selectedCurr ?? null);
      setErrors((prevErrors) =>
        removeError("toCurrCode", temp_currency, prevErrors),
      );
      calculate({
        direction: lastChanged,
        fromAmount: fromAmount,
        fromCurrency: fromCurrCode,
        toAmount: toAmount,
        toCurrency: selectedCurr?.CCY ?? "",
      });
    }
  };
  const handleCountryChange = (key: Key | null) => {
    if (!key) return;
    if (key) {
      const countryObj = dbsCountryResponse.find(
        (item) => item.COUNTRY_ISO2 === key,
      );
      setCountry(countryObj);
      setErrors((prevErrors) =>
        removeError("country", countryObj?.COUNTRY_ISO2, prevErrors),
      );
    }
  };
  const handleSwiftChange = (value: string) => {
    const sanitized = value.replace(/[^a-zA-Z0-9]/g, ""); //AN(11)
    setErrors((prevErrors) => removeError("swift", sanitized, prevErrors));
    setSwift(sanitized);
  };
  const handleToAccountNumberChange = (value: string) => {
    const sanitized = value.replace(/[^a-zA-Z0-9]/g, ""); //AN(34)
    setErrors((prevErrors) =>
      removeError("toAccountNumber", sanitized, prevErrors),
    );
    setToAccountNumber(sanitized);
  };
  const handleToAccountNameChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(35)
    setErrors((prevErrors) =>
      removeError("toAccountName", sanitized, prevErrors),
    );
    setToAccountName(sanitized);
    if(sanitized.length == 0)
      setComplianceCheckState("UNINIT");
    else
      setComplianceCheckState("INIT");
  };
  const handleAddressChange = (value: string) => {
    setErrors((prevErrors) => removeError("address", value, prevErrors));
    setAddress(value);
  };
  const handleRecipientBankCodeChange = (value: string) => {
    let sanitized = value;
    if (countryCode === DbsCountryCode.GB) {
      sanitized = value.replace(/[^0-9-]/g, "");
    } else {
      sanitized = value.replace(/\D/g, "");
    }
    setErrors((prevErrors) =>
      removeError("recipientBankCode", sanitized, prevErrors),
    );
    setRecipientBankCode(sanitized);
  };
  const handleDescriptionChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(105)
    setErrors((prevErrors) =>
      removeError("description", sanitized, prevErrors),
    );
    setDescription(sanitized);
  };
  const handleNationalityChange = (value: CountryItem) => {
    setNationality(value);
  };
  const handlePurposeChange = (
    generalPurpose?: PurposeItem,
    subPurpose?: PurposeItemCode,
  ) => {
    setPurpose(String(generalPurpose?.id) || "");
    setPurposeName(generalPurpose?.name || "");
    setPurposeCode(String(subPurpose?.id) || "");
    setPurposeCodeName(subPurpose?.name || "");
    setErrors((prev) =>
      removeError("purpose", String(generalPurpose?.id), prev),
    );
    setErrors((prev) =>
      removeError(
        "purposeCode",
        subPurpose?.id ? String(subPurpose.id) : "",
        prev,
      ),
    );
  };
  const handleToTypeChange = (value: string) => {
    setToType(value as RecipientType);
    setErrors((prevErrors) => removeError("toType", value, prevErrors));
  };
  const handlePress = useCallback(() => {
    const parse = DbsFormSchema().safeParse({
      fromAccount,
      fromAmount,
      toAmount,
      toCurrCode: toCurrCode?.CCY,
      country: country?.COUNTRY_ISO2,
      swift,
      toAccountNumber,
      toAccountName,
      address,
      toType,
      recipientBankCode: recipientBankCode?.replace(/-/g, ""),
      nationality: nationality?.code2,
      purpose,
      purposeCode,
      description,
    });
    if (!parse.success) {
      setErrors(parse.error.errors as ZodError[]);
    } else {
      setIsOpenConfirmModal(true);
    }
  }, [
    fromAccount,
    fromAmount,
    toAmount,
    toCurrCode,
    country,
    swift,
    toAccountNumber,
    toAccountName,
    address,
    toType,
    recipientBankCode,
    nationality,
    purpose,
    purposeCode,
    description,
  ]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const handleVerifyReceiverName = async () => {
    const body = {
      name: toAccountName,
      birthday: "",
    } as DbsCheckReceiverRequest;
    try {
      stopCheckerLoop();
      setComplianceCheckState("PENDING");
      const rsp = await requestChecker(body);
      const resp = processResponse(rsp) as { name_id: number | null };
      if (resp.name_id != null) {
        setJobId(resp.name_id);
        setStartedStatusCheck(true);
        startCheckerLoop(resp.name_id);
      } else {
        setComplianceCheckState("ERROR");
        setReceiverCheckMessage("Verification job not created");
      }
    } catch (e) {
      setComplianceCheckState("ERROR");
      setReceiverCheckMessage("Receiver verification failed");
      setStartedStatusCheck(false);
      stopCheckerLoop();
    }
  };
  const checkReceiver = async (job: number) => {
    try {
      const response = await requestCheckerStatus({
        name_id: job,
      } as DbsCheckReceiverJobId);
      const rsp = processResponse(
        response,
      ) as DbsCheckReceiverStatusRequestResponse;
      if (rsp.STATUS === "PENDING") {
        return;
      }
      stopCheckerLoop();
      if (rsp.STATUS === "TRUE") {
        setReceiverCheckMessage("");
        setComplianceCheckState("SUCCESS");
        return;
      }
      if (rsp.STATUS === "FAILED") {
        setReceiverCheckMessage(rsp.REASON || "Receiver verification failed");
        setComplianceCheckState("FAIL");
        return;
      }
    } catch (error) {
      /**
       * @todo error threshold implement хийж,
       * тодорхой тооны дараалласан алдаа гарвал
       * дараахыг ажлуулах хэрэгтэй, дундуур нь амжилттай
       * болвол reset counter
       */
      setComplianceCheckState("ERROR");
      stopCheckerLoop();
      setStartedStatusCheck(false);
    }
  };

  const startCheckerLoop = (jobId: number) => {
    stopCheckerLoop();

    intervalRef.current = setInterval(() => {
      checkReceiver(jobId);
    }, 5000);

    setStartedStatusCheck(true);
  };

  const stopCheckerLoop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setStartedStatusCheck(false);
  };

  useEffect(() => {
    return () => {
      stopCheckerLoop();
    };
  }, []);
  useEffect(() => {
    if (jobId == null || !startedStatusCheck) return;
    const interval = setInterval(() => {
      checkReceiver(jobId);
    }, 5000);
    return () => clearInterval(interval);
  }, [jobId, startedStatusCheck,checkReceiver]);

  const handleSendRequest = useCallback(async () => {
    setErrorFormResponse("");
    setSending(true);
    try {
      const body = {
        fromAccount,
        fromAmount: fromAmount,
        toCurrCode: toCurrCode?.CCY ?? "",
        toAmount,
        country: country?.COUNTRY_ISO2,
        swift,
        toAccountNumber,
        toAccountName,
        address,
        toType,
        recipientBankCode,
        nationality: nationality?.code2,
        purpose,
        purposeCode,
        description,
      } as DbsTransferForm;
      const dbsRsp = await requestDbs(body);
      const dbsResp = processResponse(dbsRsp);
      if (!dbsResp.success && dbsResp.code === ErrorCode.ValidationError) {
        setErrors(dbsResp.errors);
        return;
      }
      if (dbsResp.status === "true") {
        setIsOpenConfirmModal(false);
        setRequestError(false);
        setIsOpenResultModal(true);
        reset();
      } else {
        setErrorFormResponse(dbsResp.message);
        setRequestError(true);
      }
    } catch (e) {
      if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
        setErrors(e.data);
        setIsOpenConfirmModal(false);
        toast.error(t("validation-error-message"));
      } else if (e instanceof Error) {
        setErrorFormResponse(e.message);
        toast.error(e.message);
      } else if (!!e) {
        setErrorFormResponse(e as string);
        toast.error(e as string);
      }
    } finally {
      setSending(false);
    }
  }, [
    fromAccount,
    fromAmount,
    toAmount,
    toCurrCode,
    swift,
    country,
    toAccountNumber,
    toAccountName,
    address,
    toType,
    nationality,
    recipientBankCode,
    description,
    purpose,
    purposeCode,
    t,
  ]);
  const handleConfirmModalClose = () => {
    setErrorFormResponse("");
    setRequestError(false);
    setIsOpenConfirmModal(false);
    setSending(false);
  };
  const reset = () => {
    setSelectedAcct(undefined);
    setFromAccount("");
    setFromCurrCode("");
    setFromAmount(0);
    setAvailBalance(0);
    setToCurrCode(null);
    setToAmount(0);
    setCountry(undefined);
    setSwift("");
    setToAccountNumber("");
    setToAccountName("");
    setAddress("");
    setRecipientBankCode("");
    setToType("individual");
    setPurposeCode("");
    setDescription("");
    setLastChanged("");
    setErrors(undefined);
    setErrorFormResponse("");
    setRequestError(false);
    setLimit(null);
  };
  const countryCode = country?.COUNTRY_ISO2;
  const requiresBankRoutingCode =
    countryCode === DbsCountryCode.GB || countryCode === DbsCountryCode.US;
  const bankCodeLabel =
    countryCode === DbsCountryCode.GB
      ? t_dbs("sort-code")
      : t_dbs("routing-number");
  const bankCodeErrorLabel =
    countryCode === DbsCountryCode.GB
      ? "invalid-sort-code"
      : "invalid-routing-number";


  let complianceInputEndContent: ReactNode = null;
  switch(complianceCheckState) {
    case "UNINIT":
    case "INIT":
        complianceInputEndContent = <SubmitButton
            className="h-full"
            color="primary"
            onPress={handleVerifyReceiverName}
            isDisabled={complianceCheckState != "INIT"}
          >
            {t_dbs("verify")}
          </SubmitButton>
        break;

    case "PENDING":
        complianceInputEndContent = <Spinner size="sm"/>
        break;

    case "SUCCESS":
        complianceInputEndContent = <AiOutlineCheckCircle color="primary"/>;
      break;

  }

  const disabledForCompliance = complianceCheckState=="UNINIT" || complianceCheckState=="INIT" || complianceCheckState=="FAIL" || complianceCheckState=="ERROR";
  return (
    <div className="w-full max-w-[700px] rounded-lg flex flex-col">
      <div className="grid grid-cols-6 gap-4 items-start gap-y-ssm gap-x-md">
        <div className="col-span-6">
          <TitleSection>{t("sender")}</TitleSection>
        </div>
        <div className="col-span-3">
          <AccountSelect
            showCurr={true}
            classNames={{ trigger: "min-h-[3rem]" }}
            isRequired
            aria-label="fromAccount"
            name="fromAccount"
            onSelectionChange={handleSelectionAccount}
            selectedKeys={
              selectedAcct ? new Set([selectedAcct.account_no]) : []
            }
            useFilter={true}
            selectedCurr={TRANSFER_CURRENCIES}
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
        <Separator className="my-xs col-span-6" />
        <div className="col-span-6 flex items-start justify-center gap-4">
          <div className="flex-1">
            <CurrencyAmountInput
              isDisabled={isQuoteLoading}
              value={fromAmount}
              onValueChange={handleFromAmountChange}
              currencySymbol={Currencies[fromCurrCode]?.symbol || ""}
              endContent={<CurrencyDisplay currCode={fromCurrCode} />}
              isInvalid={
                !!getError("fromAmount", errors) ||
                !!getError("fromCurrCode", errors)
              }
              errorMessage={
                getError("fromAmount", errors)
                  ? t("greater-than-0-amount")
                  : t("please-enter-account-no")
              }
              description={
                <div
                  className={cn("text-xs text-default-500 min-h-[16px] block")}
                >
                  {quoteError?.field === "from" && quoteError.message}
                </div>
              }
            />
          </div>
          <div className="flex h-[2.625rem] justify-center items-center text-content6">
            {isQuoteLoading ? (
              <Spinner size="sm" />
            ) : (
              <LuArrowRight size="1.5em" />
            )}
          </div>
          <div className="flex-1">
            <CurrencyAmountInput
              value={toAmount}
              onValueChange={handleToAmountChange}
              currencySymbol={Currencies[toCurrCode?.CCY ?? ""]?.symbol || ""}
              isDisabled={isQuoteLoading}
              endContent={
                <CurrencySelect
                  aria-label="To currency"
                  isLoading={loading}
                  currencies={currencies.map((c: any) => ({ code: c.CCY }))}
                  onSelectionChange={handleRecipientCurrencyChange}
                  classNames={currencySelectClassNames}
                  isDisabled={isQuoteLoading}
                  showFlag={true}
                />
              }
              isInvalid={
                !!getError("toAmount", errors) ||
                !!getError("toCurrCode", errors)
              }
              errorMessage={
                getError("toAmount", errors)
                  ? t_dbs(getError("toAmount", errors)?.message)
                  : t_dbs("required-recipient-currency")
              }
              description={
                <div
                  className={cn("text-xs text-default-500 min-h-[16px] block")}
                >
                  {quoteError?.field === "to" && quoteError.message}
                </div>
              }
            />
          </div>
        </div>
      </div>
      <div className="col-span-6 flex items-end justify-center gap-4 mb-sm text-danger-500">
        <div className="flex-1 text-sm">
          {!!fromAmount && t_dbs("exchange-rate-warning")}
        </div>
        <div className="w-[1.5rem]"></div>
        <div className="flex-1 w-full flex-col text-warning-600 justify-items-end mr-sm">
          {!!toCurrCode && (
            <div className="flex items-center gap-sm text-sm ml-sm">
              <span>{t("fee")}</span>
              <span>
                {toCurrCode.COMMISSION} {toCurrCode.COMMISSION_CURRENCY}
              </span>
            </div>
          )}
          {!!limit && (
            <div className="flex items-center gap-sm text-sm ml-sm">
              <span>{t_dbs("limit")}</span>
              <span>
                1 -{" "}
                <MoneySpan currency={limit?.curr}>{limit?.amount}</MoneySpan>
              </span>
            </div>
          )}
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4 items-start gap-y-ssm gap-x-md">
        <div className="col-span-6">
          <Separator />
        </div>
        <div className="col-span-6">
          <TitleSection>{t("receiver")}</TitleSection>
        </div>
        <Autocomplete
          isRequired
          size="sm"
          className="col-span-3"
          name="country"
          label={t("country-code")}
          isLoading={isCurrencyListLoading}
          selectedKey={country?.COUNTRY_ISO2}
          allowsCustomValue={false}
          isClearable={false}
          defaultFilter={(textValue, inputValue) =>
            textValue.toLowerCase().includes(inputValue.toLowerCase())
          }
          onSelectionChange={handleCountryChange}
          isInvalid={!!getError("country", errors)}
          errorMessage={
            getError("country", errors) ? t("country-code-required") : undefined
          }
          inputProps={{
            classNames: {
              inputWrapper: "px-md",
            },
          }}
        >
          {Array.isArray(dbsCountryResponse)
            ? dbsCountryResponse.map((item) => {
                const label =
                  locale === "en" ? item.COUNTRY_NAME1 : item.COUNTRY_NAME2;
                return (
                  <AutocompleteItem key={item.COUNTRY_ISO2} textValue={label}>
                    {label}
                  </AutocompleteItem>
                );
              })
            : null}
        </Autocomplete>
        <Input
          isRequired
          className="col-span-3"
          name="swift"
          label={t("swift-code")}
          placeholder=" "
          onValueChange={handleSwiftChange}
          value={swift}
          isInvalid={!!getError("swift", errors)}
          errorMessage={
            getError("swift", errors) ? t_dbs("swift-invalid") : undefined
          }
          endContent={<TooltipIcon text={t_dbs("swift-invalid")} />}
        />
        <div className="col-span-3 flex flex-col gap-sm">
          <Input
            isRequired
            name="toAccountName"
            label={t("receivers-name")}
            placeholder=" "
            onValueChange={handleToAccountNameChange}
            value={toAccountName}
            isInvalid={!!getError("toAccountName", errors)}
            errorMessage={
              getError("toAccountName", errors)
                ? t_dbs("account-name-invalid")
                : undefined
            }
            endContent={complianceInputEndContent}
          />
          <div>{receiverCheckMessage}</div>
          {/* {passed === true && (
            <div className="text-sm text-success-600">
              Receiver verified successfully
            </div>
          )}
           {passed === false && receiverCheckMessage && (
              <div className="text-sm text-danger-600">
                {receiverCheckMessage}
              </div>
            )} */}
        </div>
        <Input
          isDisabled={disabledForCompliance}
          isRequired
          className="col-span-3"
          name="toAccountNumber"
          label={t("receivers-account")}
          placeholder=" "
          onValueChange={handleToAccountNumberChange}
          value={toAccountNumber}
          isInvalid={!!getError("toAccountNumber", errors)}
          errorMessage={
            getError("toAccountNumber", errors)
              ? t_dbs("account-number-invalid")
              : undefined
          }
          endContent={<TooltipIcon text={t_dbs("account-number-invalid")} />}
        />
        <Input
          isDisabled={disabledForCompliance}
          isRequired
          className="col-span-6"
          name="address"
          label={t("receivers-address")}
          placeholder=" "
          onValueChange={handleAddressChange}
          value={address}
          isInvalid={!!getError("address", errors)}
          errorMessage={
            getError("address", errors) ? t_dbs("invalid-address") : undefined
          }
          endContent={<TooltipIcon text={t_dbs("invalid-address")} />}
        />
        {requiresBankRoutingCode && (
          <Input
            isDisabled={disabledForCompliance}
            isRequired
            className="col-span-6"
            name="recipientBankCode"
            label={bankCodeLabel}
            placeholder=" "
            onValueChange={handleRecipientBankCodeChange}
            value={recipientBankCode}
            isInvalid={!!getError("recipientBankCode", errors)}
            errorMessage={
              getError("recipientBankCode", errors)
                ? t_dbs(bankCodeErrorLabel)
                : undefined
            }
          />
        )}
        <RadioGroup
          isDisabled={disabledForCompliance}
          isRequired
          size="sm"
          label={t_dbs("recipient-type")}
          orientation="horizontal"
          className="rounded col-span-3 bg-default-100 gap-xs h-full justify-center px-md text-default-600"
          classNames={{ label: "text-xs", wrapper: "gap-lg" }}
          value={toType}
          onValueChange={handleToTypeChange}
          isInvalid={!!getError("toType", errors)}
          errorMessage={
            getError("toType", errors) ? t_dbs("invalid-to-type") : undefined
          }
        >
          <Radio value="individual" classNames={{ base: "gap-xs" }}>
            {t_dbs("individual")}
          </Radio>
          <Radio value="corporate" classNames={{ base: "gap-xs" }}>
            {t_dbs("corporate")}
          </Radio>
        </RadioGroup>
        <CountrySelect
          isDisabled={disabledForCompliance}
          className="w-full col-span-3"
          label={t_dbs("recipient-nationality")}
          value={nationality?.id}
          onChange={handleNationalityChange}
        />
        <Separator className="my-xs col-span-6" />
        <div className="col-span-6">
          <TitleSection>{t("transfer-info")}</TitleSection>
        </div>
        <PurposeSelectGroup
          isDisabled={disabledForCompliance}
          loading={loading}
          purposes={purposes.map((item, index) => ({
            id: index,
            name: locale === "en" ? item.parentName2 : item.parentName,
            details: locale === "en" ? item.details2 : item.details,
          }))}
          layout="row"
          onChange={handlePurposeChange}
          classNameWrapper="col-span-6 gap-md"
          errorSub={
            getError("purposeCode", errors)
              ? t(getError("purposeCode", errors)?.message)
              : undefined
          }
          errorGeneral={
            getError("purpose", errors)
              ? t(getError("purpose", errors)?.message)
              : undefined
          }
        />
        <Input
          isRequired
          isDisabled={disabledForCompliance}
          className="col-span-6"
          name="description"
          label={t("description")}
          placeholder=" "
          onValueChange={handleDescriptionChange}
          value={description}
          isInvalid={!!getError("description", errors)}
          errorMessage={
            getError("description", errors)
              ? t_dbs("description-invalid")
              : undefined
          }
          endContent={<TooltipIcon text={t_dbs("description-invalid")} />}
        />
        {!!country?.CUT_OFF_TIME && (
          <div className="col-span-6">
            <Alert
              color="danger"
              description={`${country?.CUT_OFF_TIME} ${t_dbs("cut-off-time")}`}
              title={t("warning").toUpperCase()}
            />
          </div>
        )}
        <SubmitButton
          className="col-span-6"
          color="primary"
          onPress={handlePress}
          isDisabled={(isQuoteLoading || disabledForCompliance) || complianceCheckState !== "SUCCESS"}
        >
          {t("transfer")}
        </SubmitButton>
        <ConfirmOtpModal
          onClose={handleConfirmModalClose}
          onSendRequest={handleSendRequest}
          isOpen={isOpenConfirmModal}
          sending={sending}
          requestError={requestError}
        >
          <ConfirmDetail
            fromAcc={fromAccount}
            fromAmount={fromAmount}
            fromCurr={fromCurrCode}
            availBalance={availBalance}
            toAmount={toAmount}
            toCurr={toCurrCode?.CCY ?? ""}
            country={country}
            swift={swift}
            toAcc={toAccountNumber}
            toAccName={toAccountName}
            address={address}
            toType={
              toType === "individual" ? t_dbs("individual") : t_dbs("corporate")
            }
            description={description}
            //optional
            toBankCode={{ label: bankCodeLabel, value: recipientBankCode }}
            toNationality={nationality?.name}
            toPurpose={purposeName}
            toPurposeCode={purposeCodeName}
          />
          {errorFormResponse && (
            <Alert
              hideIconWrapper
              color="danger"
              description={errorFormResponse}
              className="p-xs mt-md"
            />
          )}
        </ConfirmOtpModal>
        <ResponseModal
          size="sm"
          isOpen={isOpenResultModal}
          success={true}
          onClose={() => {
            setIsOpenResultModal(false);
          }}
        >
          <ResponseSuccess title={t("ticket.success")}></ResponseSuccess>
        </ResponseModal>
      </div>
    </div>
  );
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
  return errors?.find((err) => err.path.includes(name));
};
function removeError(
  name: keyof DbsFormData,
  value: any,
  prevErrors: ZodError[] | undefined,
) {
  if (!prevErrors) return prevErrors;

  const hasError = prevErrors.some((e) => e.path.includes(name));

  if (!hasError) return prevErrors; // error нь өөрчлөгдөөгүй бол өмнөхийг буцаана.

  const baseSchema = DbsFormBaseSchema();

  const fieldSchema = z.object({
    [name]: baseSchema.shape[name],
  });

  const result = fieldSchema.safeParse({ [name]: value });
  if (!result.success) return prevErrors;

  return prevErrors?.filter((error) => !error.path.includes(name));
}

export const CurrencyAmountInput = ({
  value,
  onValueChange,
  currencySymbol,
  endContent,
  placeholder,
  isInvalid,
  errorMessage,
  description,
}: NumberInputProps & {
  currencySymbol: string;
  description?: React.ReactNode;
  onValueChange: (value: number | undefined) => void;
}) => {
  return (
    <NumberInput
      variant="bordered"
      value={value}
      onValueChange={onValueChange}
      placeholder={placeholder}
      description={description}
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
export const CurrencyDisplay = ({ currCode }: { currCode?: string }) => {
  return (
    <div className="w-[12rem] h-[40px] min-h-[40px] px-md flex items-center justify-between rounded-r-md rounded-l-none bg-content3 text-sm font-medium text-default-600">
      <div className="flex items-center gap-2">
        <CurrencyFlag currCode={currCode} />
        <span>{currCode}</span>
      </div>
    </div>
  );
};
export const currencySelectClassNames = {
  base: "w-[12rem] border-0 shadow-none bg-transparent",
  trigger: [
    "!bg-content3",
    "group-hover:!bg-content3",
    "group-focus:!bg-content3",
    "h-[40px] min-h-[40px] bg-content2 data-[hover=true]:bg-transparent flex items-center rounded-r-md rounded-l-none",
  ],
  value: "text-sm font-medium text-default-600",
};
export const TooltipIcon = ({ text }: { text: string }) => {
  return (
    <Tooltip content={text} classNames={{ content: "max-w-[220px]" }}>
      <InfoIcon size={14} className="text-content6 outline-none" />
    </Tooltip>
  );
};
