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
import { commonColors, semanticColors } from "@nextui-org/theme";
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
              {date.getMonth()}
            </span>
            <div>
              <Bold>Сар</Bold> /<br /> Month
            </div>
            <span className="border-b-1 border-b-foreground border-dashed px-md font-bold">
              {date.getDay()}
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
                {transfer.recipientAccountNumber}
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
                {formatNumber(transfer.amount) || "0"}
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

  const belowEleven = [
    "",
    "нэг",
    "хоёр",
    "гурав",
    "дөрөв",
    "тав",
    "зургаа",
    "долоо",
    "найм",
    "ес",
    "арав",
  ];
  const tensBy10 = [
    "",
    "арав",
    "хорь",
    "гуч",
    "дөч",
    "тавь",
    "жар",
    "дал",
    "ная",
    "ер",
  ];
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

  function helper(n: number, last = false): string {
    if (n === 0) return "";
    else if (n < 11 && last) return belowEleven[n] + " ";
    else if (n > 2 && n <= 9) return digits[n] + " ";
    else if (n < 11) return belowEleven[n] + " ";
    else if (n % 10 == 0 && n < 100 && last)
      return tensBy10[Math.floor(n / 10)];
    else if (n < 100)
      return tens[Math.floor(n / 10)] + " " + helper(n % 10, last);
    else
      return (
        digits[Math.floor(n / 100)] +
        (n % 100 === 0 && last ? " зуу " : " зуун ") +
        helper(n % 100, last)
      );
  }

  let result = "";
  let thousandIndex = 0;

  while (num > 0) {
    if (num % 1000 !== 0) {
      result =
        helper(num % 1000, thousandIndex == 0) +
        " " +
        thousands[thousandIndex] +
        " " +
        result;
    }
    num = Math.floor(num / 1000);
    thousandIndex++;
  }

  return result.trim();
}
