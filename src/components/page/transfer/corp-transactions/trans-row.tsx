import {
  TransactionsByType,
  TransactionStatus,
  TransferTransaction,
} from "@/lib/data/types";
import { TableCell, TableRow } from "@/components/ui/table";

import AccountData from "@/components/molecules/account-data";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import BulkTransactionCell from "./bulk-transactions-cell";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Tooltip } from "@nextui-org/react";
import { ReactNode } from "react";
import { CiCircleAlert, CiCircleCheck } from "react-icons/ci";
import TransactionStatusIcon from "../read/transaction-status-icon";

export default function TransactionRow({
  children,
  skipIntlWrap = false,
}: {
  children: TransactionsByType;
  skipIntlWrap?: boolean;
}) {
  const txn = children;
  let BulkTransactionCellTranslated = BulkTransactionCell;
  if (!skipIntlWrap) {
    BulkTransactionCellTranslated = WithTranslationsProvider(
      BulkTransactionCell,
      ["transfer", "global"]
    );
  }
  return (
    <TableRow key={txn.trans_id}>
      <TableCell className="pl-md">
        <AccountData currency={txn.transactions[0].src_curr}>
          {txn.transactions[0].src_acc}
        </AccountData>
      </TableCell>
      <TableCell>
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
          <BulkTransactionCellTranslated type={txn.status}>
            {txn.transactions}
          </BulkTransactionCellTranslated>
        )}
      </TableCell>
      <TableCell className="text-end">
        <SensitivityMoneySpan decimal="display">
          {txn.transactions.reduce(
            (totalAmount, txn0) => totalAmount + txn0.amount,
            0
          )}
        </SensitivityMoneySpan>
      </TableCell>
      <TableCell>{txn.trans_name}</TableCell>
      <TableCell>{txn.trans_status}</TableCell>
      <TableCell>үйлдэл</TableCell>
    </TableRow>
  );
}
