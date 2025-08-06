"use client";
import { TransactionListResponse, TransactionsByType } from "@/lib/data/types";
import { AuthError, BogdError, setTransactionStatuses } from "@/lib/utils";
import { redirect } from "next/navigation";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
import { useCallback, useContext, useEffect, useState } from "react";
import { LayoutContext } from "@/app/[locale]/(secure)/verify/transfer/client-layout";
import { useTranslations } from "next-intl";
import { cancelTransaction, getCorpTransactionsList, processTransaction, signTransaction } from "@/actions/transfer";
import { BogdResponse } from "@/types";
import { processResponse } from "@/lib/utils/client";
import MainSkeleton from "@/components/atom/skeleton";
import { toast } from "sonner";
import { useAuth } from "@/components/context/auth";
import PromptModal from "@/components/molecules/prompt-modal";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button
} from "@heroui/react";
import { CancelButton } from "@/components/atom";

export default function TransactionsList({
  listType,
}: {
  listType: string | "read" | "verify" | "transfer" | "pending";
}) {
  const { setHeader } = useContext(LayoutContext);
  const [transactions, setTransactions] = useState<TransactionListResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState<TransactionsByType | null>(null);
  const [pending, setPending] = useState(false);
  const [pendingRow, setPendingRow] = useState<string | null>(null)
  const [approveModalIsOpen, setApproveVisible] = useState(false);
  const [cancelModalIsOpen, setCancelVisible] = useState(false);
  const [processTxnModalIsOpen, setProcessTxnVisible] = useState(false);
  useEffect(() => {
    setHeader();
    setLoading(true);
    fetchTransactionList()
    .then(()=>{
      setLoading(false)
    });
  }, []);
  const fetchTransactionList = async() => {
    try{
      const response = processResponse(await getCorpTransactionsList(listType)) as TransactionListResponse
      setTransactionStatuses(response.list, listType);
      setTransactions(response);
    } catch(e){
      if (e instanceof AuthError) {
          redirect("/login?callbackUrl=/verify/transfer");
        } else {
          throw e;
        }
    }
  }
  const handleApproveButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
    setApproveVisible(true);
  };
  const handleCancelButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
    setCancelVisible(true);
  };
  const handleProcessButton = (txn:TransactionsByType) => {
    setSelectedTxn(txn)
    setProcessTxnVisible(true);
  };
  const handleApproveModalClose = () => {
    setApproveVisible(false);
  };
  const handleCancelModalClose = () => {
    setCancelVisible(false);
  };
  const handleProcessTxnModalClose = () => {
    setProcessTxnVisible(false);
  };
  const handleApprove = async (transactionId?:string) => {
    setPending(true);
    if(transactionId){
      setPendingRow(transactionId)
      try {
        const response = await signTransaction(transactionId) as BogdResponse<any>
        const processedResponse = processResponse(response);
        toast.success(t("success"));
        setApproveVisible(false)
        await fetchTransactionList();
      } catch (e) {
        // console.log("handleApprove.catch: ", e);
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/verify/transfer");
        } else if (e instanceof BogdError) {
          toast.error(e.message);
        } else {
          toast.error(e as string);
        }
      } finally {
        setPendingRow(null);
        setLoading(false)
      }
    }
    setPending(false);
    setApproveVisible(false);
  };
  const handleCancel = async (transactionId?:string) => {
    setPending(true);
    if(transactionId){
      setPendingRow(transactionId)
      try {
        const response = (await cancelTransaction(transactionId)) as BogdResponse<any>;
        const processedResponse = processResponse(response);
        toast.success(t("success-cancel"));
        setApproveVisible(false)
        await fetchTransactionList();
      } catch (e) {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/verify/transfer");
        } else if (e instanceof BogdError) {
          toast.error(e.message);
        } else {
          toast.error(e as string);
        }
      } finally {
        setPendingRow(null);
        setLoading(false)
      }
    }
    setPending(false);
    setCancelVisible(false);
  };
  const handleProcessTxn = async (transactionId?:string) => {
    setPending(true);
    if(transactionId){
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
    }
    setPending(false);
    setProcessTxnVisible(false);
  };
  const t = useTranslations("transfer");
  const { onOpenAuthRequiredModal } = useAuth();

  if (loading) {
    return ( <MainSkeleton /> );
  }

  if (!transactions?.list?.length) {
    return <span>{t("list-empty")}</span>;
  }

  return (
    <CorpTransactionsTable
      hasActions={listType == "verify" || listType == "transfer"}
    >
      <TransactionsBody
        pendingRow={pendingRow}
        handleApproveButton={handleApproveButton}
        handleCancelButton={handleCancelButton}
        handleProcessButton={handleProcessButton}
        isVerify={listType == "verify" || listType == "transfer"}
        skipIntlWrap
      >
        {transactions.list}
      </TransactionsBody>
      {
        (
          <>
            <PromptModal
              isOpen={cancelModalIsOpen}
              onClose={handleCancelModalClose}
              onApprove={()=>{handleCancel(selectedTxn?.trans_id)}}
              pending={pending}
              title={t("cancel-transfer")}
              prompt={t("cancel-this-transfer")}
              positiveText={t("cancel-transfer")}
            />
            <PromptModal
              isOpen={processTxnModalIsOpen}
              onClose={handleProcessTxnModalClose}
              onApprove={()=>{handleProcessTxn(selectedTxn?.trans_id)}}
              pending={pending}
              title={t("send-transfer")}
              prompt={t("process-txn-prompt")}
              positiveText={t("send-transfer")}
            />
            <ApproveTransferModal
              isOpen={approveModalIsOpen}
              onClose={handleApproveModalClose}
              onApprove={()=>{handleApprove(selectedTxn?.trans_id)}}
              pending={pending}
            />
          </>
        )
      }
    </CorpTransactionsTable>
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