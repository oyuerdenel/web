"use client"
import { TransactionsByType } from "@/lib/data/types";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { BsClipboard2, BsClipboard2Check, BsClipboard2Plus  } from "react-icons/bs";

export default function TransactionProgress({
  txn,
}: {
  txn: TransactionsByType;
}) {
  const children = [];
  const t = useTranslations("transfer");

  children.push(
    <Cell
      key={`created`}
      type={t("transaction-created")}
      title={txn.created_user}
      subtitle={txn.created_date}
      icon={<BsClipboard2 className="text-primary text-[1rem]" />}
    />
  );
  if (txn.approved_date_1) {
    children.push(
      <Cell
        key={`first_sign`}
        type={t("first-signature")}
        title={txn.approved_user_1 || ""}
        subtitle={txn.approved_date_1.substring(-4)}
        icon={<BsClipboard2Plus className="text-primary text-[1rem]" />}
      />
    );
    if (txn.approved_date_2) {
      children.push(
        <Cell
          key={`second_sign`}
          type={t("second-signature")}
          title={txn.approved_user_2 || ""}
          subtitle={txn.approved_date_2}
          icon={<BsClipboard2Plus className="text-primary text-[1rem]" />}
        />
      );
      if (txn.completed_date) {
        children.push(
          <Cell
            key={`transaction_complete`}
            type={t("transaction-completed")}
            title={txn.approved_user_2 || ""}
            subtitle={txn.completed_date}
            icon={<BsClipboard2Check className="text-primary text-[1rem]" />}
          />
        );
      }
    }
  }
  return <div className="flex flex-col gap-sm p-md">{children}</div>;
}

function Cell({
  icon,
  title,
  type,
  subtitle,
}: {
  icon?: ReactNode;
  type?: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col p-sm border-primary border-1 rounded min-w-60">
      {type && <span>{type}</span>}
      <div className="flex flex-row items-center gap-sm">
        {icon}
        <div className="flex flex-col">
          <span className="text-sm font-medium">{title}</span>
          <span className="text-sm font-medium text-content6">
            {format(subtitle, "yyyy-MM-dd HH:mm:ss")}
          </span>
        </div>
      </div>
    </div>
  );
}
