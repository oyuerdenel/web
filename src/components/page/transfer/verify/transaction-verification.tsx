"use client";
import { Button, CancelButton } from "@/components/atom";
import {
  ApiResponse,
  TransferTransaction,
  TransactionListResponse,
  TransactionsByType,
} from "@/lib/data/types";
import { useState } from "react";
import {
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
} from "@nextui-org/react";
import { signTransaction } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { AuthError, BogdError, processResponse } from "@/lib/utils";
import { useAuth } from "@/components/context/auth";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import CorporateTransaction from "../corp-transaction";

export default function TransactionVerification({
  type,
}: {
  type: TransactionsByType;
}) {
  const signTransactionWithId = signTransaction.bind(null, type.trans_id);
  const [approveModalIsOpen, setApproveVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  const t = useTranslations("transfer");
  const handleApproveButton = () => {
    setApproveVisible(true);
  };

  const handleApproveModalClose = () => {
    setApproveVisible(false);
  };

  const handleApprove = async () => {
    setPending(true);
    try {
      const response = (await signTransactionWithId()) as BogdResponse<any>;
      const processedResponse = processResponse(response);
      toast.success(t("success"));
    } catch (e) {
      // console.log("handleApprove.catch: ", e);
      if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/verify-transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
    setPending(false);
    setApproveVisible(false);
  };

  return (
    <CorporateTransaction type={type}>
      <tr className="text-right">
        <td colSpan={6}>
          <Button className="mb-5">Гүйлгээг Цуцлах</Button>
          <Button
            color="primary"
            className="mb-5 ml-1"
            onPress={handleApproveButton}
          >
            Гүйлгээг Зөвшөөрөх
          </Button>
        </td>
      </tr>
      <ApproveTransferModal
        isOpen={approveModalIsOpen}
        onClose={handleApproveModalClose}
        onApprove={handleApprove}
        pending={pending}
      />
    </CorporateTransaction>
  );
}

function ApproveTransferModal({
  pending,
  isOpen,
  onClose,
  onApprove,
}: {
  pending: boolean;
  isOpen: boolean;
  onClose: () => void;
  onApprove: () => void;
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader></ModalHeader>
        <ModalBody>u sure?</ModalBody>
        <ModalFooter>
          <Button onPress={onClose}>Болих</Button>
          <Button
            isLoading={pending}
            isDisabled={pending}
            color="primary"
            onPress={onApprove}
          >
            Зөвшөөрөх
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
