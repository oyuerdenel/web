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
  cn,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  Spinner,
  Image,
  type Selection,
  SelectItem,
  Select,
  SelectProps,
} from "@heroui/react";
import { useTranslations } from "next-intl";
import AccountSelect from "../account-select";
import Separator from "@/components/atom/separator";
import { getServerSession } from "next-auth/next";
import { getSession } from 'next-auth/react'
import { fetchCountry, fetchFees, fetchPurpose, fetchPurposeCode } from "@/actions/transfer/swift";
import { BogdResponse } from "@/types";
import { AuthError, BogdError, processResponse, ErrorCode } from "@/lib/utils";
import { useAuth } from "@/components/context/auth";
import { LuArrowDown } from "react-icons/lu";
import SubtitledData from "@/components/atom/subtitle-data";
import { ExchangeRate } from "@/lib/data/types";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { doTransaction, requestSwiftInternational, SwiftFormResponse } from "@/actions/transfer";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { title } from "process";
import Section from "../../transfer-section";
import SectionHeader from "../transfer-section-header";
import { SwiftFormData, SwiftFormSchema } from "@/types/transfer";
import z from 'zod';
import SwiftConfirm from "./swift-confirm";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";

const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

const initialFormData = {
  senderAccount:'', 
  sendersName: '',
  sendersPhone:'',
  sendersEmail:'',
  sendersAddress: '',
  bankName: '',
  bankAddress: '',
  swiftCode: '',
  accountNo: '',
  receiversName: '',
  receiversAddress: '',
  bankCode: '',
  bankBranch: '',
  country:'',
  feeMethod: '',
  transferAmount: 0, 
  transactionDate: '',
  transactionNote: '', 
  generalPurpose: '',
  subPurpose: '',
  fromCurrCode: 'MNT'
};

export default function SwiftForm({
  onSelectionChange,
}: Omit<SelectProps, "children"> & { value?: string }
){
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
    const [errorFormResponse, setErrorFormResponse]= useState("");
    const [success, setSuccess] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [successResponse, setSuccessResponse]= useState("");

    const [formData, setFormData] = useState(initialFormData);

    useEffect(() => {
      console.log("neegdlee", isOpen);
    },[isOpen])
    const handleOnPress = () =>{
      console.log("formData:", JSON.parse(JSON.stringify(formData)));
       const parse = SwiftFormSchema.safeParse({
        formData: {
          ...formData,
          transferAmount: Number(formData.transferAmount)
         
        }});
        if (!parse.success) {
          console.log("Form validation failed:", parse.error.errors);
          setErrors( parse.error.errors as ZodError[] )
        }
        else{
          console.log("Form is valid");
          setIsOpen(true);
        }
    }
    const requiredFields = Object.entries(SwiftFormSchema.shape.formData.shape)
      .filter(([_, schema]) => !("isOptional" in schema && schema.isOptional()))
      .map(([key]) => key as keyof SwiftFormData["formData"]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prevData => ({
        ...prevData,
        [name]: value,
        
      }));
      
      if (requiredFields.includes(name as keyof SwiftFormData["formData"])) {
        setErrors(prevErrors =>
          removeError(name as keyof SwiftFormData["formData"], value, prevErrors)
        );
      }
     
    };
    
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
        console.log("")
      });

      fetchPurpose().then((response) =>{
        var purpose = processResponse(response) as SwiftPurposeResponse;
        setPurpose(purpose.purpose_list);
      });

      fetchFees().then((response) =>{
        var fee = processResponse(response) as SwiftFeeResponse;
        setFees(fee.charge_types);
      });

    }, []);

    useEffect(() => {
      if (purposeSelected) {
        fetchPurposeCode(purposeSelected.id).then((resp: any) =>{
          var purposeCode = processResponse(resp) as SwiftPurposeCodeResponse;
          setPurposeCode(purposeCode.purpose_list);
        });
      }
    }, [purposeSelected]);

    const handleSelectionFromCurrency = useCallback(
      (keys: Selection,  name: keyof SwiftFormData["formData"]) => {
        if (keys instanceof Set) {
          // const values = Array.from(keys.values()) as string[];
          const temp_currency = Array.from(keys)[0];
          console.log("currency:", temp_currency); 
          if(temp_currency=="MNT"){
            setFromRate(1);
            // setFormData((prev) => ({
            //   ...prev,
            //   fromCurrCode: ,
            // }));
          }
          else{
            const temp = rates.find((item)=>item.curr_code === temp_currency);
            console.log("rates:", rates)
            console.log("temp:", temp)
            setFromRate(temp?.trans_buy ?? 0);
            // setFormData((prev) => ({
            //   ...prev,
            //   fromCurrCode: temp?.cash_buy,
            // }));
          }
          setSelected(keys as Set<number>);
        }
      },
      [fromRate]
    );

    // const handleSelectionFromCurrency = (value: Selection) => {
    //   if(value instanceof Set){
    //     const temp_currency = Array.from(value)[0];
    //     console.log("temp_currency:", temp_currency)
        // if(temp_currency=="MNT"){
        //   setFromRate(1)
        // }
    //     else{
    //       const temp = rates.find((item)=>item.curr_code === temp_currency);
    //       console.log("rates:", rates)
    //       console.log("temp:", temp)
    //       setFromRate(temp?.trans_buy ?? 0);
    //     }
    //   }
    // }
    const handleAccountChange = useCallback((accts: Account[], name: keyof SwiftFormData["formData"]) => {
        // setErrors(prevErrors => removeError("account", prevErrors));
        if (accts.length > 0) {
          const selected = accts[0];
           console.log("selectedAcocunt", selected)
          setSelectedAcct(accts[0]);
          setFormData((prev) => ({
            ...prev,
            senderAccount: selected.account_iban + selected.account_name,
          }));
          console.log("selectedAcocunt", selected.account_name)
          setErrors((prevErrors) =>
            removeError(name, selected.account_name, prevErrors)
          );
        }
        else setSelectedAcct(undefined);
      }, []);

    const handleCountryChange = useCallback(
      (keys: Selection,  name: keyof SwiftFormData["formData"]) => {
        if (keys instanceof Set) {
          const values = Array.from(keys.values()) as string[];
          console.log("country:", values);
          
          if (values.length > 0) {
            const foundCountry = countries?.find((a) => String(a.code) === values[0]); 
            console.log("foundCountry", foundCountry)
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
      (keys: Selection,  name: keyof SwiftFormData["formData"]) => {
        if (keys instanceof Set) {
          const values = Array.from(keys.values()) as string[];
          console.log("fees:", values)
          if (values.length > 0) {
            const foundFee = fees?.find((a) => String(a.charge_id) === values[0]);
            console.log("foundFee:", foundFee) 
            if (!foundFee) return;
            setFeeSelected(foundFee);

            setFormData((prev) => ({
              ...prev,
              feeMethod: foundFee.description,
            }));
            setErrors((prevErrors) =>
              removeError(name, foundFee.description, prevErrors)
            );
          }
          setSelected(keys as Set<number>);
        }
      },
      [fees]
    );

    
    
    const handlePurposeChange = useCallback(
      (keys: Selection,  name: keyof SwiftFormData["formData"]) => {
        if (keys instanceof Set) {
          const values = Array.from(keys.values()) as string[];
          console.log("purpose:", values)
          console.log("purposeeeeeeeeeeee:", purpose)
          if (values.length > 0) {
            const foundPurpose = purpose.find((a) => String(a.id) === values[0]);
            console.log("foundPurpose:", foundPurpose)  
            if (!foundPurpose) return;
            setPurposeSelected(foundPurpose);

            setFormData((prev) => ({
              ...prev,
              generalPurpose: foundPurpose.name,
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
      (keys: Selection,  name: keyof SwiftFormData["formData"]) => {
        if (keys instanceof Set) {
          const values = Array.from(keys.values()) as string[];
          if (values.length > 0) {
            const foundPurposeCode = purposeCode.find((a) => String(a.id) === values[0]);
            if (!foundPurposeCode) return;
            setPurposeCodeSelected(foundPurposeCode);

            setFormData((prev) => ({
              ...prev,
              subPurpose: foundPurposeCode.name,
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
      setSelectedAcct(undefined);
      
      
    };
    const handleOnModalSubmit = () => {

    }
    const handleSend = (password: string, otp?: string) => {
      setSending(true);
      const body = {
        password : password || otp,
        sender_phone: formData.sendersPhone,
        curr_code: formData.fromCurrCode,
        rbank_swift: formData.swiftCode,
        purpose: formData.generalPurpose,
        description: formData.transactionNote,
        sender_name: formData.sendersName,
        ruser_address: formData.receiversAddress,
        rbank_name: formData.bankName,
        sender_email: formData.sendersEmail,
        amount: formData.transferAmount,
        ruser_name: formData.receiversName,
        transfer_date: formData.transactionDate,
        rbank_address: formData.bankAddress,
        country_code: formData.country,
        sender_address: formData.sendersAddress,
        ruser_account: formData.accountNo,
        sender_account: selectedAcct?.account_no
      };
    
          // @ts-ignore
      (requestSwiftInternational(body) as Promise<BogdResponse<SwiftFormResponse>>)
        .then((data) => {
          const rsp = processResponse(data) as SwiftFormResponse;
            // setSuccessResponse(rsp.message);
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
    const handleConfirmModalClose = () => {
      console.log("Modal is closing...");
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
                              aria-label = {t("account")}
                              name="senderAccount"
                              isInvalid = {!!getError('formData', 'sendersName', errors)}
                              errorMessage={
                                getError('formData', 'sendersName', errors) ? t("choose-account") : undefined
                              }
                              // onSelectionChange={(accts) => {
                              //     // setErrors(removeError("account", errors));
                              //     if(accts.length > 0) setSelectedAcct(accts[0]);
                              //     else setSelectedAcct(undefined)
                              // }}

                              // onSelectionChange={handleAccountChange}
                              onSelectionChange={(keys) => handleAccountChange(keys, "senderAccount")}
                              selectedKeys = {
                                  selectedAcct
                                  ? new Set([selectedAcct.account_no] as string[])
                                  : []
                              }
                              classNames ={{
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
                            <input type="hidden" name="sendersEmail" value={formData.sendersEmail}/>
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
                          autoComplete="off"
                          isInvalid={!!getError('formData', 'accountNo', errors)}
                          errorMessage={
                            getError('formData', 'accountNo', errors)
                            ? t("account-number-required")
                            : undefined
                          }
                        />
                        <Separator className="my-xs" />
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
                          // selectedKeys={countrySelected
                          //   ? new Set([countrySelected.name] as string[])
                          //   : []}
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
                                inputWrapper:"bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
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
                                inputWrapper:"bg-white border-gray-300 border-1 hover:bg-white focus-within:bg-white transition-colors",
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
                          // selectedKeys={feeSelected
                          //   ? new Set([feeSelected.description] as string[])
                          //   : []}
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
                          {Array.isArray(fees) ? fees.map((fee) =>(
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
                            />
                            <Input
                              name="intermediary_bank_address"
                              placeholder=" "
                              label={t("bank-address")}
                              autoComplete="off"
                            />
                            <Input
                              name="intermediary_swift_code"
                              placeholder=" "
                              label={t("swift-code")}
                              autoComplete="off"
                            />
                            <Input
                              name="intermediary_bank_code"
                              placeholder=" "
                              label={t("bank-code")}
                              autoComplete="off"
                            />
                             <Input
                              name="intermediary_bank_accNumber"
                              placeholder=" "
                              label={t("bank-account-number")}
                              autoComplete="off"
                            />
                            </div>
                          </CollapsibleTriggered>
                        
                        <Separator className="my-xs" />
                        <h2 className="uppercase">{t("amount-note")}</h2>
                        <div className="flex flex-row gap-sm">
                          <Input
                            isRequired
                            className=""
                            name="transferAmount"
                            label={t("ticket.transfer-amount")}
                            placeholder=" "
                            onChange={handleChange}
                            value={formData.transferAmount.toString()}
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
                            // onSelectionChange={handleSelectionFromCurrency}
                            onSelectionChange={(keys) => handleSelectionFromCurrency(keys, "fromCurrCode")}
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
                          // selectedKeys={purposeSelected
                          //   ? new Set([purposeSelected.name] as string[])
                          //   : []}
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
                          {Array.isArray(purpose) ? purpose.map((item) =>(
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
                          // selectedKeys={purposeCodeSelected
                          //   ? new Set([purposeCodeSelected.name] as string[])
                          //   : []}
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
                          onSubmit={handleSend}
                          // sending={sending}
                          >
                          {/* <SwiftConfirm 
                          swiftFormData ={{
                            sender_phone: formData.sendersPhone,
                            // curr_code: formData.fromCurrCode,
                            curr_code: "MNT",
                            rbank_swift: formData.swiftCode,
                            purpose: formData.generalPurpose,
                            description: formData.transactionNote,
                            sender_name: formData.sendersName,
                            ruser_address: formData.receiversAddress,
                            rbank_name: formData.bankName,
                            sender_email: formData.sendersEmail,
                            amount: formData.transferAmount,
                            ruser_name: formData.receiversName,
                            transfer_date: formData.transactionDate,
                            rbank_address: formData.bankAddress,
                            country_code: formData.country,
                            sender_address: formData.sendersAddress,
                            ruser_account: formData.accountNo,
                            sender_account: formData.senderAccount
                          }}
                          /> */}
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
                    isOpen = {isOpenResultModal}
                    success= {success}
                    onClose={()=>{
                      setIsOpenResultModal(false)
                  }}>
                    {success&&(
                      <ResponseSuccess
                        title={t("success")}
                      >
                        <div>
                          {successResponse}
                        </div>
                      </ResponseSuccess>
                    )}
                    {!success&&(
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
  // function removeError(name: string, errors: ZodError[] | undefined) {
  //   if (!errors) return errors;
  //   var tmpErrors = [...errors];
  //   tmpErrors.splice(
  //     errors.findIndex((error) => error.path.indexOf(name) > -1),
  //     1
  //   );
  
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

  // function removeError(name: keyof SwiftFormData, value:any,  errors: ZodError[] | undefined): ZodError[] | undefined {
  //   const fieldSchema = z.object({ [name]: SwiftFormSchema.shape[name] });
  //   const result = fieldSchema.safeParse({ [name]: value });
  //   if (!result.success) {
  //     return errors;
  //   }
  //   return errors?.filter(error => !error.path.includes(name));
  //   }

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
    console.log("fieldSchema:", fieldSchema)
    console.log("result:", result.error)
  
    // Хэрэв алдаатай байвал өмнөх алдаануудыг өөрчлөхгүй буцаана
    if (!result.success) {
      return errors;
    }
  
    // Алдаа байхгүй бол тухайн талбартай холбоотой алдааг арилгана
    return errors?.filter(
      (error) => !(error.path[0] === "formData" && error.path[1] === name)
    );
  }

