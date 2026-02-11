"use client";
import { use, useState } from "react";
import { LuChevronLeft, LuList } from "react-icons/lu";
import Button from "@/components/atom/tab-button";
import DbsForm from "./form";
import DbsStatement from "@/components/page/transfer/dbs/statement/page";
import { useTranslations } from "next-intl";

export default function DBS() {
  const [showStatement, setShowStatement] = useState(false);
  const t = useTranslations("transfer");
  return (
    <div
      className={`p-md  w-full flex ${
        showStatement ? "justify-start" : "justify-center"
      }`}
    >
      <div className={`flex flex-col ${showStatement && "w-full"}`}>
        <Button
          onClick={() => setShowStatement((v) => !v)}
          className="w-[200px] bg-content2 font-semibold gap-xs mb-md"
        >
          {showStatement ? (
            <>
              <LuChevronLeft /> {t("back-step")}
            </>
          ) : (
            <>
              <LuList /> {t("dbs.transaction-list")}
            </>
          )}
        </Button>
        <div className="w-full">
          {showStatement ? <DbsStatement /> : <DbsForm />}
        </div>
      </div>
    </div>
  );
}