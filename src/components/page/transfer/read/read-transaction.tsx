"use client";
import { TransactionsByType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import CorporateTransaction from "../corp-transaction";

export default function TransactionsRead({
  type,
}: {
  type: TransactionsByType;
}) {
  const t = useTranslations("transfer");

  return <CorporateTransaction type={type} hasSuccessful />;
}
