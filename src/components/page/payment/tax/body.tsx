"use client";

import { byAsset, byInvoice } from "@/actions/etax";
import { EtaxAssetResponse, EtaxDetail, EtaxInvoice } from "@/lib/data/types";
import { AuthError } from "@/lib/utils";
import { processResponse } from "@/lib/utils/client";
import { Button, SelectItem, SharedSelection } from "@heroui/react";
import Alert from "@/components/molecules/alert";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Result from "./result";
import { BogdResponse } from "@/types";
import { Input } from "@/components/atom";
import Select from "@/components/atom/select";

export default function TaxBody() {
  const t = useTranslations("payment.tax");
  const [type, setType] = useState(undefined as "vehicle" | "asset" | "invoice" | undefined);
  const [value, setValue] = useState(undefined as string | undefined);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(undefined as { details: EtaxDetail[], invoices: EtaxInvoice[], invoiceId: string } | null | undefined);
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState<string | null>(null);
  var router = useRouter();

  const handleSearch = () => {
    setResult(undefined);
    setError(null);
    if (!!value) {
      var searchFunc: null | ((val: string) => Promise<BogdResponse<any>>) = null;
      switch (type) {
        case "vehicle":
          searchFunc = byAsset;
          break;

        case "asset":
          searchFunc = byAsset;
          break;

        case "invoice":
          searchFunc = byInvoice;
          break;
      }

      if (!searchFunc) return;

      setLoading(true);
      searchFunc(value)
        .then(rsp => {
          return Promise.resolve(processResponse(rsp));
        })
        .then((rsp: EtaxAssetResponse) => {
          setResult({
            details: rsp.details,
            invoices: rsp.invoices,
            invoiceId: rsp.invoice_id
          })
        })
        .catch(e => {
          if (e instanceof AuthError) {
            router.push("/login");
          } else if (e instanceof Error) {
            setError(e.message);
            toast.error(e.message);
          } else if (!!e) {
            setError(e as string);
            toast.error(e as string);
          }
          setResult(null);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  };

  const selections = [
    {
      key: "invoice",
      label: t("invoice-number")
    }, {
      key: "asset",
      label: t("by-asset")
    }, {
      key: "vehicle",
      label: t("by-vehicle-number")
    }
  ];

  const placeholders = {
    "invoice": "1234567890",
    "asset": "123456789",
    "vehicle": "1234УБО"
  };

  const validations = {
    "vehicle": /^[\d]{4}[А-ЯӨҮЁ]{2,3}$/,
    "asset": null,
    "invoice": null
  }

  const errorMessages = {
    "vehicle": t("invalid-vehicle-number-format") as string,
    "asset": null,
    "invoice": null
  }

  const handleValueChange = (val: string) => {
    if(type === "vehicle") {
      val = val.toUpperCase();
    }
    setValue(val);
    checkValueError(val);
    if(error)
      setError(null);
  }

  const handleSelectionChange = (keys: SharedSelection) => {
    if(error)
      setError(null);
    if (keys instanceof Set) {
      const val = Array.from(keys)[0] as "vehicle" | "asset" | "invoice" | undefined ?? undefined;
      if (value) {
        checkValueError(value, val);
      }
      setType(val);
    }
  }

  const checkValueError = (val: string, forcedType?: "vehicle" | "asset" | "invoice") => {
    const _type = forcedType ?? type;

    if (_type && validations[_type]) {
      if (validations[_type]!.test(val) || val.length === 0) {
        setHasError(false);
      } else {
        setHasError(true);
      }
    } else {
      setHasError(false);
    }
  }

  return <div className="flex flex-col gap-sm max-w-md mt-sm">
    <Select label={t("search-types")} onSelectionChange={handleSelectionChange}>
      {selections.map(choice => <SelectItem key={choice.key}>{choice.label}</SelectItem>)}
    </Select>
    <Input
      errorMessage={errorMessages[type as keyof typeof errorMessages]}
      isInvalid={hasError}
      label={t("search-value")}
      placeholder={type ? placeholders[type] : undefined}
      onValueChange={handleValueChange}
      value={value || ""}
       />
    <Button color="primary" isLoading={loading} isDisabled={!value || !type || loading || hasError} className="self-start" onPress={handleSearch}>{t("search")}</Button>
    {!!result &&
      <Result details={result.details} invoiceId={result.invoiceId} onNeedsRefresh={handleSearch}>{result.invoices}</Result>}
    {!!error &&
      <Alert variant={ "danger"}>
        {error}
      </Alert>}
  </div >;
}