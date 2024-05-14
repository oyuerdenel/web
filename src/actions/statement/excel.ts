import * as XLSX from "xlsx-js-style";
import { StatementRequestBody, StatementResponse } from "@/lib/data/types";
import { fetchStatements } from "@/actions/statement";
import { processResponse } from "@/lib/utils";
import { Work_Sans } from "next/font/google";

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
  "Үлдэгдэл",
  "Данс",
  "Нэр",
  "Утга",
];

export const getExcelStatement = async (
  title?: string,
  worksheetname?: string,
  searchParams?: any
) => {
  try {
    const statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as StatementResponse;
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
          s: { font: { color: { rgb: "FF0000" } } },
        },
        credit: {
          v: `${txn.credit}`,
          t: "n",
          s: {},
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
