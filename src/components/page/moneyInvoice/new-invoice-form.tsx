
"use client";

import { useState, useCallback, useEffect, use } from "react";
import TitleSection from "@/components/atom/title-section";
import { AccountSelect } from "../transfer";
import { LuChevronDown } from "react-icons/lu";
import { Input, SubmitButton } from "@/components/atom";
import ReceiverSection from "../../organism/invoice/iban-account-component";
import { BogdError, confirmIban, ErrorCode, formatNumber, processResponse } from "@/lib/utils";
import { camIban } from "@/actions/transfer";
import { useBanks } from "@/components/context/banks";
import { BOGD_BANK_BIC, LOCAL_CURR } from "@/global";
import { Account, ApiResponse, Bank, BankFee, CamIbanResponse } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import { Alert, Button, NumberInput, Select, SelectItem, Textarea } from "@heroui/react";
import { useRouter } from "next/navigation";
import InvoiceConfirmOtpIModal from "../../modal/invoice-confirm-modal";
import Separator from "@/components/atom/separator";
import { InvoiceSchema } from "@/types/transfer";
import { requestRTP, RTPResponse } from "@/actions/transfer/invoice";
import { BogdResponse } from "@/types";
import { toast } from "sonner";
import ResponseModal, { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import InvoiceConfirmContent from "@/components/molecules/invoice/invoice-confirm-content";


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
  const { banks } = useBanks();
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
  const [amount, setAmount] = useState<number | "">("");
  const [accountNo, setAccountNo] = useState(defaultToAccountNo || "");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [currency, setCurrency] = useState(LOCAL_CURR);
  const [selectedBank, setSelectedBank] = useState<Bank | undefined>(undefined);
  const [isIbanLoading, setIsIbanLoading] = useState(false);
  const [ibanInfoOpen, setIbanInfoOpen] = useState(false);
  const [fee, setFee] = useState(blankFee);
  const [textValue, setTextValue] = useState("");
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [invoiceStatus, setInvoiceStatus] = useState("PENDING");
  const [isOpen, setIsOpen] = useState(false);
  const [successResponse, setSuccessResponse] = useState("");
  const [success, setSuccess] = useState(false);
  const [isOpenResultModal, setIsOpenResultModal] = useState(false);
  const [errorFormResponse, setErrorFormResponse] = useState("")
  const [amountError, setAmountError] = useState<string | undefined>(undefined)

  const [purpose, setPurpose] = useState("");
  const [timeLimit, setTimeLimit] = useState("");

  const getError = (name: string, errors: any[] | undefined) => {
    if (!errors) return undefined;
    return errors.find((error) => error.path.includes(name));
  };

  const removeError = (name: string, errors: any[] | undefined) => {
    if (!errors) return undefined;
    return errors.filter((error) => !error.path.includes(name));
  };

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

  const fetchIbanInfo = useCallback(
    (_iban: string) => {
      if (confirmIban(_iban)) {
        setIsIbanLoading(true);
        camIban(_iban)
          .then((rsp) => {
            const resp = processResponse(rsp) as CamIbanResponse;
            if (resp) {
              setIban(resp.iban_code);
              setAccountNo(resp.acnt_code);

              setAccountName({ unmasked: resp.acnt_name, masked: resp.masked_name });
              setSelectedBank(
                banks?.find((bank) => bank.bic_code === resp.bic_code) || undefined
              );
            } else {
              resetReceiver();
            }
          })
          .catch(() => resetReceiver())
          .finally(() => setIsIbanLoading(false));
      }
    },
    [banks]
  );

  const resetReceiver = () => {
    setAccountNo("");
    setAccountName({ unmasked: "", masked: "" });
    setSelectedBank(undefined);
  };

  const handleIbanChange = (value: string) => {
    setErrors(prevErrors => removeError("toAccount", prevErrors));
    const val = value.toUpperCase();
    setIban(val);
    if (confirmIban(val)) {
      fetchIbanInfo(val);
    } else {
      resetReceiver();
    }
  };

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


  useEffect(() => {
    if (defaultToAccountNo && confirmIban(defaultToAccountNo)) {
      fetchIbanInfo(defaultToAccountNo);
    }
  }, [defaultToAccountNo, fetchIbanInfo]);

  const handleConfirmModalClose = () => {
    setIsOpen(false);
  }
  const handleAmountChange = useCallback((value: number) => {
    setErrors(prevErrors => removeError("amount", prevErrors));
    setAmount(value);
  }, [banks]);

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
        // handleReset();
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

  const validateAmount = (value: number | ""): string | undefined => {
    if (value === "" || value <= 0) {
      return t("greater-than-0-amount");
    }
    if (selectedAcct && value > selectedAcct.avail_balance) {
      return t("insufficient-balance");
    }
    return undefined;
  };

  const handleBack = useCallback(() => {
    router.push("/moneyInvoice");
  }, []);


  const handlePress = useCallback(() => {

    setTimeLimit("5 хоног");
    setIsOpen(true);
  }, [amount]);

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
      <div className="grid grid-cols-6 gap-4">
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
      </div>

      <Separator className="my-xs" />
      <ReceiverSection
        iban={iban}
        accountNo={accountNo}
        accountName={accountName}
        currency={currency}
        selectedBank={selectedBank}
        isIbanLoading={isIbanLoading}
        ibanInfoOpen={ibanInfoOpen}
        setIbanInfoOpen={setIbanInfoOpen}
        handleIbanChange={handleIbanChange}
        fee={fee}
        errors={errors}
        getError={getError}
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
            value={amount === "" ? undefined : amount}
            onValueChange={handleAmountChange}
            formatOptions={{
              maximumFractionDigits: 2,
              minimumFractionDigits: 2,
            }}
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
          label="Хугацаа"
          value="5 хоног"
          classNames={{
            base: "h-full col-span-2",
          }}
        />
        {/* <Select
          isRequired
          name="feeMethod"
          // value={formData.feeMethod}
          aria-label={`select account`}
          placeholder={t("choose")}
          // selectedKeys={feeSelected
          //   ? new Set([feeSelected.charge_id.toString()] as string[])
          //   : []}
          classNames={{
            trigger: "bg-content2 w-352 min-w-[352px]",
          }}
        // isLoading={loadingSwiftData}
        // onSelectionChange={(keys) => handleFeeChange(keys, "feeMethod")}
        // isInvalid={!!getError('formData', 'feeMethod', error)}
        // errorMessage={
        //   getError('formData', 'feeMethod', error)
        //     ? t("fee-method-required")
        //     : undefined
        // }
        >
          <SelectItem key="invoice" >Зээлийн эргэн төлөлт</SelectItem>
          <SelectItem key="loan" >Цалингийн шилжүүлэг</SelectItem>
          <SelectItem key="salary">Түрээсийн төлбөр</SelectItem>
          <SelectItem key="rent">Бусад зориулалт</SelectItem>

        </Select> */}

        {/* <Textarea
          placeholder="Заавал биш - нэмэлт мэдээлэл оруулах боломжтой"
          variant="bordered"
          value={textValue}
          onChange={(e) => setTextValue(e.target.value)}
          labelPlacement="outside"
          className="w-full bg-white"
          classNames={{
            inputWrapper: "focus-within:border-gray-300"
          }}
        /> */}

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
          description="Нэхэмжлэх илгээсний дараа хүлээн авагч тал 5 хоногийн дотор зөвшөөрөх эсвэл татгалзах эрхтэй. Хугацаа дуусвал автоматаар хүчингүй болно"
          title={t("warning").toUpperCase()}
        />
      </div>

      <div className="flex flex-row gap-4 mt-6">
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
          amount={amount}
          // purpose={purpose}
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
          <ResponseSuccess
            title={t("success")}
          >
            <div>
              {successResponse}
            </div>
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



