"use client";

import { StatementRequestBody } from "@/lib/data/types";
import { Button, Link } from "@nextui-org/react";
import { useTranslations } from "next-intl";
import { FaFileExcel } from "react-icons/fa6";
import ExcelIcon from "@/components/svg/excel";
export default function ExcelButton({
  products,
  productExports,
  searchParams,
}: {
  products: String;
  productExports: String;
  searchParams: StatementRequestBody;
}) {
  const t = useTranslations("statement");
  return (
    <Button
      as={Link}
      target="_blank"
      href={`/statement/xlsx?start_date=${searchParams.start_date}&end_date=${searchParams.end_date}&account_no=${searchParams.account_no}`}
      className="gap-sm px-md py-sm bg-content2"
    >
      <ExcelIcon size="1.5rem"/>
      {t('download-excel')}
    </Button>
  );
}
