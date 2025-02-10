"use client";
import { Payee } from "@/lib/data/types";
import { Tab } from "@heroui/react";
import { useTranslations } from "next-intl";

export default function Book({ data }: { data: Payee[] | undefined }) {
  const t = useTranslations("transfer");
  return Array.isArray(data) &&
    <ul>
      {data.map(row => (<li key={row.payee_id}>{row.payee_name}</li>))}
    </ul>

}