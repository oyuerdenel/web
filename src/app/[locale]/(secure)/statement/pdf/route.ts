import Api from "@/lib/data/api.server";
import {
  AccountDetailResponse,
  ApiResponse,
  StatementRequestBody,
  StatementResponse,
} from "@/lib/data/types";
import { type NextRequest } from "next/server";
import { jsPDF } from "jspdf";
import autoTable, { HAlignType, applyPlugin } from "jspdf-autotable";

import { formatDate } from "date-fns";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth.config";
import { isCorporate } from "@/lib/utils/server";
import fs from "fs";
import path, { join } from "path";
import { BRAND_COLOR } from "@/global";
import { AuthError, arrayBufferToBase64, formatNumber } from "@/lib/utils";
// Utility function to get colors from Tailwind config

applyPlugin(jsPDF);

const A4 = { w: 210, h: 297 };
const MARGIN_X = 12; //mm
const MARGIN_Y = MARGIN_X;
const LOGO_NAME = {
  mn: "bb_logo_mongolian.png",
  en: "bb_logo_english.png",
};
const LOGO_DIMENSIONS = {
  mn: { w: 2450, h: 476 },
  en: { w: 2434, h: 457 },
};

const LOGO_HEIGHT_PDF = 9;

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return Response.json({ error: "no-auth" });
  const searchParams = req.nextUrl.searchParams;

  const account_no = searchParams.get("account_no");
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");

  if (!start_date || !end_date || !account_no)
    return Response.json({ error: "not-enough-parameters" });
  var accountDetailsRsp: ApiResponse<AccountDetailResponse> = {
    success: false,
    data: {} as AccountDetailResponse,
  };
  var statementRsp: ApiResponse<StatementResponse> = {
    success: false,
    data: {} as StatementResponse,
  };
  try {
    accountDetailsRsp = (await Api.getAccountDetails(
      account_no
    )) as ApiResponse<AccountDetailResponse>;

    statementRsp = (await Api.getStatementByRange(
      account_no,
      start_date,
      end_date
    )) as ApiResponse<StatementResponse>;
  } catch (e) {
    if (e instanceof AuthError) {
      return Response.json({ error: "no-auth" });
    }
  }

  if (!statementRsp || !statementRsp?.success)
    return Response.json({ error: statementRsp?.message });

  const transactions = statementRsp.data.transactions;

  if (!transactions || !Array.isArray(transactions) || transactions.length == 0)
    return Response.json({ error: "no-transactions" });
  var offset = 0;
  const doc = new jsPDF();
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  const host = req.headers.get("host") || "127.0.0.1";
  const baseUrl = `${protocol}://${host}`;
  // console.log("process.cwd(): ", process.cwd());

  var pathToPublic = "";
  if (process.env.NODE_ENV === "production") {
    pathToPublic = path.join(process.cwd(), ".next/static");
  } else {
    pathToPublic = path.join(process.cwd(), "public");
  }
  const calibri = fs.readFileSync(
    path.join(pathToPublic, "/fonts", "calibri.ttf")
  );
  const calibriBold = fs.readFileSync(
    path.join(pathToPublic, "/fonts", "calibrib.ttf")
  );
  const roboto = fs.readFileSync(
    path.join(pathToPublic, "/fonts", "Roboto-Regular.ttf")
  );
  const robotoBold = fs.readFileSync(
    path.join(pathToPublic, "/fonts", "Roboto-Bold.ttf")
  );
  const image = fs.readFileSync(
    path.join(pathToPublic, `/images/${LOGO_NAME.mn}`)
  );

  // const [calibri, calibriBold, roboto, robotoBold, image ] = await Promise.all([
  //   fetch(`${baseUrl}/fonts/calibri.ttf`).then(res => res.arrayBuffer()),
  //   fetch(`${baseUrl}/fonts/calibrib.ttf`).then(res => res.arrayBuffer()),
  //   fetch(`${baseUrl}/fonts/Roboto-Regular.ttf`).then(res => res.arrayBuffer()),
  //   fetch(`${baseUrl}/fonts/Roboto-Bold.ttf`).then(res => res.arrayBuffer()),
  //   fetch(`${baseUrl}/images/${LOGO_NAME.mn}`).then(res => res.arrayBuffer())
  // ])

  doc.addFileToVFS("Calibri-Bold.ttf", calibriBold.toString("base64"));
  doc.addFileToVFS("Calibri.ttf", calibri.toString("base64"));
  doc.addFileToVFS("Roboto.ttf", roboto.toString("base64"));
  doc.addFileToVFS("Roboto-Bold.ttf", robotoBold.toString("base64"));
  doc.addFont("Calibri.ttf", "Calibri", "regular", "normal");
  doc.addFont("Calibri-Bold.ttf", "Calibri", "", "bold");
  doc.addFont("Roboto.ttf", "Roboto", "regular", "normal");
  doc.addFont("Roboto-Bold.ttf", "Roboto", "", "bold");

  doc.setFont("Roboto");

  // console.log("bogdLogo", bogdLogo);

  // doc.rect(MARGIN_X, MARGIN_Y, A4.w - 2 * MARGIN_X, A4.h - 2 * MARGIN_Y, "S");

  doc.addImage(
    image,
    "png",
    MARGIN_X + 3,
    MARGIN_Y + 3,
    (LOGO_HEIGHT_PDF / LOGO_DIMENSIONS.mn.h) * LOGO_DIMENSIONS.mn.w,
    LOGO_HEIGHT_PDF
  );

  // var colors = await getTailwindColors();
  // console.log("colors", colors);

  offset += MARGIN_Y + LOGO_HEIGHT_PDF + 6;

  doc.setFillColor(BRAND_COLOR);
  doc.rect(MARGIN_X - 2, offset, A4.w - 2 * MARGIN_X + 4, 8, "F");

  // doc.setFont("Roboto", "bold");
  doc.setFontSize(12);
  doc.setTextColor("#ffffff");
  doc.text(`Харилцагчийн дансны хуулга`.toUpperCase(), A4.w / 2, offset + 5.5, {
    align: "center",
  });
  offset += 12;
  // doc.setFont("Roboto", "normal");
  doc.setTextColor("#000000");
  doc.setFontSize(8);

  if (isCorporate(session)) {
    doc.text(`Компани: ${session?.user?.companyName}`, MARGIN_X, offset);
    offset += 3.2;
  }

  doc.text(
    `Дансны нэр: ${
      accountDetailsRsp.data.details.find(
        (detail) => detail.label === "Дансны нэр"
      )?.value ?? ""
    }
Дансны дугаар: ${account_no}
Хамрах хугацаа: ${formatDate(
      statementRsp.data.start_date,
      "yyyy/MM/dd"
    )} - ${formatDate(statementRsp.data.end_date, "yyyy/MM/dd")}
Эхний үлдэгдэл: ${formatNumber(statementRsp.data.total_balance_before)}`,
    MARGIN_X,
    offset
  );
  offset += 16.2;

  const head = [
    ["Огноо", "Орлого", "Зарлага", "Үлдэгдэл", "Данс", "Нэр", "Утга"],
  ];

  const data = [];
  for (var i = transactions.length - 1; i >= 0; i--) {
    var txn = transactions[i];
    data.push([
      formatDate(new Date(`${txn.date} ${txn.time}`), "yyyy/MM/dd HH:mm:ss"),
      {
        content: txn.debit != 0 ? formatNumber(txn.debit) : "-",
        styles: { halign: "right" as HAlignType, textColor: "darkgreen" },
      },
      {
        content: txn.credit != 0 ? formatNumber(txn.credit) : "-",
        styles: { halign: "right" as HAlignType, textColor: "darkred" },
      },
      {
        content: formatNumber(txn.balance_after),
        styles: { halign: "right" as HAlignType },
      },
      {
        content: txn.tofrom_acc_no,
        styles: { halign: "right" as HAlignType },
      },
      txn.tofrom_acc_name,
      txn.description,
    ]);
  }

  // Add table to the PDF
  autoTable(doc, {
    head: head,
    body: data,
    styles: { font: "Roboto", fontSize: 8 },
    startY: offset,
    margin: {
      top: MARGIN_Y + 6,
      bottom: MARGIN_Y,
      left: MARGIN_X - 2,
      right: MARGIN_X - 2,
    },
    headStyles: { fillColor: "#555", fontStyle: "normal" },
  });

  offset = (doc as any).lastAutoTable.finalY;

  doc.text(
    `Эцсийн үлдэгдэл: ${formatNumber(statementRsp.data.total_balance_after)}


Хянасан теллер: ...............................`,
    MARGIN_X,
    offset + 2
  );
  offset += 5.2;

  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(8);
    doc.text(
      `\nХэвлэсэн огноо: ${formatDate(Date.now(), "yyyy/MM/dd HH:mm:ss")}`,
      A4.w - MARGIN_X,
      MARGIN_Y,
      { align: "right" }
    );
    if (i !== 1) {
      doc.text(`\nХуудас: ${i}/${pageCount}`, MARGIN_X, MARGIN_Y, {
        align: "left",
      });
    }
    doc.text(`Хуудас: ${i}/${pageCount}`, MARGIN_X, 285);
  }

  const buffer = doc.output("arraybuffer");
  // Create and send a new Response
  return new Response(buffer, {
    status: 200,
    headers: {
      "Content-Disposition": `inline; filename="${account_no}.${start_date}-${end_date}.pdf"`,
      "Content-Type": "application/pdf",
    },
  });
}
