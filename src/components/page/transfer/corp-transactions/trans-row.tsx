import { TransactionsByType } from "@/lib/data/types";
import { TableCell, TableRow } from "@/components/ui/table";

import AccountData from "@/components/molecules/account-data";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import Button from "@/components/atom/button";

import { CiViewList } from "react-icons/ci";
import { useTranslations } from "next-intl";

export default function TransactionRow({
  children,
}: {
  children: TransactionsByType;
}) {
  const t = useTranslations("transfer");
  const txn = children;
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
          <Button variant="light" className="px-ssm py-sm -mx-ssm -my-sm">
            <DisplayTransactionsButton
              subtitle={`${txn.transactions.length} ${t("txns").toLowerCase()}`}
            >
              {t("bulk-transfer")}
            </DisplayTransactionsButton>
          </Button>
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
    </TableRow>
  );
}

function DisplayTransactionsButton({
  children,
  subtitle,
}: {
  children: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-row items-center gap-sm">
      <CiViewList className="text-[1.5rem]" />
      <div className="flex flex-col items-start">
        <span>{children}</span>
        <span className="text-sm capitalize text-content6">{subtitle}</span>
      </div>
    </div>
  );
}
