"use client";
import {
  TransferBulkUploadFormState,
  transferBulk,
  uploadBulkXlsx,
} from "@/actions/transfer/bulk";
import { SubmitButton } from "@/components/atom";
import { Input } from "@nextui-org/react";
import { useFormState } from "react-dom";
import ReviewBulkTransfer from "./review";
import { redirect } from "next/navigation";
import { useTranslations } from "next-intl";

const initialFormState = { message: null } as TransferBulkUploadFormState;

export default function TransferBulkForm() {
  const [state, dispatch] = useFormState(uploadBulkXlsx, initialFormState);
  const [secondState, dispatchBulk] = useFormState(
    transferBulk,
    initialFormState
  );

  if (secondState?.message && !secondState?.error) {
    redirect("/transfer/bulk/success?message=" + secondState?.message);
  }

  const t = useTranslations("transfer");
  return (
    <>
      <form action={dispatch}>
        <a
          href="/BulkTranTemplate.xlsx"
          target="_blank"
          rel="noopener noreferrer"
        >
          {t("download-sample-xlsx")}
        </a>
        <Input
          isRequired
          accept=".xls,.xlsx"
          type="file"
          name="bulk-file"
          placeholder="*.xlsx"
          label={t("select-excel-file")}
          labelPlacement="outside"
        />
        {state?.error && <span className="text-danger">{state.error}</span>}
        <SubmitButton>{t("upload")}</SubmitButton>
      </form>
      <form action={dispatchBulk}>
        <input type="hidden" value={state.data ? state.data : ""} name="data" />
        {state?.data && <ReviewBulkTransfer data={JSON.parse(state.data)} />}
        <Input
          isRequired
          type="text"
          name="title"
          label={t("title")}
          labelPlacement="outside"
          autoComplete="off"
        />
        <Input
          isRequired
          type="password"
          name="password"
          label={t("otp")}
          placeholder={t("otp")}
          labelPlacement="outside"
          autoComplete="one-time-code"
        />
        {secondState?.error && (
          <div className="text-danger">{secondState.error}</div>
        )}
        {secondState?.message && (
          <div className="text-success">{secondState.message}</div>
        )}
        <SubmitButton>{t("process-transactions")}</SubmitButton>
      </form>
    </>
  );
}
