"use client";
import { Button } from "@/components/atom";
import { TransactionStatus, TransferTransaction } from "@/lib/data/types";
import { CiViewList } from "react-icons/ci";
import TransactionsModal from "./transactions-modal";
import { ReactNode, useState } from "react";
import { useTranslations } from "next-intl";

export default function BulkTransactionCell({
  children,
  type = TransactionStatus.PENDING,
  ...props
}: {
  children: TransferTransaction[];
  type?: number;
}) {
  const t = useTranslations("transfer");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  let subtitle: ReactNode = `${children.length} ${t("txns").toLowerCase()}`;
  if (type == TransactionStatus.COMPLETE) {
    const succeeded = children.reduce(
      (total, txn) => (!txn.success ? total + 1 : total),
      0
    );
    const failed = children.reduce(
      (total, txn) => (txn.success ? total + 1 : total),
      0
    );

    subtitle = (
      <div className="flex flex-row gap-1">
        {failed > 0 && (
          <span className="text-warning">
            {t("num-failed", {
              num: failed,
            })}
          </span>
        )}
        {succeeded > 0 && (
          <span className="text-success">
            {t("num-success", {
              num: succeeded,
            })}
          </span>
        )}
      </div>
    );
  }

  return (
    <Button
      variant="light"
      className="px-sm py-xs -mx-sm -my-xs justify-start h-auto w-full"
      onPress={() => {
        setModalIsOpen(true);
      }}
      size="sm"
      {...props}
    >
      <DisplayTransactionsButton subtitle={subtitle}>
        {t("bulk-transfer")}
      </DisplayTransactionsButton>
      <TransactionsModal
        isOpen={modalIsOpen}
        onClose={() => {
          setModalIsOpen(false);
        }}
        type={type}
      >
        {children}
      </TransactionsModal>
    </Button>
  );
}

function DisplayTransactionsButton({
  children,
  subtitle,
}: {
  children: string;
  subtitle: ReactNode;
}) {
  return (
    <div className="flex flex-row items-center gap-sm">
      <CiViewList className="text-[1.5rem]" />
      <div className="flex flex-col items-start">
        <span className="text-base">{children}</span>
        <span className="text-sm text-content6">{subtitle}</span>
      </div>
    </div>
  );
}
