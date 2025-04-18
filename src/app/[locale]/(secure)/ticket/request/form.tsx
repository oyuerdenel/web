"use client"
import { fetchExchangeRates } from "@/actions/public";
import { customerName, transfer } from "@/actions/transfer";
import { CurrencySelect, Input, SubmitButton } from "@/components/atom";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { AccountSelect } from "@/components/page/transfer";
import { Account, ExchangeRate } from "@/lib/data/types";
import { confirmIban } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { useFormatter, useTranslations } from "next-intl";
import { ReactNode, useEffect, useState } from "react";
import Section from "@/components/page/transfer-section";
import SectionHeader from "@/components/page/transfer/transfer-section-header";
import Separator from "@/components/atom/separator";
import { Image, Modal } from "@heroui/react";
import IbanInput from "@/components/molecules/iban-input";
import z from 'zod';
import { requestTicket } from "@/actions/ticket/history";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { Table, TableBody, TableHeader } from "@/components/ui/table";
export default function TicketForm(){

    const fromAmountSchema = z.string().refine((val) => Number(val) > 0, {message: 'Тэгээс их дүн оруулна уу',})
    const toAmountSchema = z.string().refine((val) => Number(val) > 0, {message: 'Тэгээс их дүн оруулна уу',})
    const fromRateSchema = z.string().refine((val) => Number(val) > 0, {message: 'Тэгээс их дүн оруулна уу',})
    const toRateSchema = z.string().refine((val) => Number(val) > 0, {message: 'Тэгээс их дүн оруулна уу',})
    const descriptionSchema = z.string().min(1, { message: 'Заавал бөглөнө үү' })
    const phoneSchema = z.string().min(1, { message: 'Заавал бөглөнө үү' }).regex(/^\d{8}$/, { message: 'Утасны дугаар 8 оронтой байх ёстой' });
    const fromAccountSchema = z.custom<Account>((val) => !!val, {message: "Заавал бөглөнө үү"});
    const toAccountSchema = z.string().min(1, { message: 'Заавал бөглөнө үү' })
    const [errors, setErrors] = useState<{ [key: string]: string | null }>({});
    const validate = (key: string, val: string, schema: z.ZodType<any>) => {
      const result = schema.safeParse(val);
      setErrors(prev => ({
        ...prev,
        [key]: result.success ? null : result.error.errors[0].message,
      }));
    };

    const [fromAccount, setFromAccount] = useState(("" as string));
    const [fromCurrCode, setFromCurrCode] = useState(("" as string));
    const [fromAmount, setFromAmount] = useState(0 as number);
    const [fromRate, setFromRate] = useState(0 as number);
    const [toAccount, setToAccount]=useState(("" as string));
    const [toCurrCode, setToCurrCode] = useState(("" as string));
    const [toAmount, setToAmount] = useState(0 as number);
    const [toRate, setToRate] = useState(0 as number);
    const [password, setPassword]=useState(("" as string));
    const [description, setDescription] = useState(("" as string));
    const [custPhone, setCustPhone]=useState(("" as string));

    const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
    const [iban, setIban] = useState(("" as string));
    const [toAccountName, setToAccountName]=useState(("" as string));
    const [rates, setRates] = useState([] as ExchangeRate[]);
    const [selectedCurrency, setSelectedCurrency] = useState(null as ExchangeRate | null);
    const [sending, setSending] = useState(false);
    const [errorResponse, setErrorResponse]= useState("");
    const [successResponse, setSuccessResponse]= useState("");
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [success, setSuccess] = useState(false);
    const format = useFormatter();
    const t = useTranslations("transfer");

    useEffect(() => {
      fetchExchangeRates().then((rsp) => {
        setRates(processResponse(rsp));
      });
      // eslint-disable-next-line
    }, []);
    useEffect(() => {
      if (fromAmount > 0) {
        setToAmount((fromAmount * fromRate) / toRate);
      }
    }, [toAccount]);
    useEffect(() => {
      if (toAmount > 0) {
        setFromAmount((toAmount / fromRate) * toRate);
      }
    }, [fromAccount]);
    const handleSelectionAccount = (accts: any) => {
      validate("fromAccount", accts, fromAccountSchema)
      if (accts.length > 0){
        setSelectedAcct(accts[0]);
        setFromAccount(accts[0].account_no);
        setFromCurrCode(accts[0].currency);
        if(accts[0].currency==="MNT"){
          setFromRate(1)
        }
        else{
          const temp = rates.find((item)=>item.curr_code === accts[0].currency);
          setSelectedCurrency(temp ?? null)
          setFromRate(temp?.trans_buy ?? 0)
        }
      }
      else{
        setSelectedAcct(undefined);
        setFromAccount("");
        setFromCurrCode("");
      }
    }
    const reset = () => {
      setFromAccount("");
      setFromCurrCode("");
      setFromAmount(0);
      setFromRate(0);
      setToAccount("");
      setToAccountName("");
      setToCurrCode("");
      setToRate(0);
      setToAmount(0);
      setDescription("");
      setCustPhone("");
      setPassword("");
      setSelectedAcct(undefined);
      setIban("")
    };
    const handleSelectionFromCurrency = (value: Selection) => {
      if(value instanceof Set){
        const temp_currency = Array.from(value)[0];
        setFromCurrCode(temp_currency);
        if(temp_currency=="MNT"){
          setFromRate(1)
        }
        else{
          const temp = rates.find((item)=>item.curr_code === temp_currency);
          setFromRate(temp?.trans_buy ?? 0)
        }
      }
    }
    const handleSelectionToCurrency = (value: Selection) => {
      if(value instanceof Set){
        const temp_currency = Array.from(value)[0];
        if(temp_currency=="MNT"){
          setToRate(1)
        }
        else{
          const temp = rates.find((item)=>item.curr_code === temp_currency);
          setToRate(temp?.trans_buy ?? 0)
        }
      }
    }
    const handleToAccountChange = (value: string) => {
      validate("toAccount", value, toAccountSchema);
      const _iban =  value;
      setIban(_iban.toUpperCase());
      if (confirmIban(_iban)) {
        customerName(_iban)
        .then(rsp => {
          if (rsp) {
            setToCurrCode(rsp.curr_code);
            setToAccount(_iban);
            setToAccountName(rsp.customer_name);
            if(rsp.curr_code==="MNT"){
              setToRate(1)
            }
            else{
              const temp = rates.find((item)=>item.curr_code === rsp.curr_code);
              setSelectedCurrency(temp ?? null)
              setToRate(temp?.trans_sell ?? 0)
            }
          } else {
            setToCurrCode("");
            setToAccount("")
            setToAccountName("");
          }
        })
      }
    }
    const handleChangeFromAmount = (value: string) => {
      validate("fromAmount",value, fromAmountSchema);
      const numberValue = parseFloat(value);
      setFromAmount(numberValue);
      const tempToAmount = (numberValue/toRate)*fromRate ;
      validate("toAmount", tempToAmount.toString() , toAmountSchema);
      setToAmount(tempToAmount);
    }
    const handleChangeToAmount = (value: string) => {
      validate("toAmount",value, toAmountSchema);
      const numberValue = parseFloat(value);
      setToAmount(numberValue);
      const tempFromAmount = ((numberValue*toRate)/fromRate);
      validate("fromAmount", tempFromAmount.toString(), fromAmountSchema);
      setFromAmount(tempFromAmount);
    }
    const handleChangeFromRate = (value: string) => {
      validate("fromRate",value,fromRateSchema);
      const numberValue = parseFloat(value);
      if(fromCurrCode==="MNT"){
      }
      else {
        setFromRate(numberValue);
        setToAmount((fromAmount*numberValue)*toRate)
      }
    }
    const handleChangeToRate = (value: string) => {
      validate("toRate",value,toRateSchema);
      const numberValue = parseFloat(value);
      if(toCurrCode==="MNT"){
      }
      else {
        setToRate(numberValue);
        setToAmount((fromAmount/numberValue)*fromRate)
      }
    }
    const handleOnPress = () =>{
      const phoneValid = phoneSchema.safeParse(custPhone);
      const descValid = descriptionSchema.safeParse(description);
      const fromAmountValid = fromAmountSchema.safeParse(fromAmount.toString());
      const toAmountValid = toAmountSchema.safeParse(toAmount.toString());
      const fromAccountValid = fromAccountSchema.safeParse(fromAccount);
      const toAccountValid = toAccountSchema.safeParse(toAccount);
      const fromRateValid = fromRateSchema.safeParse(fromRate.toString());
      const toRateValid = toRateSchema.safeParse(toRate.toString());
      setErrors({
        cust_phone: phoneValid.success ? null : phoneValid.error.errors[0].message,
        description: descValid.success ? null : descValid.error.errors[0].message,
        fromAmount: fromAmountValid.success ? null : fromAmountValid.error.errors[0].message,
        toAmount: toAmountValid.success ? null : toAmountValid.error.errors[0].message,
        fromAccount : fromAccountValid.success ? null : fromAccountValid.error.errors[0].message,
        toAccount : toAccountValid.success ? null : toAccountValid.error.errors[0].message,
        fromRate : fromRateValid.success ? null : fromRateValid.error.errors[0].message,
        toRate : toRateValid.success ? null : toRateValid.error.errors[0].message
      });
      if (!phoneValid.success || !descValid.success || !fromAmountValid.success || !toAmountValid.success || !fromAccountValid.success || !toAccountValid.success || !toRateValid.success || !fromAccountValid.success) {
        return;
      }

      setIsOpenConfirmModal(true);
    }
    const handleConfirmModal = (password: string, otp?: string) => {
      setSending(true);
      const body = {
        password: password,
        from_acc: fromAccount,
        from_curr_code: fromCurrCode,
        from_amount: fromAmount,
        from_rate: fromRate,
        to_acc: toAccount,
        to_curr_code: toCurrCode,
        to_amount: toAmount,
        to_rate: toRate,
        description: description,
        cust_phone: custPhone,
      };
      const body_with_password = {...body, password : password || otp};
      // @ts-ignore
      requestTicket(body_with_password)
        .then(response => {
            setSuccessResponse(response.data.deal_code);
            setIsOpenConfirmModal(false);
            setSuccess(true);
            setIsOpenResultModal(true);
            reset();
      }).catch((e) => {
        if (e instanceof Error) {
          setErrorResponse(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setErrorResponse(e as string);
          toast.error(e as string);
        }
      })
      .finally(() => {
        setSending(false);
      });
    }
    const handleConfirmModalClose = () => {
      setIsOpenConfirmModal(false);
    }
    return(
      <div className="bg-background p-md max-w-[600px] w-full rounded-lg">
        <div className="pb-sm font-bold text-lg">
          {t("ticket.foreign-exchange")}
        </div>
        <div className="flex flex-col gap-md">
          <div className="flex flex-col gap-md basis-1/2">
            <div>{t("sender")}</div>
            <div className="flex flex-row gap-md">
              <AccountSelect
                isRequired
                aria-label={t("outgoing-account")}
                name="send_account_no"
                onSelectionChange={handleSelectionAccount}
                selectedKeys={
                  selectedAcct
                    ? new Set([selectedAcct.account_no] as string[])
                    : []
                }
                useFilter={false}
                classNames={{
                  trigger: "h-full",
                  mainWrapper:"h-full"
                }}
                isInvalid={!!errors.fromAccount}
                errorMessage={errors.fromAccount || ""}
              />
              <CurrencySelect
                onSelectionChange={handleSelectionFromCurrency}
                label={t("ticket.currency")}
                value={fromCurrCode}
                className="w-[100px]"
              />
            </div>
            <div className="flex flex-row gap-md">
              <Input
                name="fromAmount"
                label={t("ticket.transfer-amount")}
                placeholder="0.00"
                type="number"
                value={fromAmount.toString()}
                // value={
                //   format.number(fromAmount, {
                //     maximumFractionDigits: 2,
                //   }) + (String(fromAmount).endsWith(".") ? "." : "")
                // }
                endContent={fromCurrCode}
                onValueChange={handleChangeFromAmount}
                classNames={{
                  base: "grow",
                }}
                isInvalid={!!errors.fromAmount}
                errorMessage={errors.fromAmount || ""}
              />
              <Input
                isRequired
                name="fromRate"
                label={t("ticket.rate")}
                placeholder="0.00"
                type="number"
                value={fromRate?.toString()}
                onValueChange={handleChangeFromRate}
                className="w-[100px]"
                isInvalid={!!errors.fromRate}
                errorMessage={errors.fromRate || ""}
              />
            </div>
          </div>
          <div>{t("receiver")}</div>
          <div className="flex flex-col gap-md basis-1/2">
            <div className="flex flex-row items-start gap-md">
              <div className="flex flex-col flex-1 gap-md">
                <IbanInput
                  name="iban"
                  label={t("receivers-account")}
                  value={iban}
                  onValueChange={handleToAccountChange}
                  isInvalid={!!errors.toAccount}
                  errorMessage={errors.toAccount}
                />
              </div>
              <CurrencySelect
                onSelectionChange={handleSelectionToCurrency}
                label={t("ticket.currency")}
                value={toCurrCode}
                className="w-[100px] h-full"
              />
            </div>
            <Input
              disabled
              name="toAccountName"
              label={t("receivers-account-name")}
              placeholder=" "
              value={toAccountName.toString()}
            />
            <div className="flex flex-row items-start gap-md">
              <Input
                isRequired
                name="toAmount"
                label={t("ticket.receivers-amount")}
                placeholder="0.00"
                type="number"
                value={toAmount.toString()}
                onValueChange={handleChangeToAmount}
                endContent={toCurrCode}
                classNames={{
                  base: "grow",
                }}
                isInvalid={!!errors.toAmount}
                errorMessage={errors.toAmount || ""}
              />
              <Input
                isRequired
                name="toRate"
                label={t("ticket.rate")}
                placeholder="0.00"
                type="number"
                value={toRate?.toString()}
                onValueChange={handleChangeToRate}
                className="w-[100px]"
                isInvalid={!!errors.toRate}
                errorMessage={errors.toRate || ""}
              />
            </div>
          </div>
          <div>{t("transfer-info")}</div>
          <Input
            name="description"
            label={t("transaction-description")}
            placeholder=" "
            onValueChange={(value) => {
              setDescription(value);
              validate("description", value, descriptionSchema);
            }}
            value={description}
            isInvalid={!!errors.description}
            errorMessage={errors.description || ""}
          />
          <Input
            name="cust_phone"
            label={t("ticket.contact-number")}
            placeholder=" "
            onValueChange={(value) => {
              setCustPhone(value);
              validate("cust_phone", value, phoneSchema);
            }}
            value={custPhone}
            isInvalid={!!errors.cust_phone}
            errorMessage={errors.cust_phone || ""}
          />
          <SubmitButton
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
            <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
              <Section>
                <SectionHeader>{t("sender")}</SectionHeader>
                <Panel>
                  <Subtitle>{t("outgoing-account")}</Subtitle>
                  <Title>{fromAccount}</Title>
                </Panel>
                <div className="gap-sm flex flex-row">
                  <Panel className="flex-1">
                    <Subtitle>{t("ticket.transfer-amount")}</Subtitle>
                    <Title>{fromAmount} {fromCurrCode}</Title>
                  </Panel>
                  <Panel>
                    <Subtitle>{t("ticket.outgoing-rate")}</Subtitle>
                    <Title>{fromRate}</Title>
                  </Panel>
                </div>
              </Section>
              <Separator />
              <Section>
                <SectionHeader>{t("receiver")}</SectionHeader>
                <Panel>
                  <Subtitle>{t("receivers-account")}</Subtitle>
                  <Title>{toAccount}</Title>
                  <Title>{toAccountName}</Title>
                </Panel>
                <div className="gap-sm flex flex-row">
                  <Panel className="flex-1">
                    <Subtitle>{t("ticket.receivers-amount")}</Subtitle>
                    <Title>{toAmount} {toCurrCode}</Title>
                  </Panel>
                  <Panel>
                    <Subtitle>{t("ticket.receiving-rate")}</Subtitle>
                    <Title>{toRate}</Title>
                  </Panel>
                </div>
              </Section>
              <Separator />
              <Section>
                <SectionHeader>{t("transfer-info")}</SectionHeader>
                <Panel>
                  <Subtitle>{t("transaction-description")}</Subtitle>
                  <Title>
                    {description !== "" ? description : ""}
                  </Title>
                </Panel>
                <Panel>
                  <Subtitle>{t("ticket.contact-number")}</Subtitle>
                  <Title>
                    {custPhone}
                  </Title>
                </Panel>
              </Section>
            </div>
            {
              errorResponse && (
                <span>{errorResponse}</span>
              )
            }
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
              <ResponseFailed title={t("failed")}>{errorResponse}</ResponseFailed>
            )}
          </ResponseModal>
        </div>
      </div>
    )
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

function Subtitle({ children }: { children: ReactNode }) {
  return (
    <span className="text-content6 text-sm font-medium">
      {children || "\u00A0"}
    </span>
  );
}

function Title({ children }: { children: ReactNode }) {
  return <span className="font-semibold">{children || "\u00A0"}</span>;
}

