"use client";
import { CiCircleCheck, CiCircleRemove } from "react-icons/ci";

import {
  Account,
  AccountListResponse,
  AccountTypeResponse,
  Bank,
  BankFee,
  CamSearchByAccountResponse,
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
import { fetchAccountName, fetchAccounts } from "@/actions/account";
import { ReactNode, useCallback, useEffect, useState } from "react";
import { Input, CurrencySelect, SubmitButton, Button } from "@/components/atom";
import {
  Checkbox,
  cn,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  Spinner,
  type Selection,
} from "@heroui/react";
import { useDebouncedCallback } from "use-debounce";
import { AccountSelect, BankSelect } from "@/components/page/transfer";
import { processResponse } from "@/lib/utils/client";
import { useRouter } from "next/navigation";
import ConfirmForm from "./confirm-form";
import { AuthError, BogdError, confirmIban, ErrorCode, formatNumber } from "@/lib/utils";
import { useTranslations } from "next-intl";
import { useAuth } from "@/components/context/auth";
import { BOGD_BANK_BIC } from "@/global";
import ChooseTemplate from "./choose-template";
import ChooseAccountBook from "./choose-account-book";
import CollapsibleTriggered, {
  OnOpenChanged,
} from "@/components/molecules/collapsible-triggered";
import { fetchBanks } from "@/actions/public";
import Details from "./details";
import { useCookies } from "react-cookie";
import { useSession } from "next-auth/react";
import Separator from "@/components/atom/separator";

const DEBOUNCE_DELAY = 500;

const initialState: BogdResponse<any> = {
  error: null,
  data: null,
};

const blankFee: BankFee = {
  fee_value: 0,
  fee_name: "",
  fee_curr_code: "MNT",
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

  const [selectedBank, setSelectedBank] = useState(
    undefined as Bank | undefined
  );
  const [selectedAcct, setSelectedAcct] = useState(
    undefined as Account | undefined
  );
  const [accountNo, setAccountNo] = useState(
    defaultToAccountNo || ("" as string)
  );
  const [accountName, setAccountName] = useState({ unmasked: "", masked: "" });
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const [currency, setCurrency] = useState("MNT");

  const [fee, setFee] = useState(blankFee);
  const [isLoading, setIsLoading] = useState(false);
  const [isIbanLoading, setIsIbanLoading] = useState(false);
  const [errors, setErrors] = useState(undefined as ZodError[] | undefined);
  const [approveVisible, setApproveVisible] = useState(false);
  const [finishedModalVisible, setFinishedModalVisible] = useState(false);
  const [finishSuccess, setFinishSuccess] = useState(false);
  const [finishMessage, setFinishMessage] = useState("");
  const { onOpenAuthRequiredModal } = useAuth();

  const [iban, setIban] = useState("");

  var router = useRouter();
  var formResponse: TransactionFormResponse;
  var formErrors: ZodError[] = [];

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

  try {
    formResponse = processResponse(response) as TransactionFormResponse;
  } catch (e) {
    if (e instanceof BogdError && e.code === ErrorCode.ValidationError) {
      formErrors = e.data;
    } else if (e instanceof AuthError) {
      onOpenAuthRequiredModal("/transfer");
    } else {
      throw e;
    }
    formResponse = { verify: false };
  }

  const handleConfirmSuccess = useCallback(
    (message: string, transId?: number) => {
      setFinishedModalVisible(true);
      setFinishSuccess(true);
      setFinishMessage(message);
    },
    [router]
  );

  useEffect(() => {
    setErrors(formErrors);
    setApproveVisible(formResponse?.verify);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formResponse]);

  // fee get account name
  const pullAccountName = useDebouncedCallback(() => {
    if (accountNo.length > 6 && selectedBank) {
      setIsLoading(true);
      fetchAccountName(selectedBank.bic_code, accountNo)
        .then((rsp: BogdResponse<CamSearchByAccountResponse>) => {
          return processResponse(rsp);
        })
        .then((value: CamSearchByAccountResponse) => {
          setAccountName({
            masked: value.masked_name,
            unmasked: value.acnt_name,
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, DEBOUNCE_DELAY);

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

  const handleAccountNoChange = (value: string) => {
    setErrors(removeError("accountNo", errors));
    setAccountNo(value as string);
    pullAccountName();
  };

  const handleConfirmClose = useCallback(
    (approveResponse: ApproveTransactionResponse) => {
      setApproveVisible(false);
    },
    []
  );

  const handleChooseTemplate = useCallback((template: Template) => {
    // console.log("template", template);
    Promise.all([
      fetchAccounts() as Promise<BogdResponse<AccountListResponse>>,
      fetchBanks() as Promise<BogdResponse<Bank[]>>,
    ])
      .then(([acct_rsp, bank_rsp]) => {
        const accounts = reduceToAccounts(
          processResponse(acct_rsp) as AccountListResponse
        );
        const banks = processResponse(bank_rsp) as Bank[];
        const selectedAccount = accounts.find(
          (acct) => acct.account_no == template.from_acc
        );

        setAccountName({
          unmasked: template.to_cust_name,
          masked: template.to_cust_name,
        });
        setAmount(template.amount);
        setAccountNo(template.to_acc);
        setCurrency(template.curr_code);
        setDescription(template.description);
        setSelectedAcct(selectedAccount);
        setSelectedBank(
          banks.find((bank) => bank.bank_code === template.to_bank)
        );
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        }
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChoosePayee = useCallback((payee: Payee) => {
    // console.log("payee", payee);
    (fetchBanks() as Promise<BogdResponse<Bank[]>>).then((bank_rsp) => {
      const banks = processResponse(bank_rsp) as Bank[];
      // console.log("banks", banks);
      // console.log( "bank: ",banks.find((bank) => bank.bank_code === payee.to_bank));
      setSelectedBank(banks.find((bank) => bank.bank_code === payee.to_bank));
      setAccountNo(payee.to_acc);
      setAccountName({
        unmasked: payee.to_cust_name,
        masked: payee.to_cust_name,
      });
    });
  }, []);

  const handleReset = () => {
    setSelectedBank(undefined);
    setSelectedAcct(undefined);
    setAccountNo("");
    setAccountName({ unmasked: "", masked: "" });
    setAmount(0);
    setDescription("");
    setCurrency("MNT");
    setFee(blankFee);
    setIsLoading(false);
    setErrors(undefined);
    setApproveVisible(false);
    setFinishSuccess(false);
    setFinishMessage("");
  };

  const handleIbanChange = (value: string) => {
    const _iban = "MN" + value;
    setIban(value.toUpperCase());
    if (confirmIban(_iban)) {
      setIsIbanLoading(true);
      setIsLoading(true);
      camIban(_iban)
        .then(rsp => {
          if (rsp) {
            setAccountNo(rsp.acnt_code);
            setAccountName({ unmasked: rsp.acnt_name, masked: rsp.masked_name });
            (fetchBanks() as Promise<BogdResponse<Bank[]>>).then((bank_rsp) => {
              const banks = processResponse(bank_rsp) as Bank[];
              setSelectedBank(banks.find((bank) => bank.bic_code == rsp.bic_code));
            });
          } else {
            setAccountNo("");
            setAccountName({ unmasked: "", masked: "" });
            setSelectedBank(undefined);
          }
        })
        .finally(() => {
          setIsLoading(false);
          setIsIbanLoading(false);
        });
    } else {
      setAccountNo("");
      setAccountName({ unmasked: "", masked: "" });
      setSelectedBank(undefined);
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text");
    const cleanIban = pasted.replace(/\s+/g, '').slice(2); // Remove first 2 chars
    handleIbanChange(cleanIban);
  };

  return (
    <div className="flex flex-row gap-md justify-center">
      <div className="w-[36rem]">
        <div className="flex gap-2">
          <ChooseTemplate onChooseTemplate={handleChooseTemplate} />
          {!cookies.isCorporate && (
            <ChooseAccountBook onChoosePayee={handleChoosePayee} />
          )}
        </div>
        <form action={formAction}>
          <div className="flex flex-col gap-sm">
            <h2 className="uppercase">{t("outgoing-account")}</h2>
            <div className="flex flex-row gap-sm">
              <AccountSelect
                isRequired
                aria-label={t("account")}
                name="account"
                defaultAccount={defaultAccount}
                errorMessage={
                  getError("account", errors) ? t("choose-account") : undefined
                }
                onSelectionChange={(accts) => {
                  setErrors(removeError("account", errors));
                  if (accts.length > 0) setSelectedAcct(accts[0]);
                  else setSelectedAcct(undefined);
                }}
                isInvalid={!!getError("account", errors)}
                selectedKeys={
                  selectedAcct
                    ? new Set([selectedAcct.account_no] as string[])
                    : []
                }
                classNames={{
                  base: "grow",
                }}
              />
              <Input
                isDisabled
                label={t("available-balance")}
                value={
                  formatNumber(selectedAcct?.avail_balance ?? 0) +
                  ` ${selectedAcct?.currency ?? ""}`
                }
                classNames={{
                  base: "flex-none w-32",
                }}
              />
            </div>
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("receiver")}</h2>
            <Input
              startContent={<div className="pointer-events-none flex items-center">
                <span className="text-default-400 text-small">MN</span>
              </div>}
              placeholder="000000000000000000"
              label="IBAN"
              onPaste={handlePaste}
              isInvalid={!!iban && !confirmIban("MN" + iban)}
              value={iban}
              onValueChange={handleIbanChange}
              isRequired={false}
              errorMessage={t("invalid-iban")}
            />
            <BankSelect
              isRequired
              name="bank"
              defaultBankCode={defaultToBank}
              label={t("choose-bank")}
              onSelectionChange={(banks) => {
                setErrors(removeError("bankId", errors));
                if (banks.length > 0) setSelectedBank(banks[0]);
                else setSelectedBank(undefined);
                pullAccountName();
              }}
              errorMessage={
                getError("bankId", errors) ? t("choose-bank") : undefined
              }
              isInvalid={!!getError("bankId", errors)}
              selectedKeys={
                selectedBank ? new Set([selectedBank.bic_code] as string[]) : []
              }
              isLoading={isIbanLoading}
            />
            <input
              type="hidden"
              name="bankId"
              value={selectedBank?.bank_code || ""}
            />
            <input
              type="hidden"
              name="bankLogoUrl"
              value={selectedBank?.logo_url || ""}
            />
            <input
              type="hidden"
              name="bankName"
              value={selectedBank?.bank_name || ""}
            />
            <input type="hidden" name="fee" value={JSON.stringify(fee)} />
            <div className="flex flex-col sm:flex-row items-start gap-sm">
              <Input
                isRequired
                name="accountNo"
                label={t("receivers-account")}
                placeholder="000000000"
                onValueChange={handleAccountNoChange}
                type="number"
                errorMessage={
                  getError("accountNo", errors)
                    ? t("please-enter-account-no")
                    : undefined
                }
                isInvalid={!!getError("accountNo", errors)}
                value={accountNo}
                classNames={{
                  base: "grow",
                }}
                startContent={
                  isIbanLoading ? (
                    <Spinner aria-label="Loading..." color="default" size="sm" />
                  ) : undefined
                }
              />
              <CurrencySelect
                isRequired
                label={t("currency")}
                name="currency"
                onSelectionChange={(selection: Selection) => {
                  setErrors(removeError("currency", errors));
                  const currencies = Array.from(
                    (selection as Set<React.Key>).values()
                  ) as string[];
                  if (!!currencies && currencies.length > 0) {
                    setCurrency(currencies[0]);
                  }
                }}
                errorMessage={
                  getError("currency", errors)
                    ? t("choose-currency")
                    : undefined
                }
                isInvalid={!!getError("currency", errors)}
                value={currency}
                classNames={{
                  base: "flex-none w-32",
                }}
              />
            </div>
            <Input
              isRequired
              name="accountName"
              label={t("receivers-account-name")}
              placeholder={t("account-name")}
              value={accountName.masked}
              onValueChange={(value: string) => {
                setErrors(removeError("acctUnmaskedName", errors));
                setAccountName({ unmasked: value, masked: value });
              }}
              startContent={
                isLoading ? (
                  <Spinner aria-label="Loading..." color="default" size="sm" />
                ) : undefined
              }
              isInvalid={!!getError("acctUnmaskedName", errors)}
              errorMessage={
                getError("acctUnmaskedName", errors)
                  ? t("please-enter-account-name")
                  : undefined
              }
            />
            <input
              type="hidden"
              name="acctUnmaskedName"
              value={accountName.unmasked}
            />
            {!cookies.isCorporate && (
              <CollapsibleTriggered
                trigger={(handleOpenChange: OnOpenChanged) => (
                  <Checkbox
                    value="1"
                    name="savePayee"
                    onValueChange={handleOpenChange}
                    color="default"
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
            )}
            <Separator className="my-xs" />
            <h2 className="uppercase">{t("transfer-info")}</h2>
            <Input
              isRequired
              name="amount"
              label={t("amount")}
              placeholder="0.00"
              type="number"
              value={amount.toString()}
              onValueChange={(value: string) => {
                setAmount(parseFloat(value));
                setErrors(removeError("amount", errors));
              }}
              errorMessage={
                getError("amount", errors)
                  ? t("greater-than-0-amount")
                  : undefined
              }
              isInvalid={!!getError("amount", errors)}
            />
            <Input
              isReadOnly
              type="number"
              value={fee?.fee_value.toString() || "0"}
              label={fee.fee_name || t("fee")}
            />
            <Input
              name="description"
              label={t("transaction-description")}
              placeholder=" "
              onValueChange={setDescription}
              value={description}
              autoComplete="off"
            />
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
          transactionFormData={formResponse?.sanitizedFormData}
          transfer={{
            recipientBank: selectedBank?.bank_name,
            recipientAccountNumber: accountNo,
            recipientAccountName: accountName.masked,
            recipientCurrency: currency,
            recipientBankObj: selectedBank,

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
            router.push(`/statement?account_no=${selectedAcct?.account_no}`);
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
              transfer={{
                recipientBank: selectedBank?.bank_name,
                recipientAccountNumber: accountNo,
                recipientAccountName: accountName.masked,
                recipientCurrency: currency,

                senderBank: "Богд банк",
                senderAccountNumber: selectedAcct?.account_no,
                senderAccountName: !!cookies.isCorporate
                  ? session?.user.companyName || selectedAcct?.account_name
                  : selectedAcct?.account_name,
                senderCurrency: selectedAcct?.currency,

                description,
                amount,
              }}
            >
              {finishMessage}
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
                    `/statement?account_no=${selectedAcct?.account_no}`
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

function ResponseSuccess({
  children,
  title,
  transfer,
}: {
  children: ReactNode;
  title?: string;
  transfer: Transfer;
}) {
  return (
    <ModalBody className="flex flex-col items-center mt-lg">
      <CiCircleCheck className="text-[6rem] text-success" />
      {title && (
        <span className="text-success uppercase font-bold">{title}</span>
      )}
      {children}
      <Details transfer={transfer} />
    </ModalBody>
  );
}

function ResponseFailed({
  children,
  title,
}: {
  children: ReactNode;
  title?: string;
}) {
  return (
    <ModalBody className="flex flex-col items-center mt-lg">
      <CiCircleRemove className="text-[6rem] text-warning" />
      {title && (
        <span className="text-warning uppercase font-bold">{title}</span>
      )}
      {children}
    </ModalBody>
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

function reduceToAccounts(response: AccountListResponse): Account[] {
  return response.types
    .map((type: AccountTypeResponse) => type.accounts)
    .flat();
}
