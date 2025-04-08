"use client";

import { byAsset, byInvoice } from "@/actions/etax";
import { EtaxAssetResponse, EtaxDetail, EtaxInvoice } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Button, Input, Select, SelectItem } from "@heroui/react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Result from "./result";

export default function TaxBody() {
  const t = useTranslations("payment.tax");
  const [type, setType] = useState(undefined as string | undefined);
  const [value, setValue] = useState(undefined as string | undefined);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState([] as EtaxDetail[]);
  const [invoices, setInvoices] = useState([] as EtaxInvoice[]);
  const [invoiceId, setInvoiceId] = useState(undefined as string | undefined);
  var router = useRouter();

  const handleSearch = () => {
    if (!!value) {
      switch (type) {
        case "asset":
          setLoading(true);
          byAsset(value)
            .then(rsp => {
              return Promise.resolve(processResponse(rsp));
            })
            .then((rsp: EtaxAssetResponse) => {
              setDetails(rsp.details);
              setInvoices(rsp.invoices);
              setInvoiceId(rsp.invoice_id);
            })
            .catch(e => {
              if (e instanceof AuthError) {
                router.push("/login");
              } else if (e instanceof Error) {
                toast.error(e.message);
              } else if (!!e) {
                toast.error(e as string);
              }
              setDetails([]);
              setInvoices([]);
              setInvoiceId(undefined);
            })
            .finally(() => {
              setLoading(false);
            });
          break;

        case "invoice":
          byInvoice(value).then();
          break;
      }
    }
  };

  const selections = [
    {
      key: "invoice",
      label: t("invoice-number")
    }, {
      key: "asset",
      label: t("asset-car-number")
    }
  ]
  return <div className="flex flex-col gap-sm max-w-md mt-sm">
    <Select label={t("search-types")} onSelectionChange={(keys) => { setType(Array.from(keys)[0] as string ?? "") }}>
      {selections.map(choice => <SelectItem key={choice.key}>{choice.label}</SelectItem>)}
    </Select>
    <Input label={t("search-value")} onValueChange={value => { setValue(value) }} />
    <Button color="primary" isLoading={loading} isDisabled={!value || !type || loading} className="self-start" onPress={handleSearch}>{t("search")}</Button>
    {(details.length > 0 || invoices.length > 0) &&
      <Result details={details} invoiceId={invoiceId} onNeedsRefresh={handleSearch}>{invoices}</Result>}
  </div >;
}