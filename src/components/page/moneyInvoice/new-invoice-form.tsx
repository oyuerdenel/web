
"use client";
import { useState, useCallback, useEffect, use } from "react";
import TitleSection from "@/components/atom/title-section";
import { AccountSelect } from "../transfer";
import { Input, SubmitButton } from "@/components/atom";
import { BogdError, confirmIban, ErrorCode, formatNumber, processResponse } from "@/lib/utils";
import { BOGD_BANK_BIC, LOCAL_CURR } from "@/global";
import { Account, ApiResponse, Bank, BankFee, IbanInfo } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import { Alert, Button, NumberInput } from "@heroui/react";
import { useRouter } from "next/navigation";
import InvoiceConfirmOtpIModal from "../../modal/invoice-confirm-modal";
import Separator from "@/components/atom/separator";
import { requestRTP, RTPResponse } from "@/actions/transfer/invoice";
import { BogdResponse } from "@/types";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import InvoiceConfirmContent from "@/components/molecules/invoice/invoice-confirm-content";
import { InvoiceSchema } from "@/types/transfer";
import RecipientIbanInput from "@/components/molecules/recipient-input";
import { useAccounts } from "@/components/context/account";

const blankFee: BankFee = {
  fee_value: 0,
  fee_name: "",
  fee_curr_code: LOCAL_CURR,
  max_amount: 0,
  min_amount: 0,
};

export default function NewInvoice({
  defaultToAccountNo,
}: {
  defaultToAccountNo?: string;
}) {
  const router = useRouter();
  const [iban, setIban] = useState(
    defaultToAccountNo && confirmIban(defaultToAccountNo) ? defaultToAccountNo : ""
  );
  const t = useTranslations("transfer");
  const t_invoice = useTranslations("paymentRequest");
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [fromAccount, setFromAccount] = useState("" as string);
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [accountNo, setAccountNo] = useState(defaultToAccountNo || "");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [currency, setCurrency] = useState(LOCAL_CURR);
  const [selectedBank, setSelectedBank] = useState<Bank | undefined>(undefined);
  const [fee, setFee] = useState(blankFee);
  const [textValue, setTextValue] = useState("");
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [isOpen, setIsOpen] = useState(false);
  const [successResponse, setSuccessResponse] = useState("");
  const [success, setSuccess] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [errorFormResponse, setErrorFormResponse] = useState("");
  const [timeLimit, setTimeLimit] = useState("");
  const { accounts } = useAccounts();

  const handleSelectionAccount = (accts: any) => {
    setErrors((prevErrors) => removeError("fromAccount", prevErrors));
    if (accts.length > 0) {
      setSelectedAcct(accts[0]);
      setFromAccount(accts[0].account_iban);
    } else {
      setSelectedAcct(undefined);
      setFromAccount("");
    }
  };

  const handleAmountChange = useCallback((value: number | undefined) => {
    setErrors(prevErrors => removeError("amount", prevErrors));
    setAmount(value);
  }, []);

  const handleIbanChange = useCallback(
    (value: string) => {
      setIban(value);
      setErrors((prevErrors) => removeError("accountNo", prevErrors));
    },
    [accounts],
  );

  const handleIbanInfoChange = useCallback((ibanInfo?: IbanInfo) => {
    if (ibanInfo) {
      setSelectedBank(ibanInfo.bank);
      setAccountNo(ibanInfo.account_no);
      setAccountName(ibanInfo.account_name || { masked: "", unmasked: "" });
    } else {
      setSelectedBank(undefined);
      setAccountNo("");
      setAccountName({ masked: "", unmasked: "" });
    }
  }, []);

  useEffect(() => {
    if (!selectedBank || !selectedAcct) return;
    var key: string = "bank_fees";
    if (selectedBank?.bic_code == BOGD_BANK_BIC) {
      key = "bogd_fees";
    }
    var fee = (selectedAcct[key] as BankFee[]).find(
      (bankFee) =>
        bankFee.max_amount >= (amount || 0) &&
        bankFee.min_amount <= (amount || 0)
    );
    if (fee) setFee(fee);
    else {
      setFee(blankFee);
    }
  }, [amount, selectedAcct, selectedBank]);

  const handleBack = useCallback(() => {
    router.push("/moneyInvoice");
  }, []);

  const handlePress = useCallback(() => {
    const parse = InvoiceSchema.safeParse({
      accountNo,
      amount,
    });
    if (!parse.success) {
      setErrors(parse.error.errors as ZodError[])
      return;
    }
    setTimeLimit("5 хоног");
    setIsOpen(true);
  }, [amount]);

  const handleConfirmModalClose = () => {
    setIsOpen(false);
  }
  const handleSend = (password: string, otp?: string) => {
    const body = {
      password: password || otp,
      from_acc: fromAccount,
      curr_code: currency,
      amount: String(amount),
      to_bank: selectedBank?.bic_code,
      to_acc: iban,
      to_cust_name: accountName.unmasked,
      description: textValue,
      purpose: "OTHR"

    };
    (requestRTP(body) as Promise<BogdResponse<RTPResponse>>)
      .then((rsp) => {
        const data = processResponse(rsp) as ApiResponse<RTPResponse>
        setSuccessResponse(String(data.message));
        setSuccess(data.success);
        setIsOpenResultModal(true);
      }).catch((e) => {
        if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
          setErrors(e.data);
        }
        else if (e instanceof Error) {
          setErrorFormResponse(e.message);
          toast.error(e.message);
        } else if (!!e) {
          setErrorFormResponse(e as string);
          toast.error(e as string);
        }
      })
  }
  const resultModal = () => {
    if (success) {
      router.push("/moneyInvoice")
    } else {
      setIsOpenResultModal(false);
      setIsOpen(false);
    }
  }

  return (
    <div className="w-full max-w-[700px] rounded-lg flex flex-col gap-4 mx-4">
      <TitleSection>{t_invoice("sender-information")}</TitleSection>
      <AccountSelect
        showCurr={true}
        isRequired
        aria-label="fromAccount"
        name="fromAccount"
        onSelectionChange={handleSelectionAccount}
        selectedKeys={
          selectedAcct ? new Set([selectedAcct.account_no]) : []
        }
        useFilter={true}
        isInvalid={!!getError("fromAccount", errors)}
        errorMessage={
          getError("fromAccount", errors) ? t("choose-account") : undefined
        }
        showBalance={true}
      />

      <Separator className="my-xs" />
      <TitleSection>{t("receiver")}</TitleSection>
      <RecipientIbanInput
        iban={iban}
        onIbanChange={handleIbanChange}
        ibanInfo={{
          bank: selectedBank,
          account_no: accountNo,
          account_name: accountName,
        }}
        onIbanInfoChange={handleIbanInfoChange}
        isInvalid={!!getError("accountNo", errors)}
        errorMessage={
          getError("accountNo", errors)
            ? t(getError("accountNo", errors)?.message as string)
            : t("invalid-iban")
        }
      />

      <Separator className="my-xs" />
      <TitleSection>{t_invoice("invoice-details")}</TitleSection>
      <div className="flex flex-col gap-y-2">
        <div className="flex flex-row gap-sm">
          <NumberInput
            endContent={
              <span className="text-sm text-content6">{selectedAcct?.currency}</span>
            }
            variant="bordered"
            isRequired
            hideStepper
            name="amount"
            label={t("amount")}
            placeholder="0.00"
            value={amount === 0 ? undefined : amount}
            onValueChange={handleAmountChange}
            errorMessage={
              getError("amount", errors)
                ? t("greater-than-0-amount")
                : undefined
            }
            isInvalid={!!getError("amount", errors)}
            classNames={{
              inputWrapper: [
                "py-sm px-md border-1 border-content3 !h-[46px]",
                "hover:border-1 hover:border-content6",
                "group-data-[focus=true]:border-content3 border-1"
              ]
            }}
          />
          <Input
            isReadOnly
            classNames={{
              base: "flex-none w-60",
              input: "text-end !text-content6",
              label: "text-end w-full origin-top-right translate-x-[-24px]",
              inputWrapper: "text-content6"
            }}
            value={
              formatNumber(fee?.fee_value ?? 0) +
              ` ${fee?.fee_curr_code}`
            }
            label={fee.fee_name || t("fee")}
          />
        </div>
        <Input
          isDisabled
          label={t_invoice("time")}
          value={t_invoice("5-days")}
          classNames={{
            base: "h-full col-span-2",
          }}
        />

        <Input
          name="description"
          label={t("transaction-description")}
          placeholder=""
          onValueChange={setTextValue}
          value={textValue ?? ""}
          autoComplete="off"
        />

        <Alert
          color="danger"
          description={t_invoice("time-description")}
          title={t("warning").toUpperCase()}
        />
      </div>

      <div className="flex flex-row gap-4">
        <Button color="default" className="" onPress={handleBack}>
          {t("back-step")}
        </Button>

        <SubmitButton
          className=""
          color="primary"
          onPress={handlePress}
        >
          {t("transfer")}
        </SubmitButton>
      </div>

      <InvoiceConfirmOtpIModal
        isOpen={isOpen}
        onClose={handleConfirmModalClose}
        onSubmit={handleSend}>
        <InvoiceConfirmContent
          fromAccount={fromAccount}
          selectedBank={selectedBank?.bank_name}
          accountNo={accountNo}
          accountName={accountName.unmasked}
          amount={Number(amount)}
          timeLimit={timeLimit}
        />
      </InvoiceConfirmOtpIModal>

      <ResponseModal
        size="sm"
        isOpen={isOpenResultModal}
        success={success}
        onClose={resultModal}
      >
        {success && (
          <ResponseSuccess title={t("success")}>
            {successResponse}
          </ResponseSuccess>
        )}
        {!success && (
          <ResponseFailed title={t("failed")}>{successResponse}</ResponseFailed>
        )}
      </ResponseModal>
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

function getError(name: string, errors: ZodError[] | undefined) {
  if (!errors) return undefined;
  return errors.find((error) => error.path.includes(name));
}
function removeError(name: string, prevErrors: ZodError[] | undefined, messageToRemove?: string) {
  if (!prevErrors) return prevErrors;
  return prevErrors.filter(error => {
    if (messageToRemove) {
      return !(error.path.includes(name) && error.message === messageToRemove);
    }
    return !error.path.includes(name);
  });
}
