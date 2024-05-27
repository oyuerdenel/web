"use client";
import { TransactionsByType } from "@/lib/data/types";
import CorporateTransaction from "../corp-transaction";

export default function TransactionsRead({
  type,
}: {
  type: TransactionsByType;
}) {

  return <CorporateTransaction type={type} hasSuccessful />;
}
