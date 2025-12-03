"use client";

import { fetchTransactionTemplates } from "@/actions/transfer";
import { Payee, Template } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react";
import TxnTemplates from "./txn-templates";
import { useAuth } from "@/components/context/auth";
import { useCookies } from "react-cookie";

export default function AccountBookTabs() {
  const t = useTranslations("transfer");
  const [txnTemplates, setTxnTemplates] = useState<Template[] | undefined>(undefined);
  const [cookies] = useCookies(["isCorporate"]);
  const { onOpenAuthRequiredModal } = useAuth();

  const fetchTxnTemplates = () => {
    (fetchTransactionTemplates() as Promise<BogdResponse<Template[]>>)
      .then((rsp) => {
        const templates = processResponse(rsp) as Template[];
        setTxnTemplates(templates);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          throw e;
        }
      });
  };

  useEffect(() => {
    fetchTxnTemplates();
  }, []);

  return <TxnTemplates data={txnTemplates} onDataChange={fetchTxnTemplates} />;
}