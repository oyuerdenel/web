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

export default function TransactionVerification({
  type,
}: {
  type: TransactionsByType;
}) {
  const signTransactionWithId = signTransaction.bind(null, type.trans_id);
  const [approveModalIsOpen, setApproveVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const { onOpenAuthRequiredModal } = useAuth();
  const t  = useTranslations("transfer");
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
      console.log("handleApprove.catch: ", e);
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
    <>
      <div>
        <div>
          Төлөв: <span>{type.trans_status}</span>
        </div>
        <div>
          Зарлага үүсгэсэн: <span>{type.created_user}</span>
        </div>
        <div>
          Огноо: <span>{type.created_date}</span>
        </div>
      </div>
      <table className="border-separate border-spacing-1 ml-5">
        <thead>
          <tr>
            <Th rowSpan={2}>Зарлагадах Данс</Th>
            <Th colSpan={3}>Хаашаа</Th>
            <Th rowSpan={2}>Дүн</Th>
            <Th rowSpan={2}>Утга</Th>
          </tr>
          <tr>
            <Th>Банк</Th>
            <Th>Данс</Th>
            <Th>Валют</Th>
          </tr>
        </thead>
        <tbody>
          {type.transactions.map((txn) => (
            <Transaction key={txn.id} txn={txn} />
          ))}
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
        </tbody>
      </table>
      <ApproveTransferModal
        isOpen={approveModalIsOpen}
        onClose={handleApproveModalClose}
        onApprove={handleApprove}
        pending={pending}
      />
    </>
  );
}

function Transaction({ txn }: { txn: TransferTransaction }) {
  return (
    <tr>
      <td>{txn.src_acc}</td>
      <td>{txn.trg_bank}</td>
      <td>{txn.trg_acc}</td>
      <td>{txn.trg_curr}</td>
      <td className="text-right">{txn.amount}</td>
      <td>{txn.description}</td>
    </tr>
  );
}

function Th({ className = "", ...props }) {
  return (
    <th
      className={"bg-default-100 p-1 text-sm font-thin" + className}
      {...props}
    />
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
