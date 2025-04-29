"use client"
import { fetchExchangeRates } from "@/actions/public";
import { customerName } from "@/actions/transfer";
import { Input, SubmitButton } from "@/components/atom";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { AccountSelect } from "@/components/page/transfer";
import { Account, CustomerNameResponse, ExchangeRate } from "@/lib/data/types";
import { AuthError, BogdError, confirmIban, ErrorCode, errorResponse } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import IbanInput from "@/components/molecules/iban-input";
import z from 'zod';
import { requestTicket, TicketFormResponse } from "@/actions/ticket/history";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { TicketFormData, TicketFormSchema } from "@/types/transfer";
import TicketConfirmModal from "./confirm-detail";
import ConfirmDetail from "./confirm-detail";
export default function TicketForm(){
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
    const [sending, setSending] = useState(false);
    const [errorFormResponse, setErrorFormResponse]= useState("");
    const [successResponse, setSuccessResponse]= useState("");
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [success, setSuccess] = useState(false);
    const t = useTranslations("transfer");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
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
      setErrors(prevErrors => removeError("fromAccount", accts[0], prevErrors));
      if (accts.length > 0){
        setSelectedAcct(accts[0]);
        setFromAccount(accts[0].account_no);
        setFromCurrCode(accts[0].currency);
        if(accts[0].currency==="MNT"){
          setErrors(prevErrors => removeError("fromRate", 1, prevErrors));
          setFromRate(1);
        }
        else{
          const temp = rates.find((item)=>item.curr_code === accts[0].currency);
          setErrors(prevErrors => removeError("fromRate", temp?.trans_buy, prevErrors));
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
    const handleToAccountChange = (value: string) => {
      setErrors(prevErrors => removeError("toAccount", value, prevErrors));
      const _iban =  value;
      setIban(_iban.toUpperCase());
      if (confirmIban(_iban)) {
        customerName(_iban)
        .then((rsp) => {
          const resp = processResponse(rsp) as CustomerNameResponse;
          if (resp) {
            setToCurrCode(resp.curr_code);
            setToAccount(_iban);
            setToAccountName(resp.customer_name);
            if (resp.curr_code === "MNT") {
              setErrors(prevErrors => removeError("toRate", 1, prevErrors));
              setToRate(1);
            } else {
              const temp = rates.find((item) => item.curr_code === resp.curr_code);
              setErrors(prevErrors => removeError("toRate", temp?.trans_buy, prevErrors));
              setToRate(temp?.trans_sell ?? 0);
            }
          } else {
            setToCurrCode("");
            setToAccount("");
            setToAccountName("");
          }
        })
        .catch((e) => {
          if (e instanceof Error) {
            toast.error(e.message);
          } else if (!!e) {
            toast.error(e as string);
          }
        });
      }
    }
    const handleChangeFromAmount = (value: string) => {
      const numberValue = parseFloat(value);
      setErrors(prevErrors => removeError("fromAmount", numberValue, prevErrors));
      setFromAmount(numberValue);
      // var tempToAmount = (numberValue/toRate)*fromRate ;
      // if (!isFinite(tempToAmount)) {
      //   tempToAmount = 0;
      // }
      // setErrors(prevErrors => removeError("toAmount", tempToAmount, prevErrors));
      // setToAmount(tempToAmount);
      if (fromRate==0){
        if (toAmount==0 || toRate==0) return;
        setFromRate((toRate*toAmount)/numberValue);
      }
      else if (toRate==0){
        if (fromRate==0 || toAmount==0) return;
        setToRate((numberValue*fromRate)/toAmount);
      }
      else if (toAmount==0){
        if (fromRate==0 || toRate==0) return;
        setToAmount((numberValue*fromRate)/toRate);
      }
      else setToAmount((numberValue*fromRate)/toRate);
    }
    const handleChangeToAmount = (value: string) => {
      const numberValue = parseFloat(value);
      setErrors(prevErrors => removeError("toAmount", numberValue, prevErrors));
      setToAmount(numberValue);
      // var tempFromAmount = ((numberValue*toRate)/fromRate);
      // if (!isFinite(tempFromAmount)) {
      //   tempFromAmount = 0;
      // }
      // setErrors(prevErrors => removeError("fromAmount", numberValue, prevErrors));
      // setFromAmount(tempFromAmount);
      if ( toRate==0 ){
        if (fromAmount==0 || fromRate==0) return;
        setToRate((fromAmount*fromRate)/numberValue);
      }
      else if ( fromAmount==0 ){
        if (fromRate==0 || toRate==0) return;
        setFromAmount((numberValue*toRate)/fromRate);
      }
      else if ( fromRate==0 ){
        if (fromAmount==0 || toRate==0) return;
        setFromRate((toRate*numberValue)/fromAmount);
      }
      else setFromAmount((numberValue*toRate)/fromRate);
    }
    const handleChangeFromRate = (value: string) => {
      const numberValue = parseFloat(value);
      setErrors(prevErrors => removeError("fromRate", numberValue, prevErrors));
      if(fromCurrCode!=="MNT"){
        setFromRate(numberValue);
        if ( fromAmount==0 ){
          if (toAmount==0 || toRate==0) return;
          setFromAmount((toAmount*toRate)/numberValue);
        }
        else if (toAmount==0){
          if (toRate==0 || fromAmount==0) return;
          setToAmount((fromAmount*numberValue)/toRate);
        }
        else if (toRate==0){
          if (fromAmount==0 || toAmount==0) return;
          setToRate((fromAmount*numberValue)/toAmount);
        }
        else setToAmount((fromAmount*numberValue)/toRate);
      }

    }
    const handleChangeToRate = (value: string) => {
      const numberValue = parseFloat(value);
      setErrors(prevErrors => removeError("toRate", numberValue, prevErrors));
      if(toCurrCode!=="MNT"){
        setToRate(numberValue);
        if (toAmount==0){
          if (fromAmount==0 || fromRate==0) return;
          setToAmount((fromRate*fromAmount)/numberValue);
        }
        else if (fromAmount==0){
          if (fromRate==0 || toAmount==0) return;
          setFromAmount((toAmount*numberValue)/fromRate);
        }
        else if (fromRate==0){
          if (fromAmount==0 || toAmount==0) return;
          setFromRate((numberValue*toAmount)/fromAmount);
        }
        else setToAmount((fromRate*fromAmount)/numberValue);
      }
    }
    const handleOnPress = () =>{
      const parse = TicketFormSchema.safeParse({fromAccount, fromAmount, fromRate, toAccount, toAmount, toRate, description, custPhone});
      if (!parse.success) {
        setErrors( parse.error.errors as ZodError[] )
      }
      else{
        setIsOpenConfirmModal(true);
      }
    }
    const handleConfirmModal = (password: string, otp?: string) => {
      setSending(true);
      const body = {
        password : password || otp,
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

      // @ts-ignore
      (requestTicket(body) as Promise<BogdResponse<TicketFormResponse>>)
        .then((data) => {
          const temp = processResponse(data) as TicketFormResponse;
          if(temp.deal_code){
            setSuccessResponse(temp.deal_code);
            setIsOpenConfirmModal(false);
            setSuccess(true);
            setIsOpenResultModal(true);
            reset();
          }
        }).catch((e) => {
          if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
            setErrors(e.data);
            setIsOpenConfirmModal(false);
            setErrorFormResponse(e.message);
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
      setIsOpenConfirmModal(false);
    }
    return(
      <div className="bg-background p-md w-full max-w-[1000px] rounded-lg">
        <div className="pb-sm font-bold text-lg">
          {t("ticket.foreign-exchange")}
        </div>
        <div className="flex flex-col gap-md">
          <div className="flex flex-row gap-lg">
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
                    trigger: "h-full ",
                    mainWrapper:"h-full"
                  }}
                  isInvalid={!!getError("fromAccount",errors)}
                  errorMessage={
                    getError("fromAccount", errors)
                    ? t("please-enter-account-no")
                    : undefined
                  }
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
                  isInvalid={!!getError("fromAmount",errors)}
                  errorMessage={
                    getError("fromAmount", errors)
                    ? t("greater-than-0-amount")
                    : undefined
                  }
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
                  isInvalid={!!getError("fromRate",errors)}
                  errorMessage={
                    getError("fromRate", errors)
                    ? t("greater-than-0-amount")
                    : undefined
                  }
                />
              </div>
              <div>{t("transfer-info")}</div>
              <Input
                name="description"
                label={t("transaction-description")}
                placeholder=" "
                onValueChange={(value) => {
                  setDescription(value);
                }}
                value={description}
              />
              <Input
                name="custPhone"
                label={t("ticket.contact-number")}
                placeholder=" "
                onValueChange={(value) => {
                  setErrors(prevErrors => removeError("custPhone", value, prevErrors));
                  setCustPhone(value);
                }}
                value={custPhone}
                isInvalid={!!getError("custPhone",errors)}
                errorMessage={
                  getError("custPhone", errors)
                  ? t("please-enter-valid-phone")
                  : undefined
                }
              />
            </div>
            <div className="flex flex-col gap-md basis-1/2">
              <div>{t("receiver")}</div>
              <div className="flex flex-row items-start gap-md">
                <div className="flex flex-col flex-1 gap-md">
                  <IbanInput
                    name="iban"
                    label={t("receivers-account")}
                    value={iban}
                    onValueChange={handleToAccountChange}
                    isInvalid={!!getError("toAccount",errors)}
                    errorMessage={
                      getError("toAccount", errors)
                      ? t("invalid-iban")
                      : undefined
                    }
                  />
                </div>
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
                  isInvalid={!!getError("toAmount",errors)}
                  errorMessage={
                    getError("toAmount", errors)
                    ? t("greater-than-0-amount")
                    : undefined
                  }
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
                  isInvalid={!!getError("toRate",errors)}
                  errorMessage={
                    getError("toRate", errors)
                    ? t("greater-than-0-amount")
                    : undefined
                  }
                />
              </div>
            </div>
          </div>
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
            <ConfirmDetail
              toAccountName={toAccountName}
              ticketFormData={{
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
              }}
            />
            {
              errorFormResponse && (
                <span>{errorFormResponse}</span>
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


function getError(name: string, errors: ZodError[] | undefined) {
  if (!errors) return undefined;
  return errors.find((error) => error.path.includes(name));
}

function removeError(name: keyof TicketFormData, value:any,  errors: ZodError[] | undefined): ZodError[] | undefined {
  const fieldSchema = z.object({ [name]: TicketFormSchema.shape[name] });
  const result = fieldSchema.safeParse({ [name]: value });
  if (!result.success) {
    return errors;
  }
  return errors?.filter(error => !error.path.includes(name));
}