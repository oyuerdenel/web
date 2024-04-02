"use client";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
} from "@/actions/transaction";
import { Input, Button, CancelButton, SubmitButton } from "@/components/atom";
import { TransactionFormData } from "@/type/transaction";
import { useFormState } from "react-dom";
import { approveTransaction } from "@/actions/transaction";
import { BogdResponse } from "@/type";
import { processResponse } from "@/lib/utils/client";
import { useTranslations } from "next-intl";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  useDisclosure,
} from "@nextui-org/react";
import { useEffect } from "react";

const initialState: BogdResponse<ApproveTransactionResponse> = {
  error: null,
};

export default function ConfirmForm({
  transactionFormResponse,
  visible = false,
  onClose = () => {},
  ...props
}: {
  visible: boolean;
  transactionFormResponse?: TransactionFormResponse;
  onClose: Function;
}) {
  const t = useTranslations("transaction");
  const {
    sanitizedFormData: transactionFormData,
    otpMessage,
    isCorporate,
  } = transactionFormResponse || {
    sanitizedFormData: undefined,
    otpMessage: undefined,
    isCorporate: undefined,
  };
  // const approveTransactionWithTransactionForm = approveTransaction.bind(null, transactionFormData)
  const [response, formAction] = useFormState(approveTransaction, initialState);
  try {
    const formResponse = processResponse(
      response
    ) as ApproveTransactionResponse;
  } catch (e) {
    console.log(e);
  }
  const handleModalClose = () => {
    onClose();
  };
  console.log("response", response);
  if (!transactionFormResponse) return null;
  return (
    <Modal isOpen={visible} onClose={handleModalClose}>
      <ModalContent>
        <form action={formAction}>
          <ModalBody>
            {!!otpMessage && <span>{otpMessage}</span>}
            {!!otpMessage && !!isCorporate && (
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
                transactionFormResponse?.otpMessage &&
                transactionFormResponse?.isCorporate
                  ? t("otp")
                  : t("transfer-password")
              }
            />
          </ModalBody>
          <ModalFooter>
            <SubmitButton color="primary">{t("confirm")}</SubmitButton>
            <CancelButton onPress={handleModalClose} />
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
