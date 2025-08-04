import { Transaction, TransactionsByType } from "@/lib/data/types";
import { TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Fragment, useState } from "react";
import TransactionRow from "./trans-row";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { getUnixTime } from "date-fns";
import TableEmpty from "@/components/atom/table-empty";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter
} from "@heroui/react";
import { useTranslations } from "next-intl";
import {
  Popover,
  PopoverTrigger,
  Button,
  PopoverContent,
} from "@heroui/react";
import TransactionProgress from "./transaction-progress";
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

const lodash = require("lodash");

export default function TransactionsBody({
  children,
  isVerify = false,
  skipIntlWrap = false,
  fetchTransaction
}: {
  children: TransactionsByType[];
  isVerify?: boolean;
  skipIntlWrap?: boolean;
  fetchTransaction?: () => void;
}) {
  children.forEach((txn) => {
    const date =
      txn.completed_date ||
      txn.approved_date_2 ||
      txn.approved_date_1 ||
      txn.created_date ||
      "";

    txn.date = date.substring(0, 10);
  });

  children.sort(
    (a: TransactionsByType, b: TransactionsByType) =>
      getUnixTime(b.date as string) - getUnixTime(a.date as string)
  );
  const groupedData: [] = lodash.groupBy(children, "date");

  let TransactionRowTranslated = TransactionRow;
  if (!skipIntlWrap) {
    TransactionRowTranslated = WithTranslationsProvider(TransactionRow, [
      "transfer",
      "global",
    ]);
  }
  const [selectedTxn, setSelectedTxn] = useState<TransactionsByType | null>(null);
  const [approveModalIsOpen, setApproveVisible] = useState(false);
  const [cancelModalIsOpen, setCancelVisible] = useState(false);
  const [processTxnModalIsOpen, setProcessTxnVisible] = useState(false);
  const [pending, setPending] = useState(false);
  const [pendingRow, setPendingRow] = useState<string | null>(null)
  const handleCancelButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
    setCancelVisible(true);
  };
  const handleApproveButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
    setApproveVisible(true);
  };
  const handleProcessButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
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
  const t = useTranslations("transfer");
  const { onOpenAuthRequiredModal } = useAuth();
  const handleCancel = async (transactionId:string) => {
    setPendingRow(transactionId)
    setPending(true);
    try {
    const response = (await cancelTransaction(transactionId)) as BogdResponse<any>;
    const processedResponse = processResponse(response);
    toast.success(t("success-cancel"));
    setApproveVisible(false)
    fetchTransaction?.();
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
  const handleApprove = async (transactionId:string) => {
    setPendingRow(transactionId)
    setPending(true);
    try {
      const response = (await signTransaction(transactionId)) as BogdResponse<any>;
      const processedResponse = processResponse(response);
      toast.success(t("success"));
      setApproveVisible(false)
      fetchTransaction?.();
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
  const handleProcessTxn = async (transactionId:string) => {
    setPending(true);
    try {
      const response = (await processTransaction(transactionId)) as BogdResponse<any>;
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
  return (
    <TableBody>
    {
      Object.entries(groupedData).length > 0
      ?
      (Object.entries(groupedData).map(
        ([date, transactions]: [string, TransactionsByType[]]) => (
          <Fragment key={`group-${date}`}>
            <TableRow className="border-b-1 border-b-content2">
              <TableCell colSpan={5} className="px-md">
                <span className="leading-6">{date}</span>
              </TableCell>
            </TableRow>
            {transactions.map((txn) => (
              <TransactionRowTranslated key={txn.trans_id} isVerify={isVerify} disabled={pendingRow === txn.trans_id} handleApproveButton={handleApproveButton} handleCancelButton={handleCancelButton} handleProcessButton={handleProcessButton}>
                {txn}
              </TransactionRowTranslated>

            ))}
          </Fragment>
        )
      ))
      :
      <TableEmpty />
    }
    {selectedTxn && (<><PromptModal
      isOpen={cancelModalIsOpen}
      onClose={handleCancelModalClose}
      onApprove={()=>handleCancel(selectedTxn.trans_id)}
      pending={pending}
      title={t("cancel-transfer")}
      prompt={t("cancel-this-transfer")}
      positiveText={t("cancel-transfer")}
    />
    <PromptModal
      isOpen={processTxnModalIsOpen}
      onClose={handleProcessTxnModalClose}
      onApprove={()=>handleProcessTxn(selectedTxn.trans_id)}
      pending={pending}
      title={t("send-transfer")}
      prompt={t("process-txn-prompt")}
      positiveText={t("send-transfer")}
    />
    <ApproveTransferModal
      isOpen={approveModalIsOpen}
      onClose={handleApproveModalClose}
      onApprove={()=>handleApprove(selectedTxn.trans_id)}
      pending={pending}
    /></>)}
    </TableBody>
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