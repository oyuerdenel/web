"use client";
import {
  ApproveTransactionResponse,
  TransactionFormResponse,
} from "@/actions/transaction";
import { Input, Button, CancelButton } from "@/components/atom";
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

const initialState: BogdResponse<any> = {
  error: null,
  transactionFormData: null,
};

export default function ConfirmForm({
  transactionFormResponse,
  translations,
  visible = false,
  onClose = () => {},
  ...props
}: {
  visible: boolean;
  transactionFormResponse?: TransactionFormResponse;
  translations: object;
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
            <Button type="submit" color="primary">
              {t("transfer")}
            </Button>
            <CancelButton onPress={handleModalClose}/>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  );
}
