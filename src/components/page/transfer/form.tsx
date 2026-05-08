"use client";

import { LuRefreshCcw } from "react-icons/lu";

import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
  Bank,
  BankFee,
  IbanInfo,
  Payee,
  Template,
} from "@/lib/data/types";
import { BogdResponse, Transfer } from "@/types";
import { useFormState } from "react-dom";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
  startTransaction,
} from "@/actions/transfer";
import { fetchAccounts } from "@/actions/account";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Input, SubmitButton } from "@/components/atom";
import {
  Button as ClearButton,
  Checkbox,
  cn,
  Modal,
  ModalContent,
  ModalFooter,
} from "@heroui/react";
import { AccountSelect } from "@/components/page/transfer";
import { processResponse } from "@/lib/utils/client";
import { useRouter } from "next/navigation";
import ConfirmForm from "./confirm-form";
import {
  AuthError,
  BogdError,
  confirmIban,
  ErrorCode,
  formatNumber,
} from "@/lib/utils";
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
import { ResponseFailed, ResponseSuccess } from "@/components/modal/response";
import { generateIban } from "@/components/organism/iban-calculator";
import { useBanks } from "@/components/context/banks";
import TitleSection from "@/components/atom/title-section";
import Button from "@/components/atom/tab-button";
import { useAccounts } from "@/components/context/account";
import NumberInput from "@/components/atom/number-input";
import RecipientIbanInput from "@/components/molecules/recipient-input";
import SenderAccountSelect from "./transfer-account-select";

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
  onDataChange = (data: Transfer) => {},
}: {
  defaultAccount?: string;
  defaultToAccountNo?: string;
  defaultToBank?: string;
  onDataChange?: (data: Transfer) => void;
}) {
  const t = useTranslations("transfer");
  const t_iban = useTranslations("global.iban");
  const [cookies] = useCookies(["isCorporate", "roles"]);
  const { data: session } = useSession();
  const [response, formAction] = useFormState(startTransaction, initialState);
  const [formResponse, setFormResponse] = useState(
    undefined as TransactionFormResponse | undefined,
  );
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined,
  );
  const [ownReceipentAccount, setOwnReceipentAccount] = useState(
    undefined as Account | undefined,
  );

  const [iban, setIban] = useState("");
  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined,
  );
  const [accountNo, setAccountNo] = useState("");
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [amount, setAmount] = useState<number | undefined>(undefined);
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState(LOCAL_CURR);
  const [fee, setFee] = useState(blankFee);
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [approveVisible, setApproveVisible] = useState(false);
  const [finishedModalVisible, setFinishedModalVisible] = useState(false);
  const [finishSuccess, setFinishSuccess] = useState(false);
  const [finishMessage, setFinishMessage] = useState("");
  const { banks } = useBanks();

  const [saveTemplate, setSaveTemplate] = useState(false);
  const [templateName, setTemplateName] = useState("");
  const [templateResetKey, setTemplateResetKey] = useState(0);

  // өөрийн данс хооронд эсвэл энгийн гүйлгээ эсэх.
  const [isOwnAccountTransactionForm, setIsOwnAccountTransactionForm] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  const { load: loadAccounts, accounts } = useAccounts();

  var router = useRouter();
  var formErrors: ZodError[] = [];

  useEffect(() => {
    if (defaultToAccountNo) {
      var _iban: string | undefined;
      if (confirmIban(defaultToAccountNo)) {
        _iban = defaultToAccountNo;
      } else if (defaultToBank) {
        const bank = banks?.find(
          (bank) =>
            bank.bank_name.toUpperCase() === defaultToBank.toUpperCase(),
        );
        _iban = generateIban(bank?.bank_code || "", defaultToAccountNo);
      }
      if (_iban) {
        setIban(_iban);
      }
    }
    // @ts-ignore react-hooks/exhaustive-deps
  }, [banks, defaultToAccountNo, defaultToBank]);

  useEffect(() => {
    onDataChange({
      recipientBank: selectedBank?.bank_name,
      recipientAccountNumber: accountNo,
      recipientAccountName: accountName?.masked,
      senderBank: "Богд банк",
      senderAccountNumber: selectedAcct?.account_no,
      senderAccountName: selectedAcct?.account_name,
      senderCurrency: currency,
      description,
      amount: amount ? amount : 0,
    });
  }, [
    selectedBank,
    accountNo,
    accountName,
    selectedAcct,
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
    [],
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
        bankFee.min_amount <= (amount || 0),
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
    [],
  );

  const clearIbanErrors = useCallback(() => {
    setErrors((prevErrors) => {
      let nextErrors = prevErrors;
      nextErrors = removeError("accountNo", nextErrors);
      nextErrors = removeError("bankId", nextErrors);
      nextErrors = removeError("accountName", nextErrors);
      nextErrors = removeError("acctUnmaskedName", nextErrors);
      return nextErrors;
    });
  }, []);

  const handleIbanInfoChange = useCallback((ibanInfo?: IbanInfo) => {
    clearIbanErrors()
    if (ibanInfo) {
      setSelectedBank(ibanInfo.bank);
      setAccountNo(ibanInfo.account_no);
      setAccountName(ibanInfo.account_name || { masked: "", unmasked: "" });
    } else {
      setSelectedBank(undefined);
      setAccountNo("");
      setAccountName({ masked: "", unmasked: "" });
    }
  }, [clearIbanErrors]);

  useEffect(() => {
    setErrors((prevErrors) => removeError("accountNo", prevErrors));
    setOwnReceipentAccount(undefined);
    setIban("");
    clearIbanErrors();
    handleIbanInfoChange(undefined);
    setAmount(undefined);
    setDescription("");
    setCurrency(LOCAL_CURR);
  }, [isOwnAccountTransactionForm, handleIbanInfoChange, clearIbanErrors]);

  const handleChooseTemplate = useCallback(
    (template: Template) => {
      fetchAccounts()
        .then((acct_rsp: BogdResponse<AccountListResponse>) => {
          const accounts = reduceToAccounts(
            processResponse(acct_rsp) as AccountListResponse,
          );
          const selectedAccount = accounts.find(
            (acct) => acct.account_no == template.from_acc,
          );

          var iban: string;

          if (confirmIban(template.to_acc)) {
            iban = template.to_acc;
          } else {
            iban = generateIban(template.to_bank, template.to_acc);
          }
          setIban(iban);
          setAccountNo(template.to_acc);
          setSelectedBank(banks?.find((bank) => bank.bank_code === template.to_bank) || undefined);
          setAccountName({
            unmasked: template.to_cust_name,
            masked: template.to_cust_name
          });
          setAmount(template.amount);
          setCurrency(template.curr_code);
          setDescription(template.description);
          setSelectedAcct(selectedAccount);
          clearIbanErrors();
        })
        .catch((e) => {
          if (e instanceof AuthError) {
            onOpenAuthRequiredModal("/transfer");
          }
        });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [banks],
  );

  const handleChoosePayee = useCallback(
    (payee: Payee) => {
      var iban: string;
      if (confirmIban(payee.to_acc)) {
        iban = payee.to_acc;
      } else {
        iban = generateIban(payee.to_bank, payee.to_acc);
      }
      setIban(iban);
      setAccountName({
        unmasked: payee.to_cust_name,
        masked: payee.to_cust_name
      });
      setAccountNo(payee.to_acc);
      setSelectedBank(banks?.find((bank) => bank.bank_code === payee.to_bank) || undefined);
      clearIbanErrors();
    },
    [banks, clearIbanErrors],
  );

  const handleAmountChange = useCallback((value: number | undefined) => {
    setErrors((prevErrors) => removeError("amount", prevErrors));
    setAmount(value);
  }, []);

  const handleAccountChange = useCallback(
    (accts: Account[]) => {
      setErrors((prevErrors) => removeError("account", prevErrors));
      setErrors((prev) => removeError("accountNo", prev, "same-account"));
      if (accts.length > 0) {
        setSelectedAcct(accts[0]);
      } else setSelectedAcct(undefined);
    },
    [],
  );

  const handleAccountBetweenChange = useCallback(
    (accts: Account[]) => {
      if (accts.length > 0) {
        setOwnReceipentAccount(accts[0]);
        isOwnAccountTransactionForm ? setIban(accts[0].account_no) : undefined;
      } else setOwnReceipentAccount(undefined);
    },
    [isOwnAccountTransactionForm],
  );

  const handleReset = () => {
    setOwnReceipentAccount(undefined);
    setSelectedAcct(undefined);
    setIban("");
    handleIbanInfoChange(undefined);
    setAmount(undefined);
    setDescription("");
    setCurrency(LOCAL_CURR);
    setFee(blankFee);
    setErrors(undefined);
    setApproveVisible(false);
    setFinishedModalVisible(false)
    setFinishSuccess(false);
    setFinishMessage("");
    setSaveTemplate(false);
    setTemplateName("");
    setTemplateResetKey((prev) => prev + 1);
  };

  const handleIbanChange = useCallback(
    (value: string) => {
      setIban(value);
      clearIbanErrors();
    },[clearIbanErrors]
  );

  const isIbanOwnAccount = useMemo(() => {
    return (!!iban && !!accounts?.some((acct) => acct.account_no === iban));
  }, [iban, accounts]);

  const toggleTransaction = () => {
    setIsOwnAccountTransactionForm(!isOwnAccountTransactionForm);
  };
  const transferData: Transfer = {
    recipientBank: selectedBank?.bank_name,
    recipientAccountNumber: accountNo,
    recipientAccountName: accountName.masked,
    recipientCurrency: currency,
    recipientIban: iban,
    recipientBankObj: selectedBank,
    senderBank: "Богд банк",
    senderAccountNumber: selectedAcct?.account_no,
    senderAccountName: !!cookies.isCorporate
      ? session?.user.companyName || selectedAcct?.account_name
      : selectedAcct?.account_name,
    senderCurrency: selectedAcct?.currency,
    description: description ? description : t("transaction"),
    amount: amount || 0,
  };
  const ibanInfoFetchError = !!getError("bankId", errors) || !!getError("accountName", errors) || !!getError("acctUnmaskedName", errors)
  return (
    <div className="flex flex-row gap-md justify-center">
      <div className="w-[38rem]">
        <div className="flex gap-2 flex-row">
          <ChooseTemplate onChooseTemplate={handleChooseTemplate} />
          {!cookies.isCorporate && (
            <ChooseAccountBook onChoosePayee={handleChoosePayee} />
          )}
          <Button onClick={toggleTransaction}>
            <LuRefreshCcw className="text-base" />
            {isOwnAccountTransactionForm
              ? t("txns")
              : t("between-own-accounts")}
          </Button>
        </div>
        <Separator className="my-sm mt-md" />
        <form action={formAction} noValidate>
          <div className="flex flex-col gap-ssm">
            <SenderAccountSelect
              name="account"
              defaultAccount={defaultAccount}
              selectedKeys={
                selectedAcct
                  ? new Set([selectedAcct.account_no] as string[])
                  : []
              }
              onSelectionChange={handleAccountChange}
              isInvalid={!!getError("account", errors)}
              errorMessage={
                getError("account", errors) ? t("choose-account") : undefined
              }
            />
            <Separator className="my-xs" />
            <TitleSection>{t("receiver")}</TitleSection>
            {!isOwnAccountTransactionForm ? (
              <RecipientIbanInput
                iban={iban}
                onIbanChange={handleIbanChange}
                ibanInfo={{
                  bank: selectedBank,
                  account_no: accountNo,
                  account_name: accountName,
                }}
                onIbanInfoChange={handleIbanInfoChange}
                isInvalid={(!!getError("accountNo", errors) || !!ibanInfoFetchError)}
                errorMessage={
                  getError("accountNo", errors)
                    ? t(getError("accountNo", errors)?.message as string)
                    : ibanInfoFetchError
                      ? t_iban("error.iban-info-not-found")
                      : t("invalid-iban")
                }
              />
            ) : (
              <>
                <AccountSelect
                  isRequired={isOwnAccountTransactionForm}
                  name="acnt_between"
                  placeholder="Данс сонгох"
                  onSelectionChange={handleAccountBetweenChange}
                  selectedKeys={
                    ownReceipentAccount?.account_no &&
                    ownReceipentAccount.account_no !== selectedAcct?.account_no
                      ? new Set([ownReceipentAccount.account_no])
                      : new Set()
                  }
                  isInvalid={(!!getError("accountNo", errors) || !!ibanInfoFetchError)}
                  errorMessage={
                    getError("accountNo", errors)
                      ? t(getError("accountNo", errors)?.message as string)
                      : ibanInfoFetchError
                        ? t_iban("error.iban-info-not-found")
                        : undefined
                  }
                  disabledAccounts={[selectedAcct?.account_no || ""]}
                  showCurr={true}
                />
                <div className="hidden">
                  <RecipientIbanInput
                    iban={iban}
                    ibanInfo={{
                      bank: selectedBank,
                      account_no: accountNo,
                      account_name: accountName,
                    }}
                    onIbanInfoChange={handleIbanInfoChange}
                  />
                </div>
              </>
            )}
            <input type="hidden" name="iban" value={iban ?? ""} />
            <input
              type="hidden"
              name="bank"
              value={selectedBank?.bic_code ?? ""}
            />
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
            <input type="hidden" name="accountNo" value={accountNo} />
            <input type="hidden" name="currency" value={currency ?? ""} />
            <input
              type="hidden"
              name="accountName"
              value={accountName?.masked ?? ""}
            />
            <input
              type="hidden"
              name="acctUnmaskedName"
              value={accountName?.unmasked ?? ""}
            />
            <Separator className="my-xs" />
            <TitleSection>{t("transfer-info")}</TitleSection>
            <div className="flex flex-row gap-sm">
              <NumberInput
                endContent={
                  <span className="text-sm text-content6">
                    {selectedAcct?.currency}
                  </span>
                }
                isRequired
                name="amount"
                label={t("amount")}
                placeholder="0.00"
                value={amount}
                onValueChange={handleAmountChange}
                errorMessage={
                  getError("amount", errors)
                    ? t("greater-than-0-amount")
                    : undefined
                }
                isInvalid={!!getError("amount", errors)}
              />
              <Input
                isReadOnly
                classNames={{
                  base: "flex-none w-60",
                  input: "text-end !text-content6",
                  label: "text-end w-full origin-top-right translate-x-[-24px]",
                  inputWrapper: "text-content6",
                }}
                value={
                  formatNumber(fee?.fee_value ?? 0) + ` ${fee?.fee_curr_code}`
                }
                label={fee.fee_name || t("fee")}
              />
            </div>
            <Input
              name="description"
              label={t("transaction-description")}
              placeholder={t("transaction")}
              onValueChange={setDescription}
              value={description ?? ""}
              autoComplete="off"
            />
            <CollapsibleTriggered
              key={templateResetKey}
              trigger={(handleOpenChange: OnOpenChanged) => (
                <Checkbox
                  value="1"
                  name="saveTemplate"
                  isSelected={saveTemplate}
                  onValueChange={(checked) => {
                    setSaveTemplate(checked);
                    handleOpenChange(checked);
                  }}
                  color="default"
                  classNames={{
                    label: "text-content6 text-sm",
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
                value={templateName}
                onValueChange={setTemplateName}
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
          transfer={transferData}
          otpMessage={formResponse?.otpMessage}
          isCorporate={formResponse?.isCorporate || false}
          onSuccess={handleConfirmSuccess}
          isEnabled={formResponse?.isEnabled}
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
            finishSuccess ? "border-primary" : "border-warning",
          )}
        >
          {finishSuccess && (
            <ResponseSuccess title={t("success")}>
              {finishMessage}
              <Details transfer={transferData} />
            </ResponseSuccess>
          )}
          {!finishSuccess && (
            <ResponseFailed title={t("failed")}>{finishMessage}</ResponseFailed>
          )}
          <ModalFooter className="justify-center items-center">
            <Button
              color={finishSuccess ? "primary" : "secondary"}
              onPress={async () => {
                setFinishedModalVisible(false);
                handleReset();
                if (finishSuccess) {
                  await loadAccounts(true);
                  router.push(`/transfer`);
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

function removeError(
  name: string,
  prevErrors: ZodError[] | undefined,
  messageToRemove?: string,
) {
  if (!prevErrors) return prevErrors;
  return prevErrors.filter((error) => {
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
