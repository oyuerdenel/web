"use client";
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import { AccountSelect } from "@/components/page/transfer";
import { BogdError, ErrorCode, formatNumber } from "@/lib/utils";
import { useTranslations } from "next-intl";
import Separator from "@/components/atom/separator";
import React, { Key, useCallback, useEffect, useRef, useState } from "react";
import {
  Account,
  CountryItem,
  DbsCountry,
  DbsCountryResponse,
  DbsCurrListResponse,
  DbsPurposeCodeResponse,
  DbsQuoteResponse,
  DbsStatement,
  DbsStatementResponse,
} from "@/lib/data/types";
import { z } from "zod";
import {
  DbsFormBaseSchema,
  DbsFormData,
  DbsFormSchema,
} from "@/types/transfer";
import TitleSection from "@/components/atom/title-section";
import Select from "@/components/atom/select";
import {
  Alert,
  Autocomplete,
  AutocompleteItem,
  Chip,
  NumberInputProps,
  Radio,
  RadioGroup,
  SelectItem,
  SelectSection,
  SharedSelection,
  Spinner
} from "@heroui/react";
import CurrencyFlag from "@/components/atom/curr-flag";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";
import NumberInput from "@/components/atom/number-input";
import {
  fetchDbsCurrList,
  fetchStatement,
  requestDbs,
  requestDbsPurpose,
  requestDbsQuote,
  verifyConfirmation,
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
import DbsHeader, { TableWidth } from "./history-header";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import MoneySpan from "@/components/atom/money-span";
type RecipientType = "corporate" | "individual";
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
export default function DBS() {
  const t = useTranslations("transfer");
  const t_dbs = useTranslations("transfer.dbs");
  const currencySymbol: Record<string, string> = {
    USD: "$",
    GBP: "£",
    SGD: "S$",
    CNY: "¥",
    EUR: "€",
    HKD: "HK$",
    JPY: "¥",
  };

  const TRANSFER_CURRENCIES: string[] = ["USD", "MNT"] as const;
  const [currencies, setCurrencies] = useState<DbsCurrListResponse>([]);

  //sender variables
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [fromAccount, setFromAccount] = useState("" as string);
  const [fromCurrCode, setFromCurrCode] = useState("" as string);
  const [fromAmount, setFromAmount] = useState<number>(0);

  const [availBalance, setAvailBalance] = useState(0);

  //receiver variables
  const [toCurrCode, setToCurrCode] = useState("" as string);
  const [toAmount, setToAmount] = useState<number>(0);

  const [country, setCountry] = useState<DbsCountry>();

  const [swift, setSwift] = useState("" as string);
  const [toAccountNumber, setToAccountNumber] = useState("" as string);
  const [toAccountName, setToAccountName] = useState("" as string);
  const [address, setAddress] = useState("" as string);
  const [recipientBankCode, setRecipientBankCode] = useState("" as string);
  const [toType, setToType] = useState<RecipientType>("individual");
  const [nationality, setNationality] = useState(
    undefined as CountryItem | undefined
  );
  const [purposeCode, setPurposeCode] = useState("" as string);
  const [description, setDescription] = useState("" as string);

  const [dbsCountryResponse, setDbsCountryResponse] =
    useState<DbsCountryResponse>([]);
  const [dbsPurposeCodeResponse, setDbsPurposeCodeResponse] =
    useState<DbsPurposeCodeResponse>([]);
  const [lastChanged, setLastChanged] = useState("" as string);

  const [purposeDetail, setPurposeDetail] = useState("" as string);
  //loading states
  const [isQuoteLoading, setIsQuoteLoading] = useState(false);
  const [isCurrencyListLoading, setIsCurrencyListLoading] = useState(false);

  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);

  const [errorFormResponse, setErrorFormResponse] = useState("");
  const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [sending, setSending] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [quoteError, setQuoteError] = useState<QuoteError>(null);

  const [dbsStatement, setDbsStatement] = useState<DbsStatementResponse>([])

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
          setErrors((prevErrors) =>
            removeError("toAmount", response.txnAmount, prevErrors)
          );
        }
        if (direction === "receive") {
          setFromAmount(response.txnAmount);
          setErrors((prev) =>
            removeError("fromAmount", response.txnAmount, prev)
          );
        }
      })
      .catch((e) => {
        toast.error(e.message);
      })
      .finally(() => setIsQuoteLoading(false));
  };

  useEffect(() => {
    fetchDbsCurrList().then((rsp) => {
      var response = processResponse(rsp) as DbsCurrListResponse;
      setCurrencies(response);
    });
    requestDbsPurpose().then((rsp) => {
      const response = processResponse(rsp) as DbsPurposeCodeResponse;
      setDbsPurposeCodeResponse(response);
    });
    fetchStatement().then((rsp) => {
      const response = processResponse(rsp) as DbsStatementResponse;
      setDbsStatement(response);
    });
  }, []);
  useEffect(() => {
    if (!toCurrCode) return;
    if (toCurrCode === prevCode.current) return;
    prevCode.current = toCurrCode;
    setIsCurrencyListLoading(true);
    setCountry(undefined);
    setRecipientBankCode("");
    requestDbsCountry({ CCY: toCurrCode })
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
        removeError("country", dbsCountryResponse[0].COUNTRY_ISO2, prev)
      );
    }
  }, [dbsCountryResponse]);
  useEffect(() => {
    setErrors((prev) =>
      (prev ?? []).filter((e) => e.path[0] !== "toBankRoutingCode")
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
        toCurrency: toCurrCode,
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
        removeError("fromAmount", safeValue, prevErrors)
      );
      setLastChanged("send");
      calculate({
        direction: "send",
        fromAmount: safeValue,
        fromCurrency: fromCurrCode,
        toAmount: toAmount,
        toCurrency: toCurrCode,
      });
    },
    50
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
        toCurrency: toCurrCode,
      });
    },
    50
  );
  const handleRecipientCurrencyChange = (value: SharedSelection) => {
    if (value instanceof Set) {
      const temp_currency = Array.from(value)[0];
      setToCurrCode(temp_currency as string);
      setErrors((prevErrors) =>
        removeError("toCurrCode", temp_currency, prevErrors)
      );
      calculate({
        direction: lastChanged,
        fromAmount: fromAmount,
        fromCurrency: fromCurrCode,
        toAmount: toAmount,
        toCurrency: temp_currency as string,
      });
    }
  };
  const handleCountryChange = (key: Key | null) => {
    if (!key) return;
    if (key) {
      const countryObj = dbsCountryResponse.find(
        (item) => item.COUNTRY_ISO2 === key
      );
      setCountry(countryObj);
      setErrors((prevErrors) =>
        removeError("country", countryObj?.COUNTRY_ISO2, prevErrors)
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
      removeError("toAccountNumber", sanitized, prevErrors)
    );
    setToAccountNumber(sanitized);
  };
  const handleToAccountNameChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(35)
    setErrors((prevErrors) =>
      removeError("toAccountName", sanitized, prevErrors)
    );
    setToAccountName(sanitized);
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
      removeError("recipientBankCode", sanitized, prevErrors)
    );
    setRecipientBankCode(sanitized);
  };
  const handleDescriptionChange = (value: string) => {
    const sanitized = value.replace(/[^A-Za-z0-9 \/\-\?\:\(\)\.\,\'\+]/g, ""); //S(105)
    setErrors((prevErrors) =>
      removeError("description", sanitized, prevErrors)
    );
    setDescription(sanitized);
  };
  const handleNationalityChange = (value: CountryItem) => {
    setNationality(value);
  };
  const handlePurposeChange = (keys: SharedSelection) => {
    const selectedDetail = [...keys][0] as string;
    const found = dbsPurposeCodeResponse.find((item) =>
      item.details.includes(selectedDetail)
    );
    if (!found) return;
    setPurposeCode(found.code);
    setPurposeDetail(selectedDetail);
    setErrors((prev) => removeError("purposeCode", found.code, prev));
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
      toCurrCode,
      country: country?.COUNTRY_ISO2,
      swift,
      toAccountNumber,
      toAccountName,
      address,
      toType,
      recipientBankCode: recipientBankCode?.replace(/-/g, ""),
      nationality: nationality?.code2,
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
    purposeCode,
    description,
  ]);
  const handleConfirmModal = useCallback(
    async (v_code: string, v_id: string) => {
      setErrorFormResponse("");
      setSending(true);
      try {
        const verifyRsp = await verifyConfirmation(v_code, v_id);
        const verifyResp = processResponse(verifyRsp);
        if (!verifyResp.verify) {
          setErrorFormResponse(verifyResp.message);
          return;
        }
        const body = {
          fromAccount,
          fromAmount: fromAmount,
          toCurrCode,
          toAmount,
          country: country?.COUNTRY_ISO2,
          swift,
          toAccountNumber,
          toAccountName,
          address,
          toType,
          recipientBankCode,
          nationality: nationality?.code2,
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
    },
    [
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
      purposeCode,
      t,
    ]
  );
  const handleConfirmModalClose = () => {
    setErrorFormResponse("");
    setRequestError(false);
    setIsOpenConfirmModal(false);
    setSending(false);
  };
  const handleResend = useCallback(() => {
    setErrorFormResponse("");
  }, []);
  const reset = () => {
    setSelectedAcct(undefined);
    setFromAccount("");
    setFromCurrCode("");
    setFromAmount(0);
    setAvailBalance(0);
    setToCurrCode("");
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
  };
  const countryCode = country?.COUNTRY_ISO2;
  const requiresBankRoutingCode =
    countryCode === DbsCountryCode.GB || countryCode === DbsCountryCode.US;
  const bankCodeLabel =
    countryCode === DbsCountryCode.GB
      ? t_dbs("sort-code")
      : t_dbs("routing-number");
  return (
    <div className="p-md w-full max-w-[700px] rounded-lg flex flex-col gap-md">
      <div className="grid grid-cols-6 gap-4 items-start">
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
              currencySymbol={currencySymbol[fromCurrCode] || ""}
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
                quoteError?.field === "from" && (
                  <span className="text-xs text-default-500">
                    {quoteError.message}
                  </span>
                )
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
              currencySymbol={currencySymbol[toCurrCode] || ""}
              isDisabled={isQuoteLoading}
              endContent={
                <CurrencySelect
                  aria-label="To currency"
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
                quoteError?.field === "to" && (
                  <span className="text-xs text-default-500">
                    {quoteError.message}
                  </span>
                )
              }
            />
          </div>
        </div>
        <Separator className="my-xs col-span-6" />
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
        >
          {Array.isArray(dbsCountryResponse)
            ? dbsCountryResponse.map((item) => (
                <AutocompleteItem
                  key={item.COUNTRY_ISO2}
                  textValue={item.COUNTRY_NAME1}
                >
                  {item.COUNTRY_NAME1}
                </AutocompleteItem>
              ))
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
        />
        <Input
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
        />
        <Input
          isRequired
          className="col-span-3"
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
        />
        <Input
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
        />
        {requiresBankRoutingCode && (
          <Input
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
                ? t_dbs(getError("recipientBankCode", errors)?.message)
                : undefined
            }
          />
        )}
        <RadioGroup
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
          className="w-full col-span-3"
          label={t_dbs("recipient-nationality")}
          value={nationality?.id}
          onChange={handleNationalityChange}
        />
        <Separator className="my-xs col-span-6" />
        <div className="col-span-6">
          <TitleSection>{t("transfer-info")}</TitleSection>
        </div>
        <Select
          isRequired={countryCode === DbsCountryCode.CN}
          className="col-span-3"
          classNames={{ popoverContent: "" }}
          label={t("transfer-type")}
          selectedKeys={purposeDetail ? new Set([purposeDetail]) : new Set()}
          onSelectionChange={handlePurposeChange}
          isInvalid={!!getError("purposeCode", errors)}
          errorMessage={
            getError("purposeCode", errors)
              ? t_dbs(getError("purposeCode", errors)?.message)
              : undefined
          }
        >
          {dbsPurposeCodeResponse.map((item) => (
            <SelectSection
              key={item.code}
              title={item.name}
              classNames={{
                heading: "text-md font-semibold",
                group: "ml-md",
              }}
            >
              {item.details.map((detail) => (
                <SelectItem
                  key={detail}
                  textValue={detail}
                  classNames={{ title: "whitespace-normal pl-xs -indent-xs" }}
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
        />
        {!!country?.CUT_OFF_TIME && (
          <div className="col-span-6">
            <Alert
              color="warning"
              description={`${country?.CUT_OFF_TIME} ${t_dbs("cut-off-time")}`}
              title={t("note").toUpperCase()}
            />
          </div>
        )}
        <SubmitButton
          className="col-span-6"
          color="primary"
          onPress={handlePress}
          isDisabled={isQuoteLoading}
        >
          {t("transfer")}
        </SubmitButton>
        {dbsStatement&&<div>
          <DbsHeader>
            <TableBody>
              {
                dbsStatement.length > 0 ? (
                <>
                {dbsStatement.map((item,index)=>(

                  <TableRow key={index} className="hover:bg-content2 hover:border-b hover:border-b-primary cursor-pointer transition-colors font-semibold">
                    <TableCell className={TableWidth.date}>
                      {(() => {
                        const { date, time } = formatDateTime(item.CREATED_AT);
                        return (
                          <div className="flex flex-col text-xs leading-tight">
                            <span>{date}</span>
                            <span className="text-default-500">{time}</span>
                          </div>
                        );
                      })()}
                    </TableCell>
                    <TableCell className={`${TableWidth.buy}`}>
                      <MoneySpan decimalSameStyle>{item.REMIT_AMT}</MoneySpan>
                    </TableCell>
                    <TableCell className={`${TableWidth.curr}`}>
                      {item.REMIT_CCY}
                    </TableCell>
                    <TableCell className={`${TableWidth.account_code}`}>
                      {item.ACNT_CODE}
                    </TableCell>
                    <TableCell className={`${TableWidth.recipient_country}`}>
                      {item.BENE_BANK_CTRY}
                    </TableCell>
                    <TableCell className={`${TableWidth.recipient_account}`}>
                      {item.BENE_ACCT_NO}
                    </TableCell>
                    <TableCell className={`${TableWidth.status}`}>
                        <Chip variant="flat" color={`${item.STATUS === "WAITING" ? "default" : item.STATUS === "CANCELLED" ? "danger" : "success"}`}>
                            {item.STATUS}
                        </Chip>
                    </TableCell>
                    <TableCell className={`${TableWidth.description}`}>
                      {item.DESCRIPTION}
                    </TableCell>
                  </TableRow>
                ))}
                </>)
                : (
                  <TableRow>
                      <TableCell className="h-48 text-center">{t("list-empty")}</TableCell>
                  </TableRow>
                  )
                }
            </TableBody>
          </DbsHeader>
        </div>}
        <ConfirmOtpModal
          onClose={handleConfirmModalClose}
          onSubmit={handleConfirmModal}
          isOpen={isOpenConfirmModal}
          sending={sending}
          requestError={requestError}
          onResend={handleResend}
        >
          <ConfirmDetail
            fromAcc={fromAccount}
            fromAmount={fromAmount}
            fromCurr={fromCurrCode}
            availBalance={availBalance}
            toAmount={toAmount}
            toCurr={toCurrCode}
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
            toPurpose={purposeDetail}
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
  availableBalance?: number
): ZodError[] | undefined {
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
const formatDateTime = (iso: string) => {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-CA"), // 2025-12-30
    time: d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    }), // 08:44
  };
};