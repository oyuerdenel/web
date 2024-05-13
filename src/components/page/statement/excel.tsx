import * as XLSX from "xlsx-js-style";
import { StatementRequestBody, StatementResponse } from "@/lib/data/types";
import { fetchStatements } from "@/actions/statement";
import { processResponse } from "@/lib/utils";
import { Work_Sans } from "next/font/google";
import { TableWidth } from "./statement-table";
type ModifiedStatementResponse = StatementResponse;
export const onGetExporProduct = async (
  title?: string,
  worksheetname?: string,
  searchParams?: any
) => {
  let row = [
    [
      {
        v: "sdfr: 24",
      },
      {
        v: "bosdfsdfsdfr",
      },
      {
        v: "fsdfsdfsdor",
      },
      {
        v: "fsdfsdfsdor",
      },
    ],
    [
      {
        v: "sdfr: 24",
      },
      {
        v: "bodflskhhhhhhhhhhhhhhhhhhgsdfr",
      },
      {
        v: "or",
      },
      {
        v: "fs",
      },
    ],
  ];
  try {
    const statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as ModifiedStatementResponse;
    const transactions = statement_list.transactions;

    if (transactions && Array.isArray(transactions)) {
      const dataToExport = transactions.map((pro: any) => ({
        Огноо: {
          v: `${pro.date}:${pro.time}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Орлого: {
          v: `${pro.debit}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Зарлага: {
          v: `${pro.credit}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Үлдэгдэл: {
          v: `${pro.balance_after}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Данс: {
          v: `${pro.account_no}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Нэр: {
          v: `${pro.account_name}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        Утга: {
          v: `${pro.description}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
      }));
      const workbook = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([dataToExport]);
      const worksheet = XLSX.utils?.json_to_sheet(dataToExport);
      XLSX.utils.book_append_sheet(workbook, worksheet, worksheetname);
      XLSX.writeFile(workbook, `${title}.xlsx`, {
        cellStyles: true,
        compression: false,
      });
    } else {
    }
  } catch (error: any) {}
};
