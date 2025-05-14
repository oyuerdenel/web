"use client"
import { fetchExchangeRates } from "@/actions/public";
import { customerName } from "@/actions/transfer";
import { Input, SubmitButton } from "@/components/atom";
import ConfirmOtpModal from "@/components/organism/confirm-otp-modal";
import { AccountSelect } from "@/components/page/transfer";
import { Account, CustomerNameResponse, ExchangeRate } from "@/lib/data/types";
import { AuthError, BogdError, confirmIban, ErrorCode, errorResponse, toNumber } from "@/lib/utils";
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
    const [isOpenConfirmModal, setIsOpenConfirmModal] = useState(false);
    const [isOpenResultModal, setIsOpenResultModal] = useState(false);
    const [success, setSuccess] = useState(false);
    const t = useTranslations("transfer");
    const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
    const format = useFormatter();
    useEffect(() => {
      fetchExchangeRates().then((rsp) => {
        setRates(processResponse(rsp));
      });
      // eslint-disable-next-line
    }, []);
    useEffect(() => {
      if (Number(fromAmount) > 0) {
        setToAmount(((Number(fromAmount) * Number(fromRate)) / Number(toRate)).toString());
      }
    }, [toAccount]);
    useEffect(() => {
      if (Number(toAmount) > 0) {
        setFromAmount(((Number(toAmount) / Number(fromRate)) * Number(toRate)).toString());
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
          setFromRate("1");
        }
        else{
          const temp = rates.find((item)=>item.curr_code === accts[0].currency);
          setErrors(prevErrors => removeError("fromRate", temp?.trans_buy, prevErrors));
          setFromRate(temp?.trans_buy.toString() ?? "0")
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
      setFromAmount("");
      setFromRate("");
      setToAccount("");
      setToAccountName("");
      setToCurrCode("");
      setToRate("");
      setToAmount("");
      setDescription("");
      setCustPhone("");
      setPassword("");
      setSelectedAcct(undefined);
      setIban("");
      setErrors(undefined);
    };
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
      checkBank(value);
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
        });
      }
    }
    const formatter = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 10,
    });
    type ChangeType = "fromAmount" | "toAmount" | "fromRate" | "toRate";
    const handleChange = (type: ChangeType, value: string) => {
      const cleaned = value.replaceAll(",", "");
      const numberValue = parseFloat(cleaned);
      setErrors(prev => removeError(type, value, prev));

      const fromAmt = parseFloat(fromAmount);
      const toAmt = parseFloat(toAmount);
      const fromRt = parseFloat(fromRate);
      const toRt = parseFloat(toRate);

      const updateFormatted = (val: number) => formatter.format(val);
      switch (type) {
        case "fromAmount":
          setFromAmount(value);
          if (isNaN(numberValue) || numberValue === 0) return;
          if (fromRt === 0 && toAmt > 0 && toRt > 0)
            setFromRate(updateFormatted((toRt * toAmt) / numberValue));
          else if (toRt === 0 && fromRt > 0 && toAmt > 0)
            setToRate(updateFormatted((numberValue * fromRt) / toAmt));
          else if (toAmt === 0 && fromRt > 0 && toRt > 0)
            setToAmount(updateFormatted((numberValue * fromRt) / toRt));
          else if (fromRt > 0 && toRt > 0 && toAmt > 0)
            setToAmount(updateFormatted((numberValue * fromRt) / toRt));
          break;

        case "toAmount":
          setToAmount(value);
          if (isNaN(numberValue) || numberValue === 0) return;
          if (toRt === 0 && fromAmt > 0 && fromRt > 0)
            setToRate(((fromAmt * fromRt) / numberValue).toString());
          else if (fromAmt === 0 && fromRt > 0 && toRt > 0)
            setFromAmount(updateFormatted((numberValue * toRt) / fromRt));
          else if (fromRt === 0 && fromAmt > 0 && toRt > 0)
            setFromRate(((toRt * numberValue) / fromAmt).toString());
          else if (fromRt > 0 && toRt > 0)
            setFromAmount(updateFormatted((numberValue * toRt) / fromRt));
          break;

        case "fromRate":
          if (fromCurrCode !== "MNT") {
            setFromRate(value);
            const val = parseFloat(cleaned);
            if (fromAmt === 0 && toAmt > 0 && toRt > 0)
              setFromAmount(updateFormatted((toAmt * toRt) / val));
            else if (toAmt === 0 && fromAmt > 0 && toRt > 0)
              setToAmount(updateFormatted((fromAmt * val) / toRt));
            else if (toRt === 0 && fromAmt > 0 && toAmt > 0)
              setToRate(updateFormatted((fromAmt * val) / toAmt));
            else
              setToAmount(updateFormatted((fromAmt * val) / toRt));
          }
          break;

        case "toRate":
          if (toCurrCode !== "MNT") {
            setToRate(value);
            const val = parseFloat(cleaned);
            if (toAmt === 0 && fromAmt > 0 && fromRt > 0)
              setToAmount(updateFormatted((fromRt * fromAmt) / val));
            else if (fromAmt === 0 && toAmt > 0 && fromRt > 0)
              setFromAmount(updateFormatted((toAmt * val) / fromRt));
            else if (fromRt === 0 && fromAmt > 0 && toAmt > 0)
              setFromRate(updateFormatted((val * toAmt) / fromAmt));
            else
              setToAmount(updateFormatted((fromRt * fromAmt) / val));
          }
          break;
      }
    };

    const handleOnPress = () =>{
      const parse = TicketFormSchema.safeParse({fromAccount,fromAmount,fromRate,toAccount,toAmount, toRate, description, custPhone, bank: toAccount});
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
    return(
      <div className="bg-background p-md w-full max-w-[1000px] rounded-lg flex flex-col gap-md">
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
                  // value={fromAmount}
                  value={
                    format.number(toNumber(fromAmount), {
                      maximumFractionDigits: 10,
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
                  isRequired
                  name="fromRate"
                  label={t("ticket.rate")}
                  placeholder="0.00"
                  // value={fromRate}
                  value={
                    format.number(toNumber(fromRate), {
                      maximumFractionDigits: 6,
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
              endContent={toAccountName.toString()}
            />
            <div className="flex flex-row items-start gap-md">
              <Input
                isRequired
                name="toAmount"
                label={t("ticket.receivers-amount")}
                placeholder="0.00"
                // value={toAmount}
                value={
                  format.number(toNumber(toAmount), {
                    maximumFractionDigits: 10,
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
                isRequired
                name="toRate"
                label={t("ticket.rate")}
                placeholder="0.00"
                // value={toRate}
                value={
                  format.number(toNumber(toRate), {
                    maximumFractionDigits: 6,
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
              />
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