"use client";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
} from "@/actions/transfer";
import { Input, Button, CancelButton, SubmitButton } from "@/components/atom";
import { TransactionFormData } from "@/types/transfer";
import { useFormState } from "react-dom";
import { approveTransaction } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import {
  Image,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@nextui-org/react";
import { ReactNode, useEffect, useState } from "react";
import { BankFee } from "@/lib/data/types";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
  data: null
};

export default function ConfirmForm({
  visible = false,
  onClose = () => {},
  transactionFormData,
  otpMessage,
  isCorporate,
  onSuccess = (message, transId) => {},
  ...props
}: {
  visible: boolean;
  onClose: Function;
  transactionFormData?: TransactionFormData;
  otpMessage?: string;
  isCorporate: boolean;
  onSuccess?: (message: string, transId?: number) => void;
}) {
  const t = useTranslations("transfer");
  // const approveTransactionWithTransactionForm = approveTransaction.bind(null, transactionFormData)
  const [response, formAction] = useFormState(approveTransaction, initialState);
  const [errorMessage, setErrorMessage] = useState("" as string | undefined);
  useEffect(() => {
    try {
      const formResponse: ApproveTransactionResponse | undefined =
        processResponse(response) as ApproveTransactionResponse | undefined;

      if (formResponse?.success) {
        // console.log("formResponse", formResponse);
        onClose();
        onSuccess(formResponse.message, formResponse.transactionId);
      } else if (formResponse?.success === false) {
        setErrorMessage(formResponse?.message);
        // onSuccess("test", 6516513);
      }
    } catch (e) {
      // console.log(e);
    }
  }, [response, onClose, onSuccess]);

  const handleModalClose = () => {
    onClose();
  };
  if (!transactionFormData) return null;
  return (
    <Modal isOpen={visible} onClose={handleModalClose}>
      <ModalContent>
        <form action={formAction}>
          <ModalHeader></ModalHeader>
          <ModalBody>
            <TransactionDetails transactionFormData={transactionFormData} />
            {!!otpMessage && <span>{otpMessage}</span>}
            {!!otpMessage && !isCorporate && (
              <Input
                isRequired
                name="otp"
                label={t("otp")}
                labelPlacement="outside"
                placeholder="000000"
              />
            )}
            <input
              type="hidden"
              value={JSON.stringify(transactionFormData)}
              name="transactionFormData"
            />
            <Input
              isRequired
              type="password"
              name="password"
              labelPlacement="outside"
              label={
                otpMessage && isCorporate ? t("otp") : t("transfer-password")
              }
            />
            {!!errorMessage && (
              <span className="text-warning">{errorMessage}</span>
            )}
          </ModalBody>
          <ModalFooter>
            <SubmitButton color="primary">{t("confirm")}</SubmitButton>
            <Button onPress={handleModalClose}>{t("change")}</Button>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}

function TransactionDetails({
  transactionFormData,
}: {
  transactionFormData: TransactionFormData;
}) {
  const t = useTranslations("transfer");
  const fee: BankFee =
    JSON.parse(transactionFormData?.fee || "{}") || undefined;
  return (
    <div className="flex flex-col gap-1 rounded border-1 p-2 border-foreground-200 bg-default-100">
      <Row>
        <span>{t("outgoing-account")}</span>
        <Value>{transactionFormData.account}</Value>
      </Row>
      <Row>
        <span>{t("bank")}</span>
        <Value>
          <div>{transactionFormData.bankName}</div>
          <Image
            classNames={{
              wrapper: "inline-block mt-1 ml-2",
            }}
            alt={transactionFormData.bankName || undefined}
            className="w-5 h-5 object-contain"
            src={transactionFormData.bankLogoUrl || undefined}
          />
        </Value>
      </Row>
      <Row>
        <span>{t("receivers-account")}</span>
        <Value>
          {transactionFormData.accountNo} {transactionFormData.currency}
        </Value>
      </Row>
      <Row>
        <span>{t("receivers-account-name")}</span>
        <Value>{transactionFormData.accountName}</Value>
      </Row>
      <Row>
        <span>{t("amount")}</span>
        <Value>{transactionFormData.amount}</Value>
      </Row>
      <Row>
        <span>{fee?.fee_name || t("fee")}</span>
        <Value>{fee?.fee_value || 0}</Value>
      </Row>
      <div>
        <span>{t("transaction-description")}</span>
        <Value>{transactionFormData.description}</Value>
      </div>
    </div>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex-row flex justify-between">{children}</div>;
}

function Value({ children }: { children: ReactNode }) {
  return <div className="font-bold flex flex-row items-center">{children}</div>;
}
