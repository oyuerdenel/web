"use client"

import { fetchTransactionPayees, fetchTransactionTemplates } from "@/actions/transfer";
import { Tabs } from "@/components/ui/tabs";
import { Payee, Template } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { BogdResponse } from "@/types";
import { Tab } from "@heroui/react";
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react";
import Book from "./book";
import TxnTemplates from "./txn-templates";
import { useAuth } from "@/components/context/auth";
import { useCookies } from "react-cookie";

export default function AccountBookTabs({ }) {
  const t = useTranslations("transfer");
  const [selected, setSelected] = useState("account");
  const [loading, setLoading] = useState(true);
  const [accountBook, setAccountBook] = useState(undefined as Payee[] | undefined);
  const [txnTemplates, setTxnTemplates] = useState(undefined as Template[] | undefined);
  const [cookies] = useCookies(["isCorporate", "roles"]);

  const { onOpenAuthRequiredModal } = useAuth();

  const fetchAccountBook = () => {
    setLoading(true);
    (fetchTransactionPayees() as Promise<BogdResponse<Payee[]>>)
      .then((rsp) => {
        var payees = processResponse(rsp) as Payee[];
        setAccountBook(payees);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          throw e;
        }
      })
      .finally(() => {
        setLoading(false);
      });

  }

  const fetchTxnTemplates = () => {
    setLoading(true);
    (fetchTransactionTemplates() as Promise<BogdResponse<Template[]>>)
      .then((rsp) => {
        var templates = processResponse(rsp) as Template[];
        setTxnTemplates(templates);
      })
      .catch((e) => {
        if (e instanceof AuthError) {
          onOpenAuthRequiredModal("/transfer");
        } else {
          throw e;
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }

  const handleBookDataChange = (data: Payee[]) => {
    setAccountBook(data);
  }
  const handleTxnTemplateDataChange = (data: Template[]) => {
    setTxnTemplates(data);
  }

  useEffect(() => {
    if (cookies.isCorporate)
      fetchTxnTemplates();
    else
      fetchAccountBook();
  }, []);

  useEffect(() => {
    if (!cookies.isCorporate && selected == "template" && txnTemplates === undefined) {
      fetchTxnTemplates();
    } else if (!cookies.isCorporate && selected == "account" && accountBook === undefined) {
      fetchAccountBook();
    }
  }, [selected])


  if (cookies.isCorporate)
    return <TxnTemplates data={txnTemplates} />;

  return <Tabs
    onSelectionChange={(key) => {
      setSelected(key as string);
    }}
  >
    <Tab key="account" title={t("account-book")}>
      <Book data={accountBook} onDataChange={handleBookDataChange} />
    </Tab>
    <Tab key="template" title={t("transaction-template")} onDataChange={handleTxnTemplateDataChange}>
      <TxnTemplates data={txnTemplates} />
    </Tab>
  </Tabs>
}
