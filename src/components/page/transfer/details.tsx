"use client";
import Logo from "@/components/atom/logo";
import {
  Table,
  TableRow,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
} from "@/components/ui/table";
import { formatNumber } from "@/lib/utils";
import { Transfer } from "@/types";
import { useTheme } from "next-themes";
import { ReactNode } from "react";
import { commonColors, semanticColors } from "@heroui/theme";
import { BRAND_COLOR } from "@/global";

export default function Details({
  date = new Date(Date.now()),
  transfer = {},
}: {
  date?: Date;
  transfer: Transfer;
}) {
  const { resolvedTheme } = useTheme();
  const semanticTheme = resolvedTheme?.includes("dark") ? "dark" : "light";
  // @ts-ignore
  const logoColor = BRAND_COLOR;

  return (
    <div className="flex flex-col bg-content1 border-content4 border gap-md p-md w-full">
      <div className="flex flex-row justify-between items-center">
        <Logo fill={logoColor} />
        <div className="text-[1.25rem] uppercase">
          <Bold>Мөнгөн шилжүүлэг</Bold> / Money transfer
        </div>
      </div>

      <div>
        <div className="flex flex-row justify-between items-center">
          <span>
            <Bold>Хүлээн авагчийн</Bold> / Recipient&apos;s:
          </span>
          <div className="flex flex-row gap-sm items-center">
            <span className="border-b-1 border-b-foreground border-dashed px-md font-bold">
              {date.getFullYear()}
            </span>
            <div>
              <Bold>Он</Bold> /<br /> Year
            </div>
            <span className="border-b-1 border-b-foreground border-dashed px-md font-bold">
              {date.getMonth() + 1}
            </span>
            <div>
              <Bold>Сар</Bold> /<br /> Month
            </div>
            <span className="border-b-1 border-b-foreground border-dashed px-md font-bold">
              {date.getDate()}
            </span>
            <div>
              <Bold>Өдөр</Bold> /<br /> Day
            </div>
          </div>
        </div>
        <Table
          className="w-full border-1"
          aria-label="Гүйлгээний хуудас Transaction slip"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="bg-content2 border-r-1 w-[15rem]">
                <Bold>Банкны нэр</Bold> / Bank name
              </TableHead>
              <TableHead className="bg-content2 border-r-1 w-[15rem]">
                <Bold>Дансны дугаар</Bold> / Account
              </TableHead>
              <TableHead className="bg-content2">
                <Bold>Нэр (байгууллага эсвэл иргэн)</Bold> / Name (Origanization
                or individual)
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="border-r-1 px-md py-md font-medium">
                {transfer.recipientBank}
              </TableCell>
              <TableCell className="border-r-1 px-md py-md font-medium">
                {transfer.recipientIban}
              </TableCell>
              <TableCell className="px-md py-md font-medium">
                {transfer.recipientAccountName}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableHead className="bg-content2 border-r-1">
                <Bold>Гүйлгээний дүн тоогоор</Bold> / Amount:
              </TableHead>
              <TableHead className="bg-content2" colSpan={2}>
                <Bold>Дүн үсгээр</Bold> / Amount in words:
              </TableHead>
            </TableRow>
            <TableRow>
              <TableCell className="border-r-1 px-md py-md">
                {formatNumber(transfer.amount) || "0"} {transfer.recipientCurrency}
              </TableCell>
              <TableCell className="px-md py-md" colSpan={2}>
                {numberToWords(transfer.amount)}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableHead className="bg-content2 border-r-1">
                <Bold>Валют</Bold> / Currency:
              </TableHead>
              <TableHead className="bg-content2 border-r-1">
                <Bold>Нууц код</Bold> / Code:
              </TableHead>
              <TableHead className="bg-content2">
                <Bold>Гүйлгээний утга</Bold> / Transaction description:
              </TableHead>
            </TableRow>
            <TableRow>
              <TableCell className="border-r-1 px-md py-md">
                {transfer.recipientCurrency}
              </TableCell>
              <TableCell className="border-r-1 px-md py-md">-</TableCell>
              <TableCell className="px-md py-md">
                {transfer.description}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
      <div>
        <div className="flex flex-row justify-between items-center">
          <span>
            <Bold>Шилжүүлэгчийн</Bold> / Sender&apos;s:
          </span>
        </div>
        <Table
          className="w-full border-1"
          aria-label="Гүйлгээний хуудас Transaction slip"
        >
          <TableHeader>
            <TableRow>
              <TableHead className="bg-content2 border-r-1 w-[15rem]">
                <Bold>Банкны нэр</Bold> / Bank name
              </TableHead>
              <TableHead className="bg-content2 border-r-1 w-[15rem]">
                <Bold>Дансны дугаар</Bold> / Account
              </TableHead>
              <TableHead className="bg-content2">
                <Bold>Нэр (байгууллага эсвэл иргэн)</Bold> / Name (Origanization
                or individual)
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell className="border-r-1 px-md py-md font-medium">
                {transfer.senderBank}
              </TableCell>
              <TableCell className="border-r-1 px-md py-md font-medium">
                {transfer.senderAccountNumber}
              </TableCell>
              <TableCell className="px-md py-md font-medium">
                {transfer.senderAccountName}
              </TableCell>
            </TableRow>
            <TableRow>
              <TableHead className="bg-content2" colSpan={3}>
                <Bold>Тэмдэглэл(Утас, регистрийн дугаар, бусад)</Bold> / Note
                (Telephone, registration №, other):
              </TableHead>
            </TableRow>
            <TableRow>
              <TableCell className="px-md py-md" colSpan={3}>
                {transfer.description}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Bold({ children }: { children: ReactNode }) {
  return <span className="font-bold">{children}</span>;
}

function numberToWords(num?: number) {
  if (!num) return "";
  if (num === 0) return "тэг";
  const digits = [
    "",
    "нэг",
    "хоёр",
    "гурван",
    "дөрвөн",
    "таван",
    "зургаан",
    "долоон",
    "найман",
    "есөн",
  ];
  const tens = [
    "",
    "арван",
    "хорин",
    "гучин",
    "дөчин",
    "тавин",
    "жаран",
    "далан",
    "наян",
    "ерин",
  ];
  const thousands = ["", "мянга", "сая", "тэрбум"];

  const integerPart = Math.floor(num);
  const decimalPart = Math.round((num - integerPart) * 100);

  function helper(n: number): string {
    if (n === 0) return "";
    else if (n < 100)
      return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + digits[n % 10] : "");
    else if (n < 1000)
      return (
        digits[Math.floor(n / 100)] +
        " зуун " +
        helper(n % 100)
      );
    else {
      let result = "";
      let thousandIndex = 0;
      while (n > 0) {
        const chunk = n % 1000;
        if (chunk > 0) {
          result =
            helper(chunk) +
            (thousands[thousandIndex] ? " " + thousands[thousandIndex] + " " : "") +
            result;
        }
        n = Math.floor(n / 1000);
        thousandIndex++;
      }
      return result.trim();
    }
  }

  let result = helper(integerPart).trim();

  if (decimalPart > 0) {
    result += ` төгрөг ${helper(decimalPart)} мөнгө`;
  } else {
    result += " төгрөг";
  }
  result = result.charAt(0).toUpperCase() + result.slice(1);
  return result;
}
