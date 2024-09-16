import { Key, Suspense } from "react";
import StatementFilter from "@/components/page/statement/filter";
import { StatementRequestBody } from "@/lib/data/types";
import { isCustomNumber } from "@/lib/utils";
import ExcelButton from "@/components/page/statement/excel-button";
import PdfButton from "@/components/page/statement/pdf-button";
import WithTranslationsProvider from "@/components/atom/with-translations-provider";
import { Statement } from "@/components/page/statement/statement";
import { Tab, Tabs } from "@nextui-org/react";
import { useTranslations } from "next-intl";

const initialValues: StatementRequestBody = {
  account_no: "",
  start_date: new Date(Date.now()).toISOString().substring(0, 10),
  end_date: new Date(Date.now()).toISOString().substring(0, 10),
  type: "all"
};

export default function Page({
  searchParams,
}: {
  searchParams?: StatementRequestBody;
}) {
  searchParams = { ...initialValues, ...searchParams };

  return (
    <div className="w-full">
      <Statement searchParams={searchParams} />
    </div>
  );
}
