import { TransactionsByType } from "@/lib/data/types";
import { format } from "date-fns";
import { ReactNode } from "react";
import { BsClipboard2, BsClipboard2Check  } from "react-icons/bs";
import { IconType } from "react-icons/lib";

export default function TransactionProgress({
  txn,
}: {
  txn: TransactionsByType;
}) {
  const children = [];

  children.push(
    <Cell
      type={"Гүйлгээ үүсгэсэн"}
      title={txn.created_user}
      subtitle={txn.created_date}
      icon={<BsClipboard2 className="text-primary text-[1rem]" />}
    />
  );
  if(txn.approved_date_1) {
    children.push(
      <Cell
        type={"1-р гарын үсэг"}
        title={txn.approved_user_1 || ""}
        subtitle={txn.approved_date_1.substring(-4)}
        icon={<BsClipboard2Check className="text-primary text-[1rem]" />}
      />
    );
    if(txn.approved_date_2) {
      children.push(
        <Cell
          type={"2-р гарын үсэг"}
          title={txn.approved_user_2 || ""}
          subtitle={txn.approved_date_2}
          icon={<BsClipboard2Check className="text-primary text-[1rem]" />}
        />
      );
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
    <div className="flex flex-col p-sm border-primary border-1 rounded">
      {type && <span>{type}</span>}
      <div className="flex flex-row items-center gap-sm">
        {icon}
        <div className="flex flex-col">
          <span className="text-sm font-medium">{title}</span>
          <span className="text-sm font-medium text-content6">{format(subtitle, "yyyy-MM-dd HH:mm:ss")}</span>
        </div>
      </div>
    </div>
  );
}
