import Api from "@/lib/data/api.server";
import {
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { type NextRequest } from "next/server";
import * as XLSX from "xlsx-js-style";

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
export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams;
  const searchParams: StatementRequestBody = { account_no: "" };

  const account_no = query.get("account_no");
  const start_date = query.get("start_date");
  const end_date = query.get("end_date");

  if (!start_date || !end_date || !account_no) return Response.json({ error: "not-enough-parameters" });
  const statementRsp = (await Api.getStatementByRange(
    account_no,
    start_date,
    end_date
  )) as ApiResponse<StatementResponse>;
  console.log("statementRsp:", statementRsp);

  if (!statementRsp.success)
    return Response.json({ error: statementRsp.message });

  const transactions = statementRsp.data.transactions;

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
    XLSX.utils.book_append_sheet(workbook, ws, "Sheet 1");

    /* replace first row */
    XLSX.utils.sheet_add_aoa(ws, [displayHeaders], { origin: "A1" });
    // XLSX.writeFile(workbook, `${account_no}.${start_date}-${end_date}.xlsx`, {
    //   cellStyles: true,
    //   compression: false,
    // });

    const buffer = XLSX.write(workbook, {
      type: "buffer",
      bookType: "xlsx",
      cellStyles: true,
      compression: false,
    });

    // Create and send a new Response
    return new Response(buffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="${account_no}.${start_date}-${end_date}.xlsx"`,
        "Content-Type": "application/vnd.ms-excel",
      },
    });
  }

  return Response.json({ data: null });
}
