"use client";
import { TransactionsByType, TransactionStatus } from "@/lib/data/types";
import { TableCell, TableRow } from "@/components/ui/table";

import AccountData from "@/components/molecules/account-data";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import BulkTransactionCell from "./bulk-transactions-cell";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import TransactionStatusIcon from "../read/transaction-status-icon";
import { format } from "date-fns";
import withCutString from "@/components/atom/with-cut-string";
import {
  Popover,
  PopoverTrigger,
  Button,
  PopoverContent,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@nextui-org/react";
import TransactionProgress from "./transaction-progress";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { processResponse } from "@/lib/utils/client";
import { toast } from "sonner";
import { AuthError, BogdError } from "@/lib/utils";
import { BogdResponse } from "@/types";
import { useAuth } from "@/components/context/auth";
import {
  cancelTransaction,
  processTransaction,
  signTransaction,
} from "@/actions/transfer";
import { CancelButton } from "@/components/atom";
import PromptModal from "@/components/molecules/prompt-modal";

export default function TransactionRow({
  children,
  isVerify = false,
}: {
  children: TransactionsByType;
  isVerify?: boolean;
}) {
  const txn = children;
  const cancelTransactionWithId = cancelTransaction.bind(null, txn.trans_id);
  const signTransactionWithId = signTransaction.bind(null, txn.trans_id);
  const processTransactionWithId = processTransaction.bind(null, txn.trans_id);
  const [approveModalIsOpen, setApproveVisible] = useState(false);
  const [cancelModalIsOpen, setCancelVisible] = useState(false);
  const [processTxnModalIsOpen, setProcessTxnVisible] = useState(false);
  const [pending, setPending] = useState(false);

  const { onOpenAuthRequiredModal } = useAuth();
  const t = useTranslations("transfer");

  const handleApproveButton = () => {
    setApproveVisible(true);
  };
  const handleCancelButton = () => {
    setCancelVisible(true);
  };
  const handleProcessButton = () => {
    setProcessTxnVisible(true);
  };

  const handleApproveModalClose = () => {
    setApproveVisible(false);
  };

  const handleProcessTxnModalClose = () => {
    setProcessTxnVisible(false);
  };

  const handleCancelModalClose = () => {
    setCancelVisible(false);
  };

  const handleCancel = async () => {
    setPending(true);
    try {
      const response = (await cancelTransactionWithId()) as BogdResponse<any>;
      const processedResponse = processResponse(response);
      toast.success(t("success-cancel"));
    } catch (e) {
      // console.log("handleApprove.catch: ", e);
      if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/verify/transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
    setPending(false);
    setCancelVisible(false);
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
        onOpenAuthRequiredModal("/verify/transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
    setPending(false);
    setApproveVisible(false);
  };

  const handleProcessTxn = async () => {
    setPending(true);
    try {
      const response = (await processTransactionWithId()) as BogdResponse<any>;
      const processedResponse = processResponse(response);
      toast.success(t("success"));
    } catch (e) {
      // console.log("handleApprove.catch: ", e);
      if (e instanceof AuthError) {
        onOpenAuthRequiredModal("/verify/transfer");
      } else if (e instanceof BogdError) {
        toast.error(e.message);
      } else {
        toast.error(e as string);
      }
    }
    setPending(false);
    setProcessTxnVisible(false);
  };

  const displayDate =
    txn.completed_date ||
    txn.approved_date_2 ||
    txn.approved_date_1 ||
    txn.created_date;

  const ShortenedSpan = withCutString((props: any) => <span {...props} />);

  return (
    <TableRow key={txn.trans_id} className=" group">
      <TableCell
        className={`pl-xl text-content6 text-sm group-hover:bg-content2 group-hover:rounded-bl group-hover:border-b group-hover:border-b-primary`}
      >
        {displayDate ? format(new Date(displayDate), "HH:mm:ss") : ""}
      </TableCell>
      <TableCell className="pl-md group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary">
        <AccountData currency={txn.transactions[0].src_curr} disableActions>
          {txn.transactions[0].src_acc}
        </AccountData>
      </TableCell>
      <TableCell className="group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary">
        {txn.transactions.length == 1 && (
          <div className="flex flex-row justify-between items-center">
            <AccountData
              currency={txn.transactions[0].trg_curr}
              name={txn.transactions[0].trg_bank}
            >
              {txn.transactions[0].trg_acc}
            </AccountData>
            <TransactionStatusIcon
              type={txn.status}
              txn={txn.transactions[0]}
            />
          </div>
        )}
        {txn.transactions.length > 1 && (
          <BulkTransactionCell type={txn.status}>
            {txn.transactions}
          </BulkTransactionCell>
        )}
      </TableCell>
      <TableCell className="w-full group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary">
        <ShortenedSpan maxLength={150}>
          {txn.transactions.length == 1
            ? txn.transactions[0].description
            : txn.trans_name}
        </ShortenedSpan>
      </TableCell>
      <TableCell className="text-end group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary">
        <SensitivityMoneySpan decimal="display">
          {txn.transactions.reduce(
            (totalAmount, txn0) => totalAmount + txn0.amount,
            0
          )}
        </SensitivityMoneySpan>
      </TableCell>
      <TableCell className="group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary">
        <Popover placement="top" showArrow>
          <PopoverTrigger>
            <Button
              className="px-sm py-xs -mx-sm -my-xs text-sm"
              variant="flat"
              size="sm"
            >
              {txn.trans_status}
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <TransactionProgress txn={txn} />
          </PopoverContent>
        </Popover>
      </TableCell>
      {isVerify && (
        <TableCell className="group-hover:bg-content2 group-hover:border-b group-hover:border-b-primary h-full">
          <Button size="sm" onPress={handleCancelButton}>
            {t && t("cancel-transfer")}
          </Button>
          <Button
            color="primary"
            onPress={
              txn.status == TransactionStatus.PENDING_SEND_APPROVAL
                ? handleProcessButton
                : handleApproveButton
            }
            size="sm"
            className="ml-xs"
          >
            {t && t("approve-transfer")}
          </Button>
          <PromptModal
            isOpen={cancelModalIsOpen}
            onClose={handleCancelModalClose}
            onApprove={handleCancel}
            pending={pending}
            title={t("cancel-transfer")}
            prompt={t("cancel-this-transfer")}
            positiveText={t("cancel-transfer")}
          />
          <PromptModal
            isOpen={processTxnModalIsOpen}
            onClose={handleProcessTxnModalClose}
            onApprove={handleProcessTxn}
            pending={pending}
            title={t("send-transfer")}
            prompt={t("process-txn-prompt")}
            positiveText={t("send-transfer")}
          />
          <ApproveTransferModal
            isOpen={approveModalIsOpen}
            onClose={handleApproveModalClose}
            onApprove={handleApprove}
            pending={pending}
          />
        </TableCell>
      )}
    </TableRow>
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
  const t = useTranslations("global");
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalContent>
        <ModalHeader></ModalHeader>
        <ModalBody>{t("are-you-sure")}</ModalBody>
        <ModalFooter>
          <CancelButton onPress={onClose} />
          <Button
            isLoading={pending}
            isDisabled={pending}
            color="primary"
            onPress={onApprove}
          >
            {t("approve")}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
