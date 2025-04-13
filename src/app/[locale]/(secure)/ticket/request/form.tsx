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
import { Image } from "@heroui/react";
import MoneySpan from "@/components/atom/money-span";
export default function TicketForm({
  exrates,
  ...props
}: {
  exrates?: Array<ExchangeRate>;
}){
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

    const [isOpen, setIsOpen] = useState(false);

    const format = useFormatter();
    const t = useTranslations("transfer");

    useEffect(() => {
      if (!exrates) {
        fetchExchangeRates().then((rsp) => {
          setRates(processResponse(rsp));
        });
      } else {
        setRates(exrates);
      }
      // eslint-disable-next-line
    }, []);
    // useEffect(() => {
    //   if (fromAmount==0&&toAmount!=0) {
    //     if()
    //   } else {
    //     setRates(exrates);
    //   }
    //   // eslint-disable-next-line
    // }, [fromAccount,toAccount]);

    const handleSelectionAccount = (accts: any) => {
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
    const handleSelectionFromCurrency = (value: Selection) => {
      console.log("value",value);
      if(value instanceof Set){
        console.log("Array.from(value)[0]", Array.from(value)[0]);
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
    const handleSelectionToCurrency = (value: Selection) => {
      console.log("value",value);
      if(value instanceof Set){
        console.log("Array.from(value)[0]", Array.from(value)[0]);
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
      const _iban = "MN" + value;
      setIban(_iban.toUpperCase());
      if (confirmIban(_iban)) {
        customerName(_iban)
        .then(rsp => {
          if (rsp) {
            setToCurrCode(rsp.curr_code);
            setToAccount(_iban);
            setToAccountName(rsp.customer_name);
            console.log("rsp.curr_code::",rsp.curr_code)
            if(rsp.curr_code==="MNT"){
              setToRate(1)
            }
            else{
              console.log("rsp.curr_code::",rsp.curr_code)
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
      const numberValue = parseFloat(value);
      setFromAmount(numberValue);
      setToAmount((numberValue/toRate)*fromRate)
    }
    const handleChangeToAmount = (value: string) => {
      const numberValue = parseFloat(value);
      setFromAmount((numberValue*toRate)/fromRate)
      setToAmount(parseFloat(value));
    }
    const handleChangeFromRate = (value: string) => {
      const numberValue = parseFloat(value);
      if(fromCurrCode==="MNT"){
      }
      else {
        setFromRate(numberValue);
        setToAmount((numberValue*toAmount)/fromRate)
      }
    }
    const handleChangeToRate = (value: string) => {
      const numberValue = parseFloat(value);
      if(toCurrCode==="MNT"){
      }
      else {
        setToRate(numberValue);
        setFromAmount((numberValue*fromAmount)/toRate)
      }
    }
    const handleOnPress = () =>{
      const body = {
        password,
        from_acc: fromAccount,
        from_curr_code: fromCurrCode,
        from_amount: fromAmount,
        from_rate: fromRate,
        to_acc: toAccount,
        to_curr_code: toCurrCode,
        to_amount: toAmount,
        to_rate: toRate,
        description,
        cust_phone: custPhone,
      };
      setIsOpen(true); return;
      // const body = {
      //   password,
      //   from_acc: fromAccount,
      //   from_curr_code: fromCurrCode,
      //   from_amount: fromAmount,
      //   from_rate: fromRate,
      //   to_acc: toAccount,
      //   to_curr_code: toCurrCode,
      //   to_amount: toAmount,
      //   to_rate: toRate,
      //   description,
      //   cust_phone: custPhone,
      // };
      // console.log("body:",body)
      // requestTicket(body)
      //   .then(response => {
      //   console.log("response. data:",response.data.data?.deal_code);
      //   console.log("response. message:",response.data.message)
      // }).catch(console.log)
    }
    const handleOnModalSubmit = () => {
    }
    const handleClose = () => {
      setIsOpen(false);
    }
    return(
      <div className="basis-2/3 bg-background p-md">
        <div className="pb-sm font-bold text-lg">
          {t("ticket.foreign-exchange")}
        </div>
        <div className="flex flex-row gap-md">
          <div className="flex flex-col gap-md">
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
              className="w-[22rem] h-full"
            />
            <CurrencySelect
              onSelectionChange={handleSelectionFromCurrency}
              label={t("ticket.transfer-currency")}
              value={fromCurrCode}
            />
            <Input
              isRequired
              name="amount"
              label={t("ticket.transfer-amount")}
              placeholder="0.00"
              type="number"
              value={fromAmount.toString()}
              onValueChange={handleChangeFromAmount}
            />
            <Input
              isRequired
              name="rate"
              label={t("ticket.transfer-rate")}
              placeholder="0.00"
              type="number"
              value={fromRate?.toString()}
              onValueChange={handleChangeFromRate}
            />
          </div>
          <div className="flex flex-col gap-md">
            <Input
              startContent={<div className="pointer-events-none flex items-center">
              <span className="text-default-400 text-small">MN</span>
              </div>}
              placeholder="000000000000000000"
              name="iban"
              label={t("receivers-account")}
              value={iban.replace(/^[a-zA-Z]{2}/g, '')}
              onValueChange={handleToAccountChange}
            />
            <CurrencySelect
              onSelectionChange={handleSelectionToCurrency}
              label={t("receivers-currency")}
              value={toCurrCode}
            />
            <Input
              isRequired
              name="toAmount"
              label={t("ticket.receivers-amount")}
              placeholder="0.00"
              type="number"
              value={toAmount.toString()}
              onValueChange={handleChangeToAmount}
            />
            <Input
              isRequired
              name="rate"
              label={t("ticket.receivers-rate")}
              placeholder="0.00"
              type="number"
              value={toRate?.toString()}
              onValueChange={handleChangeToRate}
            />
          </div>
          <div className="flex flex-col gap-md">
            <Input
              isDisabled
              label={t("receivers-account-name")}
              value={toAccountName}
            />
            <Input
              name="description"
              label={t("transaction-description")}
              placeholder=" "
              onValueChange={setDescription}
              value={description}
            />
            <Input
              name="cust_phone"
              label={t("ticket.contact-number")}
              placeholder=" "
              onValueChange={setCustPhone}
              value={custPhone}
            />
            <SubmitButton
                className="flex-1"
                color="primary"
                onPress={handleOnPress}
            >
              send
            </SubmitButton>
            <ConfirmOtpModal
              header={"title"}
              onClose={handleClose}
              onSubmit={handleOnModalSubmit}
              isOpen={isOpen}
            >
              <div className="flex flex-col gap-md rounded border-1 p-lg border-content4 bg-content1">
                <Section>
                  <SectionHeader>{t("receiving-info")}</SectionHeader>
                  <Panel>
                    <Subtitle>Шилжүүлэх данс</Subtitle>
                    <Title>{fromAccount}</Title>
                  </Panel>
                  <div className="gap-sm flex flex-row">
                    <Panel className="flex-1">
                      <Subtitle>Шилжүүлэх дүн</Subtitle>
                      <Title>{fromAmount} {fromCurrCode}</Title>
                    </Panel>
                    <Panel>
                      <Subtitle>Шилжүүлэх ханш</Subtitle>
                      <Title>{fromRate}</Title>
                    </Panel>
                  </div>
                </Section>
                <Separator />
                <Section>
                  <SectionHeader>Хүлээн авах</SectionHeader>
                  <Panel>
                    <Subtitle>Хүлээн авах данс</Subtitle>
                    <Title>{toAccount}</Title>
                    <Title>{toAccountName}</Title>
                  </Panel>
                  <div className="gap-sm flex flex-row">
                    <Panel className="flex-1">
                      <Subtitle>Хүлээн авах дүн</Subtitle>
                      <Title>{toAmount} {toCurrCode}</Title>
                    </Panel>
                    <Panel>
                      <Subtitle>Хүлээн авах ханш</Subtitle>
                      <Title>{toRate}</Title>
                    </Panel>
                  </div>
                </Section>
                <Separator />
                <Section>
                  <SectionHeader>Шилжүүлэх мэдээлэл</SectionHeader>
                  <Panel>
                    <Subtitle>утга</Subtitle>
                    <Title>
                      {description !== "" ? description : ""}
                    </Title>
                  </Panel>
                  <Panel>
                    <Subtitle>утас</Subtitle>
                    <Title>
                      {custPhone}
                    </Title>
                  </Panel>
                </Section>
              </div>
            </ConfirmOtpModal>
          </div>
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

