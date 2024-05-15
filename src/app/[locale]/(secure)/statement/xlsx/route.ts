import Api from "@/lib/data/api.server";
import {
  AccountDetailResponse,
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { processResponse } from "@/lib/utils";
import { type NextRequest } from "next/server";
import * as XLSX from "xlsx-js-style";

import { formatDate } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { isCorporate } from "@/lib/utils/server";

const writeHeaders = [
  "datetime",
  "time",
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

const displayHeaders = [
  headerProps("Огноо"),
  headerProps("Цаг"),
  headerProps("Орлого"),
  headerProps("Зарлага"),
  headerProps("Үлдэгдэл"),
  headerProps("Данс"),
  headerProps("Нэр"),
  headerProps("Утга"),
];
const setMaxLength = (
  maxlengths: Array<number>,
  index: number,
  value: string
) => {
  maxlengths[index] =
    maxlengths[index] >= value.length ? maxlengths[index] : value.length;
};

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: "no-auth" });
  const searchParams = req.nextUrl.searchParams;

  const account_no = searchParams.get("account_no");
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");

  if (!start_date || !end_date || !account_no)
    return Response.json({ error: "not-enough-parameters" });

  const accountDetailsRsp = (await Api.getAccountDetails(
    account_no
  )) as ApiResponse<AccountDetailResponse>;

  const statementRsp = (await Api.getStatementByRange(
    account_no,
    start_date,
    end_date
  )) as ApiResponse<StatementResponse>;

  if (!statementRsp.success)
    return Response.json({ error: statementRsp.message });

  const transactions = statementRsp.data.transactions;

  if (transactions && Array.isArray(transactions)) {
    const workbook = XLSX.utils.book_new();
    const header = [];

    if (isCorporate(session)) {
      header.push([right("Компани"), session.user.companyName]);
    }

    header.push(
      [
        right("Дансны нэр"),
        accountDetailsRsp.data.details.find(
          (detail) => detail.label === "Дансны нэр"
        )?.value ?? "",
      ],
      [right("Дансны дугаар"), account_no],
      [
        right("Хамрах хугацаа"),
        `${formatDate(
          statementRsp.data.start_date,
          "yyyy/MM/dd"
        )} - ${formatDate(statementRsp.data.end_date, "yyyy/MM/dd")}`,
      ],
      [right("Хэвлэсэн огноо"), formatDate(Date.now(), "yyyy-MM-dd HH:mm:ss")],
      [
        right("Эхний үлдэгдэл"),
        {
          v: `${statementRsp.data.total_balance_before}`,
          t: "n",
          s: { numFmt: "#,##0.00" },
        },
      ]
    );
    const worksheet = XLSX.utils.aoa_to_sheet(header);

    let objectMaxLength = [] as Array<number>;
    for (var i = 0; i < 8; i++) {
      if (i < 2) {
        objectMaxLength.push(15);
        continue;
      }
      objectMaxLength.push(10);
    }

    const dataToExport = [];
    for (var i = transactions.length - 1; i >= 0; i--) {
      var txn = transactions[i];
      setMaxLength(objectMaxLength, 2, "" + txn.debit + ".00,,");
      setMaxLength(objectMaxLength, 3, "" + txn.credit + ".00,,");
      setMaxLength(objectMaxLength, 4, "" + txn.balance_after + ".00,,");
      setMaxLength(objectMaxLength, 5, "" + txn.acc_no + "1234");
      setMaxLength(objectMaxLength, 6, "" + txn.acc_name + "арай урт нэр");
      setMaxLength(objectMaxLength, 7, "" + txn.description);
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
      debit: {
        t: "n",
        s: {
          alignment: { horizontal: "right" },
          numFmt: "#,##0.00",
          border: { top: { style: "medium" } },
        },
        f: `SUM(C9:C${dataToExport.length + 8})`,
      },
      credit: {
        t: "n",
        s: {
          alignment: { horizontal: "right" },
          font: { color: { rgb: "FF0000" } },
          numFmt: "#,##0.00",
          border: { top: { style: "medium" } },
        },
        f: `SUM(C9:C${dataToExport.length + 8})`,
      },
    });
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet 1");

    XLSX.utils.sheet_add_json(worksheet, dataToExport, {
      header: writeHeaders,
      origin: "A8",
    });
    /* replace first row */
    XLSX.utils.sheet_add_aoa(worksheet, [displayHeaders], { origin: "A8" });
    XLSX.utils.sheet_add_aoa(
      worksheet,
      [
        [
          "Эцсийн үлдэгдэл",
          {
            v: `${statementRsp.data.total_balance_after}`,
            t: "n",
            s: { numFmt: "#,##0.00" },
          },
        ],
      ],
      { origin: `A${dataToExport.length + 9}` }
    );
    // XLSX.writeFile(workbook, `${account_no}.${start_date}-${end_date}.xlsx`, {
    //   cellStyles: true,
    //   compression: false,
    // });
    worksheet["!cols"] = [
      { wch: objectMaxLength[0] }, // first column
      { wch: objectMaxLength[1] }, // second column
      { wch: objectMaxLength[2] }, //...
      { wch: objectMaxLength[3] },
      { wch: objectMaxLength[4] },
      { wch: objectMaxLength[5] },
      { wch: objectMaxLength[6] },
      { wch: objectMaxLength[7] },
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
        "Content-Disposition": `attachment; filename="${account_no}.${start_date}-${end_date}.xlsx"`,
        "Content-Type": "application/vnd.ms-excel",
      },
    });
  }

  return Response.json({ data: null });
}
