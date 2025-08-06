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
  handleApproveButton = (txn: TransactionsByType) => {},
  handleCancelButton = (txn: TransactionsByType) => {},
  handleProcessButton = (txn: TransactionsByType) => {},
  pendingRow
}: {
  children: TransactionsByType[];
  isVerify?: boolean;
  skipIntlWrap?: boolean;
  handleApproveButton?: (txn:TransactionsByType) => void;
  handleCancelButton?: (txn:TransactionsByType) => void;
  handleProcessButton?: (txn:TransactionsByType) => void;
  pendingRow?: string | null;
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
              <TransactionRowTranslated key={txn.trans_id} isVerify={isVerify} disabled={pendingRow?.toString() === txn.trans_id} handleApproveButton={handleApproveButton} handleCancelButton={handleCancelButton} handleProcessButton={handleProcessButton}>
                {txn}
              </TransactionRowTranslated>

            ))}
          </Fragment>
        )
      ))
      :
      <TableEmpty />
    }
    </TableBody>
  );
}
