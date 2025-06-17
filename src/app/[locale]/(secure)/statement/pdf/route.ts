import { type NextRequest } from "next/server";
import { jsPDF } from "jspdf";
import autoTable, { HAlignType, applyPlugin } from "jspdf-autotable";

import { formatDate } from "date-fns";
import { isCorporateSession } from "@/lib/utils/server";
import { BRAND_COLOR } from "@/global";
import { redirect } from "next/navigation";
import { formatNumber, getLocaleNow } from "@/lib/utils";

import { getTranslations } from "next-intl/server";
import { prepExportData } from "@/lib/utils/export";
// Utility function to get colors from Tailwind config

import fs from "fs";
import path from "path";

applyPlugin(jsPDF);

const A4 = { w: 210, h: 297 };
const MARGIN_X = 12; //mm
const MARGIN_Y = MARGIN_X;
type Locale = "mn" | "en";
const LOGO_NAME: Record<Locale, string> = {
  mn: "bb_logo_mongolian.png",
  en: "bb_logo_english.png",
};
const LOGO_DIMENSIONS = {
  mn: { w: 2450, h: 476 },
  en: { w: 2434, h: 457 },
};

const LOGO_HEIGHT_PDF = 9;

function bufferToBase64(buffer: Buffer): string {
  return buffer.toString("base64");
}

export async function GET(
  req: NextRequest,
  { params }: { params: { locale: string } }
) {
  const {
    redirect: redirectPath,
    statementResponse,
    accountName,
    transactions,
    session,
    start_date,
    end_date,
    account_no,
    tz,
  } = await prepExportData(req);

  const locale = params.locale.toLowerCase() as Locale;
  if (redirectPath) {
    redirect(redirectPath);
  }
  if (!statementResponse || !accountName || !session || !transactions) {
    redirect("/login");
  }

  const t = await getTranslations("statement");

  var offset = 0;
  const doc = new jsPDF();

  const publicDir = path.join(process.cwd(), "public");

  const calibriPath = path.join(publicDir, "fonts", "calibri.ttf");
  const calibriBoldPath = path.join(publicDir, "fonts", "calibrib.ttf");
  const robotoPath = path.join(publicDir, "fonts", "Roboto-Regular.ttf");
  const robotoBoldPath = path.join(publicDir, "fonts", "Roboto-Bold.ttf");
  const imagePath = path.join(publicDir, "images", `${LOGO_NAME[locale]}`); // if LOGO_NAME = "logo", then "logo.mn"

  const [calibri, calibriBold, roboto, robotoBold, image] = await Promise.all([
    fs.promises.readFile(calibriPath),
    fs.promises.readFile(calibriBoldPath),
    fs.promises.readFile(robotoPath),
    fs.promises.readFile(robotoBoldPath),
    fs.promises.readFile(imagePath),
  ]);

  doc.addFileToVFS("Calibri-Bold.ttf", bufferToBase64(calibriBold));
  doc.addFileToVFS("Calibri.ttf", bufferToBase64(calibri));
  doc.addFileToVFS("Roboto.ttf", bufferToBase64(roboto));
  doc.addFileToVFS("Roboto-Bold.ttf", bufferToBase64(robotoBold));

  doc.addFont("Calibri.ttf", "Calibri", "regular", "normal");
  doc.addFont("Calibri-Bold.ttf", "Calibri", "", "bold");
  doc.addFont("Roboto.ttf", "Roboto", "regular", "normal");
  doc.addFont("Roboto-Bold.ttf", "Roboto", "", "bold");
  doc.setFont("Roboto");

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
  doc.text(
    t("customer-account-statement").toUpperCase(),
    A4.w / 2,
    offset + 5.5,
    {
      align: "center",
    }
  );
  offset += 12;
  // doc.setFont("Roboto", "normal");
  doc.setTextColor("#000000");
  doc.setFontSize(8);

  if (isCorporateSession(session)) {
    doc.text(
      `${t("company")}: ${session?.user?.companyName}`,
      MARGIN_X,
      offset
    );
    offset += 3.2;
  }

  doc.text(
    `${t("account-name")}: ${accountName ?? ""}
${t("account-number")}: ${account_no}
${t("date-range")}: ${formatDate(
      statementResponse.start_date,
      "yyyy/MM/dd"
    )} - ${formatDate(statementResponse.end_date, "yyyy/MM/dd")}
${t("opening-balance")}: ${formatNumber(
      statementResponse.total_balance_before
    )}`,
    MARGIN_X,
    offset
  );
  offset += 16.2;

  const head = [
    [
      t("datetime"),
      t("currency"),
      t("income"),
      t("expense"),
      t("balance"),
      t("account"),
      t("name"),
      t("description"),
    ],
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
    styles: { font: "Roboto", fontSize: 7 },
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
    `${t("closing-balance")}: ${formatNumber(
      statementResponse.total_balance_after
    )}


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
      `\n${t("print-timestamp")}: ${getLocaleNow(tz)}`,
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
