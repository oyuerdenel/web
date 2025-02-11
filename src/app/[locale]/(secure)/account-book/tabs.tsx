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

export default function AccountBookTabs({ }) {
  const t = useTranslations("transfer");
  const [selected, setSelected] = useState("account");
  const [loading, setLoading] = useState(true);
  const [accountBook, setAccountBook] = useState(undefined as Payee[] | undefined);
  const [txnTemplates, setTxnTemplates] = useState(undefined as Template[] | undefined);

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

  useEffect(() => {
    fetchAccountBook();
  }, []);

  useEffect(() => {
    if (selected == "template" && txnTemplates === undefined) {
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
    } else if (selected == "account" && accountBook === undefined) {
      fetchAccountBook();
    }
  }, [selected])

  return <Tabs
    onSelectionChange={(key) => {
      setSelected(key as string);
    }}
  >
    <Tab key="account" title={t("account-book")}>
      <Book data={accountBook} />
    </Tab>
    <Tab key="template" title={t("transaction-template")}>
      <TxnTemplates data={txnTemplates} />
    </Tab>
  </Tabs>
}