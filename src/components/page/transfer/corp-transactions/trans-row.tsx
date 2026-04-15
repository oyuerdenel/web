"use client";
import { TransactionsByType, TransactionStatus } from "@/lib/data/types";
import { TableCell, TableRow } from "@/components/ui/table";
import AccountData from "@/components/molecules/account-data";
import { SensitivityMoneySpan } from "@/components/atom/money-span";
import BulkTransactionCell from "./bulk-transactions-cell";
import TransactionStatusIcon from "../read/transaction-status-icon";
import { format } from "date-fns";
import { Popover, PopoverTrigger, Button, PopoverContent } from "@heroui/react";
import TransactionProgress from "./transaction-progress";
import { useTranslations } from "next-intl";
import ShortenedSpan from "@/components/atom/shortened-span";
import React, { useCallback, useMemo } from "react";

export default React.memo(function TransactionRow({
  children: txn,
  isVerify = false,
  handleApproveButton = (txn: TransactionsByType) => { },
  handleCancelButton = (txn: TransactionsByType) => { },
  handleProcessButton = (txn: TransactionsByType) => { },
}: {
  children: TransactionsByType;
  isVerify?: boolean;
  handleApproveButton?: (txn: TransactionsByType) => void;
  handleCancelButton?: (txn: TransactionsByType) => void;
  handleProcessButton?: (txn: TransactionsByType) => void;
}) {
  const t = useTranslations("transfer");
  const displayDate =
    txn.completed_date ||
    txn.approved_date_2 ||
    txn.approved_date_1 ||
    txn.created_date;

  const handleApproveClick = useCallback(() => {
    if (txn.status === TransactionStatus.PENDING_APPROVAL) {
      handleProcessButton && handleProcessButton(txn);
    } else {
      handleApproveButton && handleApproveButton(txn);
    }
  }, [txn, handleApproveButton, handleProcessButton]);

  const handleCancelClick = useCallback(() => {
    handleCancelButton && handleCancelButton(txn);
  }, [txn, handleCancelButton]);

  const totalAmount = useMemo(() => {
    return txn.transactions.reduce(
      (totalAmount, txn0) => totalAmount + txn0.amount,
      0
    );
  }, [txn.transactions]);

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
          {totalAmount}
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
          <Button
            size="sm"
            onPress={handleCancelClick}
          >
            {t && t("cancel-transfer")}
          </Button>
          <Button
            color="primary"
            onPress={handleApproveClick}
            size="sm"
            className="ml-xs"
          >
            {
              txn.status === TransactionStatus.PENDING_APPROVAL
                ? t("send-transfer")
                : t("approve-transfer")
            }
          </Button>
        </TableCell>
      )}
    </TableRow>
  );
});