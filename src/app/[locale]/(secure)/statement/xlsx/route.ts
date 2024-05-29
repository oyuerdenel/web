import Api from "@/lib/data/api.server";
import {
  AccountDetailResponse,
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { AuthError, processResponse } from "@/lib/utils";
import { type NextRequest } from "next/server";
import * as XLSX from "xlsx-js-style";

import { formatDate } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { isCorporate } from "@/lib/utils/server";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { prepExportData } from "@/lib/utils/export";

const writeHeaders = [
  "datetime",
  "time",
  "currency",
  "debit",
  "credit",
  "balance_after",
  "acc_no",
  "acc_name",
  "description",
];
const headerProps = (v: string) => ({
  v,
  t: "s",
  s: {
    fill: { fgColor: { rgb: "555555" } },
    font: { color: { rgb: "ffffff" } },
  },
});

const right = (v: string) => ({
  v,
  t: "s",
  s: {
    alignment: { horizontal: "right" },
  },
});

const setMaxLength = (
  maxlengths: Array<number>,
  index: number,
  value: string
) => {
  maxlengths[index] =
    maxlengths[index] >= value.length ? maxlengths[index] : value.length;
};

const ACCOUNT_DETAIL_SEARCH_STRING_MN = "Дансны нэр";
const ACCOUNT_DETAIL_SEARCH_STRING_EN = "Account name";

export async function GET(req: NextRequest) {
  const {
    redirect: redirectPath,
    statementResponse,
    accountName,
    transactions,
    session,
    start_date,
    end_date,
    account_no,
  } = await prepExportData(req);
  if (redirectPath) {
    redirect(redirectPath);
  }
  if (!session) {
    redirect("/");
  }
  if (!statementResponse || !accountName || !session || !transactions) {
    redirect("/");
  }

  const t = await getTranslations("statement");

  const displayHeaders = [
    headerProps(t("date")),
    headerProps(t("time")),
    headerProps(t("currency")),
    headerProps(t("income")),
    headerProps(t("expense")),
    headerProps(t("balance")),
    headerProps(t("account")),
    headerProps(t("name")),
    headerProps(t("description")),
  ];

  const workbook = XLSX.utils.book_new();
  const header = [];

  if (isCorporate(session)) {
    header.push([right(t("company")), "", session.user.companyName]);
  }

  header.push(
    [right(t("account-name")), "", accountName ?? ""],
    [
      right(t("date-range")),
      "",
      `${formatDate(statementResponse.start_date, "yyyy/MM/dd")} - ${formatDate(
        statementResponse.start_date,
        "yyyy/MM/dd"
      )}`,
    ],
    [
      right(t("print-timestamp")),
      "",
      formatDate(Date.now(), "yyyy-MM-dd HH:mm:ss"),
    ],
    [
      right(t("opening-balance")),
      "",
      {
        v: `${statementResponse.total_balance_before}`,
        t: "n",
        s: { numFmt: "#,##0.00" },
      },
    ]
  );
  const merges = [];
  for (var i = 0; i < 4 + (isCorporate(session) ? 1 : 0); i++) {
    merges.push({
      s: {
        r: i,
        c: 0,
      },
      e: {
        r: i,
        c: 1,
      },
    });

    merges.push({
      s: {
        r: i,
        c: 2,
      },
      e: {
        r: i,
        c: 5,
      },
    });
  }

  const worksheet = XLSX.utils.aoa_to_sheet(header);
  worksheet["!merges"] = merges;
  let columnMaxLength = [] as Array<number>;
  for (var i = 0; i < 8; i++) {
    if (i < 2) {
      columnMaxLength.push(8);
      continue;
    } else if (i == 2) {
      columnMaxLength.push(5);
      continue;
    }
    columnMaxLength.push(10);
  }

  const dataToExport = [];
  for (var i = transactions.length - 1; i >= 0; i--) {
    var txn = transactions[i];
    setMaxLength(columnMaxLength, 3, "" + txn.debit + ".00,,");
    setMaxLength(columnMaxLength, 4, "" + txn.credit + ".00,,");
    setMaxLength(columnMaxLength, 5, "" + txn.balance_after + ".00,,");
    setMaxLength(columnMaxLength, 6, "" + txn.acc_no + "1234");
    setMaxLength(columnMaxLength, 7, "" + txn.acc_name + "арай урт нэр");
    setMaxLength(columnMaxLength, 8, "" + txn.description);
    dataToExport.push({
      datetime: {
        v: new Date(`${txn.date} ${txn.time}`),
        t: "d",
        s: { numFmt: "yyyy/mm/dd" },
      },
      time: {
        v: txn.time,
        t: "s",
        s: {},
      },
      currency: {
        v: txn.currency,
        t: "s",
        s: { alignment: { horizontal: "right" } },
      },
      debit: {
        v: `${txn.debit}`,
        t: "n",
        s: { alignment: { horizontal: "right" }, numFmt: "#,##0.00" },
      },
      credit: {
        v: `${txn.credit}`,
        t: "n",
        s: {
          alignment: { horizontal: "right" },
          font: { color: { rgb: "FF0000" } },
          numFmt: "#,##0.00",
        },
      },
      balance_after: {
        v: `${txn.balance_after}`,
        t: "n",
        s: { alignment: { horizontal: "right" }, numFmt: "#,##0.00" },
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
    } as any);
  }

  dataToExport.push({
    datetime: {},
    time: {},
    currency: {},
    debit: {
      t: "n",
      s: {
        alignment: { horizontal: "right" },
        numFmt: "#,##0.00",
        border: { top: { style: "medium" } },
      },
      f: `SUM(D9:D${dataToExport.length + 8})`,
    },
    credit: {
      t: "n",
      s: {
        alignment: { horizontal: "right" },
        font: { color: { rgb: "FF0000" } },
        numFmt: "#,##0.00",
        border: { top: { style: "medium" } },
      },
      f: `SUM(E9:E${dataToExport.length + 8})`,
    },
  });
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet 1");

  XLSX.utils.sheet_add_json(worksheet, dataToExport, {
    header: writeHeaders,
    origin: "A8",
  });
  /* replace header row with styled headers*/
  XLSX.utils.sheet_add_aoa(worksheet, [displayHeaders], { origin: "A8" });

  /* add footer */
  XLSX.utils.sheet_add_aoa(
    worksheet,
    [
      [
        t("closing-balance"),
        {
          v: `${statementResponse.total_balance_after}`,
          t: "n",
          s: { numFmt: "#,##0.00" },
        },
      ],
    ],
    { origin: `A${dataToExport.length + 9}` }
  );

  /* set column widths */
  worksheet["!cols"] = [
    { wch: columnMaxLength[0] }, // first column
    { wch: columnMaxLength[1] }, // second column
    { wch: columnMaxLength[2] }, //...
    { wch: columnMaxLength[3] },
    { wch: columnMaxLength[4] },
    { wch: columnMaxLength[5] },
    { wch: columnMaxLength[6] },
    { wch: columnMaxLength[7] },
    { wch: columnMaxLength[8] },
  ];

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
      "Content-Disposition": `inline; filename="${account_no}.${start_date}-${end_date}.xlsx"`,
      "Content-Type": "application/vnd.ms-excel",
    },
  });
}
