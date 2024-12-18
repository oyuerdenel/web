"use client";
import { StatementRequestBody } from "@/lib/data/types";
import { Button } from "@/components/atom";
import { FaFilePdf } from "react-icons/fa6";
import { Link } from "@nextui-org/react";
import { useTranslations } from "next-intl";
import PdfIcon from "@/components/svg/pdf";
export default function PdfButton({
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
      href={`/statement/pdf?start_date=${searchParams.start_date}&end_date=${searchParams.end_date}&account_no=${searchParams.account_no}`}
      className="gap-sm px-md py-sm bg-content2"
    >
      <PdfIcon size="1.5rem"/>
      {t('download-pdf')}
    </Button>
  );
}
