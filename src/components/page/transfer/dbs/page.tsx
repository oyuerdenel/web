"use client";
import { useState } from "react";
import { LuNotebookTabs } from "react-icons/lu";
import Button from "@/components/atom/tab-button";
import DbsForm from "./form";
import DbsStatement from "@/components/page/transfer/dbs/statement/page";

export default function DBS() {
  const [showStatement, setShowStatement] = useState(false);

  return (
    <div>
      <div className="max-w-[700px] p-md flex flex-row">
        <Button
          onClick={() => setShowStatement(v => !v)}
          className="basis-1/2 w-full bg-content2 font-semibold flex gap-xs"
        >
          <LuNotebookTabs className="text-base" />
          {showStatement ? "Буцах" : "Гүйлгээний төлөв харах"}
        </Button>
      </div>

      {showStatement ? <DbsStatement /> : <DbsForm/>}
    </div>
  );
}