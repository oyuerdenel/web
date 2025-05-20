"use client";
import { useFormState } from "react-dom";
import { fetchAccountName, fetchAccounts } from "@/actions/account";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { Input, CurrencySelect, SubmitButton, Button } from "@/components/atom";

import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
  Bank,
  BankFee,
  CamSearchByAccountResponse,
  CountryItem,
  CountryResponse,
  LocationResponse,
  Payee,
  SwiftPurposeResponse,
  PurposeItem,
  Template,
  PurposeItemCode,
  SwiftPurposeCodeResponse,
  SwiftFeeResponse,
  SwiftFee,
} from "@/lib/data/types";
import {
  Checkbox,
  Image,
  type Selection,
  SelectItem,
  Select,
  SelectProps,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import AccountSelect from "../account-select";
import Separator from "@/components/atom/separator";
import { getSession } from 'next-auth/react'
import { fetchCountry, fetchFees, fetchPurpose, fetchPurposeCode, requestSwiftInternational, SendMoneySwiftResponse } from "@/actions/transfer/swift";
import { BogdResponse } from "@/types";
import { AuthError, BogdError, processResponse, ErrorCode } from "@/lib/utils";
import { LuArrowDown } from "react-icons/lu";
import SubtitledData from "@/components/atom/subtitle-data";
import { ExchangeRate } from "@/lib/data/types";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { doTransaction } from "@/actions/transfer";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import Section from "../../transfer-section";
import SectionHeader from "../transfer-section-header";
import { SwiftFormData, SwiftFormSchema, SwiftFormStepOneSchema, SwiftFormStepTwoSchema } from "@/types/transfer";
import z from 'zod';
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";



const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

const initialFormData = {
  senderAccount: '',
  sendersName: '',
  sendersPhone: '',
  sendersEmail: '',
  sendersAddress: '',
  bankName: '',
  bankAddress: '',
  swiftCode: '',
  accountNo: '',
  receiversName: '',
  receiversAddress: '',
  bankCode: '',
  bankBranch: '',
  country: '',
  feeMethod: 0,
  transferAmount: '',
  transactionDate: '',
  transactionNote: '',
  generalPurpose: '',
  subPurpose: '',
  fromCurrCode: '',
  intermediary_bank_name: '',
  intermediary_bank_address: '',
  intermediary_swift_code: '',
  intermediary_bank_code: '',
  intermediary_bank_accNumber: '',
};

export default function SwiftForm({
  defaultAcc,
  onSelectionChange,
}: Omit<SelectProps, "children"> & {
  value?: string
  defaultAcc?: string;
}
) {
  const t = useTranslations("transfer");
  // const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [errors, setErrors] = useState<ZodError[] | undefined>(undefined);
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  // const [response, formAction] = useFormState(requestSwift, initialState);
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [countries, setCountries] = useState(undefined as CountryItem[] | undefined);
  const [purpose, setPurpose] = useState([] as PurposeItem[]);
  const [purposeCode, setPurposeCode] = useState([] as PurposeItemCode[]);
  const [fees, setFees] = useState([] as SwiftFee[]);
  const [fromRate, setFromRate] = useState(0 as number);
  const [rates, setRates] = useState([] as ExchangeRate[]);
  const subData1Style = { container: "border rounded-md border-default py-xs px-md flex-1" };
  const [loading, setLoading] = useState<boolean>(false);

  const [selectedKeys, setSelected] = useState(new Set([] as number[]));
  const [feeSelected, setFeeSelected] = useState(undefined as SwiftFee | undefined);
  const [countrySelected, setCountrySelected] = useState(undefined as CountryItem | undefined);
  const [purposeSelected, setPurposeSelected] = useState(undefined as PurposeItem | undefined);
  const [rateSelected, setRateSelected] = useState(undefined as ExchangeRate | undefined);
  const [purposeCodeSelected, setPurposeCodeSelected] = useState(undefined as PurposeItemCode | undefined);

  const [isOpen, setIsOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [errorFormResponse, setErrorFormResponse] = useState("");
  const [success, setSuccess] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [successResponse, setSuccessResponse] = useState("");
  const [formData, setFormData] = useState(initialFormData);



  const handleOnPress = () => {
    console.log("formData:", JSON.parse(JSON.stringify(formData)));
    const parse = SwiftFormSchema.safeParse({
      formData: {
        ...formData,
      }
    });
    if (!parse.success) {
      console.log("Form validation failed:", parse.error.errors);
      setErrors(parse.error.errors as ZodError[])
    }
    else {
      console.log("Form is valid");
      setIsOpen(true);
    }
  }
  const formatNumber = (num: string): string => {
    return num
      .replace(/\D/g, '')  
      .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  };

  const requiredFields = Object.entries(SwiftFormSchema.shape.formData.shape)
    .filter(([_, schema]) => !("isOptional" in schema && schema.isOptional()))
    .map(([key]) => key as keyof SwiftFormData["formData"]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    const parsedValue = type === "number" ? (value === "" ? undefined : Number(value)) : value;
    setFormData(prevData => ({
      ...prevData,
      [name]: parsedValue,

    }));
    // if (name === "transferAmount") {
    //   const formatted = formatNumber(value);
    //   setFormData(prevData => ({
    //     ...prevData,
    //     transferAmount: formatted,
  
    //   }));
    // }
    if (requiredFields.includes(name as keyof SwiftFormData["formData"])) {
      setErrors(prevErrors =>
        removeError(name as keyof SwiftFormData["formData"], parsedValue, prevErrors)
      );
    }
  };
  const handleIntermediaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  }

  useEffect(() => {
    getSession().then(session => {
      if (session?.user) {
        const { mobile, email } = session.user;

        setFormData((prev) => ({
          ...prev,
          ...(mobile && { sendersPhone: mobile }),
          ...(email && { sendersEmail: email }),
        }));
      }
    });
    fetchCountry().then((rsp) => {
      var response = processResponse(rsp) as CountryResponse;
      setCountries(response.country_list);
    });

    fetchPurpose().then((response) => {
      var purpose = processResponse(response) as SwiftPurposeResponse;
      setPurpose(purpose.purpose_list);
    });

    fetchFees().then((response) => {
      var fee = processResponse(response) as SwiftFeeResponse;
      setFees(fee.charge_types);
    });
  }, []);

  useEffect(() => {
    if (purposeSelected) {
      fetchPurposeCode(purposeSelected.id).then((resp: any) => {
        var purposeCode = processResponse(resp) as SwiftPurposeCodeResponse;
        setPurposeCode(purposeCode.purpose_list);
      });
    }
  }, [purposeSelected]);

  const handleSelectionFromCurrency = (value: Selection) => {
    if (value instanceof Set) {
      const temp_currency = Array.from(value)[0];
      setFormData((prev) => ({
        ...prev,
        fromCurrCode: String(temp_currency),
      }));
    }
  }


  const handleAccountChange = useCallback((accts: Account[], name: keyof SwiftFormData["formData"]) => {
    if (accts.length > 0) {
      const selected = accts[0];
      console.log("selectedAcocunt", selected)
      setSelectedAcct(accts[0]);
      setFormData((prev) => ({
        ...prev,
        senderAccount: selected.account_iban,
      }));
      // console.log("selectedAcocunt", selected.account_name)
      // setErrors((prevErrors) =>
      //   removeError(name, selected.account_name, prevErrors)
      // );
    }
    else setSelectedAcct(undefined);
  }, []);
  const handleCountryChange = useCallback(
    (keys: Selection, name: keyof SwiftFormData["formData"]) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as string[];
        if (values.length > 0) {
          const foundCountry = countries?.find((a) => String(a.code) === values[0]);
          if (!foundCountry) return;
          setCountrySelected(foundCountry);
          setFormData((prev) => ({
            ...prev,
            country: foundCountry.name,
          }));
          setErrors((prevErrors) =>
            removeError(name, foundCountry.name, prevErrors)
          );
        }
        setSelected(keys as Set<number>);
      }
    },
    [countries]
  );



  const handleFeeChange = useCallback(
    (keys: Selection, name: keyof SwiftFormData["formData"]) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as string[];
        if (values.length > 0) {
          const foundFee = fees?.find((a) => String(a.charge_id) === values[0]);
          if (!foundFee) return;
          setFeeSelected(foundFee);

          setFormData((prev) => ({
            ...prev,
            feeMethod: foundFee.charge_id,
          }));
          setErrors((prevErrors) =>
            removeError(name, foundFee.charge_id, prevErrors)
          );
        }
        setSelected(keys as Set<number>);
      }
    },
    [fees]
  );



  const handlePurposeChange = useCallback(
    (keys: Selection, name: keyof SwiftFormData["formData"]) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as string[];
        if (values.length > 0) {
          const foundPurpose = purpose.find((a) => String(a.id) === values[0]);
          console.log("foundPurpose:", foundPurpose)
          if (!foundPurpose) return;
          setPurposeSelected(foundPurpose);

          setFormData((prev) => ({
            ...prev,
            generalPurpose: String(foundPurpose.id),
          }));
          setErrors((prevErrors) =>
            removeError(name, foundPurpose.name, prevErrors)
          );
        }
        setSelected(keys as Set<number>);
      }
    },
    [purpose]
  );
  const handlePurposeCodeChange = useCallback(
    (keys: Selection, name: keyof SwiftFormData["formData"]) => {
      if (keys instanceof Set) {
        const values = Array.from(keys.values()) as string[];
        if (values.length > 0) {
          const foundPurposeCode = purposeCode.find((a) => String(a.id) === values[0]);
          if (!foundPurposeCode) return;
          setPurposeCodeSelected(foundPurposeCode);

          setFormData((prev) => ({
            ...prev,
            subPurpose: String(foundPurposeCode.id),
          }));
          setErrors((prevErrors) =>
            removeError(name, foundPurposeCode.name, prevErrors)
          );
        }
        setSelected(keys as Set<number>);
      }
    },
    [purposeCode]
  );

  const handleReset = () => {
    setFormData(initialFormData);
    // setSelectedAcct(undefined);
    // setCountrySelected(new Set());
    setCountrySelected(undefined);
    setFeeSelected(undefined);
    setPurposeSelected(undefined);
    setPurposeCodeSelected(undefined);
    console.log("defaultAcccccccccccc:", defaultAcc)
    // setSelectedAcct(defaultAcc)
    if (selectedAcct?.is_default == false) {
      console.log("selectedAccttttttt:", selectedAcct)
    }



  };


  const handleSend = (password: string, otp?: string) => {
    console.log("orj bnuuuuuuuuuuuuuu")
    // setSending(true);
    const body = {
      password: password || otp,
      sender_phone: formData.sendersPhone, //zuv
      curr_code: formData.fromCurrCode, //zuv
      rbank_swift: String(formData.swiftCode), //zuv
      purpose: formData.generalPurpose, // ner avaad bn id avna
      sub_purpose: formData.subPurpose,
      description: formData.transactionNote, //zuv
      sender_name: formData.sendersName,//zuv
      ruser_address: formData.receiversAddress,//zuv
      rbank_name: formData.bankName,//zuv
      sender_email: formData.sendersEmail, //zuv
      amount: Number(formData.transferAmount),//zuv
      ruser_name: formData.receiversName,//zuv
      transfer_date: formData.transactionDate, //zuv
      rbank_address: formData.bankAddress, //zuv
      country_code: formData.country,//ner yvaad bn code yvuul
      sender_address: formData.sendersAddress,//zuv
      ruser_account: String(formData.accountNo),//zuv
      sender_account: formData.senderAccount,//zuv
      charges: formData.feeMethod,// string ner bish id too
      rbank_branch: formData.bankBranch,
      rbank_code: formData.bankCode,
      ibank_swift: formData.intermediary_swift_code,
      ibank_code: formData.intermediary_bank_code,
      ibank_name: formData.intermediary_bank_name,
      ibank_iban: formData.intermediary_bank_accNumber,
      ibank_address: formData.intermediary_bank_address,
    };
    (requestSwiftInternational(body) as Promise<BogdResponse<SendMoneySwiftResponse>>)
      .then((rsp) => {
        const data = processResponse(rsp) as BogdResponse<SendMoneySwiftResponse>
        console.log("hariu harah:", data.message)
        setSuccessResponse(String(data.message));
        // setIsOpen(false);
        setSuccess(true);
        setIsOpenResultModal(true);
        handleReset();

      }).catch((e) => {
        if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
          setErrors(e.data);
          // setIsOpen(false);
        }
        else if (e instanceof Error) {
          console.log("eniig uzii:", e.message)
          setErrorFormResponse(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setErrorFormResponse(e as string);
          toast.error(e as string);
        }
      })
    // .finally(() => {
    //   setSending(false);
    // });
  }
  const handleConfirmModalClose = () => {
    setIsOpen(false);
  }

  const resultModal = () => {
    setIsOpenResultModal(false);
    setIsOpen(false);
  }

  return (
    <div className="flex flex-row gap-md justify-center">
      <div className="w-[36rem]">
        <div className="flex flex-col gap-sm">
          <h2 className="uppercase">{t("outgoing-account")}</h2>
          <div className="flex flex-row gap-sm">
            <AccountSelect
              isRequired
              aria-label={t("account")}
              name="senderAccount"
              // isInvalid = {!!getError('formData', 'sendersName', errors)}
              // errorMessage={
              //   getError('formData', 'sendersName', errors) ? t("choose-account") : undefined
              // }
              // onSelectionChange={(accts) => {
              // setErrors(removeError("account", errors));
              //if(accts.length > 0) setSelectedAcct(accts[0]);
              // else setSelectedAcct(undefined)
              // }}
              // onSelectionChange={handleAccountChange}
              selectedKeys={
                selectedAcct
                  ? new Set([selectedAcct.account_no] as string[])
                  : []
              }
              onSelectionChange={(keys) => handleAccountChange(keys, "senderAccount")}
              classNames={{
                base: "grow",
              }}
            />
          </div>
          <Separator className="my-xs" />
          <h2 className="uppercase">{t("senders-information")}</h2>
          <Input
            isRequired
            name="sendersName"
            label={t("senders-name")}
            placeholder=" "
            onChange={handleChange}
            value={formData.sendersName}
            autoComplete="off"
            isInvalid={!!getError('formData', 'sendersName', errors)}
            errorMessage={
              getError('formData', 'sendersName', errors)
                ? t("sender-name-required")
                : undefined
            }
          />
          <div className="flex flex-col sm:flex-row items-start gap-sm">
            <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-phone")}>{formData.sendersPhone}</SubtitledData>
            <input type="hidden" name="sendersPhone" value={formData.sendersPhone} />
            <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-email")}>{formData.sendersEmail}</SubtitledData>
            <input type="hidden" name="sendersEmail" value={formData.sendersEmail} />
          </div>
          <Input
            isRequired
            name="sendersAddress"
            label={t("senders-address")}
            placeholder=" "
            onChange={handleChange}
            value={formData.sendersAddress}
            autoComplete="off"
            isInvalid={!!getError('formData', 'sendersAddress', errors)}
            errorMessage={
              getError('formData', 'sendersAddress', errors)
                ? t("sender-address-required")
                : undefined
            }
          />
          <Separator className="my-xs" />
          <h2 className="uppercase">{t("receiver-bank-information")}</h2>
          <Input
            isRequired
            name="bankName"
            label={t("bank-name")}
            placeholder=" "
            onChange={handleChange}
            value={formData.bankName}
            autoComplete="off"
            isInvalid={!!getError('formData', 'bankName', errors)}
            errorMessage={
              getError('formData', 'bankName', errors)
                ? t("bank-name-required")
                : undefined
            }
          />
          <Input
            isRequired
            name="bankAddress"
            label={t("bank-address")}
            placeholder=" "
            onChange={handleChange}
            value={formData.bankAddress}
            autoComplete="off"
            isInvalid={!!getError('formData', 'bankAddress', errors)}
            errorMessage={
              getError('formData', 'bankAddress', errors)
                ? t("bank-address-required")
                : undefined
            }
          />
          <Input
            isRequired
            name="swiftCode"
            label={t("swift-code")}
            placeholder=" "
            onChange={handleChange}
            value={formData.swiftCode}
            type="number"
            autoComplete="off"
            isInvalid={!!getError('formData', 'swiftCode', errors)}
            errorMessage={
              getError('formData', 'swiftCode', errors)
                ? t("SWIFT-code-required")
                : undefined
            }
          />
          <Input
            isRequired
            name="accountNo"
            label={t("account-no")}
            placeholder=" "
            onChange={handleChange}
            value={formData.accountNo}
            type="number"
            autoComplete="off"
            isInvalid={!!getError('formData', 'accountNo', errors)}
            errorMessage={
              getError('formData', 'accountNo', errors)
                ? t("account-number-required")
                : undefined
            }
          />
          <h2 className="uppercase">{t("receiver")}</h2>
          <Input
            isRequired
            name="receiversName"
            label={t("receivers-name")}
            placeholder=" "
            onChange={handleChange}
            value={formData.receiversName}
            autoComplete="off"
            isInvalid={!!getError('formData', 'receiversName', errors)}
            errorMessage={
              getError('formData', 'receiversName', errors)
                ? t("receiver-name-required")
                : undefined
            }
          />
          <Input
            isRequired
            name="receiversAddress"
            label={t("receivers-address")}
            placeholder=" "
            onChange={handleChange}
            value={formData.receiversAddress}
            autoComplete="off"
            isInvalid={!!getError('formData', 'receiversAddress', errors)}
            errorMessage={
              getError('formData', 'receiversAddress', errors)
                ? t("receiver-address-required")
                : undefined
            }
          />
          <Select
            isRequired
            name="country"
            placeholder={t("choose")}
            aria-label={`select account`}
            classNames={{
              trigger: "bg-content2 w-352 min-w-[352px]",
            }}
            selectedKeys={countrySelected
              ? new Set([countrySelected.code] as string[])
              : []}
            selectorIcon={<LuArrowDown size={"1rem"} />}
            isLoading={!countries}
            onSelectionChange={(keys) => handleCountryChange(keys, "country")}
            isInvalid={!!getError('formData', 'country', errors)}
            errorMessage={
              getError('formData', 'country', errors)
                ? t("country-code-required")
                : undefined
            }
          >
            {Array.isArray(countries) && countries.length > 0 ? (
              countries.map((item) => (
                <SelectItem key={item.code}>{item.name}</SelectItem>
              ))
            ) : []}

          </Select>
          <Separator className="my-xs" />
          <h6 className="text-primary-400 text-sm">{t("fill-it-out")}</h6>
          <div className="flex w-full flex-wrap md:flex-nowrap mb-6 md:mb-0 gap-4">
            <Input
              classNames={{
                inputWrapper: "bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
              }}
              name="bankCode"
              label={t("bank-code")}
              placeholder=" "
              onChange={handleChange}
              value={formData.bankCode}
              autoComplete="off"
            />
            <Input
              classNames={{
                inputWrapper: "bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
              }}
              name="bankBranch"
              label={t("bank-branch")}
              placeholder=" "
              onChange={handleChange}
              value={formData.bankBranch}
              autoComplete="off"
            />
          </div>
          <Separator className="my-xs" />
          <h2 className="uppercase">{t("fee-method")}</h2>
          <Select
            isRequired
            name="feeMethod"
            value={formData.feeMethod}
            aria-label={`select account`}
            placeholder={t("choose")}
            selectedKeys={feeSelected
              ? new Set([feeSelected.charge_id.toString()] as string[])
              : []}
            classNames={{
              trigger: "bg-content2 w-352 min-w-[352px]",
            }}
            isLoading={!fees}
            onSelectionChange={(keys) => handleFeeChange(keys, "feeMethod")}
            isInvalid={!!getError('formData', 'feeMethod', errors)}
            errorMessage={
              getError('formData', 'feeMethod', errors)
                ? t("fee-method-required")
                : undefined
            }
          >
            {Array.isArray(fees) ? fees.map((fee) => (
              <SelectItem key={fee.charge_id}>
                {fee.description}
              </SelectItem>
            )) : []}
          </Select>
          <Separator className="my-xs" />
          <h2 className="uppercase">{t("intermediary-bank-information")}</h2>
          <CollapsibleTriggered
            trigger={(handleOpenChange: OnOpenChanged) => (
              <Checkbox
                value="1"
                name="saveTemplate"
                onValueChange={handleOpenChange}
                color="default"
              >
                {t("use-intermediary-bank")}
              </Checkbox>
            )}
          >
            <div className="flex flex-col gap-sm">
              <Input
                name="intermediary_bank_name"
                placeholder=" "
                label={t("bank-name")}
                autoComplete="off"
                value={formData.intermediary_bank_name}
                onChange={handleIntermediaryChange}
              />
              <Input
                name="intermediary_bank_address"
                placeholder=" "
                label={t("bank-address")}
                autoComplete="off"
                value={formData.intermediary_bank_address}
                onChange={handleIntermediaryChange}
              />
              <Input
                name="intermediary_swift_code"
                placeholder=" "
                label={t("swift-code")}
                autoComplete="off"
                value={formData.intermediary_swift_code}
                onChange={handleIntermediaryChange}
              />
              <Input
                name="intermediary_bank_code"
                placeholder=" "
                label={t("bank-code")}
                autoComplete="off"
                value={formData.intermediary_bank_code}
                onChange={handleIntermediaryChange}
              />
              <Input
                name="intermediary_bank_accNumber"
                placeholder=" "
                label={t("bank-account-number")}
                autoComplete="off"
                value={formData.intermediary_bank_accNumber}
                onChange={handleIntermediaryChange}
              />
            </div>
          </CollapsibleTriggered>

          <h2 className="uppercase">{t("amount-note")}</h2>
          <div className="flex flex-row gap-sm">
            <Input
              isRequired
              name="transferAmount"
              label={t("ticket.transfer-amount")}
              placeholder="0.00"
              onChange={handleChange}
              value={formData.transferAmount}
              autoComplete="off"
              type="number"
              isInvalid={!!getError('formData', 'transferAmount', errors)}
              errorMessage={
                getError('formData', 'transferAmount', errors)
                  ? t("transfer-amount-required")
                  : undefined
              }
            />
            <CurrencySelect
              onSelectionChange={handleSelectionFromCurrency}
              name="fromCurrCode"
              classNames={{
                base: "flex-none w-32",
              }}
            />
          </div>
          <Input
            isRequired
            name="transactionDate"
            label={t("transaction-date")}
            placeholder=" "
            onChange={handleChange}
            value={formData.transactionDate}
            autoComplete="off"
            type="date"
            min={new Date().toISOString().split("T")[0]}
            isInvalid={!!getError('formData', 'transactionDate', errors)}
            errorMessage={
              getError('formData', 'transactionDate', errors)
                ? t("transaction-date-required")
                : undefined
            }
          />

          <Input
            name="transactionNote"
            label={t("transaction-note")}
            placeholder=" "
            onChange={handleChange}
            value={formData.transactionNote}
            autoComplete="off"
            isInvalid={!!getError('formData', 'transactionNote', errors)}
            errorMessage={
              getError('formData', 'transactionNote', errors)
                ? t("transaction-note-required")
                : undefined
            }
          />
          <Separator className="my-xs" />
          <h2 className="uppercase">{t("purpose")}</h2>
          <Select
            isRequired
            name="generalPurpose"
            aria-label={`select account`}
            placeholder={t("choose")}
            selectedKeys={purposeSelected
              ? new Set([purposeSelected.id.toString()] as string[])
              : []}
            classNames={{
              trigger: "bg-content2 w-352 min-w-[352px]",
            }}
            onSelectionChange={(keys) => handlePurposeChange(keys, "generalPurpose")}
            isLoading={!purpose}
            isInvalid={!!getError('formData', 'generalPurpose', errors)}
            errorMessage={
              getError('formData', 'generalPurpose', errors)
                ? t("purpose-required")
                : undefined
            }
          >
            {Array.isArray(purpose) ? purpose.map((item) => (
              <SelectItem key={String(item.id)}>
                {item.name}
              </SelectItem>
            )) : []}
          </Select>
          <Select
            isRequired
            name="subPurpose"
            placeholder={t("choose")}
            aria-label={`select account`}
            selectedKeys={purposeCodeSelected
              ? new Set([purposeCodeSelected.id.toString()] as string[])
              : []}
            isLoading={!purposeCode}
            classNames={{
              trigger: "bg-content2 w-352 min-w-[352px]",
            }}
            selectorIcon={<LuArrowDown size={"1rem"} />}
            onSelectionChange={(keys) => handlePurposeCodeChange(keys, "subPurpose")}

            isInvalid={!!getError('formData', 'subPurpose', errors)}
            errorMessage={
              getError('formData', 'subPurpose', errors)
                ? t("pursose-sub-required")
                : undefined
            }
          >
            {Array.isArray(purposeCode)
              ? purposeCode.map((code) => (
                <SelectItem key={code.id}>{code.name}</SelectItem>
              ))
              : []}
          </Select>
          <CollapsibleTriggered
            trigger={(handleOpenChange: OnOpenChanged) => (
              <Checkbox
                value="1"
                name="saveTemplate"
                onValueChange={handleOpenChange}
                color="default"
              >
                {t("save-transaction-template")}
              </Checkbox>
            )}
          >
            <Input
              name="template_name"
              label={t("transaction-template-name")}
              placeholder={t("name")}
            />
          </CollapsibleTriggered>
          <div className="flex flex-row gap-sm">
            <Button onPress={handleReset} className="self-start">
              {t("clear")}
            </Button>
            <Button
              className="flex-1"
              color="primary"
              onPress={handleOnPress}
            >
              {t("transfer")}
            </Button>
          </div>


        </div>
        <ConfirmOtpModal
          isOpen={isOpen}
          onClose={handleConfirmModalClose}
          onSubmit={handleSend}>
          <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
            <Section>
              <SectionHeader>{t("outgoing-account")}</SectionHeader>
              <Panel>
                <Subtitle>{t("outgoing-account")}</Subtitle>
                <Title>{formData.senderAccount}</Title>
              </Panel>
            </Section>
            <Separator />
            <Section>
              <SectionHeader>{t("receiver-bank-information")}</SectionHeader>
              <Panel>
                <Subtitle>{t("bank-name")}</Subtitle>
                <Title>{formData.bankName}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("account-no")}</Subtitle>
                <Title>{formData.accountNo}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("swift-code")}</Subtitle>
                <Title>{formData.swiftCode}</Title>
              </Panel>
            </Section>
            <Separator />
            <Section>
              <SectionHeader>{t("receiver")}</SectionHeader>
              <Panel>
                <Subtitle>{t("receivers-name")}</Subtitle>
                <Title>v{formData.receiversName}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                <Title>{formData.transferAmount}</Title>
              </Panel>
              <Panel>
                <Subtitle>{t("amount-note")}</Subtitle>
                <Title>{formData.transactionNote}</Title>
              </Panel>
            </Section>
          </div>
        </ConfirmOtpModal>
        <ResponseModal
          size="sm"
          isOpen={isOpenResultModal}
          success={success}
          onClose={resultModal}
        // onClose={() => {
        //   setIsOpenResultModal(false);
        //   handleConfirmModalClose;
        //   // handleReset();
        // }}
        >
          {success && (
            <ResponseSuccess
              title={t("success")}
            >
              <div>
                {successResponse}
              </div>
            </ResponseSuccess>
          )}
          {!success && (
            <ResponseFailed title={t("failed")}>{errorFormResponse}</ResponseFailed>
          )}
        </ResponseModal>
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

function getError(name: string, subName: string, errors: ZodError[] | undefined) {
  if (!errors) return;
  return errors.find((error) =>
    JSON.stringify(error.path) === JSON.stringify([name, subName])
    // (error.path.indexOf(name) && error.path.indexOf(subName))> -1
  )
}

//   return tmpErrors;
// }
function Subtitle({ children }: { children: ReactNode }) {
  return (
    <span className="text-content6 text-sm font-medium">
      {children || "\u00A0"}
    </span>
  );
}
function Panel({
  children,
  className = "",
  imgSrc,
}: {
  children: ReactNode;
  className?: string;
  imgSrc?: string;
}) {
  return (
    <div
      className={`flex flex-row px-md py-sm border rounded-lg border-content4 gap-sm items-center ${className}`}
    >
      {imgSrc && (
        <Image alt={imgSrc} className="w-6 h-6 object-contain" src={imgSrc} />
      )}
      <div className="flex-col flex">{children}</div>
    </div>
  );
}
function Title({ children }: { children: ReactNode }) {
  return <span className="font-semibold">{children || "\u00A0"}</span>;
}

function removeError(
  name: keyof SwiftFormData["formData"],
  value: any,
  errors: ZodError[] | undefined
): ZodError[] | undefined {
  // formData дотроос зөвхөн нэг талбарын схемийг салгаж авна
  const fieldSchema = z.object({
    formData: z.object({
      [name]: SwiftFormSchema.shape.formData.shape[name as keyof typeof SwiftFormSchema.shape.formData.shape],
    }),
  });
  // зөвхөн тухайн талбарыг validate хийнэ
  const result = fieldSchema.safeParse({ formData: { [name]: value } });

  // Хэрэв алдаатай байвал өмнөх алдаануудыг өөрчлөхгүй буцаана
  if (!result.success) {
    return errors;
  }

  // Алдаа байхгүй бол тухайн талбартай холбоотой алдааг арилгана
  return errors?.filter(
    (error) => !(error.path[0] === "formData" && error.path[1] === name)
  );
}



