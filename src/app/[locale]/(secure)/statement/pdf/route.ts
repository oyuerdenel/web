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
import { BRAND_COLOR } from "@/global";
import { redirect } from "next/navigation";
import { AuthError, arrayBufferToBase64, formatNumber } from "@/lib/utils";

import { getTranslations } from "next-intl/server";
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

const ACCOUNT_DETAIL_SEARCH_STRING_MN = "Дансны нэр";
const ACCOUNT_DETAIL_SEARCH_STRING_EN = "Account name";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/error?tMessage=unauthorized");
    return;
  }
  const searchParams = req.nextUrl.searchParams;

  const account_no = searchParams.get("account_no");
  const start_date = searchParams.get("start_date");
  const end_date = searchParams.get("end_date");

  if (!start_date || !end_date || !account_no) {
    redirect("/error?tMessage=not-enough-parameters");
    return;
  }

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
      redirect("/error?tMessage=token-expired");
    } else {
      throw e;
    }
  }

  if (!statementRsp || !statementRsp?.success)
    redirect("/error?tMessage=statementRsp?.message");

  const transactions = statementRsp.data.transactions;

  if (!transactions || !Array.isArray(transactions) || transactions.length == 0)
    redirect("/error?tMessage=no-transactions");
  var offset = 0;
  const t = await getTranslations("statement");
  const doc = new jsPDF();
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  const host = req.headers.get("host") || "127.0.0.1";
  const baseUrl = `${protocol}://${host}`;
  // console.log("process.cwd(): ", process.cwd());

  const [calibri, calibriBold, roboto, robotoBold, image] = await Promise.all([
    fetch(`${baseUrl}/fonts/calibri.ttf`).then((res) => res.arrayBuffer()),
    fetch(`${baseUrl}/fonts/calibrib.ttf`).then((res) => res.arrayBuffer()),
    fetch(`${baseUrl}/fonts/Roboto-Regular.ttf`).then((res) =>
      res.arrayBuffer()
    ),
    fetch(`${baseUrl}/fonts/Roboto-Bold.ttf`).then((res) => res.arrayBuffer()),
    fetch(`${baseUrl}/images/${LOGO_NAME.mn}`).then((res) => res.arrayBuffer()),
  ]);

  doc.addFileToVFS("Calibri-Bold.ttf", arrayBufferToBase64(calibriBold));
  doc.addFileToVFS("Calibri.ttf", arrayBufferToBase64(calibri));
  doc.addFileToVFS("Roboto.ttf", arrayBufferToBase64(roboto));
  doc.addFileToVFS("Roboto-Bold.ttf", arrayBufferToBase64(robotoBold));
  doc.addFont("Calibri.ttf", "Calibri", "regular", "normal");
  doc.addFont("Calibri-Bold.ttf", "Calibri", "", "bold");
  doc.addFont("Roboto.ttf", "Roboto", "regular", "normal");
  doc.addFont("Roboto-Bold.ttf", "Roboto", "", "bold");

  doc.setFont("Calibri");

  // console.log("bogdLogo", bogdLogo);

  // doc.rect(MARGIN_X, MARGIN_Y, A4.w - 2 * MARGIN_X, A4.h - 2 * MARGIN_Y, "S");

  doc.addImage(
    new Uint8Array(image),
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
  doc.text(t("customer-account-statement").toUpperCase(), A4.w / 2, offset + 5.5, {
    align: "center",
  });
  offset += 12;
  // doc.setFont("Roboto", "normal");
  doc.setTextColor("#000000");
  doc.setFontSize(8);

  if (isCorporate(session)) {
    doc.text(`${t("company")}: ${session?.user?.companyName}`, MARGIN_X, offset);
    offset += 3.2;
  }

  doc.text(
    `${t("account-name")}: ${
      accountDetailsRsp.data.details.find(
        (detail) => (detail.label === ACCOUNT_DETAIL_SEARCH_STRING_MN || detail.label == ACCOUNT_DETAIL_SEARCH_STRING_EN)
      )?.value ?? ""
    }
${t("account-number")}: ${account_no}
${t("date-range")}: ${formatDate(
      statementRsp.data.start_date,
      "yyyy/MM/dd"
    )} - ${formatDate(statementRsp.data.end_date, "yyyy/MM/dd")}
${t("opening-balance")}: ${formatNumber(statementRsp.data.total_balance_before)}`,
    MARGIN_X,
    offset
  );
  offset += 16.2;

  const head = [
    [t("datetime"), t("currency"), t("income"), t("expense"), t("balance"), t("account"), t("name"), t("description")],
  ];

  const data = [];
  for (var i = transactions.length - 1; i >= 0; i--) {
    var txn = transactions[i];
    data.push([
      formatDate(new Date(`${txn.date} ${txn.time}`), "yyyy/MM/dd HH:mm:ss"),
      {
        content: txn.currency.toUpperCase(),
        styles: { halign: "right" as HAlignType },
      },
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
    styles: { font: "Calibri", fontSize: 8 },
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
    `${t("closing-balance")}: ${formatNumber(statementRsp.data.total_balance_after)}


${t("reviewed-by-teller")}: ...............................`,
    MARGIN_X,
    offset + 2
  );
  offset += 5.2;

  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);

    doc.setFontSize(8);
    doc.text(
      `\n${t("print-timestamp")}: ${formatDate(Date.now(), "yyyy/MM/dd HH:mm:ss")}`,
      A4.w - MARGIN_X,
      MARGIN_Y,
      { align: "right" }
    );
    if (i !== 1) {
      doc.text(`\n${t("page")}: ${i}/${pageCount}`, MARGIN_X, MARGIN_Y, {
        align: "left",
      });
    }
    doc.text(`${t("page")}: ${i}/${pageCount}`, MARGIN_X, 285);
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
