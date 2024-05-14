"use server";

import * as XLSX from "xlsx-js-style";
import { StatementRequestBody, StatementResponse } from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { Work_Sans } from "next/font/google";
import Api from "@/lib/data/api.server";

const writeHeaders = [
  "datetime",
  "debit",
  "credit",
  "balance_after",
  "acc_no",
  "acc_name",
  "description",
];
const displayHeaders = [
  "Огноо",
  "Орлого",
  "Зарлага",
  "Үлдэгдэл",
  "Данс",
  "Нэр",
  "Утга",
];

export const getExcelStatement = async (
  title?: string,
  worksheetname?: string,
  searchParams?: StatementRequestBody
) => {
  try {
    if (!searchParams) return;

    const { start_date, end_date, acc_no } = searchParams;
    if (!start_date || !end_date || !acc_no) return;
    const statement_list = processResponse(
      await Api.getStatementByRange(start_date, end_date, acc_no)
    ) as StatementResponse;
    console.log("statement_list", statement_list);
    const transactions = statement_list.transactions;

    if (transactions && Array.isArray(transactions)) {
      const dataToExport = transactions.map((txn) => ({
        datetime: {
          v: new Date(`${txn.date} ${txn.time}`),
          t: "d",
          s: { font: {} },
        },
        debit: {
          v: `${txn.debit}`,
          t: "n",
          s: {},
        },
        credit: {
          v: `${txn.credit}`,
          t: "n",
          s: { font: { color: { rgb: "FF0000" } } },
        },
        balance_after: {
          v: `${txn.balance_after}`,
          t: "n",
          s: {},
        },
        acc_no: {
          v: `${txn.tofrom_acc_no}`,
          t: "s",
          s: {},
        },
        acc_name: {
          v: `${txn.tofrom_acc_name}`,
          t: "s",
          s: {},
        },
        description: {
          v: `${txn.description}`,
          t: "s",
          s: {},
        },
      }));
      const workbook = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(dataToExport, {
        header: writeHeaders,
      });
      XLSX.utils.book_append_sheet(workbook, ws, worksheetname);

      /* replace first row */
      XLSX.utils.sheet_add_aoa(ws, [displayHeaders], { origin: "A1" });
      XLSX.writeFile(workbook, `${title}.xlsx`, {
        cellStyles: true,
        compression: false,
      });
    } else {
    }
  } catch (error: any) {}
};
