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
import AccountSelect from "./account-select";
import Separator from "@/components/atom/separator";
import { getServerSession } from "next-auth/next";
import { getSession } from 'next-auth/react'
import { fetchCountry, fetchFees, fetchPurpose, fetchPurposeCode } from "@/actions/transfer/swift";
import { BogdResponse } from "@/types";
import { AuthError, BogdError, processResponse } from "@/lib/utils";
import { useAuth } from "@/components/context/auth";
import { LuArrowDown } from "react-icons/lu";
import SubtitledData from "@/components/atom/subtitle-data";
import { ExchangeRate } from "@/lib/data/types";
import CollapsibleTriggered, { OnOpenChanged } from "@/components/molecules/collapsible-triggered";
import { doTransaction, TransactionFormResponse } from "@/actions/transfer";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { title } from "process";
import Section from "../transfer-section";
import SectionHeader from "./transfer-section-header";

const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

export default function SwiftForm({
  onSelectionChange,
}: Omit<SelectProps, "children"> & { value?: string }
){
    const t = useTranslations("transfer");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const [selectedAcct, setSelectedAcct] = useState(
        undefined as Account | undefined
    );
    const [response, formAction] = useFormState(doTransaction, initialState);
    const [mobile, setMobile] = useState('');
    const [email, setEmail] = useState('');
    const [countries, setCountries] = useState(undefined as CountryItem[] | undefined);
    const [purpose, setPurpose] = useState([] as PurposeItem[]);
    const [fees, setFees] = useState([] as SwiftFee[]);
    const [fromRate, setFromRate] = useState(0 as number);
    const [rates, setRates] = useState([] as ExchangeRate[]);
    const subData1Style = { container: "border rounded-md border-default py-xs px-md flex-1" };
    const [loading, setLoading] = useState<boolean>(false);
    const [purposeItem, setPurposeItem] = useState(undefined as PurposeItem | undefined);
    const [selectedKeys, setSelected] = useState(new Set([] as number[]));
    const [purposeCode, setPurposeCode] = useState([] as PurposeItemCode[]);
    const [purposeItemCode, setPurposeItemCode] = useState(undefined as PurposeItem | undefined);
    const [isOpen, setIsOpen] = useState(false);

 
    const [formData, setFormData] = useState({
      sendersName: '',
      sendersAddress: '',
      bankName: '',
      bankAddress: '',
      swiftCode: '',
      accountNo: '',
      receiversName: '',
      receiversAddress: '',
      bankCode: '',
      bankBranch:'',
      feeMethod: '',
      transferAmount: '', 
      transactionDate: '',
      transactionNote:'', 
      purpose: '',
      generalPurpose:'',
      subPurpose: '',
      fromCurrCode:''
    });

    const initialFormData = {
      sendersName: '',
      sendersAddress: '',
      bankName: '',
      bankAddress: '',
      swiftCode: '',
      accountNo: '',
      receiversName: '',
      receiversAddress: '',
      bankCode: '',
      bankBranch: '',
      feeMethod: '',
      transferAmount: '', 
      transactionDate: '',
      transactionNote: '', 
      purpose: '',
      generalPurpose: '',
      subPurpose: '',
      fromCurrCode: ''
    };
    const handleOnPress = () =>{
      const body = {
        // password,
        // from_acc: fromAccount,
        // from_curr_code: fromCurrCode,
        // from_amount: fromAmount,
        // from_rate: fromRate,
        // to_acc: toAccount,
        // to_curr_code: toCurrCode,
        // to_amount: toAmount,
        // to_rate: toRate,
        // description,
        // cust_phone: custPhone,
      };
      console.log("bankName:", formData.bankName)
      setIsOpen(true);
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData(prevData => ({
        ...prevData,
        [name]: value
        
      }));
    };

    // const handleSubmit = (e: React.ChangeEvent<HTMLInputElement>) => {
    //   e.preventDefault();
    //   console.log('Form Data:', formData);
    //   
    // };


    useEffect(() => {
      getSession().then(session => {
        if (session?.user?.mobile) {
          setMobile(session.user.mobile);
        }
        if(session?.user?.email){
          setEmail(session.user.email);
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
      console.log("purposeItem", purposeItem?.id)
        if (purposeItem) {
          fetchPurposeCode(purposeItem.id).then((resp: any) =>{
            var purposeCode = processResponse(resp) as SwiftPurposeCodeResponse;
            setPurposeCode(purposeCode.purpose_list);
          });
        }
      }, [purposeItem]);


    

    const handleSelectionFromCurrency = (value: Selection) => {
      if(value instanceof Set){
        const temp_currency = Array.from(value)[0];
        if(temp_currency=="MNT"){
          setFromRate(1)
        }
        else{
          const temp = rates.find((item)=>item.curr_code === temp_currency);
          setFromRate(temp?.trans_buy ?? 0)
        }
      }
    }

    const handlePurposeChange = useCallback(
      (keys: Selection) => {
        if (keys instanceof Set) {
          const values = Array.from(keys.values()) as number[];
          if (values.length > 0) {
            setPurposeItem(purpose.find((a) => a.id == values[0]));
          }
          setSelected(keys as Set<number>);
        }
        
      },
      [purpose]
    );
    // const handlePurposeCodeChange = useCallback(
    //   (code: Selection) => {
    //     if (code instanceof Set) {
    //       const values = Array.from(code.values()) as number[];
    //       if (values.length > 0) {
    //         setPurposeItemCode(purposeCode.find((a) => a.id == values[0]));
    //       }
    //       setSelectedCode(code as Set<number>);
    //     }
        
    //   },
    //   [purposeCode]
    // );

    const handleReset = () => {
      setFormData(initialFormData);
      setSelectedAcct(undefined);
      // setCountries(undefined);
      // setPurpose([]);
      // setFees([]);
      // setPurposeCode([]);
      // setPurposeItem(undefined);
      
    };
    const handleOnModalSubmit = () => {
    }
    const handleClose = () => {
      setIsOpen(false);
    }
    return (
        <div className="flex flex-row gap-md justify-center">
            <div className="w-[36rem]">
                <form>
                    <div className="flex flex-col gap-sm">
                      <h2 className="uppercase">{t("outgoing-account")}</h2>
                      <div className="flex flex-row gap-sm">
                          <AccountSelect
                              isRequired
                              aria-label = {t("account")}
                              name="account"
                              errorMessage={
                                  getError("account", errors) ? t("choose-account") : undefined
                              }
                              onSelectionChange={(accts) => {
                                  setErrors(removeError("account", errors));
                                  if(accts.length > 0) setSelectedAcct(accts[0]);
                                  else setSelectedAcct(undefined)
                              }}
                              isInvalid = {!!getError("account", errors)}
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
                          name="sendersName"
                          label={t("senders-name")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.sendersName}
                          autoComplete="off"
                        />

                          <div className="flex flex-col sm:flex-row items-start gap-sm">
                            <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-phone")}>{mobile}</SubtitledData>
                            <input type="hidden" name="sendersPhone" value={mobile} />
                            <SubtitledData reversed classNames={subData1Style} subtitle={t("senders-email")}>{email}</SubtitledData>
                            <input type="hidden" name="sendersEmail" value={email}/>
                          </div>
                        <Input
                          name="sendersAddress"
                          label={t("senders-address")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.sendersAddress}
                          autoComplete="off"
                          
                        />
                        <Separator className="my-xs" />
                        <h2 className="uppercase">{t("receiver-bank-information")}</h2>
                        <Input
                          name="bankName"
                          label={t("bank-name")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.bankName}
                          autoComplete="off"
                        />
                        <Input
                          name="bankAddress"
                          label={t("bank-address")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.bankAddress}
                          autoComplete="off"
                        />
                        <Input
                          name="swiftCode"
                          label={t("swift-code")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.swiftCode}
                          autoComplete="off"
                        />
                        <Input
                          name="accountNo"
                          label={t("account-no")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.accountNo}
                          autoComplete="off"
                        />
                        <Separator className="my-xs" />
                        <h2 className="uppercase">{t("receiver")}</h2>
                        <Input
                          name="receiversName"
                          label={t("receivers-name")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.receiversName}
                          autoComplete="off"
                        />
                        <Input
                          name="receiversAddress"
                          label={t("receivers-address")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.receiversAddress}
                          autoComplete="off"
                        />
                        <Select
                          placeholder={t("choose")}
                          aria-label={`select account`}
                          classNames={{
                            trigger: "bg-content2 w-352 min-w-[352px]",
                          }}
                          selectorIcon={<LuArrowDown size={"1rem"} />}
                          isLoading={!countries}
                        >
                         {/* {Array.isArray(countries ) && countries.map((item) =>(
                          <SelectItem>
                            {item.name}
                          </SelectItem>
                         )) || []} */}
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
                          aria-label={`select account`}
                          placeholder={t("choose")}
                          classNames={{
                            trigger: "bg-content2 w-352 min-w-[352px]",
                          }}
                          isLoading={!fees}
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
                            className=""
                            name="transferAmount"
                            label={t("ticket.transfer-amount")}
                            placeholder=" "
                            onChange={handleChange}
                            value={formData.transferAmount}
                            autoComplete="off"
                            type="number"
                          />
                          <CurrencySelect
                            onSelectionChange={handleSelectionFromCurrency}
                            label={t("ticket.transfer-currency")}
                            value={formData.fromCurrCode}
                            classNames={{
                              base: "flex-none w-32",
                            }}
                          />
                        </div>
                        <Input
                          name="transactionDate"
                          label={t("transaction-date")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.transactionDate}
                          autoComplete="off"
                          type="date"
                          
                        />
            
                        <Input
                          name="transactionNote"
                          label={t("transaction-note")}
                          placeholder=" "
                          onChange={handleChange}
                          value={formData.transactionNote}
                          autoComplete="off"
                        />
                        <Separator className="my-xs" />
                        <h2 className="uppercase">{t("purpose")}</h2>
                        <Select                          
                          aria-label={`select account`}
                          placeholder={t("choose")}
                          selectedKeys={selectedKeys}
                          classNames={{
                            trigger: "bg-content2 w-352 min-w-[352px]",
                          }}
                          onSelectionChange={handlePurposeChange}
                          isLoading={!purpose}
                        >
                          {Array.isArray(purpose) ? purpose.map((item) =>(
                          <SelectItem key={item.id}>
                            {item.name}
                          </SelectItem>
                         )) : []}
                        </Select>
                        <Select
                          placeholder={t("choose")}
                          aria-label={`select account`}
                          classNames={{
                            trigger: "bg-content2 w-352 min-w-[352px]",
                          }}
                          
                          selectorIcon={<LuArrowDown size={"1rem"} />}
                          // selectedKeys={selectedCode}
                          // onSelectionChange={handlePurposeCodeChange}
                          // isLoading={!purposeCode}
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
                            <SubmitButton
                              className="flex-1"
                              color="primary"
                              onPress={handleOnPress}
                            >
                              {t("transfer")}
                            </SubmitButton>
                          </div>
                      </div>
                </form>
                <ConfirmOtpModal
                          header={"title"}
                          onClose={handleClose}
                          onSubmit={handleOnModalSubmit}
                          isOpen={isOpen}
                          >
                          <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
                            <Section>
                              <SectionHeader>{t("outgoing-account")}</SectionHeader>
                              <Panel>
                                <Subtitle>{t("outgoing-account")}</Subtitle>
                                <Title>{selectedAcct?.account_no}</Title>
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

function getError(name: string, errors: ZodError[] | undefined) {
    if (!errors) return undefined;
    return errors.find((error) => error.path.indexOf(name) > -1);
  }
  function removeError(name: string, errors: ZodError[] | undefined) {
    if (!errors) return errors;
    var tmpErrors = [...errors];
    tmpErrors.splice(
      errors.findIndex((error) => error.path.indexOf(name) > -1),
      1
    );
  
    return tmpErrors;
  }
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
  

//  const PurposeCode = (code) => {
//   const [purpose, setPurpose] = useState(undefined as PurposeItemCode[] | undefined);
//   useEffect(() => {
//     fetchPurposeCode(code)
//     .then((rsp) => {
//       var purposeCode = processResponse(rsp) as SwiftPurposeCodeResponse;
//       setPurpose(purposeCode.purpose_list);
//     });
//   },[code])
   
//  };
