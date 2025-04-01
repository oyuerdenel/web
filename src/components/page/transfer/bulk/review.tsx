"use client";

import { CiWarning } from "react-icons/ci";
import { Row, RowSchema } from "@/types/excel";
import { cn, Tooltip } from "@heroui/react";
import clsx from "clsx";
import { useTranslations } from "next-intl";
import { ReactNode } from "react";
import { ZodIssue } from "zod";
import React from "react";
import MoneySpan from "@/components/atom/money-span";

export function getIssueCount(data?: Row[] | null) {
  if (!data) return 0;
  return data.reduce((count, row) => {
    const zodparse = RowSchema.safeParse(row);
    return count + (zodparse.success ? 0 : 1);
  }, 0);
}

export default function ReviewBulkTransfer({
  data,
  className = "",
}: {
  data: Row[];
  className?: string;
}) {
  var issueCount = 0;
  var totalAmount = 0;
  var totalErronousAmount = 0;

  const t = useTranslations("transfer");
  return (
    <table
      className={cn(`border-spacing-px border-separate w-[95%]`, className)}
    >
      <thead>
        <tr>
          <Thead>{t("_no")}</Thead>
          <Thead>{t("outgoing-account")}</Thead>
          <Thead>{t("receivers-account")}</Thead>
          <Thead>{t("receivers-account-name")}</Thead>
          <Thead>{t("currency")}</Thead>
          <Thead>{t("amount")}</Thead>
          <Thead>{t("transaction-description")}</Thead>
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => {
          const zodparse = RowSchema.safeParse(row);
          var issues: ZodIssue[] | undefined = undefined;
          if (!zodparse.success) {
            issues = zodparse.error.issues;
            issueCount++;
            totalErronousAmount += row.amount;
          } else {
            totalAmount += row.amount;
          }

          return (
            <tr
              key={`row_${index}`}
              className={clsx({
                "bg-danger-50": !zodparse.success,
              })}
            >
              <td className="border-r text-right">{index + 1}</td>
              <Cell issues={issues} propKey="senderAccount">
                {row.sender_iban}
              </Cell>
              <Cell issues={issues} propKey="recieverAccount">
                {row.reciever_iban}
              </Cell>
              <Cell issues={issues} propKey="recieverName">
                {row.reciever_name}
              </Cell>
              <Cell issues={issues} propKey="recieverCurrency">
                {row.currency}
              </Cell>
              <Cell issues={issues} className="text-right" propKey="amount">
                <MoneySpan>{row.amount}</MoneySpan>
              </Cell>
              <Cell issues={issues} propKey="description">
                {row.description}
              </Cell>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        {totalErronousAmount > 0 && <tr>
          <SmCell colSpan={5} className="text-right">
            {t("total-faulty-amount")}:
          </SmCell>
          <SmCell className="text-right text-danger">
            <MoneySpan>{totalErronousAmount}</MoneySpan>
          </SmCell>
          <SmCell colSpan={2} className="text-right"></SmCell>
        </tr>}
        <tr>
          <SmCell colSpan={5} className="text-right">
            {t("total-non-faulty-amount")}:
          </SmCell>
          <SmCell className="text-end">
            <MoneySpan>{totalAmount}</MoneySpan>
          </SmCell>
          <SmCell colSpan={2} className="text-right"></SmCell>
        </tr>
        {issueCount > 0 && <tr>
          <SmCell colSpan={4} className="text-right">
            {t("total-faulty-rows")}:
          </SmCell>
          <SmCell colSpan={4} className="text-danger">
            {issueCount}
          </SmCell>
        </tr>}
        <tr>
          <SmCell colSpan={4} className="text-right">
            {t("total-rows")}:
          </SmCell>
          <SmCell colSpan={4}>{data.length}</SmCell>
        </tr>
      </tfoot>
    </table>
  );
}

const SmCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className, ...props }, ref) => {
  return <td ref={ref} className={clsx("", className)} {...props} />;
});
SmCell.displayName = "SmCell";

const Cell = ({
  issues,
  className,
  children,
  propKey,
  ...props
}: {
  issues?: ZodIssue[];
  className?: string;
  propKey: string;
  children: ReactNode;
}) => {
  var zodIssues: ZodIssue[] | undefined = undefined;
  if (issues && issues?.length > 0) {
    zodIssues = issues.filter((issue) => issue.path[0] == propKey);
  }
  return (
    <SmCell {...props} className={className}>
      {zodIssues && zodIssues.length > 0 && (
        <Tooltip
          placement={"top-start"}
          content={parseZodIssues(zodIssues)}
          color="danger"
        >
          <div>
            <CiWarning className="text-danger inline-block mb-1" size="1.1em" />
            {children}
          </div>
        </Tooltip>
      )}
      {(!zodIssues || zodIssues.length == 0) && children}
    </SmCell>
  );
};

const parseZodIssues = (issues: ZodIssue[]) => {
  return issues.map((issue) => (
    <div key={issue.path.join("-")}>{getZodErrorMessage(issue)}</div>
  ));
};

const getZodErrorMessage = (issue: ZodIssue) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const t = useTranslations("transfer.errors");
  switch (issue.code) {
    case "invalid_union":
      if (issue.path.includes("type")) return t("transfer-type");
      else return t("transfer-important-amount");
    case "invalid_enum_value":
      return t("invalid-bank-code");
    case "too_small":
      if (issue.exact) {
        return t("invalid-currency");
      }
    default:
      return issue.message;
  }
};

const Thead = ({
  children,
  className,
  ...props
}: {
  children: ReactNode;
  className?: string;
}) => (
  <th className="font-normal p-2" {...props}>
    {children}
  </th>
);
