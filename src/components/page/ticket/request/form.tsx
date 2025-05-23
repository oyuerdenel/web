"use client"
import { fetchExchangeRates } from "@/actions/public";
import { customerName } from "@/actions/transfer";
import { Input, SubmitButton } from "@/components/atom";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { AccountSelect } from "@/components/page/transfer";
import { Account, CustomerNameResponse, ExchangeRate } from "@/lib/data/types";
import { BogdError, confirmIban, ErrorCode, toNumber } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import IbanInput from "@/components/molecules/iban-input";
import z from 'zod';
import { requestTicket, TicketFormResponse } from "@/actions/ticket/history";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { TicketFormData, TicketFormSchema } from "@/types/transfer";
import ConfirmDetail from "./confirm-detail";
import { Spinner } from "@heroui/react";
import { FiEdit2 } from "react-icons/fi";
import { LOCAL_CURR } from "@/global";
export default function TicketForm(){
    const [fromAccount, setFromAccount] = useState(("" as string));
    const [fromCurrCode, setFromCurrCode] = useState(("" as string));
    const [fromAmount, setFromAmount] = useState(("0" as string));
    const [fromRate, setFromRate] = useState(("0" as string));
    const [toAccount, setToAccount]=useState(("" as string));
    const [toCurrCode, setToCurrCode] = useState(("" as string));
    const [toAmount, setToAmount] = useState(("0" as string));
    const [toRate, setToRate] = useState(("0" as string));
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
    const [isLoading, setIsLoading] = useState(false);
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [success, setSuccess] = useState(false);
    const t = useTranslations("transfer");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const format = useFormatter();
    const updateFormatted = (val: number) => {
      return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: 10,
        maximumFractionDigits: 10,
      }).format(val);
    }
    useEffect(() => {
      fetchExchangeRates().then((rsp) => {
        setRates(processResponse(rsp));
      });
      // eslint-disable-next-line
    }, []);
    useEffect(() => {
      handleChange("fromAmount", fromAmount);
    }, [toAccount]);
    useEffect(() => {
      handleChange("toAmount", toAmount);
    }, [fromAccount]);
    const handleSelectionAccount = (accts: any) => {
      setErrors(prevErrors => removeError("fromAccount", accts[0], prevErrors));
      if (accts.length > 0){
        setSelectedAcct(accts[0]);
        setFromAccount(accts[0].account_no);
        setFromCurrCode(accts[0].currency);
        if(accts[0].currency===LOCAL_CURR){
          setErrors(prevErrors => removeError("fromRate", 1, prevErrors));
          setFromRate("1");
        }
        else{
          const temp = rates.find((item)=>item.curr_code === accts[0].currency);
          setErrors(prevErrors => removeError("fromRate", temp?.trans_buy, prevErrors));
          setFromRate(temp?.trans_sell.toString() ?? "0");
        }
      }
      else{
        setSelectedAcct(undefined);
        setFromAccount("");
        setFromCurrCode("");
      }
    }
    const checkBank = ( value:string ) => {
      const raw = value.replace(/\s/g, "");
      const fieldSchema = z.object({ bank: TicketFormSchema.shape.bank });
      const result = fieldSchema.safeParse({ bank: value });
      if (!result.success&&raw.length>7) {
        setErrors(prev => {
          const filtered = removeError("bank", value, prev) ?? [];
          return [
            ...filtered,
            {
              code: "custom",
              path: ["bank"],
            } as ZodError,
          ];
        });
      }
      else {
        setErrors(prev => {
          return prev?.filter(error => error.path[0] !== "bank") ?? [];
        });
      }
    }
    const handleToAccountChange = (value: string) => {
      setToAccountName("");
      checkBank(value);
      setErrors(prevErrors => removeError("toAccount", value, prevErrors));
      const _iban =  value;
      setIban(_iban.toUpperCase());
      if (confirmIban(_iban)) {
        setIsLoading(true)
        customerName(_iban)
        .then((rsp) => {
          const resp = processResponse(rsp) as CustomerNameResponse;
          if (resp) {
              setToCurrCode(resp.curr_code);
              setToAccount(_iban);
              setToAccountName(resp.customer_name);
              if (resp.curr_code === LOCAL_CURR) {
                setErrors(prevErrors => removeError("toRate", 1, prevErrors));
                setToRate("1");
              } else {
                const temp = rates.find((item) => item.curr_code === resp.curr_code);
                setErrors(prevErrors => removeError("toRate", temp?.trans_buy, prevErrors));
                setToRate(temp?.trans_sell.toString() ?? "0");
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
        })
        .finally(()=>{
          setIsLoading(false);
        })
      }
    }
    const set = (
      type: ChangeType,
      value: number,
      setFn: (val: string) => void
    ) => {
      if (isFinite(value)) {
        setFn(updateFormatted(value));
        setErrors(prev => removeError(type, value, prev));
      }
    };
    type ChangeType = "fromAmount" | "toAmount" | "fromRate" | "toRate";
    const handleChange = (type: ChangeType, value: string) => {
      value = value.replace(/[^0-9.,]/g, '');
      value = value.replaceAll(",", "");
      value = value == "" ? "0" : value;

      const fromAmt = parseFloat(fromAmount);
      const toAmt = parseFloat(toAmount);
      const fromRt = parseFloat(fromRate);
      const toRt = parseFloat(toRate);

      switch (type) {
        case "fromAmount":
          setFromAmount(value);
          const numberfromAmount = parseFloat(value);
          setErrors(prev => removeError(type, numberfromAmount, prev));
          if (isNaN(numberfromAmount) || numberfromAmount === 0) return;
          if (fromRt === 0 && toAmt > 0 && toRt > 0)
            set("fromRate", ((toRt * toAmt) / numberfromAmount), setFromRate);
          else if (toRt === 0 && fromRt > 0 && toAmt > 0)
            set("toRate", ((numberfromAmount * fromRt) / toAmt), setToRate);
          else if (toAmt === 0 && fromRt > 0 && toRt > 0)
            set("toAmount", ((numberfromAmount * fromRt) / toRt), setToAmount);
          else if (toAmt > 0 && fromRt > 0 && toRt > 0 )
            set("toAmount", ((numberfromAmount * fromRt) / toRt), setToAmount);
          break;
        case "toAmount":
          setToAmount(value);
          const numbertoAmount = parseFloat(value);
          setErrors(prev => removeError(type, numbertoAmount, prev));
          if (isNaN(numbertoAmount) || numbertoAmount === 0) return;
          if (fromRt === 0 && fromAmt > 0 && toRt > 0)
            set("fromRate", ((toRt * numbertoAmount) / fromAmt), setFromRate);
          else if (toRt === 0 && fromAmt > 0 && fromRt > 0){
            set("toRate", ((fromAmt * fromRt) / numbertoAmount), setToRate);}
          else if (fromAmt === 0 && fromRt > 0 && toRt > 0)
            set("fromAmount", ((numbertoAmount * toRt) / fromRt), setFromAmount);
          else if (fromAmt>0 && fromRt > 0 && toRt > 0)
            set("fromAmount", ((numbertoAmount * toRt) / fromRt), setFromAmount);
          break;
        case "fromRate":
          if (fromCurrCode !== LOCAL_CURR) {
            setFromRate(value);
            const numberfromRate = parseFloat(value);
            setErrors(prev => removeError(type, numberfromRate, prev));
            if (toAmt === 0 && fromAmt > 0 && toRt > 0)
              set("toAmount", ((fromAmt * numberfromRate) / toRt), setToAmount);
            else if (toRt === 0 && fromAmt > 0 && toAmt > 0)
              set("toRate", ((fromAmt * numberfromRate) / toAmt), setToRate);
            else if (fromAmt === 0 && toAmt > 0 && toRt > 0)
              set("fromAmount", ((toAmt * toRt) / numberfromRate), setFromAmount);
            else if(fromAmt > 0 && toAmt > 0 && toRt > 0)
              set("fromAmount", ((toAmt * toRt) / numberfromRate), setFromAmount);
          }
          else {
            toast.error(t('ticket.editable-MNT'));
          }
          break;
        case "toRate":
          if (toCurrCode !== LOCAL_CURR) {
            setToRate(value);
            const numbertoRate = parseFloat(value);
            setErrors(prev => removeError(type, numbertoRate, prev));
            if (fromAmt === 0 && toAmt !== 0 && fromRt !== 0)
              set("fromAmount", ((toAmt * numbertoRate) / fromRt), setFromAmount);
            else if (fromRt === 0 && fromAmt !== 0 && toAmt !== 0)
              set("fromRate", ((numbertoRate * toAmt) / fromAmt), setFromRate);
            else if (toAmt === 0 && fromAmt !== 0 && fromRt !== 0)
              set("toAmount", ((fromRt * fromAmt) / numbertoRate), setToAmount);
            else if (toAmt !== 0 && fromAmt !== 0 && fromRt !== 0 && numbertoRate !== 0)
              set("toAmount", ((fromRt * fromAmt) / numbertoRate), setToAmount);
          }
          else {
            toast.error(t('ticket.editable-MNT'));
          }
          break;
      }
    };
    const handleOnPress = () =>{
      const parse = TicketFormSchema.safeParse({
        fromAccount,
        fromAmount: parseFloat(fromAmount),
        fromRate: parseFloat(fromRate),
        toAccount,
        toAmount: parseFloat(toAmount),
        toRate: parseFloat(toRate),
        description,
        custPhone,
        bank: toAccount
      });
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
        from_amount: parseFloat(fromAmount),
        from_rate: parseFloat(fromRate),
        to_acc: toAccount,
        to_curr_code: toCurrCode,
        to_amount: parseFloat(toAmount),
        to_rate: parseFloat(toRate),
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
    const handleConfirmModalClose = () => {
      setIsOpenConfirmModal(false);
    }
    const reset = () => {
      setFromAccount("");
      setFromCurrCode("");
      setFromAmount("0");
      setFromRate("0");
      setToAccount("");
      setToAccountName("");
      setToCurrCode("");
      setToRate("0");
      setToAmount("0");
      setDescription("");
      setCustPhone("");
      setPassword("");
      setSelectedAcct(undefined);
      setIban("");
      setErrors(undefined);
    };
    return(
      <div className="p-md w-full max-w-[1000px] rounded-lg flex flex-col gap-md">
        <div className="pb-sm font-bold text-lg">
          {t("ticket.foreign-exchange")}
        </div>
        <div className="flex flex-row gap-md">
          <div className="flex flex-col gap-xs basis-1/2">
            <div>{t("sender")}</div>
            <div className="flex-1 gap-xs flex flex-col justify-between">
              <AccountSelect
                classNames={{
                  trigger:"min-h-[3.5rem]"
                }}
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
                isInvalid={!!getError("fromAccount",errors)}
                errorMessage={
                  getError("fromAccount", errors)
                  ? t("please-enter-account-no")
                  : undefined
                }
              />
              <div className="flex flex-row gap-md">
                <Input
                  name="fromAmount"
                  label={t("ticket.transfer-amount")}
                  placeholder="0.00"
                  value={
                    format.number(toNumber(fromAmount), {
                      maximumFractionDigits: 2,
                      }) + (fromAmount.endsWith(".") ? "." : "") + (fromAmount.endsWith(".0") ? ".0" : "")
                  }
                  endContent={fromCurrCode}
                  onValueChange={(val) => handleChange("fromAmount", val)}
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
                  name="fromRate"
                  label={fromCurrCode!==LOCAL_CURR ? <EditableIcon/> : t("ticket.rate")}
                  classNames={{
                    label:"w-full pr-md"
                  }}
                  placeholder="0.00"
                  value={
                    format.number(toNumber(fromRate), {
                      maximumFractionDigits:2,
                      }) + (fromRate.endsWith(".") ? "." : "") + (fromRate.endsWith(".0") ? ".0" : "")
                  }
                  onValueChange={(val) => handleChange("fromRate", val)}
                  className="w-[100px]"
                  isInvalid={!!getError("fromRate",errors)}
                  errorMessage={
                    getError("fromRate", errors)
                    ? t("enter-amount")
                    : undefined
                  }
                  isDisabled={fromCurrCode===LOCAL_CURR}
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-xs basis-1/2">
            <div>{t("receiver")}</div>
            <IbanInput
              className="mb-xs"
              name="iban"
              label={t("receivers-account")}
              value={iban}
              onValueChange={handleToAccountChange}
              isInvalid={!!getError("toAccount",errors) || !!getError("bank",errors)}
              errorMessage={
                getError("bank", errors) ? t("ticket.invalid-bank") : t("invalid-iban")
              }
              endContent={isLoading ? <Spinner /> : toAccountName.toString()}
            />
            <div className="flex flex-row items-start gap-md">
              <Input
                isRequired
                name="toAmount"
                label={t("ticket.receivers-amount")}
                placeholder="0.00"
                value={
                  format.number(toNumber(toAmount), {
                    maximumFractionDigits: 2,
                    }) + (toAmount.endsWith(".") ? "." : "") + (toAmount.endsWith(".0") ? ".0" : "")
                }
                onValueChange={(val) => handleChange("toAmount", val)}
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
                name="toRate"
                label={toCurrCode!==LOCAL_CURR ? <EditableIcon/> : t("ticket.rate")}
                classNames={{
                  label:"w-full pr-md",
                }}
                placeholder="0.00"
                value={
                  format.number(toNumber(toRate), {
                    maximumFractionDigits: 2,
                    }) + (toRate.endsWith(".") ? "." : "") + (toRate.endsWith(".0") ? ".0" : "")
                }
                onValueChange={(val) => handleChange("toRate", val)}
                className="w-[100px]"
                isInvalid={!!getError("toRate",errors)}
                errorMessage={
                  getError("toRate", errors)
                  ? t("enter-amount")
                  : undefined
                }
                isDisabled={toCurrCode===LOCAL_CURR}              />
            </div>
          </div>
        </div>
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
        <Input
          name="description"
          label={t("transaction-description")}
          placeholder=" "
          onValueChange={(value) => {
            setDescription(value);
          }}
          value={description}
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
          <ConfirmDetail
            toAccountName={toAccountName}
            ticketFormData={{
              from_acc: fromAccount,
              from_curr_code: fromCurrCode,
              from_amount: Number(fromAmount),
              from_rate: Number(fromRate),
              to_acc: toAccount,
              to_curr_code: toCurrCode,
              to_amount: Number(toAmount),
              to_rate: Number(toRate),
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
              title={t("ticket.success")}
            >
            </ResponseSuccess>
          )}
          {!success&&(
            <ResponseFailed title={t("failed")}>{errorFormResponse}</ResponseFailed>
          )}
        </ResponseModal>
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
function EditableIcon(){
  const t = useTranslations("transfer");
  return(
    <div className="flex flex-row justify-between">
      <div>{t("ticket.rate")}</div>
      <div><FiEdit2 className="h-4 w-4" /></div>
    </div>
  )
}