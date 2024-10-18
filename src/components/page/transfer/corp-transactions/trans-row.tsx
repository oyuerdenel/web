import { TransactionsByType } from "@/lib/data/types";
import { TableCell, TableRow } from "@/components/ui/table";

import AccountData from "@/components/molecules/account-data";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import BulkTransactionCell from "./bulk-transactions-cell";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";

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
          <AccountData
            currency={txn.transactions[0].trg_curr}
            name={txn.transactions[0].trg_bank}
          >
            {txn.transactions[0].trg_acc}
          </AccountData>
        )}
        {txn.transactions.length > 1 && (
          <BulkTransactionCellTranslated type={txn.status}>
            {txn.transactions}
          </BulkTransactionCellTranslated>
        )}
      </TableCell>
      <TableCell>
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
