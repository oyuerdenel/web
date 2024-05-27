import { TransactionsByType, TransferTransaction } from "@/lib/data/types";
import { ReactNode } from "react";
import { CiCircleCheck, CiCircleAlert } from "react-icons/ci";
import { useTranslations } from "next-intl";

export default function CorporateTransaction({
  type,
  children,
  hasSuccessful = false,
}: {
  type: TransactionsByType;
  children?: ReactNode;
  hasSuccessful?: boolean;
}) {
  const t = useTranslations("transfer");
  return (
    <>
      <div>
        <div>
          {t("status")}: <span>{type.trans_status}</span>
        </div>
        <div>
          {t("expense-created-by")}: <span>{type.created_user}</span>
        </div>
        <div>
          {t("date")}: <span>{type.created_date}</span>
        </div>
      </div>
      <table className="border-separate border-spacing-1 ml-5">
        <thead>
          <tr>
            <Th rowSpan={2}>{t("outgoing-account")}</Th>
            <Th colSpan={3}>{t("receiving")}</Th>
            <Th rowSpan={2}>{t("amount")}</Th>
            <Th rowSpan={2}>{t("description")}</Th>
            {hasSuccessful && <Th rowSpan={2}></Th>}
          </tr>
          <tr>
            <Th>{t("bank")}</Th>
            <Th>{t("account")}</Th>
            <Th>{t("currency")}</Th>
          </tr>
        </thead>
        <tbody>
          {type.transactions.map((txn, index) => (
            <Transaction
              key={txn.trans_id + "-i" + index}
              txn={txn}
              hasSuccessful={hasSuccessful}
            />
          ))}
          {children}
        </tbody>
      </table>
    </>
  );
}

function Transaction({
  txn,
  hasSuccessful = false,
}: {
  txn: TransferTransaction;
  hasSuccessful?: boolean;
}) {
  return (
    <tr>
      <td>{txn.src_acc}</td>
      <td>{txn.trg_bank}</td>
      <td>{txn.trg_acc}</td>
      <td>{txn.trg_curr}</td>
      <td className="text-right">{txn.amount}</td>
      <td>{txn.description}</td>
      {hasSuccessful && (
        <td>
          {txn.success ? (
            <CiCircleAlert className="text-warning" />
          ) : (
            <CiCircleCheck className="text-success" />
          )}
        </td>
      )}
    </tr>
  );
}

function Th({ className = "", ...props }) {
  return (
    <th
      className={"bg-default-100 p-1 text-sm font-thin" + className}
      {...props}
    />
  );
}
