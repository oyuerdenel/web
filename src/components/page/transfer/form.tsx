"use client";

import {
  LuArrowUp,
  LuRefreshCcw
} from "react-icons/lu";

import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
  Bank,
  BankFee,
  Payee,
  Template,
} from "@/lib/data/types";
import { BogdResponse, Transfer } from "@/types";
import { useFormState } from "react-dom";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
  camIban,
  doTransaction,
} from "@/actions/transfer";
import { fetchAccounts } from "@/actions/account";
import { useCallback, useEffect, useState } from "react";
import { SubmitButton } from "@/components/atom";
import {
  Button as ClearButton,
  Checkbox,
  cn,
  Modal,
  ModalContent,
  ModalFooter,
  Spinner,
  Image,
  NumberInput,
} from "@heroui/react";
import { AccountSelect } from "@/components/page/transfer";
import { processResponse } from "@/lib/utils/client";
import { useRouter } from "next/navigation";
import ConfirmForm from "./confirm-form";
import { AuthError, bankCodeToIbanCode, BogdError, calculateIbanChecksum, confirmIban, ErrorCode, formatNumber, getBankLogo } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/context/auth";
import { BOGD_BANK_BIC, LOCAL_CURR } from "@/global";
import ChooseTemplate from "./choose-template";
import ChooseAccountBook from "./choose-account-book";
import CollapsibleTriggered, {
  OnOpenChanged,
} from "@/components/molecules/collapsible-triggered";
import Details from "./details";
import { useCookies } from "react-cookie";
import { useSession } from "next-auth/react";
import Separator from "@/components/atom/separator";
import IbanInput from "@/components/molecules/iban-input";
import { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import IbanCalculator from "@/components/organism/iban-calculator";
import { useBanks } from "@/components/context/banks";
import TitleSection from "@/components/atom/title-section";
import DataInput from "@/components/atom/data-input";
import Button from "@/components/atom/tab-button";
import Input from "@/components/atom/input-transaction";
import { useAccounts } from "@/components/context/account";
import { useTwoFa } from "@/components/context/two-fa";

const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

const blankFee: BankFee = {
  fee_value: 0,
  fee_name: "",
  fee_curr_code: LOCAL_CURR,
  max_amount: 0,
  min_amount: 0,
};


export default function TransactionForm({
  defaultAccount,
  defaultToAccountNo,
  defaultToBank,
  onDataChange = (data: Transfer) => { },
}: {
  defaultAccount?: string;
  defaultToAccountNo?: string;
  defaultToBank?: string;
  onDataChange?: (data: Transfer) => void;
}) {
  const t = useTranslations("transfer");
  const [cookies] = useCookies(["isCorporate", "roles"]);
  const { data: session } = useSession();
  const [response, formAction] = useFormState(doTransaction, initialState);
  const [formResponse, setFormResponse] = useState(undefined as TransactionFormResponse | undefined);
  const [selectedBank, setSelectedBank] = useState(undefined as Bank | undefined);
  const [selectedAcct, setSelectedAcct] = useState(undefined as Account | undefined);
  const [ownReceipentAccount, setOwnReceipentAccount] = useState(undefined as Account | undefined);
  const [accountNo, setAccountNo] = useState(defaultToAccountNo || ("" as string));
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState(LOCAL_CURR);
  const [fee, setFee] = useState(blankFee);
  const [isLoading, setIsLoading] = useState(false);
  const [isIbanLoading, setIsIbanLoading] = useState(false);
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [approveVisible, setApproveVisible] = useState(false);
  const [finishedModalVisible, setFinishedModalVisible] = useState(false);
  const [finishSuccess, setFinishSuccess] = useState(false);
  const [finishMessage, setFinishMessage] = useState("");
  const { banks } = useBanks();
  const [ibanInfoOpen, setIbanInfoOpen] = useState(false);
  const [sameAccount, setSameAccount] = useState(false);

  // өөрийн данс хооронд эсвэл энгийн гүйлгээ эсэх.
  const [isOwnAccountTransactionForm, setIsOwnAccountTransactionForm] = useState(false);
  const [isIbanOwnAccount, setIsIbanOwnAccount] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  const [iban, setIban] = useState(defaultToAccountNo && confirmIban(defaultToAccountNo) ? defaultToAccountNo : ("" as string));
  const { accounts } = useAccounts();

  var router = useRouter();
  var formErrors: ZodError[] = [];

  useEffect(() => {
    if (defaultToAccountNo) {
      var _iban: string | undefined;
      if (confirmIban(defaultToAccountNo)) {
        _iban = defaultToAccountNo;
      } else if (defaultToBank) {
        _iban = calculateIbanChecksum("MN", bankCodeToIbanCode(defaultToBank) + "" + defaultToAccountNo.padStart(12, '0'));
        setAccountNo(defaultToAccountNo);
        setSelectedBank(banks?.find((bank) => bank.bank_code === defaultToBank) || undefined);
      }
      if (_iban)
        fetchIbanInfo(defaultToAccountNo)
    }
    // @ts-ignore react-hooks/exhaustive-deps
  }, [banks])

  useEffect(() => {
    onDataChange({
      recipientBank: selectedBank?.bank_name,
      recipientAccountNumber: accountNo,
      recipientAccountName: accountName.masked,
      senderBank: "Богд банк",
      senderAccountNumber: selectedAcct?.account_no,
      senderAccountName: selectedAcct?.account_name,
      senderCurrency: currency,
      description,
      amount,
    });
  }, [
    selectedBank,
    selectedAcct,
    accountNo,
    accountName,
    amount,
    description,
    currency,
    onDataChange,
  ]);

  useEffect(() => {
    var rsp: TransactionFormResponse;
    try {
      rsp = processResponse(response) as TransactionFormResponse;
    } catch (e) {
      if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
        formErrors = e.data;
      } else if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/transfer");
      } else {
        throw e;
      }
      rsp = { verify: false };
    }
    setFormResponse(rsp);
    setErrors(formErrors);
    setApproveVisible(!!rsp?.verify);
  }, [response]);

  const handleConfirmSuccess = useCallback(
    (message: string, transId?: number) => {
      setFinishedModalVisible(true);
      setFinishSuccess(true);
      setFinishMessage(message);
    },
    [router]
  );

  // calculate fees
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

  const handleConfirmClose = useCallback(
    (approveResponse: ApproveTransactionResponse) => {
      setApproveVisible(false);
    },
    []
  );

  useEffect(() => {
    if (!isOwnAccountTransactionForm) {
      setOwnReceipentAccount(undefined);
      setAccountNo("");
      setIban("");
      setAccountName({ unmasked: "", masked: "" });
      setSelectedBank(undefined);
      setSameAccount(false)
    }

  }, [isOwnAccountTransactionForm]);
  const { isEnable }= useTwoFa();

  const handleChooseTemplate = useCallback((template: Template) => {
    fetchAccounts()
      .then((acct_rsp: BogdResponse<AccountListResponse>) => {
        const accounts = reduceToAccounts(
          processResponse(acct_rsp) as AccountListResponse
        );
        const selectedAccount = accounts.find(
          (acct) => acct.account_no == template.from_acc
        );

        var iban: string;

        if (confirmIban(template.to_acc)) {
          iban = template.to_acc;
        } else {
          const bban = bankCodeToIbanCode(template.to_bank) + "" + template.to_acc.padStart(12, '0')
          iban = "MN" + calculateIbanChecksum("MN", bban) + bban;
          setAccountNo(template.to_acc);
          setSelectedBank(banks?.find((bank) => bank.bank_code === template.to_bank) || undefined);
        }
        fetchIbanInfo(iban);
        setIban(iban);
        setAccountName({
          unmasked: template.to_cust_name,
          masked: template.to_cust_name,
        });
        setAmount(template.amount);
        setCurrency(template.curr_code);
        setDescription(template.description);
        setSelectedAcct(selectedAccount);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [banks]);

  const handleChoosePayee = useCallback((payee: Payee) => {
    var iban: string;

    if (confirmIban(payee.to_acc)) {
      iban = payee.to_acc;
    } else {
      const bban = bankCodeToIbanCode(payee.to_bank) + "" + payee.to_acc.padStart(12, '0')
      iban = "MN" + calculateIbanChecksum("MN", bban) + bban;
      setAccountNo(payee.to_acc);
      setSelectedBank(banks?.find((bank) => bank.bank_code === payee.to_bank) || undefined);
    }
    fetchIbanInfo(iban);
    setIban(iban);
    setAccountName({
      unmasked: payee.to_cust_name,
      masked: payee.to_cust_name,
    });
  }, [banks]);

  const handleAmountChange = useCallback((value: number) => {
    setErrors(prevErrors => removeError("amount", prevErrors));
    setAmount(value);
  }, [banks]);

  const handleAccountChange = useCallback((accts: Account[]) => {
    setErrors(prevErrors => removeError("account", prevErrors));
    setErrors(prev => removeError("accountNo", prev, "same-account"));
    if (accts.length > 0) {
      setSelectedAcct(accts[0]);
      accts[0].account_no === ownReceipentAccount?.account_no ? setSameAccount(true) : setSameAccount(false);
    }
    else setSelectedAcct(undefined);
  }, [ownReceipentAccount]);

  const handleAccountBetweenChange = useCallback((accts: Account[]) => {
    if (accts.length > 0) {
      setOwnReceipentAccount(accts[0]);
      isOwnAccountTransactionForm ? handleIbanChange(accts[0].account_iban) :undefined
      accts[0].account_no === selectedAcct?.account_no ? setSameAccount(true) : setSameAccount(false);
    }

    else setOwnReceipentAccount(undefined);
  }, [isOwnAccountTransactionForm, selectedAcct]);

  const handleReset = () => {
    setSelectedBank(undefined);
    setSelectedAcct(undefined);
    setAccountNo("");
    setIban("");
    setAccountName({ unmasked: "", masked: "" });
    setAmount(0);
    setDescription("");
    setCurrency(LOCAL_CURR);
    setFee(blankFee);
    setIsLoading(false);
    setErrors(undefined);
    setApproveVisible(false);
    setFinishSuccess(false);
    setFinishMessage("");
  };

  const resetToAcct = () => {
    setAccountNo("");
    setAccountName({ unmasked: "", masked: "" });
    setSelectedBank(undefined);
  }

  const handleIbanChange = (value: string) => {
    const _iban = value;
    setErrors(prevErrors => removeError("accountNo", prevErrors));
    if (iban !== _iban) {
      resetToAcct();
      setIban(_iban.toUpperCase());
      fetchIbanInfo(_iban);
    }
  }

  const fetchIbanInfo = (_iban: string) => {
    if (confirmIban(_iban)) {
      setIsIbanLoading(true);
      setIsLoading(true);
      camIban(_iban)
        .then(rsp => {
          if (rsp) {
            setAccountNo(rsp.acnt_code);
            setIsIbanOwnAccount(!!accounts?.some(acct => acct.account_no === _iban));
            setAccountName({ unmasked: rsp.acnt_name, masked: rsp.masked_name });
            setSelectedBank(banks?.find((bank) => bank.bic_code == rsp.bic_code) || undefined);
          } else {
            setAccountNo("");
            setAccountName({ unmasked: "", masked: "" });
            setSelectedBank(undefined);
          }
        })
        .catch(e => {
          setAccountNo("");
          setAccountName({ unmasked: "", masked: "" });
          setSelectedBank(undefined);
        })
        .finally(() => {
          setIsLoading(false);
          setIsIbanLoading(false);
        });
    }
  }

  const toggleTransaction = () => {
    setIsOwnAccountTransactionForm(!isOwnAccountTransactionForm);
  };
  return (
    <div className="flex flex-row gap-md justify-center">
      <div className="w-[36rem]">
        <div className="flex gap-2 flex-row">
          <ChooseTemplate onChooseTemplate={handleChooseTemplate} />
          {!cookies.isCorporate && (
            <ChooseAccountBook onChoosePayee={handleChoosePayee} />
          )}
        </div>
        <Separator className="my-sm mt-md" />
        <form action={formAction}>
          <input type="hidden" value={isEnable??""} name="twoFaEnable"/>
          <div className="flex flex-col gap-sm">
            <TitleSection>{t("outgoing-account")}</TitleSection>
            <div className="flex flex-row gap-sm">
              <AccountSelect
                aria-label={t("account")}
                name="account"
                defaultAccount={defaultAccount}
                errorMessage={
                  getError("account", errors) ? t("choose-account") : undefined
                }
                onSelectionChange={handleAccountChange}
                isInvalid={!!getError("account", errors)}
                selectedKeys={
                  selectedAcct
                    ? new Set([selectedAcct.account_no] as string[])
                    : []
                }
                classNames={{
                  base: "grow",
                  trigger: "min-h-[2.875rem]"
                }}
              />
              <DataInput
                label={t("available-balance")}
                value={
                  formatNumber(selectedAcct?.avail_balance ?? 0) +
                  ` ${selectedAcct?.currency ?? ""}`
                }
                classNames={{
                  inputWrapper: "text-content6",
                  base: "flex-none w-40",
                  input: "text-end !text-content6",
                  label: "text-end w-full pr-sm"
                }}
              />
            </div>
            <Separator className="my-xs" />
            <TitleSection>{t("receiver")}</TitleSection>
            <div className="flex flex-row gap-2">
              <div className="w-1/2">
                <Button onClick={() => setIbanInfoOpen(!ibanInfoOpen)}>
                  {ibanInfoOpen ? <LuArrowUp /> : "?"} IBAN хөрвүүлэх
                </Button>
              </div>
              <div className="w-1/2">
                <Button onClick={toggleTransaction}>
                  <LuRefreshCcw className="text-base" />
                  {isOwnAccountTransactionForm ? " Гүйлгээ " : "Өөрийн данс хооронд"}
                </Button>
              </div>
            </div>

            {ibanInfoOpen && <IbanCalculator onUse={(iban) => {
              handleIbanChange(iban);
            }} />}

            <div className={isOwnAccountTransactionForm ? 'hidden' : 'flex flex-col gap-sm'}>
              <IbanInput
                name="uxIban"
                label="IBAN"
                value={iban ?? ""}
                onValueChange={handleIbanChange}
                isInvalid={!!getError("accountNo", errors)}
                errorMessage={
                  getError("accountNo", errors)
                    ? t(getError("accountNo", errors)?.message as string)
                    : t("invalid-iban")
                }
              />
              <input
                name="iban"
                type="hidden"
                value={iban ?? ""}
              />
              <DataInput
                classNames={{
                  input: "hidden",
                  inputWrapper: "flex items-center",
                  innerWrapper: "gap-sm"
                }}
                startContent={
                  !!selectedBank && !isIbanLoading &&
                  <Image
                    alt={selectedBank.bank_name}
                    className="w-6 h-6 object-contain"
                    src={getBankLogo(selectedBank)}
                  /> || isIbanLoading && <Spinner /> || undefined
                }
                endContent={
                  <div className="flex flex-col items-start">
                    <span className={`text-content6 ${selectedBank ? "text-xs" : "text-sm"}`}>
                      {t("bank")}
                    </span>
                    <span className="font-semibold">
                      {selectedBank?.bank_name || ""}
                    </span>
                  </div>
                }
              />
              <input type="hidden" name="bank" value={selectedBank?.bic_code ?? ""} />
              <input
                type="hidden"
                name="bankId"
                value={selectedBank?.bank_code ?? ""}
              />
              <input
                type="hidden"
                name="bankLogoUrl"
                value={selectedBank?.logo_url ?? ""}
              />
              <input
                type="hidden"
                name="bankName"
                value={selectedBank?.bank_name ?? ""}
              />
              <input type="hidden" name="fee" value={JSON.stringify(fee ?? {})} />
              <div className="flex flex-col sm:flex-row items-start gap-sm">
                <DataInput
                  value={accountNo}
                  label={t("receivers-account")}
                />
                <DataInput
                  classNames={{
                    inputWrapper: "text-content6",
                    base: "flex-none w-40",
                    input: "text-end !text-content6",
                    label: "text-end w-full pr-sm"
                  }}
                  value={currency}
                  label={t("currency")}
                />
                <input type="hidden" name="accountNo" value={accountNo ?? ""} />
                <input type="hidden" name="currency" value={currency ?? ""} />
              </div>
              <DataInput
                name="accountName"
                value={accountName.masked ?? ""}
                label={t("receivers-account-name")}
              />
              <input type="hidden" name="accountName" value={accountName.masked ?? ""} />
              <input type="hidden" name="acctUnmaskedName" value={accountName.unmasked ?? ""} />
              {!cookies.isCorporate && (
                <CollapsibleTriggered
                  trigger={(handleOpenChange: OnOpenChanged) => (
                    <Checkbox
                      value="1"
                      name="savePayee"
                      onValueChange={handleOpenChange}
                      color="default"
                      classNames={{
                        label: "text-content6 text-sm"
                      }}
                    >
                      {t("save-in-account-book")}
                    </Checkbox>
                  )}
                >
                  <Input
                    name="payee_name"
                    label={t("account-book-name")}
                    placeholder={t("name")}
                  />
                </CollapsibleTriggered>
              ) || <div className="sr-only" ><button /></div>}
            </div>
            <div className={isOwnAccountTransactionForm  ? 'flex flex-col gap-sm' : 'hidden' }>
              <AccountSelect
                isRequired={isOwnAccountTransactionForm}
                name="acnt_between"
                placeholder="Данс сонгох"
                onSelectionChange={handleAccountBetweenChange}
                selectedKeys={
                  ownReceipentAccount?.account_no
                    ? new Set([ownReceipentAccount.account_no])
                    : new Set()
                }
                classNames={{
                  base: "grow",
                  trigger: "min-h-[2.875rem]"
                }}
              />
              {sameAccount && (
                <p className="text-tiny text-danger">{t("same-account")}</p>
              )}
            </div>
            <Separator className="my-xs" />
            <TitleSection>{t("transfer-info")}</TitleSection>
            <div className="flex flex-row gap-sm">
              <NumberInput
                variant="bordered"
                isRequired
                hideStepper
                name="amount"
                label={t("amount")}
                placeholder="0.00"
                value={amount ?? 0}
                onValueChange={handleAmountChange}
                formatOptions={{
                  currency: selectedAcct?.currency,
                  currencyDisplay: "code",
                  currencySign: "accounting",
                  style: selectedAcct ? "currency" : undefined,
                  maximumFractionDigits: 2,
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
              <DataInput
                classNames={{
                  base: "flex-none w-40",
                  input: "text-end !text-content6",
                  label: "text-end w-full pr-sm",
                  inputWrapper: "text-content6"
                }}
                value={fee?.fee_value.toString() || "0"}
                label={fee.fee_name || t("fee")}
              />
            </div>
            <Input
              name="description"
              label={t("transaction-description")}
              placeholder=" "
              onValueChange={setDescription}
              value={description ?? ""}
              autoComplete="off"
            />
            <CollapsibleTriggered
              trigger={(handleOpenChange: OnOpenChanged) => (
                <Checkbox
                  value="1"
                  name="saveTemplate"
                  onValueChange={handleOpenChange}
                  color="default"
                  classNames={{
                    label: "text-content6 text-sm"
                  }}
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
              <ClearButton onPress={handleReset} className="self-start">
                {t("clear")}
              </ClearButton>
              <SubmitButton
                className="flex-1"
                color="primary"
                onPress={(e) => {
                  // e.preventDefault();
                  // setFinishedModalVisible(true);
                  // setFinishSuccess(false);
                  // setFinishMessage("Гүйлгээ амжилттай");
                  // return false;
                }}
              >
                {t("transfer")}
              </SubmitButton>
            </div>
          </div>
        </form>
        <ConfirmForm
          onClose={handleConfirmClose}
          visible={approveVisible}
          isOwnAccount={isOwnAccountTransactionForm || isIbanOwnAccount}
          transactionFormData={formResponse?.sanitizedFormData}
          transfer={{
            recipientBank: selectedBank?.bank_name,
            recipientAccountNumber: accountNo,
            recipientAccountName: accountName.masked,
            recipientCurrency: currency,
            recipientBankObj: selectedBank,
            recipientIban: iban,
            senderBank: "Богд банк",
            senderAccountNumber: selectedAcct?.account_no,
            senderAccountName: !!cookies.isCorporate
              ? session?.user.companyName || selectedAcct?.account_name
              : selectedAcct?.account_name,
            senderCurrency: selectedAcct?.currency,

            description,
            amount,
          }}
          otpMessage={formResponse?.otpMessage}
          isCorporate={formResponse?.isCorporate || false}
          onSuccess={handleConfirmSuccess}
        />
      </div>
      <Modal
        isOpen={finishedModalVisible}
        backdrop="opaque"
        size={finishSuccess ? "5xl" : undefined}
        onClose={() => {
          setFinishedModalVisible(false);
          handleReset();
          if (finishSuccess) {
            router.push(`/transfer`);
          }
        }}
      >
        <ModalContent
          className={cn(
            "border-b-2",
            finishSuccess ? "border-primary" : "border-warning"
          )}
        >
          {finishSuccess && (
            <ResponseSuccess
              title={t("success")}
            >
              {finishMessage}
              <Details transfer={{
                recipientBank: selectedBank?.bank_name,
                recipientAccountNumber: accountNo,
                recipientAccountName: accountName.masked,
                recipientCurrency: currency,
                recipientIban: iban,
                senderBank: "Богд банк",
                senderAccountNumber: selectedAcct?.account_no,
                senderAccountName: !!cookies.isCorporate
                  ? session?.user.companyName || selectedAcct?.account_name
                  : selectedAcct?.account_name,
                senderCurrency: selectedAcct?.currency,

                description,
                amount,
              }} />
            </ResponseSuccess>
          )}
          {!finishSuccess && (
            <ResponseFailed title={t("failed")}>{finishMessage}</ResponseFailed>
          )}
          <ModalFooter className="justify-center items-center">
            <Button
              color={finishSuccess ? "primary" : "secondary"}
              onPress={() => {
                setFinishedModalVisible(false);
                handleReset();
                if (finishSuccess) {
                  router.push(
                    `/transfer`
                  );
                }
              }}
            >
              {finishSuccess ? t("close") : t("try-again")}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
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

function reduceToAccounts(response: AccountListResponse): Account[] {
  return response.types
    .map((type: AccountTypeResponse) => type.accounts)
    .flat();
}
