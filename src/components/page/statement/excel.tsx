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
    {
      v: "sdfr: 24        ",
      t: "s",
      s: {
        font: {
          name: "Courier",
          sz: 24,
          TableWidth: 100,
          innerWidth: 100,
          outerWidth: 100,
        },
      },
    },
    {
      v: "bosdfsdfsdfr",
      t: "s",
      s: { font: { bold: true, color: { rgb: "FF0000" } } },
    },
    {
      v: "fsdfsdfsdor",
      t: "s",
      s: { fill: { fgColor: { rgb: "E9E9E9" } } },
    },
    { v: "line\nbreak", t: "s", s: { alignment: { wrapText: true } } },
    {
      v: "fsdfsdfsdor",
      t: "s",
      s: {},
    },
  ];
  try {
    const statement_list = processResponse(
      await fetchStatements(searchParams)
    ) as ModifiedStatementResponse;
    const transactions = statement_list.transactions;

    if (transactions && Array.isArray(transactions)) {
      const dataToExport = transactions.map((pro: any) => ({
        title: {
          v: `${pro.time}`,
          t: "s",
          s: { font: { bold: true, color: { rgb: "FF0000" } } },
        },
        description: pro.description,
      }));
      const workbook = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet([dataToExport]);
      const worksheet = XLSX.utils?.json_to_sheet(dataToExport);
      XLSX.utils.book_append_sheet(workbook, worksheet, worksheetname);
      XLSX.writeFile(workbook, `${title}.xlsx`);
    } else {
      console.log("");
    }
  } catch (error: any) {
    console.log("", error.message);
  }
};
