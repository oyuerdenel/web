"use client";
import { StatementRequestBody } from "@/lib/data/types";
import { Link, Button } from "@heroui/react";
import { useTranslations } from "next-intl";
import PdfIcon from "@/components/svg/pdf";
import { format } from "date-fns";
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
      onPress={() => {
        const tz = format(new Date(), "xxxx");
        const url = `/statement/pdf?tz=${encodeURIComponent(tz)}&start_date=${searchParams.start_date}&end_date=${searchParams.end_date}&account_no=${searchParams.account_no}`;
        window.open(url, '_blank');
      }}
      className="gap-sm px-md py-sm bg-content2"
    >
      <PdfIcon size="1.5rem" />
      {t('download-pdf')}
    </Button>
  );
}
