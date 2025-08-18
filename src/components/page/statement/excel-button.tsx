"use client";

import { StatementRequestBody } from "@/lib/data/types";
import { Link, Button, ButtonProps } from "@heroui/react";
import { useTranslations } from "next-intl";
import ExcelIcon from "@/components/svg/excel";
import { format } from "date-fns";

export default function ExcelButton({
  products,
  productExports,
  searchParams,
  ...props
}: {
  products: String;
  productExports: String;
  searchParams: StatementRequestBody;
} & ButtonProps) {
  const t = useTranslations("statement");
  return (
    <Button
      as={Link}
      target="_blank"
      onPress={() => {
        const tz = format(new Date(), "xxxx");
        const url = `/statement/xlsx?tz=${encodeURIComponent(tz)}&start_date=${searchParams.start_date}&end_date=${searchParams.end_date}&account_no=${searchParams.account_no}`;
        window.open(url, '_blank');
      }}
      className="gap-sm px-md py-sm bg-content2"
      {...props}
    >
      <ExcelIcon size="1.5rem" />
      {t('download-excel')}
    </Button>
  );
}
