"use client";
import { Radio, RadioGroup } from "@nextui-org/react";
import { useState } from "react";
import { TransactionsByType } from "@/lib/data/types";
import { useTranslations } from "next-intl";
import CorpTransactionsTable from "../corp-transactions/table";
import TransactionsBody from "../corp-transactions/table-body";
export default function FilteredTransactions({
  data,
}: {
  data: TransactionsByType[];
}) {
  const t = useTranslations("transfer");
  const [filtered, setFiltered] = useState(data);
  const handleSubmit = (value: string) => {
    var temp_filtered;
    switch (value) {
      case "success":
        temp_filtered = data.filter((obj) => {
          return obj.transactions.every((item) => {
            return item.success === false;
          });
        });
        setFiltered(temp_filtered);
        break;
      case "failure":
        temp_filtered = data.filter((obj) => {
          return obj.transactions.some((item) => {
            return item.success === true;
          });
        });
        setFiltered(temp_filtered);
        break;
      case "all":
        temp_filtered = data;
        setFiltered(temp_filtered);
        break;
    }
  };
  return (
    <div>
      <RadioGroup orientation="horizontal" onValueChange={handleSubmit}>
        <Radio value="all">{t("corp-trans-history-all")}</Radio>
        <Radio value="success">{t("corp-trans-history-success")}</Radio>
        <Radio value="failure">{t("corp-trans-history-failure")}</Radio>
      </RadioGroup>
      <CorpTransactionsTable>
        <TransactionsBody skipIntlWrap>{filtered}</TransactionsBody>
      </CorpTransactionsTable>
    </div>
  );
}
