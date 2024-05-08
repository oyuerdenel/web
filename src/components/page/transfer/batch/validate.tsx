"use client";

import { Row, RowSchema } from "@/types/excel";
import { Tooltip } from "@nextui-org/react";
import clsx from "clsx";
import { ReactNode } from "react";
import { ZodError, ZodIssue } from "zod";

export default function ValidateBatchTransfer({ data }: { data: Row[] }) {
  return (
    <table className="border-spacing-px border-separate">
      <thead>
        <tr>
          <Thead>Гүйлгээний төрөл</Thead>
          <Thead>Шилжүүлэх данс</Thead>
          <Thead>Шилжүүлэх дансны валют</Thead>
          <Thead>Хүлээн авах банк/салбар</Thead>
          <Thead>Хүлээн авах данс</Thead>
          <Thead>Хүлээн авагчийн нэр</Thead>
          <Thead>Хүлээн авах дансны валют</Thead>
          <Thead>Гүйлгээний утга</Thead>
          <Thead>Чухал дүн</Thead>
          <Thead>Гүйлгээний дүн</Thead>
        </tr>
      </thead>
      <tbody>
        {data.map((row, index) => {
          const zodparse = RowSchema.safeParse(row);
          var issues: ZodIssue[];
          if (!zodparse.success) {
            issues = zodparse.error.issues;
          }

          return (
            <tr
              key={`row_${index}`}
              className={clsx(
                {
                  "bg-danger-50": !zodparse.success,
                },
                "p-1"
              )}
            >
              <Cell issues={issues} propKey="type">
                {row.type}
              </Cell>
              <Cell issues={issues} propKey="senderCurrency">
                {row.senderCurrency}
              </Cell>
              <Cell issues={issues} propKey="senderAccount">
                {row.senderAccount}
              </Cell>
              <Cell issues={issues} propKey="recieverBank">
                {row.recieverBank}
              </Cell>
              <Cell issues={issues} propKey="recieverAccount">
                {row.recieverAccount}
              </Cell>
              <Cell issues={issues} propKey="recieverName">
                {row.recieverName}
              </Cell>
              <Cell issues={issues} propKey="recieverCurrency">
                {row.recieverCurrency}
              </Cell>
              <Cell issues={issues} propKey="description">
                {row.description}
              </Cell>
              <Cell issues={issues} propKey="importantAmount">
                {row.importantAmount}
              </Cell>
              <Cell issues={issues} propKey="amount">
                {row.amount}
              </Cell>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

const Cell = ({
  issues,
  children,
  propKey,
  ...props
}: {
  issues?: ZodIssue[];
  propKey: string;
  children: ReactNode;
}) => {
  var errors: string[] | undefined = undefined;
  if (issues && issues?.length > 0) {
    errors = issues
      .filter((issue) => issue.path[0] == propKey)
      .map((issue) => issue.message);
  }
  return (
    <td
      className={clsx(
        {
          "border-danger-500 border-2": errors && errors.length > 0,
        },
        "text-sm"
      )}
      {...props}
    >
      {errors && errors.length > 0 && (
        <Tooltip
          placement={"top-start"}
          content={errors.map((error) => (
            <div>{error}</div>
          ))}
          color="danger"
        >
          {children}
        </Tooltip>
      )}
      {(!errors || errors.length == 0) && children}
    </td>
  );
};

const Thead = ({
  children,
  className,
  ...props
}: {
  children: ReactNode;
  className?: string;
}) => (
  <th className="font-normal text-sm p-2" {...props}>
    {children}
  </th>
);
