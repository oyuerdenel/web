"use client";
import { Template } from "@/lib/data/types";
import { useTranslations } from "next-intl";

export default function TxnTemplates({ data }: { data: Template[] | undefined }) {
  const t = useTranslations("transfer");
  console.log("templates", data);
  return Array.isArray(data) &&
    <ul>
      {data.map(row => (<li key={row.template_id}>{row.template_name}</li>))}
    </ul>

}