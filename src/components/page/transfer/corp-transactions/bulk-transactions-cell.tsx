"use client";
import { Button } from "@/components/atom";
import { TransactionStatus, TransferTransaction } from "@/lib/data/types";
import { CiViewList } from "react-icons/ci";
import TransactionsModal from "./transactions-modal";
import { useState } from "react";
import { useTranslations } from "next-intl";

export default function BulkTransactionCell({
  children,
  type = TransactionStatus.PENDING,
}: {
  children: TransferTransaction[];
  type?: number;
}) {
  const t = useTranslations("transfer");
  const [modalIsOpen, setModalIsOpen] = useState(false);
  return (
    <Button
      variant="light"
      className="px-ssm py-sm -mx-ssm -my-sm"
      onPress={() => {
        setModalIsOpen(true);
      }}
    >
      <DisplayTransactionsButton
        subtitle={`${children.length} ${t("txns").toLowerCase()}`}
      >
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
